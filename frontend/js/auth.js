document.addEventListener('DOMContentLoaded', () => {
  const registerForm = document.getElementById('register-form');
  const loginForm = document.getElementById('login-form');

  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('reg-name').value;
      const email = document.getElementById('reg-email').value;
      const password = document.getElementById('reg-password').value;
      const confirmPassword = document.getElementById('reg-confirm').value;

      if (password !== confirmPassword) {
        showToast('Passwords do not match', 'error');
        return;
      }
      
      if(password.length < 6) {
        showToast('Password must be at least 6 characters', 'error');
        return;
      }

      try {
        const res = await apiFetch('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, email, password })
        });

        const data = await res.json();

        if (res.ok) {
          showToast('Registration successful! Redirecting...');
          localStorage.setItem('user', JSON.stringify(data));
          setTimeout(() => {
            window.location.href = data.role === 'admin' ? '/admin.html' : '/dashboard.html';
          }, 1500);
        } else {
          showToast(data.message || 'Registration failed', 'error');
        }
      } catch (error) {
        showToast('An error occurred', 'error');
      }
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value;
      const password = document.getElementById('login-password').value;

      try {
        const res = await apiFetch('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (res.ok) {
          showToast('Login successful!');
          localStorage.setItem('user', JSON.stringify(data));
          setTimeout(() => {
            window.location.href = data.role === 'admin' ? '/admin.html' : '/dashboard.html';
          }, 1000);
        } else {
          showToast(data.message || 'Login failed', 'error');
        }
      } catch (error) {
        showToast('An error occurred', 'error');
      }
    });
  }
});
