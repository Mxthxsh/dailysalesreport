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

// Update both rich preview (with red missing tags) and clean copy text อัปเดตทั้งข้อความแสดงตัวอย่างแบบสมบูรณ์ (ที่มีแท็กสีแดงแสดงว่าขาดหาย) และข้อความต้นฉบับให้เรียบร้อย
function updateReport() {
	const dateStr = getFormattedThaiDate();
	const getVal = (id) => document.getElementById(id).value.trim();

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

	// เช็กว่ากล่องแสตมป์เปิดแสดงอยู่หรือไม่
	const isStampVisible = !document.getElementById("boxstamp").classList.contains("hidden");

	const stampHtmlPart = isStampVisible
		? `\n\t\nยอดแจกแสตมป์ประจำวัน\n\t1 = ${f(stamp1)}\n\t3 = ${f(stamp3)}\n\tM = ${f(stampM)}`
		: "";
	const stampCleanPart = isStampVisible
		? `\n\nยอดแจกแสตมป์ประจำวัน\n  1 = ${c(stamp1)}\n  3 = ${c(stamp3)}\n  M = ${c(stampM)}`
		: "";

	// HTML Preview with Red Highlights
	const htmlPreview = ` 05610 สาขา บางมะเดื่อ 🤩
${dateStr}  ผลัด สิ้นวัน
ยอดขาย= ${f(sales)}
🍇ลูกค้า= ${f(customers)}
🍒ต่อหัว= ${f(perHead)}
🍭TMw= ${f(tmw)}%
🧋AllCafe= ${f(allCafeQty)}/${f(allCafeSales)}
🍪Pma60 = ${f(pma60Qty)}/${f(pma60Sales)}
🥐Pma62= ${f(pma62Qty)}/${f(pma62Sales)}
🛵7-Delivery = ${f(delivQty)}/${f(delivSales)}
All Online = ${f(o2oQty)}/${f(o2oBath)}
ตู้เติมเงินบุญเติม = ${f(boonterm)}

ตัดจ่ายรายวัน
	ทุน = ${f(writeOffDailyCost)}
	ขาย = ${f(writeOffDailySell)}
ตัดจ่ายสะสม
	ทุน = ${f(accumCostVal)}/${f(accumCostPct)}
	ขาย = ${f(accumSellVal)}/${f(accumSellPct)}${stampHtmlPart}`;

	// Clean Plain Text for Clipboard (ลบเว้นวรรคหน้าบรรทัดออกให้ด้วยครับ)
	const cleanText = `05610บางมะเดื่อ🤩
			${dateStr} ผลัดสิ้นวัน
			ยอดขาย= ${c(sales)}
			🍇ลูกค้า= ${c(customers)}
			🍒ต่อหัว= ${c(perHead)}
			🍭TMW= ${c(tmw)}%
			🧋AllCafe= ${c(allCafeQty)}/${c(allCafeSales)}
			🍪Pma60 = ${c(pma60Qty)}/${c(pma60Sales)}
			🥐🍞Pma62= ${c(pma62Qty)}/${c(pma62Sales)}
			🛵7-Delivery = ${c(delivQty)}/${c(delivSales)}
			All Online = ${c(o2oQty)}/${c(o2oBath)}
			ตู้เติมเงินบุญเติม = ${c(boonterm)}

			ยอดตัดจ่ายรายวันต้นทุน
			  ทุน= ${c(writeOffDailyCost)}
			  ขาย= ${c(writeOffDailySell)}
			ตัดจ่ายสะสม
			  ทุน = ${c(accumCostVal)}/${c(accumCostPct)}
			  ขาย = ${c(accumSellVal)}/${c(accumSellPct)}${stampCleanPart}`;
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
// 1. ฟังก์ชันบันทึกทุกช่องในหน้าเว็บ
document.getElementById("saveBtn").addEventListener("click", function () {
	const allData = {}; // สร้างกล่องเปล่าไว้เก็บข้อมูลทุกช่อง

	// กวาดหา input, select, textarea ทั้งหมดที่มี id
	document.querySelectorAll("input[id], select[id], textarea[id]").forEach((el) => {
		if (el.type === "checkbox" || el.type === "radio") {
			allData[el.id] = el.checked; // ถ้าเป็นช่องติ๊กถูก ให้จำว่าติ๊กหรือไม่ติ๊ก
		} else {
			allData[el.id] = el.value; // ถ้าเป็นช่องพิมพ์/ตัวเลือก ให้จำค่าที่กรอก
		}
	});

	// บันทึกทั้งหมดลงเครื่อง
	localStorage.setItem("fullReportData", JSON.stringify(allData));
	alert("บันทึกข้อมูลทั้งหมดเรียบร้อยครับ!");
});

// 2. โหลดข้อมูลทั้งหมดกลับมาใส่ทุกช่องเมื่อเปิดหน้าเว็บ
window.addEventListener("load", function () {
	const saved = localStorage.getItem("fullReportData");
	if (!saved) return;

	const allData = JSON.parse(saved);

	// วนลูปเอาค่าที่เซฟไว้ กลับไปใส่คืนทีละช่องตาม id
	for (const id in allData) {
		const el = document.getElementById(id);
		if (el) {
			if (el.type === "checkbox" || el.type === "radio") {
				el.checked = allData[id];
			} else {
				el.value = allData[id];
			}
		}
	}
});
