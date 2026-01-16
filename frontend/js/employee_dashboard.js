console.log("✅ employee_dashboard.js loaded");


// ================== AUTH (RUN FIRST) ==================
const user = JSON.parse(localStorage.getItem("user"));

if (!user || user.role !== "employee") {
    window.location.href = "login_and_registration.html";
}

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
        const res = await fetch(`/api/bookings/user/${user.id}`);

        if (!res.ok) throw new Error("Failed to fetch bookings");

        const bookings = await res.json();

        return {
            total: bookings.length,
            approved: bookings.filter(b => b.status === "APPROVED").length,
            pending: bookings.filter(b => b.status === "PENDING").length
        };

    } catch (err) {
        console.error("Stats fetch error:", err);
        return { total: 0, approved: 0, pending: 0 };
    }
}

// ================== DISPLAY STATS ==================
function displayBookingStats(stats) {
    if (totalBookings) totalBookings.textContent = stats.total;
    if (approvedBookings) approvedBookings.textContent = stats.approved;
    if (pendingBookings) pendingBookings.textContent = stats.pending;
}

// ================== LOGOUT ==================
if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("user");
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
});
