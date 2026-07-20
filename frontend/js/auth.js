const API_URL = 'http://localhost:3000/api/auth';

// ========== Utility Functions ==========
function showAlert(message, type = 'danger') {
  const alertBox = document.getElementById('alertBox');
  alertBox.className = `alert alert-${type}`;
  alertBox.textContent = message;
  alertBox.classList.remove('d-none');

  setTimeout(() => {
    alertBox.classList.add('d-none');
  }, 4000);
}

// ========== Login ==========
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  // Redirect jika sudah login
  if (localStorage.getItem('token')) {
    window.location.href = 'dashboard.html';
  }

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    const btnLogin = document.getElementById('btnLogin');
    btnLogin.disabled = true;
    btnLogin.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span> Memproses...';

    try {
      const res = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        window.location.href = 'dashboard.html';
      } else {
        showAlert(data.message);
      }
    } catch (error) {
      showAlert('Gagal terhubung ke server.');
    } finally {
      btnLogin.disabled = false;
      btnLogin.innerHTML = '<i class="bi bi-box-arrow-in-right me-1"></i> Masuk';
    }
  });
}

// ========== Register ==========
const registerForm = document.getElementById('registerForm');
if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nama = document.getElementById('nama').value.trim();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    // Validasi password match
    if (password !== confirmPassword) {
      showAlert('Password dan konfirmasi password tidak cocok.');
      return;
    }

    if (password.length < 6) {
      showAlert('Password minimal 6 karakter.');
      return;
    }

    const btnRegister = document.getElementById('btnRegister');
    btnRegister.disabled = true;
    btnRegister.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span> Memproses...';

    try {
      const res = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nama, username, password })
      });

      const data = await res.json();

      if (res.ok) {
        showAlert(data.message + ' Silakan login.', 'success');
        setTimeout(() => {
          window.location.href = 'index.html';
        }, 1500);
      } else {
        showAlert(data.message);
      }
    } catch (error) {
      showAlert('Gagal terhubung ke server.');
    } finally {
      btnRegister.disabled = false;
      btnRegister.innerHTML = '<i class="bi bi-person-check me-1"></i> Daftar';
    }
  });
}
