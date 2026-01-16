console.log("✅ employee_dashboard.js loaded");

// ================== AUTH (RUN FIRST) ==================
const user = JSON.parse(localStorage.getItem("user"));

if (!user || user.role !== "employee") {
    window.location.href = "login_and_registration.html";
}

// ================== API BASE ==================
const API_BASE = (window.location.origin && window.location.origin.includes(':3001'))
  ? window.location.origin
  : 'http://localhost:3001';

// ================== DOM ELEMENTS ==================
const headerUserName = document.getElementById("headerUserName");
const welcomeUserName = document.getElementById("welcomeUserName");
const currentDate = document.getElementById("currentDate");

const totalBookings = document.getElementById("totalBookings");
const approvedBookings = document.getElementById("approvedBookings");
const pendingBookings = document.getElementById("pendingBookings");

const logoutBtn = document.getElementById("logoutBtn");

// ================== DISPLAY USER ==================
function displayUserInfo() {
    const name = user?.name || "Employee";

    if (headerUserName) headerUserName.textContent = name;
    if (welcomeUserName) welcomeUserName.textContent = name;
}

// ================== DISPLAY DATE ==================
function displayCurrentDate() {
    if (!currentDate) return;

    currentDate.textContent = new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
    });
}

// ================== FETCH STATS ==================
async function fetchBookingStats() {
    try {
        const res = await fetch(`${API_BASE}/api/bookings/user/${user.id}`);

        if (!res.ok) throw new Error("Failed to fetch bookings");

        const bookings = await res.json();

        return {
            total: bookings.length,
            approved: bookings.filter(b => b.status === "APPROVED").length,
            pending: bookings.filter(b => b.status === "PENDING").length,
            rejected: bookings.filter(b => b.status === "REJECTED").length,
            bookings: bookings
        };

    } catch (err) {
        console.error("Stats fetch error:", err);
        return { total: 0, approved: 0, pending: 0, rejected: 0, bookings: [] };
    }
}

// ================== DISPLAY STATS ==================
function displayBookingStats(stats) {
    if (totalBookings) totalBookings.textContent = stats.total;
    if (approvedBookings) approvedBookings.textContent = stats.approved;
    if (pendingBookings) pendingBookings.textContent = stats.pending;
}

// ================== DISPLAY BOOKING RESPONSES ==================
function displayBookingResponses(stats) {
    const bookingResponsesSection = document.getElementById('bookingResponsesSection');
    const bookingResponsesContainer = document.getElementById('bookingResponsesContainer');
    
    if (!bookingResponsesSection || !bookingResponsesContainer) return;

    // Filter bookings that have a response (approved or rejected)
    const respondedBookings = (stats.bookings || []).filter(b => 
        b.status === 'APPROVED' || b.status === 'REJECTED'
    );

    if (respondedBookings.length === 0) {
        bookingResponsesSection.style.display = 'none';
        return;
    }

    bookingResponsesSection.style.display = 'block';
    
    bookingResponsesContainer.innerHTML = respondedBookings.map(b => {
        const isApproved = b.status === 'APPROVED';
        const bgColor = isApproved ? 'bg-success-50' : 'bg-error-50';
        const badgeColor = isApproved ? 'badge-success' : 'badge-error';
        const icon = isApproved ? '✓' : '✕';
        
        return `
            <div class="card ${bgColor} border-l-4 ${isApproved ? 'border-success-600' : 'border-error-600'}">
                <div class="flex items-start justify-between mb-3">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-full ${isApproved ? 'bg-success-100' : 'bg-error-100'} flex items-center justify-center text-lg font-bold ${isApproved ? 'text-success-600' : 'text-error-600'}">
                            ${icon}
                        </div>
                        <div>
                            <h4 class="font-semibold text-text-primary">${b.room_name}</h4>
                            <p class="text-xs text-text-secondary">Booking #${b.booking_id}</p>
                        </div>
                    </div>
                    <span class="badge ${badgeColor}">${b.status}</span>
                </div>
                <div class="space-y-2 text-sm mb-4">
                    <p><strong>Date:</strong> ${new Date(b.start_time).toLocaleDateString('en-IN')}</p>
                    <p><strong>Time:</strong> ${new Date(b.start_time).toLocaleTimeString('en-IN', {hour: '2-digit', minute: '2-digit'})} - ${new Date(b.end_time).toLocaleTimeString('en-IN', {hour: '2-digit', minute: '2-digit'})}</p>
                    <p><strong>Purpose:</strong> ${b.purpose}</p>
                </div>
                <div class="flex gap-2">
                    <a href="booking_status_tracking.html" class="btn btn-sm btn-primary flex-1">View All Bookings</a>
                </div>
            </div>
        `;
    }).join('');
}

// ================== LOGOUT ==================
if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
        e.preventDefault();
        localStorage.clear();
        sessionStorage.clear();
        window.location.href = "login_and_registration.html";
    });
}

// ================== INIT ==================
document.addEventListener("DOMContentLoaded", async () => {
    // show defaults instantly
    displayBookingStats({ total: 0, approved: 0, pending: 0 });

    displayUserInfo();
    displayCurrentDate();

    const stats = await fetchBookingStats();
    displayBookingStats(stats);
    displayBookingResponses(stats);
});
