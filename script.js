// Mock data for events
const events = {
    shows: [
        { name: 'Magic Show Extravaganza', price: 0 },
        { name: 'Comedy Night Live', price: 25 },
        { name: 'Rock Concert', price: 50 }
    ],
    cultural: [
        { name: 'Traditional Dance Festival', price: 0 },
        { name: 'Art Exhibition', price: 15 },
        { name: 'Cultural Workshop', price: 30 }
    ],
    conferences: [
        { name: 'Tech Conference 2024', price: 100 },
        { name: 'Business Summit', price: 75 },
        { name: 'Free Webinar', price: 0 }
    ]
};

// Bookings storage (localStorage for offline)
let bookings = JSON.parse(localStorage.getItem('bookevent_bookings')) || [];

// DOM elements
const welcomeBtn = document.getElementById('welcome-btn');
const sections = document.querySelectorAll('.section');
const editScreen = document.getElementById('edit-screen');
const bookingScreen = document.getElementById('booking-screen');
const homeScreen = document.getElementById('home-screen');
const successScreen = document.getElementById('success-screen');
const dashboardScreen = document.getElementById('dashboard-screen');
const bookingForm = document.getElementById('booking-form');
const editForm = document.getElementById('edit-form');
const backBtn = document.getElementById('back-btn');
const editBackBtn = document.getElementById('edit-back-btn');
const cancelEditBtn = document.getElementById('cancel-edit-btn');
const eventSelect = document.getElementById('event-select');
const eventNameInput = document.getElementById('event-name');
const currentCategory = {};
let currentSelectedEvent = null;
let currentEditId = null;
let editForm, editBackBtn, cancelEditBtn;

// Screen navigation
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

function goHome() {
    showScreen('home-screen');
}

function goToDashboard() {
    showScreen('dashboard-screen');
    renderBookings();
}

// Welcome animation
welcomeBtn.addEventListener('click', () => {
    welcomeBtn.style.animation = 'none';
    setTimeout(() => {
        welcomeBtn.textContent = '🎉 Welcome!';
        welcomeBtn.style.background = 'linear-gradient(45deg, #4ECDC4, #44A08D)';
    }, 500);
});

// Category selection
sections.forEach(section => {
    section.addEventListener('click', () => {
        const category = section.dataset.category;
        currentCategory.events = events[category];
        currentCategory.categoryName = section.querySelector('h2').textContent;
        document.getElementById('booking-title').textContent = currentCategory.categoryName;
        
        // Populate dropdown
        eventSelect.innerHTML = '<option value="">Select an event...</option>';
        currentCategory.events.forEach((ev, index) => {
            eventSelect.innerHTML += `<option value="${index}" data-price="${ev.price}">${ev.name} (${ev.price === 0 ? 'Free' : ev.price + ' FCFA'})</option>`;
        });
        
        eventNameInput.value = '';
        document.getElementById('payment-options').innerHTML = '';
        showScreen('booking-screen');
    });
});

function updateEventDetails() {
    const selectedIndex = eventSelect.value;
    if (selectedIndex !== '' && currentCategory.events) {
        currentSelectedEvent = currentCategory.events[selectedIndex];
        eventNameInput.value = currentSelectedEvent.name;
        setupPayment(currentSelectedEvent.price);
    }
}

function setupPayment(price) {
    const paymentSection = document.getElementById('payment-options');
    const className = price === 0 ? 'free-event' : '';
    paymentSection.innerHTML = price === 0 
        ? '<p class="free-event">Free Event - No Payment Required</p>'
        : `
            <button type="button" onclick="selectPayment('orange')">Orange Money</button>
            <button type="button" onclick="selectPayment('moov')">Moov Africa</button>
        `;
    if (price === 0) paymentSection.classList.add('free-event');
}

function selectPayment(provider) {
    // Mock payment redirect
    const paymentUrl = provider === 'orange' ? 'https://orange-money.com/pay?mock=true' : 'https://moov-africa.com/pay?mock=true';
    window.open(paymentUrl, '_blank');
    console.log(`Redirecting to ${provider} payment... (Mock)`);
}

// Booking form
bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(bookingForm);
    const booking = {
        id: Date.now(),
        eventName: document.getElementById('event-name').value,
        category: currentCategory.categoryName,
        firstName: document.getElementById('first-name').value,
        lastName: document.getElementById('last-name').value,
        phone: document.getElementById('phone').value,
        eventDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
        qrData: `BookEvent:${Date.now()}`,
        rating: null
    };
    
    bookings.unshift(booking);
    localStorage.setItem('bookevent_bookings', JSON.stringify(bookings));
    
    // Generate QR
    document.getElementById('ticket-details').textContent = `Event: ${booking.eventName}\\nName: ${booking.firstName} ${booking.lastName}\\nPhone: ${booking.phone}`;
    QRCode.toCanvas(document.getElementById('qr-code'), booking.qrData, { width: 250 }, (err) => {
        if (err) console.error(err);
    });
    
    showScreen('success-screen');
    
    // Mock notification
    setTimeout(() => {
        alert('📱 Push Notification: Reminder set! 3 days before event.');
    }, 1000);
});

// Back button
backBtn.addEventListener('click', goHome);

// Edit screen elements (lazy load)
let editForm, editBackBtn, cancelEditBtn;

