// Check if already logged in
document.addEventListener('DOMContentLoaded', async () => {
    try {
        const res = await fetch('/api/auth/status');
        const data = await res.json();
        if (data.authenticated) {
            window.location.href = '/dashboard';
        }
    } catch (error) {
        console.error('Error checking auth status:', error);
    }
});

// UI Tab switching
function switchTab(tabId) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
    
    document.getElementById(`tab-${tabId}`).classList.add('active');
    document.getElementById(`${tabId}-form`).classList.add('active');
    
    // Clear messages
    document.getElementById('login-error').textContent = '';
    document.getElementById('reg-msg').textContent = '';
}

// Login
document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    const errorEl = document.getElementById('login-error');

    try {
        const res = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        const data = await res.json();
        
        if (res.ok) {
            window.location.href = '/dashboard';
        } else {
            errorEl.textContent = data.error || 'Login failed';
        }
    } catch (error) {
        errorEl.textContent = 'Network error. Please try again later.';
    }
});

// Registration
document.getElementById('register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('reg-username').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    const msgEl = document.getElementById('reg-msg');

    try {
        const res = await fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password })
        });
        
        const data = await res.json();
        
        if (res.ok) {
            msgEl.style.color = 'var(--secondary-color)';
            msgEl.textContent = 'Registration successful! Please login.';
            document.getElementById('register-form').reset();
            setTimeout(() => switchTab('login'), 2000);
        } else {
            msgEl.style.color = 'var(--danger-color)';
            msgEl.textContent = data.error || 'Registration failed';
        }
    } catch (error) {
        msgEl.style.color = 'var(--danger-color)';
        msgEl.textContent = 'Network error. Please try again later.';
    }
});
