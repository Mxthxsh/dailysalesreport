// script.js
// Helper function to format input values with commas automatically
function formatNumberInput(input) {
	const cursorPosition = input.selectionStart;
	const originalLength = input.value.length;

	let val = input.value.replace(/[^0-9.]/g, "");

	const parts = val.split(".");
	if (parts.length > 2) {
		val = parts[0] + "." + parts.slice(1).join("");
	}

	if (parts[0]) {
		parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
	}

	input.value = parts.join(".");

	const newLength = input.value.length;
	const positionDiff = newLength - originalLength;
	input.setSelectionRange(cursorPosition + positionDiff, cursorPosition + positionDiff);

	syncO2oBathState();

	// Recalculate percentages if related fields are modified
	if (["accumTotalSales", "accumCostVal", "accumSellVal"].includes(input.id)) {
		calculateAccumPercent();
	} else {
		updateReport();
	}
}

// Calculate accumulated write-off percentages automatically
function calculateAccumPercent() {
	const totalSalesStr = document.getElementById("accumTotalSales").value.replace(/,/g, "");
	const costValStr = document.getElementById("accumCostVal").value.replace(/,/g, "");
	const sellValStr = document.getElementById("accumSellVal").value.replace(/,/g, "");

	const totalSales = parseFloat(totalSalesStr);
	const costVal = parseFloat(costValStr);
	const sellVal = parseFloat(sellValStr);

	if (!isNaN(totalSales) && totalSales > 0) {
		if (!isNaN(costVal)) {
			const costPct = (costVal / totalSales) * 100;
			document.getElementById("accumCostPct").value = costPct.toFixed(2);
		}
		if (!isNaN(sellVal)) {
			const sellPct = (sellVal / totalSales) * 100;
			document.getElementById("accumSellPct").value = sellPct.toFixed(2);
		}
	}

	updateReport();
}

// Format date to Thai Buddhist Era DD/MM/YYYY
function getFormattedThaiDate() {
	const dateInput = document.getElementById("reportDate").value;
	if (!dateInput) {
		const now = new Date();
		const d = String(now.getDate()).padStart(2, "0");
		const m = String(now.getMonth() + 1).padStart(2, "0");
		const y = now.getFullYear() + 543;
		return `${d}/${m}/${y}`;
	}
	const [year, month, day] = dateInput.split("-");
	const thaiYear = parseInt(year, 10) + 543;
	return `${day}/${month}/${thaiYear}`;
}

// แสดง/ซ่อนช่องกรอกข้อมูลตามผลัดที่เลือก และล้างค่าที่ไม่ได้ใช้ในผลัดเช้า/บ่าย
function updateShiftVisibility(shiftVal) {
	const showEndOfDayOnly = shiftVal === "shift3";

	const accumTotalSalesBox = document.getElementById("accumTotalSalesBox");
	const boontermBox = document.getElementById("boontermBox");
	const writeOffSection = document.getElementById("writeOffSection");

	if (accumTotalSalesBox) {
		accumTotalSalesBox.classList.toggle("hidden", !showEndOfDayOnly);
	}
	if (boontermBox) {
		boontermBox.classList.toggle("hidden", !showEndOfDayOnly);
	}
	if (writeOffSection) {
		writeOffSection.classList.toggle("hidden", !showEndOfDayOnly);
	}

	// ถ้าไม่ได้เลือกผลัดสิ้นวัน ให้ล้างค่าช่องที่แสดงเฉพาะผลัดสิ้นวัน
	if (!showEndOfDayOnly) {
		const endOfDayInputIds = [
			"accumTotalSales",
			"boonterm",
			"writeOffDailyCost",
			"writeOffDailySell",
			"accumCostVal",
			"accumCostPct",
			"accumSellVal",
			"accumSellPct",
		];

		endOfDayInputIds.forEach((id) => {
			const input = document.getElementById(id);
			if (input) {
				input.value = "";
			}
		});
	}
}

// เปิด/ปิดช่องยอดบาท O2O ตามจำนวนบิล (ต้องมากกว่า 0 ถึงจะกรอกได้)
function syncO2oBathState() {
	const qtyInput = document.getElementById("o2oQty");
	const bathInput = document.getElementById("o2oBath");
	if (!qtyInput || !bathInput) return;

	const rawQty = qtyInput.value.replace(/,/g, "").trim();
	const qtyNum = parseFloat(rawQty);
	const hasBills = !isNaN(qtyNum) && qtyNum > 0;

	bathInput.disabled = !hasBills;

	if (hasBills) {
		bathInput.classList.remove("bg-gray-200", "text-gray-400", "cursor-not-allowed");
		bathInput.classList.add("bg-white", "text-gray-800");
	} else {
		bathInput.value = "";
		bathInput.classList.remove("bg-white", "text-gray-800");
		bathInput.classList.add("bg-gray-200", "text-gray-400", "cursor-not-allowed");
	}
}

