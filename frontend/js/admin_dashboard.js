// ------------------- DOM Elements ------------------- //
const headerUserName = document.getElementById('adminName');
const totalBookings = document.getElementById('totalCount');
const approvedBookings = document.getElementById('approvedCount');
const pendingBookings = document.getElementById('pendingCount');
const utilizationRate = document.getElementById('utilizationRate');
const bookingsTableBody = document.getElementById('bookingsTableBody');
const logoutBtn = document.getElementById('logoutBtn');
const allBookingsTab = document.getElementById('allBookingsTab');

// prefer backend origin if page served from backend; fallback to localhost:3001
const API_BASE = (window.location.origin && window.location.origin.includes(':3001'))
  ? window.location.origin
  : 'http://localhost:3001';

// ------------------- AUTH CHECK ------------------- //
function checkAuthentication() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
        localStorage.clear();
        window.location.href = '../../login_and_registration.html';
        return null;
    }
    return { id: user.id, name: user.name };
}

// ------------------- DISPLAY USER INFO ------------------- //
function displayUserInfo(user) {
    if (headerUserName) headerUserName.textContent = user.name;
}

// ------------------- FETCH ALL BOOKINGS ------------------- //
async function fetchAllBookings() {
    try {
        const res = await fetch(`${API_BASE}/api/bookings`);
        if (!res.ok) {
            const text = await res.text().catch(() => '');
            throw new Error(`Server ${res.status}: ${text || res.statusText}`);
        }
        const data = await res.json();
        return data;
    } catch (err) {
        console.error('fetchAllBookings error:', err);
        throw new Error('Failed to fetch bookings');
    }
}

// ------------------- RENDER BOOKINGS TABLE ------------------- //
function renderBookingsTable(bookings) {
    if (!bookingsTableBody) return;

    // Clear loading row
    bookingsTableBody.innerHTML = '';

    if (bookings.length === 0) {
        bookingsTableBody.innerHTML = `<tr><td colspan="8" class="text-center py-12">No bookings found</td></tr>`;
    } else {
        bookings.forEach(b => {
            const row = document.createElement('tr');
            // Add status-specific styling
            const statusClass = b.status === 'APPROVED' ? 'success' 
                              : b.status === 'REJECTED' ? 'error'
                              : 'warning';
            
            row.innerHTML = `
                <td>${b.employeeName || '—'}</td>
                <td>${b.department}</td>
                <td>${b.room || '—'}</td>
                <td>${b.dateTime}</td>
                <td>${b.purpose}</td>
                <td>${b.submittedAt ? new Date(b.submittedAt).toLocaleString('en-IN') : '—'}</td>
                <td>
                    <span class="badge badge-${statusClass}">${b.status}</span>
                </td>
                <td>
                    <div class="flex gap-2">
                        ${b.status === 'PENDING' ? `
                            <button class="btn btn-sm btn-success" onclick="approveBooking(${b.id})">Approve</button>
                            <button class="btn btn-sm btn-danger" onclick="rejectBooking(${b.id})">Reject</button>
                        ` : `
                            <span class="text-xs text-text-secondary">—</span>
                        `}
                    </div>
                </td>
            `;
            bookingsTableBody.appendChild(row);
        });
    }
}

// ------------------- DISPLAY STATS ------------------- //
function displayBookingStats(stats) {
    if (totalBookings) totalBookings.textContent = stats.total;
    if (approvedBookings) approvedBookings.textContent = stats.approved;
    if (pendingBookings) pendingBookings.textContent = stats.pending;
    if (utilizationRate) utilizationRate.textContent = stats.total > 0
        ? Math.round((stats.approved / stats.total) * 100) + '%'
        : '0%';
}

// ------------------- LOGOUT ------------------- //
if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.clear();
        sessionStorage.clear();
        window.location.href = '../pages/login_and_registration.html';
    });
}


// ------------------- ALL BOOKINGS TAB ------------------- //
if (allBookingsTab) {
    allBookingsTab.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.href = 'booking_status_tracking.html'; // adjust path if needed
    });
}

// ------------------- SET BOOKING STATUS ------------------- //
async function setBookingStatus(id, status) {
    try {
        console.log('setBookingStatus ->', id, status, 'API:', `${API_BASE}/api/bookings/${id}/status`);
        const res = await fetch(`${API_BASE}/api/bookings/${id}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });

        const text = await res.text().catch(() => '');
        let parsed = null;
        try { parsed = JSON.parse(text); } catch(_) {}

        console.log('setBookingStatus response:', res.status, parsed || text);

        if (!res.ok) {
            const msg = (parsed && parsed.message) ? parsed.message : (text || res.statusText || String(res.status));
            throw new Error(msg);
        }

        // Show success message
        alert(`Booking ${status === 'APPROVED' ? 'approved' : 'rejected'} successfully`);

        // Refresh the entire list after update
        try {
            const bookings = await fetchAllBookings();
            renderBookingsTable(bookings);
            const stats = {
                total: bookings.length,
                approved: bookings.filter(b => b.status === 'APPROVED').length,
                pending: bookings.filter(b => b.status === 'PENDING').length
            };
            displayBookingStats(stats);
        } catch (err) {
            console.error('Error refreshing bookings:', err);
            alert('Status updated, but failed to refresh list. Reload page to see changes.');
        }
    } catch (err) {
        console.error('setBookingStatus error:', err);
        alert('Failed to update booking status: ' + (err.message || err));
    }
}

// expose for inline onclick handlers
window.approveBooking = (id) => setBookingStatus(id, 'APPROVED');
window.rejectBooking = (id) => setBookingStatus(id, 'REJECTED');

// ------------------- INIT ------------------- //
window.addEventListener('DOMContentLoaded', async () => {
    const user = checkAuthentication();
    if (!user) return;

    displayUserInfo(user);

    try {
        const bookings = await fetchAllBookings();
        renderBookingsTable(bookings);
        const stats = {
            total: bookings.length,
            approved: bookings.filter(b => b.status === 'APPROVED').length,
            pending: bookings.filter(b => b.status === 'PENDING').length
        };
        displayBookingStats(stats);
    } catch (err) {
        console.error('Failed to load bookings:', err);
        bookingsTableBody.innerHTML = `<tr><td colspan="8" class="text-center py-12 text-red-500">${err.message}</td></tr>`;
    }
});


