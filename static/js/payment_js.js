document.addEventListener("DOMContentLoaded", () => {
  // Generate unique IDs
  const bookingId = document.getElementById('bookingId');
  const transactionId = document.getElementById('transactionId');

  if (bookingId) {
    const hiddenBookingId = document.getElementById('hiddenBookingId');
    if (hiddenBookingId) hiddenBookingId.value = bookingId.textContent;
  }

  if (transactionId) {
    const hiddenTransactionId = document.getElementById('hiddenTransactionId');
    if (hiddenTransactionId) hiddenTransactionId.value = transactionId.textContent;
  }

  // Generate QR Code on page load
  generateQRCode();

  // Form validation for card payment
  const paymentForm = document.getElementById("paymentForm");
  if (paymentForm) {
    paymentForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const fullName = paymentForm.fullName.value.trim();
      const email = paymentForm.email.value.trim();
      const cardNumber = paymentForm.cardNumber.value.trim();
      const expiryDate = paymentForm.expiryDate.value.trim();
      const cvv = paymentForm.cvv.value.trim();

      if (!fullName || !email || !cardNumber || !expiryDate || !cvv) {
        alert("Please fill in all required fields.");
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        alert("Please enter a valid email address.");
        return;
      }

      if (!/^\d{13,19}$/.test(cardNumber.replace(/\s/g, ''))) {
        alert("Please enter a valid card number (13-19 digits, numbers only).");
        return;
      }

      if (!/^(0[1-9]|1[0-2])\/([0-9]{2})$/.test(expiryDate)) {
        alert("Please enter a valid expiry date in MM/YY format (e.g., 08/27).");
        return;
      }

      if (!/^\d{3,4}$/.test(cvv)) {
        alert("Please enter a valid 3 or 4 digit CVV.");
        return;
      }

      const payBtn = paymentForm.querySelector(".pay-btn");
      if (payBtn) {
        payBtn.disabled = true;
        payBtn.textContent = "Processing...";
      }

      paymentForm.submit();
    });
  }

  // Auto-format card number
  document.addEventListener('input', (e) => {
    if (e.target.name === 'cardNumber' || e.target.id === 'cardNumber') {
      let value = e.target.value.replace(/\s/g, '').replace(/\D/g, '');
      let formattedValue = value.replace(/(.{4})/g, '$1 ').trim();
      if (formattedValue !== e.target.value) {
        e.target.value = formattedValue;
      }
    }
  });

  // Auto-format expiry date
  document.addEventListener('input', (e) => {
    if (e.target.name === 'expiryDate' || e.target.id === 'expiryDate') {
      let value = e.target.value.replace(/\D/g, '');
      if (value.length >= 2) {
        value = value.substring(0,2) + '/' + value.substring(2,4);
      }
      e.target.value = value;
    }
  });
});

// Show/Hide Payment Methods
function showPaymentMethod(method) {
  const cardPayment = document.getElementById('cardPayment');
  const qrPayment = document.getElementById('qrPayment');
  const cardTab = document.getElementById('cardTab');
  const qrTab = document.getElementById('qrTab');

  if (method === 'card') {
    if (cardPayment) cardPayment.style.display = 'block';
    if (qrPayment) qrPayment.style.display = 'none';
    if (cardTab) cardTab.classList.add('active');
    if (qrTab) qrTab.classList.remove('active');
  } else {
    if (cardPayment) cardPayment.style.display = 'none';
    if (qrPayment) qrPayment.style.display = 'block';
    if (cardTab) cardTab.classList.remove('active');
    if (qrTab) qrTab.classList.add('active');
    generateQRCode();
  }
}

// Generate QR Code
function generateQRCode() {
  const canvas = document.getElementById('qrCode');
  if (!canvas) return;

  // Show loading state
  const wrapper = canvas.parentElement;
  if (wrapper) {
    wrapper.innerHTML = '<div class="qr-loading"><div class="spinner"></div><p>Generating QR Code...</p></div>';
  }

  // Get payment details
  const amountElement = document.getElementById('amountDisplay');
  const bookingIdElement = document.getElementById('bookingId');
  const transactionIdElement = document.getElementById('transactionId');

  const amount = amountElement ? amountElement.textContent : '0';
  const bookingId = bookingIdElement ? bookingIdElement.textContent : 'BOOKING001';
  const transactionId = transactionIdElement ? transactionIdElement.textContent : 'TXN001';

  // Create UPI payment string
  const upiData = {
    pa: 'hotelease@paytm', // UPI ID (replace with your actual UPI ID)
    pn: 'HotelEase',
    tr: transactionId,
    am: amount,
    cu: 'INR',
    tn: `HotelEase Payment - ${bookingId}`
  };

  const upiString = `upi://pay?pa=${upiData.pa}&pn=${encodeURIComponent(upiData.pn)}&tr=${upiData.tr}&am=${upiData.am}&cu=${upiData.cu}&tn=${encodeURIComponent(upiData.tn)}`;

  // Restore canvas element
  setTimeout(() => {
    if (wrapper) {
      wrapper.innerHTML = '<canvas id="qrCode"></canvas><div class="qr-amount">₹' + amount + '</div>';
      const newCanvas = document.getElementById('qrCode');

      // Generate QR Code
      QRCode.toCanvas(newCanvas, upiString, {
        width: 300,
        height: 300,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        },
        margin: 2,
        errorCorrectionLevel: 'M'
      }, function (error) {
        if (error) {
          console.error('QR Code generation failed:', error);
          if (wrapper) {
            wrapper.innerHTML = '<div class="qr-error">⚠️ QR Code generation failed. Please use card payment.</div>';
          }
        } else {
          console.log('QR Code generated successfully');
        }
      });
    }
  }, 1000);
}