// Update both rich preview (with red missing tags) and clean copy text
function updateReport() {
	const dateStr = getFormattedThaiDate();
	const getVal = (id) => document.getElementById(id).value.trim();

	const shiftVal = document.getElementById("shiftSelect").value;
	updateShiftVisibility(shiftVal);
	syncO2oBathState();

	let shiftHtmlText = '<span class="text-red-500 font-semibold">[เลือกผลัด]</span>';
	let shiftCleanText = "";

	if (shiftVal === "shift1") {
		shiftHtmlText = "ผลัดเช้า";
		shiftCleanText = "ผลัดเช้า";
	} else if (shiftVal === "shift2") {
		shiftHtmlText = "ผลัดบ่าย";
		shiftCleanText = "ผลัดบ่าย";
	} else if (shiftVal === "shift3") {
		shiftHtmlText = "ผลัดสิ้นวัน";
		shiftCleanText = "ผลัดสิ้นวัน";
	}

	const f = (val) => (val ? val : '<span class="text-red-500 font-semibold">[-]</span>');
	const c = (val) => (val ? val : "");

	const sales = getVal("sales");
	const customers = getVal("customers");
	const perHead = getVal("perHead");
	const tmw = getVal("tmw");

	const allCafeQty = getVal("allCafeQty");
	const allCafeSales = getVal("allCafeSales");
	const pma60Qty = getVal("pma60Qty");
	const pma60Sales = getVal("pma60Sales");
	const pma62Qty = getVal("pma62Qty");
	const pma62Sales = getVal("pma62Sales");
	const delivQty = getVal("delivQty");
	const delivSales = getVal("delivSales");
	const o2oQty = getVal("o2oQty");
	const o2oBath = getVal("o2oBath");
	const boonterm = getVal("boonterm");

	const writeOffDailyCost = getVal("writeOffDailyCost");
	const writeOffDailySell = getVal("writeOffDailySell");
	const accumCostVal = getVal("accumCostVal");
	const accumCostPct = getVal("accumCostPct");
	const accumSellVal = getVal("accumSellVal");
	const accumSellPct = getVal("accumSellPct");

	const stamp1 = getVal("stamp1");
	const stamp3 = getVal("stamp3");
	const stampM = getVal("stampM");

	const o2oQtyCleanNum = parseFloat(o2oQty.replace(/,/g, ""));
	let o2oLineHtml = `📦All online = ${f(o2oQty)}/${f(o2oBath)}`;
	let o2oLineClean = `📦All online = ${c(o2oQty)}/${c(o2oBath)}`;

	if (o2oQty === "0" || o2oQtyCleanNum === 0) {
		o2oLineHtml = `📦All online = 0`;
		o2oLineClean = `📦All online = 0`;
	} else if (!o2oQty) {
		o2oLineHtml = `📦All online = ${f(o2oQty)}`;
		o2oLineClean = `📦All online = ${c(o2oQty)}`;
	}

	// เช็กว่ากล่องแสตมป์เปิดแสดงอยู่หรือไม่
	const isStampVisible = !document.getElementById("boxstamp").classList.contains("hidden");

	const stampHtmlPart = isStampVisible
		? `\n\nยอดแจกแสตมป์ประจำวัน\n  1 = ${f(stamp1)}\n  3 = ${f(stamp3)}\n  M = ${f(stampM)}`
		: "";
	const stampCleanPart = isStampVisible
		? `\n\nยอดแจกแสตมป์ประจำวัน\n  1 = ${c(stamp1)}\n  3 = ${c(stamp3)}\n  M = ${c(stampM)}`
		: "";

	let htmlPreview = "";
	let cleanText = "";

	// กรณีเลือก ผลัดเช้า หรือ ผลัดบ่าย
	if (shiftVal === "shift1" || shiftVal === "shift2") {
		htmlPreview = `  05610 บางมะเดื่อ🤩
${dateStr} ${shiftHtmlText}

📌สรุปยอดขาย
🎉ยอดขาย = ${f(sales)}
🍇ลูกค้า= ${f(customers)}
🛍️ต่อหัว = ${f(perHead)}
🍭TMW = ${f(tmw)}%

📌ยอดขายเพิ่มเติม
🧋AllCafe= ${f(allCafeQty)}/${f(allCafeSales)}
🍞Pma60 = ${f(pma60Qty)}/${f(pma60Sales)}
🥐Pma62= ${f(pma62Qty)}/${f(pma62Sales)}
🛵7-Delivery = ${f(delivQty)}/${f(delivSales)}
${o2oLineHtml}`;

		cleanText = `  05610 บางมะเดื่อ🤩
${dateStr} ${shiftCleanText}

📌สรุปยอดขาย
🎉ยอดขาย = ${c(sales)}
🍇ลูกค้า= ${c(customers)}
🛍️ต่อหัว = ${c(perHead)}
🍭TMW = ${c(tmw)}%

📌ยอดขายเพิ่มเติม
🧋AllCafe= ${c(allCafeQty)}/${c(allCafeSales)}
🍞Pma60 = ${c(pma60Qty)}/${c(pma60Sales)}
🥐Pma62= ${c(pma62Qty)}/${c(pma62Sales)}
🛵7-Delivery = ${c(delivQty)}/${c(delivSales)}
${o2oLineClean}`;
	} else {
		// กรณีเลือก ผลัดสิ้นวัน (หรือยังไม่เลือกผลัด)
		htmlPreview = `  05610 บางมะเดื่อ🤩
${dateStr} ${shiftHtmlText}

📌 สรุปยอดขาย
🎉ยอดขาย = ${f(sales)}
🍇ลูกค้า= ${f(customers)}
🛍️ต่อหัว = ${f(perHead)}
🍭TMW = ${f(tmw)}%

📌 ยอดขายเพิ่มเติม
🧋AllCafe= ${f(allCafeQty)}/${f(allCafeSales)}
🍞Pma60 = ${f(pma60Qty)}/${f(pma60Sales)}
🥐Pma62= ${f(pma62Qty)}/${f(pma62Sales)}
🛵7-Delivery = ${f(delivQty)}/${f(delivSales)}
${o2oLineHtml}

📌 ตัดจ่าย
ยอดตัดจ่ายรายวันต้นทุน
  ทุน= ${f(writeOffDailyCost)}
  ขาย= ${f(writeOffDailySell)}
ตัดจ่ายสะสม
  ทุน = ${f(accumCostVal)}/${f(accumCostPct)}
  ขาย = ${f(accumSellVal)}/${f(accumSellPct)}

📌 อื่นๆ
📮ตู้เติมเงินบุญเติม = ${f(boonterm)}${stampHtmlPart}`;

		cleanText = `  05610 บางมะเดื่อ🤩
${dateStr} ${shiftCleanText}

📌 สรุปยอดขาย
🎉ยอดขาย = ${c(sales)}
🍇ลูกค้า= ${c(customers)}
🛍️ต่อหัว = ${c(perHead)}
🍭TMW = ${c(tmw)}%

📌 ยอดขายเพิ่มเติม
🧋AllCafe= ${c(allCafeQty)}/${c(allCafeSales)}
🍞Pma60 = ${c(pma60Qty)}/${c(pma60Sales)}
🥐Pma62= ${c(pma62Qty)}/${c(pma62Sales)}
🛵7-Delivery = ${c(delivQty)}/${c(delivSales)}
${o2oLineClean}

📌 ตัดจ่าย
ยอดตัดจ่ายรายวันต้นทุน
  ทุน= ${c(writeOffDailyCost)}
  ขาย= ${c(writeOffDailySell)}
ตัดจ่ายสะสม
  ทุน = ${c(accumCostVal)}/${c(accumCostPct)}
  ขาย = ${c(accumSellVal)}/${c(accumSellPct)}

📌 อื่นๆ
📮ตู้เติมเงินบุญเติม = ${c(boonterm)}${stampCleanPart}`;
	}

	document.getElementById("previewFormatted").innerHTML = htmlPreview;
	document.getElementById("previewText").value = cleanText;
}

