// Global functions and variables
const API_ROOT = window.location.origin && window.location.origin !== 'null'
  ? window.location.origin
  : 'http://localhost:5000';
const API_URL = `${API_ROOT}/api`;

const formatCurrency = (value) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
}).format(Number(value || 0));

function apiFetch(path, options = {}) {
  const url = path.startsWith('http') ? path : `${API_URL}${path}`;
  return fetch(url, {
    credentials: 'include',
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {}),
    },
  });
}

// Check auth status
const checkAuth = () => {
  const userStr = localStorage.getItem('user');
  if (userStr) {
    try {
      const user = JSON.parse(userStr);
      updateNavbar(user);
      return user;
    } catch (error) {
      localStorage.removeItem('user');
    }
  }
  updateNavbar(null);
  return null;
};

const updateNavbar = (user) => {
  const authLinks = document.getElementById('auth-links');
  if (!authLinks) return;

  if (user) {
    let dashboardLink = user.role === 'admin' ? '/admin.html' : '/dashboard.html';
    authLinks.innerHTML = `
      <li class="nav-item">
        <a class="nav-link" href="${dashboardLink}">Dashboard</a>
      </li>
      <li class="nav-item">
        <a class="nav-link" href="#" id="logout-btn">Logout (${user.name})</a>
      </li>
    `;
    
    // Attach logout event
    document.getElementById('logout-btn').addEventListener('click', async (e) => {
      e.preventDefault();
      try {
        await apiFetch('/auth/logout', { method: 'POST' });
        localStorage.removeItem('user');
        window.location.href = '/login.html';
      } catch (err) {
        console.error(err);
      }
    });
  } else {
    authLinks.innerHTML = `
      <li class="nav-item">
        <a class="nav-link" href="/login.html">Login</a>
      </li>
      <li class="nav-item">
        <a class="nav-link" href="/register.html">Register</a>
      </li>
    `;
  }
};

const showToast = (message, type = 'success') => {
  const toastContainer = document.getElementById('toast-container');
  if (!toastContainer) return;
  
  const toastId = 'toast-' + Date.now();
  const bgClass = type === 'success' ? 'bg-success' : 'bg-danger';
  
  const toastHTML = `
    <div id="${toastId}" class="toast align-items-center text-white ${bgClass} border-0" role="alert" aria-live="assertive" aria-atomic="true">
      <div class="d-flex">
        <div class="toast-body">
          ${message}
        </div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>
    </div>
  `;
  
  toastContainer.insertAdjacentHTML('beforeend', toastHTML);
  const toastElement = document.getElementById(toastId);
  const toast = new bootstrap.Toast(toastElement);
  toast.show();
  
  setTimeout(() => {
    toastElement.remove();
  }, 5000);
};

// Format countdown
const formatTime = (endTime) => {
  const total = Date.parse(endTime) - Date.parse(new Date());
  if (total <= 0) return 'Ended';
  
  const seconds = Math.floor((total / 1000) % 60);
  const minutes = Math.floor((total / 1000 / 60) % 60);
  const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
  const days = Math.floor(total / (1000 * 60 * 60 * 24));
  
  return `${days}d ${hours}h ${minutes}m ${seconds}s`;
};

// Theme Toggle
const initThemeToggle = () => {
  const btnHTML = `
    <button id="theme-toggle" class="btn btn-primary" title="Toggle theme" aria-label="Toggle theme">
      <span id="theme-icon">Aa</span>
    </button>
  `;
  document.body.insertAdjacentHTML('beforeend', btnHTML);

  const toggleBtn = document.getElementById('theme-toggle');
  
  const currentTheme = localStorage.getItem('theme') || 'day';
  if (currentTheme === 'night' || currentTheme === 'light') {
    document.body.classList.add('dark-mode');
  }

  toggleBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'night' : 'day');
  });
};

document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  initThemeToggle();
});
