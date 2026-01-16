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
const conferenceRoomSelect = document.getElementById("roomSelect");
const bookingDateInput = document.getElementById("bookingDate");
const startTimeSelect = document.getElementById("startTime");
const endTimeSelect = document.getElementById("endTime");
const meetingPurposeInput = document.getElementById("bookingPurpose");
const expectedAttendeesInput = document.getElementById("attendeeCount");
const submitBookingBtn = document.querySelector("#bookingRequestForm button[type='submit']");

const bookingsTableBody = document.getElementById("bookingsTableBody");
const bookingsCardContainer = document.getElementById("bookingsCardContainer");
const resultCount = document.getElementById("resultCount");
const emptyState = document.getElementById("emptyState");
const mobileEmptyState = document.getElementById("mobileEmptyState");
const loadingOverlay = document.getElementById("loadingOverlay");

// ================== GLOBAL STATE ==================
let allBookings = [];
let allRooms = [];

// add API base (set port to your backend port)
const API_BASE = 'http://localhost:3001';

// ================== INIT ==================
document.addEventListener("DOMContentLoaded", () => {
    loadRooms();
    loadBookings();
});

// ================== LOAD ROOMS ==================
function loadRooms() {
    // Hardcoded rooms (replace with fetch("/api/rooms") when backend is ready)
    allRooms = [
        { id: 1, name: "Training Hall" },
        { id: 2, name: "Gyan Kaksh" },
        { id: 3, name: "IS Conference Room" },
        { id: 4, name: "HR Conference Room" },
        { id: 5, name: "Community Hall" }
    ];

    conferenceRoomSelect.innerHTML = allRooms.map(r =>
        `<option value="${r.id}">${r.name}</option>`
    ).join("");

    // ================== AUTO-SELECT ROOM FROM URL ==================
    const urlParams = new URLSearchParams(window.location.search);
    const roomId = urlParams.get("roomId");
    if (roomId) {
        const exists = allRooms.some(r => r.id == roomId);
        if (exists) {
            conferenceRoomSelect.value = roomId;
        }
    }
}

// ================== SUBMIT NEW BOOKING ==================
submitBookingBtn.addEventListener("click", async (e) => {
    e.preventDefault();

    const bookingData = {
        room_id: conferenceRoomSelect.value,
        date: bookingDateInput.value,
        start_time: startTimeSelect.value,
        end_time: endTimeSelect.value,
        purpose: meetingPurposeInput.value,
        attendees: expectedAttendeesInput.value,
        user_id: userId
    };

    try {
        const res = await fetch(`${API_BASE}/api/bookings`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(bookingData)
        });

        const text = await res.text().catch(() => "");
        let parsed = null;
        try { parsed = JSON.parse(text); } catch (_) {}

        if (!res.ok) {
            console.error('Booking POST failed:', res.status, text);
            const msg = parsed && parsed.message ? parsed.message : (text || res.statusText || String(res.status));
            const short = (typeof msg === 'string' && msg.length > 300) ? msg.slice(0,300) + '... (truncated - see console)' : msg;
            alert('Failed to request booking: ' + short);
            return;
        }

        // success path: handle JSON or text
        const body = parsed || (text ? JSON.parse(text) : null);
        alert('Booking requested successfully');

        // REDIRECT to My Bookings so the newly created booking is visible
        window.location.href = 'booking_status_tracking.html';
    } catch (err) {
        console.error('Fetch error:', err);
        alert('Failed to request booking: network or CORS error (see console)');
    }
});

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

// ================== RENDER BOOKINGS ==================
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
