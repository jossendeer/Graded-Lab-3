// Jossen Deer (2001616)
// Web Programming UM2
// Graded Lab #3 - Rent Receipt Page - https://jossendeer.github.io/Graded-Lab-3/

const { jsPDF } = window.jspdf;

const generateBtn = document.getElementById('generateBtn');
const printBtn = document.getElementById('printBtn');
const downloadBtn = document.getElementById('downloadBtn');
const clearAllBtn = document.getElementById('clearAllBtn');
const receiptDisplay = document.getElementById('receiptDisplay');
const receiptContent = document.getElementById('receiptContent');
const historyList = document.getElementById('historyList');

let receiptHistory = JSON.parse(localStorage.getItem('receiptHistory')) || [];

// Helper: Generate 5-digit random ID
function generateReceiptID() {
  return Math.floor(10000 + Math.random() * 90000);
}

// Helper: Format date accurately (avoids timezone offset)
// Returns: "Oct 15, 2025" style format
function formatDateInput(dateStr) {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

// Render all saved receipts (History Section)
function renderHistory() {
  historyList.innerHTML = '';

  if (receiptHistory.length === 0) {
    historyList.innerHTML = '<p>No receipts found.</p>';
    return;
  }

  receiptHistory.forEach((r) => {
    const card = document.createElement('div');
    card.classList.add('history-card');

    card.innerHTML = `
      <div class="history-info">
        <p><strong>Receipt ID:</strong> ${r.id}</p>
        <p><strong>Tenant:</strong> ${r.tenantName}</p>
        <p><strong>Payment Date:</strong> ${formatDateInput(r.paymentDate)}</p>
        <p><strong>Amount:</strong> JMD $${parseFloat(r.rentAmount).toFixed(2)}</p>
      </div>
      <button class="delete-btn" data-id="${r.id}">Delete</button>
    `;

    // Delete individual receipt
    card.querySelector('.delete-btn').addEventListener('click', () => {
      receiptHistory = receiptHistory.filter(item => item.id !== r.id);
      localStorage.setItem('receiptHistory', JSON.stringify(receiptHistory));
      renderHistory();
    });

    historyList.appendChild(card);
  });
}

// Generate and save new receipt
generateBtn.addEventListener('click', () => {
  const tenantName = document.getElementById('tenantName').value.trim();
  const phoneNumber = document.getElementById('phoneNumber').value.trim();
  const propertyAddress = document.getElementById('propertyAddress').value.trim();
  const rentAmount = document.getElementById('rentAmount').value.trim();
  const rentFrom = document.getElementById('rentFrom').value;
  const rentTo = document.getElementById('rentTo').value;
  const paymentDate = document.getElementById('paymentDate').value;
  const paymentMethod = document.getElementById('paymentMethod').value;
  const landlordName = document.getElementById('landlordName').value.trim();

  if (!tenantName || !phoneNumber || !propertyAddress || !rentAmount || !rentFrom || !rentTo || !paymentDate || !paymentMethod || !landlordName) {
    alert("Please fill out all fields before generating the receipt.");
    return;
  }

  const receiptID = generateReceiptID();

  // Populate main receipt display
  document.getElementById('rReceiptID').textContent = receiptID;
  document.getElementById('rTenantName').textContent = tenantName;
  document.getElementById('rPhoneNumber').textContent = phoneNumber;
  document.getElementById('rPropertyAddress').textContent = propertyAddress;
  document.getElementById('rRentAmount').textContent = `JMD $${parseFloat(rentAmount).toFixed(2)}`;
  document.getElementById('rRentPeriod').textContent = `${formatDateInput(rentFrom)} to ${formatDateInput(rentTo)}`;
  document.getElementById('rPaymentDate').textContent = formatDateInput(paymentDate);
  document.getElementById('rPaymentMethod').textContent = paymentMethod;
  document.getElementById('rLandlordName').textContent = landlordName;

  receiptDisplay.classList.remove('hidden');
  receiptDisplay.scrollIntoView({ behavior: "smooth" });

  // Create receipt object
  const receipt = {
    id: receiptID,
    tenantName,
    phoneNumber,
    propertyAddress,
    rentAmount,
    rentFrom,
    rentTo,
    paymentDate,
    paymentMethod,
    landlordName
  };

  // Add to history and save
  receiptHistory.push(receipt);
  localStorage.setItem('receiptHistory', JSON.stringify(receiptHistory));
  renderHistory();
});

// Print Receipt
printBtn.addEventListener('click', () => {
  if (receiptDisplay.classList.contains('hidden')) {
    alert("Please generate a receipt first.");
  } else {
    window.print();
  }
});

// Download Receipt as PDF
downloadBtn.addEventListener('click', async () => {
  if (receiptDisplay.classList.contains('hidden')) {
    alert("Please generate a receipt first.");
    return;
  }

  const canvas = await html2canvas(receiptContent);
  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF("p", "pt", "a4");
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
  pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
  pdf.save("Rent_Receipt.pdf");
});

// Clear All History
clearAllBtn.addEventListener('click', () => {
  if (confirm("Are you sure you want to delete all receipts?")) {
    localStorage.removeItem('receiptHistory');
    receiptHistory = [];
    renderHistory();
  }
});

// Load history on page load
window.addEventListener('DOMContentLoaded', renderHistory);