// Dashboard
function renderBookings() {
    const list = document.getElementById('bookings-list');
    if (bookings.length === 0) {
        list.innerHTML = '<p>No bookings yet. Book your first event!</p>';
        return;
    }
    
    list.innerHTML = bookings.map(booking => {
        const eventStart = new Date(booking.eventDate);
        const now = new Date();
        const hoursLeft = (eventStart - now) / (1000 * 60 * 60);
        const canEditCancel = hoursLeft >= 48;
        
        return `
            <div class="booking-item">
                <div>
                    <h3>${booking.eventName}</h3>
                    <p>${booking.firstName} ${booking.lastName} | ${booking.phone}</p>
                    <p>Starts: ${eventStart.toLocaleDateString()}</p>
                    ${!canEditCancel ? '<p style="color: red;">Cannot edit/cancel (less than 48h)</p>' : ''}
                </div>
                <div class="booking-actions">
                    ${booking.rating ? `<span>★${booking.rating}</span>` : ''}
                    <button class="btn btn-edit" ${!canEditCancel ? 'disabled' : `onclick="editBooking(${booking.id})"`}>Edit</button>
                    <button class="btn btn-cancel" ${!canEditCancel ? 'disabled' : `onclick="cancelBooking(${booking.id})"`}>Cancel</button>
                </div>
            </div>
        `;
    }).join('');
}

function editBooking(id) {
    const booking = bookings.find(b => b.id === id);
    if (booking) {
        currentEditId = id;
        document.getElementById('edit-event-name').value = booking.eventName;
        document.getElementById('edit-first-name').value = booking.firstName;
        document.getElementById('edit-last-name').value = booking.lastName;
        document.getElementById('edit-phone').value = booking.phone;
        showScreen('edit-screen');
    }
}

function showRecap(booking) {
    document.getElementById('recap-details').innerHTML = `
        <strong>Événement:</strong> ${booking.eventName}<br>
        <strong>Nom:</strong> ${booking.firstName} ${booking.lastName}<br>
        <strong>Téléphone:</strong> ${booking.phone}<br>
        <strong>Date:</strong> ${booking.eventDate.toLocaleDateString('fr-FR')}<br>
    `;
    QRCode.toCanvas(document.getElementById('qr-code'), booking.qrData, { width: 250 }, (err) => {
        if (err) console.error(err);
    });
    showScreen('success-screen');
}

// Edit form logic
function initEditForm() {
    editForm = document.getElementById('edit-form');
    editBackBtn = document.getElementById('edit-back-btn');
    cancelEditBtn = document.getElementById('cancel-edit-btn');
    
    editForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!document.getElementById('edit-first-name').value || !document.getElementById('edit-last-name').value || !document.getElementById('edit-phone').value) {
            alert('Veuillez remplir tous les champs !');
            return;
        }
        const bookingIndex = bookings.findIndex(b => b.id === currentEditId);
        if (bookingIndex !== -1) {
            bookings[bookingIndex].firstName = document.getElementById('edit-first-name').value;
            bookings[bookingIndex].lastName = document.getElementById('edit-last-name').value;
            bookings[bookingIndex].phone = document.getElementById('edit-phone').value;
            localStorage.setItem('bookevent_bookings', JSON.stringify(bookings));
            alert('Réservation modifiée !');
            goToDashboard();
        }
    });
    
    editBackBtn.addEventListener('click', goToDashboard);
    cancelEditBtn.addEventListener('click', goToDashboard);
}

function cancelBooking(id) {
    if (confirm('Cancel this booking?')) {
        bookings = bookings.filter(b => b.id !== id);
        localStorage.setItem('bookevent_bookings', JSON.stringify(bookings));
        renderBookings();
    }
}

// Rating system
const ratingModal = document.getElementById('rating-modal');
const stars = document.querySelectorAll('.star');
const submitRating = document.getElementById('submit-rating');

stars.forEach(star => {
    star.addEventListener('click', () => {
        const rating = star.dataset.rating;
        stars.forEach(s => s.classList.remove('active'));
        for (let i = 0; i < rating; i++) {
            stars[i].classList.add('active');
        }
        submitRating.dataset.rating = rating;
    });
});

submitRating.addEventListener('click', () => {
    // Attach to latest booking
    if (bookings[0]) {
        bookings[0].rating = submitRating.dataset.rating;
        localStorage.setItem('bookevent_bookings', JSON.stringify(bookings));
        renderBookings();
    }
    ratingModal.classList.remove('active');
});

// Show rating after event (mock: after 1 day)
setTimeout(() => {
    if (bookings[0] && !bookings[0].rating) {
        ratingModal.classList.add('active');
    }
}, 5000); // Demo after 5s

// Offline support
window.addEventListener('online', () => console.log('Back online - sync if needed'));
window.addEventListener('offline', () => console.log('Offline mode - using local data'));

// PWA Service Worker
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js')
    .then(reg => console.log('SW registered', reg))
    .catch(err => console.log('SW failed', err));
}

// Notification permission & mock reminders
function sendNotification(title, body) {
  if (Notification.permission === 'granted') {
    new Notification(title, { body, icon: 'Logo.png' });
  }
}

if (Notification.permission === 'default') {
  Notification.requestPermission();
}

// Initial load
renderBookings();