// Copy clean text to clipboard
function copyToClipboard() {
	const copyText = document.getElementById("previewText");
	copyText.classList.remove("hidden");
	copyText.select();
	copyText.setSelectionRange(0, 99999);
	document.execCommand("copy");
	copyText.classList.add("hidden");

	const toast = document.getElementById("toast");
	toast.classList.remove("translate-y-20", "opacity-0");
	setTimeout(() => {
		toast.classList.add("translate-y-20", "opacity-0");
	}, 2500);
}

// Reset all inputs to blank
function resetForm() {
	const inputs = document.querySelectorAll('input[type="text"]');
	inputs.forEach((input) => (input.value = ""));
	updateReport();
}

// Initialize on page load
window.onload = function () {
	const now = new Date();
	const yyyy = now.getFullYear();
	const mm = String(now.getMonth() + 1).padStart(2, "0");
	const dd = String(now.getDate()).padStart(2, "0");
	document.getElementById("reportDate").value = `${yyyy}-${mm}-${dd}`;
	updateReport();
};

function togglebox() {
	const box = document.getElementById("boxstamp");
	const btn = document.getElementById("togglebox");

	if (box.classList.contains("hidden")) {
		box.classList.remove("hidden");
		btn.textContent = "ซ่อน";
	} else {
		box.classList.add("hidden");
		btn.textContent = "แสดง";
	}
	updateReport(); // สั่งอัปเดตข้อความตัวอย่างทันที
}

