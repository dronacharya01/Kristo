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

// ================== DOM ELEMENTS ==================
const bookingsTableBody = document.getElementById("bookingsTableBody");
const bookingsCardContainer = document.getElementById("bookingsCardContainer");
const resultCount = document.getElementById("resultCount");
const emptyState = document.getElementById("emptyState");
const mobileEmptyState = document.getElementById("mobileEmptyState");
const loadingOverlay = document.getElementById("loadingOverlay");

// ================== GLOBAL STATE ==================
let allBookings = [];

const API_BASE = 'http://localhost:3001';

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
        bookingsTableBody.innerHTML = allBookings.map(b => `
            <tr>
                <td>${b.booking_id}</td>
                <td>${b.room_name}</td>
                <td>${formatDate(b.start_time)}</td>
                <td>${formatTime(b.start_time)} - ${formatTime(b.end_time)}</td>
                <td>${b.purpose}</td>
                <td>${b.attendees}</td>
                <td>${b.status}</td>
            </tr>
        `).join("");
    }

    if (bookingsCardContainer) {
        bookingsCardContainer.innerHTML = allBookings.map(b => `
            <div class="card">
                <h3>${b.room_name}</h3>
                <p>${formatDate(b.start_time)}</p>
                <p>${formatTime(b.start_time)} - ${formatTime(b.end_time)}</p>
                <p>Status: ${b.status}</p>
            </div>
        `).join("");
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
