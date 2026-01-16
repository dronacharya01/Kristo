// ================= DOM ELEMENTS ================= //
// Tabs
const loginTab = document.getElementById('loginTab');
const registerTab = document.getElementById('registerTab');

// Forms
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

// Login inputs
const loginEmail = document.getElementById('loginEmail');
const loginPassword = document.getElementById('loginPassword');
const loginRole = document.getElementById('loginRole');
const toggleLoginPassword = document.getElementById('toggleLoginPassword');

// Register inputs
const registerName = document.getElementById('registerName');
const registerEmail = document.getElementById('registerEmail');
const registerDepartment = document.getElementById('registerDepartment');
const registerPassword = document.getElementById('registerPassword');
const registerRole = document.getElementById('registerRole');
const agreementCheckbox = document.getElementById('agreementCheckbox');
const toggleRegisterPassword = document.getElementById('toggleRegisterPassword');

// prefer backend origin if served from backend, fallback to localhost:3001
const API_BASE = (window.location.origin && window.location.origin.includes(':3001'))
  ? window.location.origin
  : 'http://localhost:3001';

// ================= TAB SWITCHING ================= //
loginTab.addEventListener('click', () => {
    loginTab.classList.add('bg-primary','text-white');
    registerTab.classList.remove('bg-primary','text-white');
    loginForm.classList.remove('hidden');
    registerForm.classList.add('hidden');
});

registerTab.addEventListener('click', () => {
    registerTab.classList.add('bg-primary','text-white');
    loginTab.classList.remove('bg-primary','text-white');
    registerForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
});

// ================= PASSWORD TOGGLE ================= //
toggleLoginPassword.addEventListener('click', () => {
    togglePassword(loginPassword, toggleLoginPassword);
});

toggleRegisterPassword.addEventListener('click', () => {
    togglePassword(registerPassword, toggleRegisterPassword);
});

function togglePassword(input, btn) {
    const isHidden = input.type === 'password';
    input.type = isHidden ? 'text' : 'password';
    btn.textContent = isHidden ? '🙈' : '👁️';
}

// ================= LOGIN ================= //
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = loginEmail.value.trim();
    const password = loginPassword.value.trim();
    const role = loginRole.value;

    if (!email || !password || !role) {
        alert('All fields are required');
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/api/auth/login`, {
            method: 'POST',
            credentials: 'include', // include session cookie
            headers: {'Content-Type':'application/json'},
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.message || 'Login failed');
            return;
        }

        // Save user info (backend returns session user)
        localStorage.setItem('user', JSON.stringify(data.user || data));

        // Redirect based on role
        if (data.user && data.user.role === 'admin') {
            window.location.replace('pages/admin_dashboard.html');
        } else {
            window.location.replace('pages/employee_dashboard.html');
        }

    } catch(err) {
        console.error(err);
        alert('Server error during login');
    }
});

// ================= REGISTER ================= //
registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = registerName.value.trim();
    const email = registerEmail.value.trim();
    const dept_code = registerDepartment.value.trim();
    const password = registerPassword.value.trim();
    const role = registerRole.value.toLowerCase();
    const agreement = agreementCheckbox.checked;

    if (!name || !email || !dept_code || !password || !role || !agreement) {
        alert('All fields are required');
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/api/auth/register`, {
            method: 'POST',
            credentials: 'include',
            headers: {'Content-Type':'application/json'},
            body: JSON.stringify({ name, email, password, dept_code, role })
        });

        const data = await res.json();
        if (!res.ok) {
            console.error('register failed response:', data);
            // show server-provided detail when present (debug only)
            alert(data.detail ? ('Server error: ' + data.detail) : (data.message || 'Registration failed'));
            return;
        }

        alert('Registration successful! Please login.');
        loginTab.click();

    } catch(err) {
        console.error(err);
        alert('Server error during registration');
    }
});

// ================= AUTO REDIRECT ================= //
window.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || !user.role) return;

    if (window.location.href.includes('login_and_registration.html')) {
        if (user.role === 'admin') window.location.replace('admin_dashboard.html');
        else if (user.role === 'employee') window.location.replace('employee_dashboard.html');
    }
});
