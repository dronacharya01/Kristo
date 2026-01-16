// ================== AUTH CHECK ==================
const rawUser = localStorage.getItem("user") || localStorage.getItem("currentUser");
let user = null;
try { user = rawUser ? JSON.parse(rawUser) : null; } catch (e) { user = null; }

// normalize possible id fields
const userId = user && (user.id || user.user_id || user._id || user.employee_id);

if (!user || user.role !== "employee" || !userId) {
    alert("Please login first");
    window.location.href = "login_and_registration.html";
}

// ================== API BASE ==================
const API_BASE = (window.location.origin && window.location.origin.includes(':3001'))
  ? window.location.origin
  : 'http://localhost:3001';

// ================== DOM ELEMENTS ==================
const bookingsTableBody = document.getElementById("bookingsTableBody");
const bookingsCardContainer = document.getElementById("bookingsCardContainer");
const resultCount = document.getElementById("resultCount");
const emptyState = document.getElementById("emptyState");
const mobileEmptyState = document.getElementById("mobileEmptyState");
const loadingOverlay = document.getElementById("loadingOverlay");

// ================== GLOBAL STATE ==================
let allBookings = [];

// ================== LOGOUT ==================
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
        e.preventDefault();
        localStorage.clear();
        sessionStorage.clear();
        window.location.href = "login_and_registration.html";
    });
}

// ================== INIT ==================
document.addEventListener("DOMContentLoaded", loadBookings);

// ================== LOAD BOOKINGS ==================
async function loadBookings() {
    showLoading();
    try {
        console.log('loadBookings -> URL:', `${API_BASE}/api/bookings/user/${userId}`, 'userId:', userId);
        const res = await fetch(`${API_BASE}/api/bookings/user/${userId}`);
        if (!res.ok) {
            const txt = await res.text().catch(() => '');
            throw new Error(`Server ${res.status}: ${txt || res.statusText}`);
        }
        allBookings = await res.json();
        renderBookings();
    } catch (err) {
        console.error('loadBookings error:', err);
        allBookings = [];
        renderBookings();
    } finally {
        hideLoading();
    }
}

// ================== RENDER ==================
function renderBookings() {
    if (!resultCount) return;

    resultCount.textContent = allBookings.length;

    if (!allBookings.length) {
        if (emptyState) emptyState.classList.remove("hidden");
        if (mobileEmptyState) mobileEmptyState.classList.remove("hidden");
        if (bookingsTableBody) bookingsTableBody.innerHTML = "";
        if (bookingsCardContainer) bookingsCardContainer.innerHTML = "";
        return;
    }

    if (emptyState) emptyState.classList.add("hidden");
    if (mobileEmptyState) mobileEmptyState.classList.add("hidden");

    if (bookingsTableBody) {
        bookingsTableBody.innerHTML = allBookings.map(b => {
            const statusClass = b.status === 'APPROVED' ? 'badge-success' 
                              : b.status === 'REJECTED' ? 'badge-error'
                              : 'badge-warning';
            return `
            <tr>
                <td><strong>#${b.booking_id}</strong></td>
                <td>${b.room_name}</td>
                <td>${formatDate(b.start_time)}</td>
                <td>${formatTime(b.start_time)} - ${formatTime(b.end_time)}</td>
                <td>${b.purpose}</td>
                <td><span class="badge ${statusClass}">${b.status}</span></td>
                <td>
                    <button class="btn btn-sm btn-ghost" onclick="viewBookingDetails(${b.booking_id})">Details</button>
                </td>
            </tr>
        `}).join("");
    }

    if (bookingsCardContainer) {
        bookingsCardContainer.innerHTML = allBookings.map(b => {
            const statusClass = b.status === 'APPROVED' ? 'text-success-600' 
                              : b.status === 'REJECTED' ? 'text-error-600'
                              : 'text-accent-600';
            return `
            <div class="card">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <h3 class="font-bold">${b.room_name}</h3>
                        <p class="text-sm text-text-secondary">#${b.booking_id}</p>
                    </div>
                    <span class="badge ${statusClass}">${b.status}</span>
                </div>
                <div class="space-y-2 text-sm mb-4">
                    <p><strong>Date:</strong> ${formatDate(b.start_time)}</p>
                    <p><strong>Time:</strong> ${formatTime(b.start_time)} - ${formatTime(b.end_time)}</p>
                    <p><strong>Purpose:</strong> ${b.purpose}</p>
                    <p><strong>Attendees:</strong> ${b.attendees}</p>
                </div>
                <button class="btn btn-sm btn-primary w-full" onclick="viewBookingDetails(${b.booking_id})">View Details</button>
            </div>
        `}).join("");
    }
}

// ================== HELPERS ==================
function formatDate(d) {
    return new Date(d).toLocaleDateString();
}

function formatTime(d) {
    return new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function showLoading() {
    if (loadingOverlay) loadingOverlay.classList.remove("hidden");
}

function hideLoading() {
    if (loadingOverlay) loadingOverlay.classList.add("hidden");
}
// ================== VIEW DETAILS ==================
function viewBookingDetails(bookingId) {
    const booking = allBookings.find(b => b.booking_id === bookingId);
    if (!booking) return;
    
    alert(`Booking Details\n\nRoom: ${booking.room_name}\nDate: ${formatDate(booking.start_time)}\nTime: ${formatTime(booking.start_time)} - ${formatTime(booking.end_time)}\nPurpose: ${booking.purpose}\nAttendees: ${booking.attendees}\nStatus: ${booking.status}`);
}