const STORAGE_KEY = "reportHistoryList"; // ชื่อกล่องเก็บประวัติในเครื่อง

// 1. ฟังก์ชันกดบันทึก (เก็บต่อท้าย ไม่ทับของเดิม)
document.getElementById("saveHistoryBtn").addEventListener("click", function () {
	const formData = {};

	// กวาดเก็บค่าจากทุกช่องที่มี id
	document.querySelectorAll("input[id], select[id], textarea[id]").forEach((el) => {
		formData[el.id] = el.type === "checkbox" || el.type === "radio" ? el.checked : el.value;
	});

	// สร้างก้อนข้อมูลใหม่ พร้อม ID และวันเวลาที่บันทึก
	const newRecord = {
		recordId: Date.now(), // ใช้เวลาปัจจุบันเป็นรหัสอ้างอิงไม่ให้ซ้ำ
		timestamp: new Date().toLocaleString("th-TH", {
			dateStyle: "medium",
			timeStyle: "short",
		}),
		data: formData,
	};

	// ดึงประวัติเก่าออกมาก่อน (ถ้ายังไม่มี ให้สร้างเป็นลิสต์ว่าง [])
	const history = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

	// เอาข้อมูลใหม่ไปไว้บนสุด (ล่าสุดขึ้นก่อน)
	history.unshift(newRecord);

	// บันทึกกลับลงเครื่อง
	localStorage.setItem(STORAGE_KEY, JSON.stringify(history));

	alert("บันทึกเข้าประวัติเรียบร้อยครับ!");
	renderHistory(); // อัปเดตรายการประวัติบนหน้าจอทันที
});

// 2. ฟังก์ชันแสดงรายการประวัติบนหน้าเว็บ
function renderHistory() {
	const listContainer = document.getElementById("historyList");
	const history = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

	if (history.length === 0) {
		listContainer.innerHTML = '<p class="text-gray-400 text-sm">ยังไม่มีประวัติการบันทึก</p>';
		return;
	}

	// สร้างการ์ดรายการทีละอัน
	listContainer.innerHTML = history
		.map(
			(item) => `
    <div class="border p-3 rounded flex justify-between items-center bg-white shadow-sm">
      <div>
        <div class="font-semibold text-sm">บันทึกเมื่อ: ${item.timestamp}</div>
      </div>
      <div class="space-x-2">
        <button onclick="loadRecord(${item.recordId})" class="bg-blue-500 text-white text-xs px-3 py-1 rounded">
          เรียกดูข้อมูล
        </button>
        <button onclick="deleteRecord(${item.recordId})" class="bg-red-500 text-white text-xs px-3 py-1 rounded">
          ลบ
        </button>
      </div>
    </div>
  `
		)
		.join("");
}

// 3. ฟังก์ชันดึงข้อมูลเก่ากลับขึ้นมาใส่ในช่องกรอก
function loadRecord(recordId) {
	const history = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
	const target = history.find((item) => item.recordId === recordId);
	if (!target) return;

	for (const id in target.data) {
		const el = document.getElementById(id);
		if (el) {
			if (el.type === "checkbox" || el.type === "radio") {
				el.checked = target.data[id];
			} else {
				el.value = target.data[id];
			}
		}
	}
	syncO2oBathState();
	updateReport(); // เพิ่มบรรทัดนี้เพื่อให้หน้าพรีวิวอัปเดตทันทีครับ
	alert("โหลดข้อมูลวันที่ " + target.timestamp + " กลับมาแล้วครับ");
}

// 4. ฟังก์ชันลบประวัติรายการนั้นทิ้ง
function deleteRecord(recordId) {
	if (!confirm("ต้องการลบประวัติรายการนี้ใช่ไหมครับ?")) return;

	let history = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
	history = history.filter((item) => item.recordId !== recordId);
	localStorage.setItem(STORAGE_KEY, JSON.stringify(history));

	renderHistory(); // อัปเดตรายการใหม่
}

// โหลดรายการประวัติมาแสดงทันทีที่เปิดเว็บแอป
window.addEventListener("load", renderHistory);