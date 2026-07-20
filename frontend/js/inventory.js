const API_URL = 'http://localhost:3000/api/items';

let allItems = [];
let deleteItemId = null;

// ========== Auth Guard ==========
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user') || 'null');

if (!token || !user) {
  window.location.href = 'index.html';
}

// Set nama user di navbar
document.getElementById('userName').textContent = user ? user.nama : '';

// ========== Utility ==========
function getHeaders() {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
}

function showAlert(message, type = 'danger') {
  const alertBox = document.getElementById('alertBox');
  alertBox.className = `alert alert-${type}`;
  alertBox.textContent = message;
  alertBox.classList.remove('d-none');

  setTimeout(() => {
    alertBox.classList.add('d-none');
  }, 3000);
}

// ========== Render Table ==========
function renderTable(items) {
  const tbody = document.getElementById('itemTableBody');

  if (items.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8">
          <div class="empty-state">
            <i class="bi bi-inbox"></i>
            <p class="mb-0">Belum ada data inventaris</p>
          </div>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = items.map((item, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${escapeHtml(item.namaBarang)}</td>
      <td><span class="badge bg-secondary">${escapeHtml(item.kategori)}</span></td>
      <td>${item.jumlah}</td>
      <td>${escapeHtml(item.satuan)}</td>
      <td>${escapeHtml(item.lokasi)}</td>
      <td>${item.keterangan ? escapeHtml(item.keterangan) : '<span class="text-muted">-</span>'}</td>
      <td class="text-center">
        <button class="btn btn-warning btn-action me-1" onclick="openEditModal(${item.id})" title="Edit">
          <i class="bi bi-pencil"></i>
        </button>
        <button class="btn btn-danger btn-action" onclick="openDeleteModal(${item.id})" title="Hapus">
          <i class="bi bi-trash"></i>
        </button>
      </td>
    </tr>
  `).join('');
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ========== Fetch Items ==========
async function fetchItems() {
  try {
    const res = await fetch(API_URL, { headers: getHeaders() });

    if (res.status === 401) {
      localStorage.clear();
      window.location.href = 'index.html';
      return;
    }

    allItems = await res.json();
    renderTable(allItems);
  } catch (error) {
    showAlert('Gagal memuat data. Pastikan server berjalan.');
  }
}

// ========== Add Modal ==========
function openAddModal() {
  document.getElementById('itemModalLabel').textContent = 'Tambah Barang';
  document.getElementById('itemForm').reset();
  document.getElementById('itemId').value = '';
}

// ========== Edit Modal ==========
function openEditModal(id) {
  const item = allItems.find(i => i.id === id);
  if (!item) return;

  document.getElementById('itemModalLabel').textContent = 'Edit Barang';
  document.getElementById('itemId').value = item.id;
  document.getElementById('namaBarang').value = item.namaBarang;
  document.getElementById('kategori').value = item.kategori;
  document.getElementById('jumlah').value = item.jumlah;
  document.getElementById('satuan').value = item.satuan;
  document.getElementById('lokasi').value = item.lokasi;
  document.getElementById('keterangan').value = item.keterangan || '';

  const modal = new bootstrap.Modal(document.getElementById('itemModal'));
  modal.show();
}

// ========== Save (Add / Update) ==========
document.getElementById('itemForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const id = document.getElementById('itemId').value;
  const data = {
    namaBarang: document.getElementById('namaBarang').value.trim(),
    kategori: document.getElementById('kategori').value,
    jumlah: document.getElementById('jumlah').value,
    satuan: document.getElementById('satuan').value,
    lokasi: document.getElementById('lokasi').value.trim(),
    keterangan: document.getElementById('keterangan').value.trim()
  };

  const btnSave = document.getElementById('btnSave');
  btnSave.disabled = true;
  btnSave.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span> Menyimpan...';

  try {
    const url = id ? `${API_URL}/${id}` : API_URL;
    const method = id ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: getHeaders(),
      body: JSON.stringify(data)
    });

    const result = await res.json();

    if (res.ok) {
      showAlert(result.message, 'success');
      bootstrap.Modal.getInstance(document.getElementById('itemModal')).hide();
      fetchItems();
    } else {
      showAlert(result.message);
    }
  } catch (error) {
    showAlert('Gagal menyimpan data.');
  } finally {
    btnSave.disabled = false;
    btnSave.innerHTML = '<i class="bi bi-check-lg me-1"></i> Simpan';
  }
});

// ========== Delete ==========
function openDeleteModal(id) {
  deleteItemId = id;
  const modal = new bootstrap.Modal(document.getElementById('deleteModal'));
  modal.show();
}

document.getElementById('btnConfirmDelete').addEventListener('click', async () => {
  if (!deleteItemId) return;

  try {
    const res = await fetch(`${API_URL}/${deleteItemId}`, {
      method: 'DELETE',
      headers: getHeaders()
    });

    const result = await res.json();

    if (res.ok) {
      showAlert(result.message, 'success');
      fetchItems();
    } else {
      showAlert(result.message);
    }
  } catch (error) {
    showAlert('Gagal menghapus data.');
  }

  bootstrap.Modal.getInstance(document.getElementById('deleteModal')).hide();
  deleteItemId = null;
});

// ========== Search ==========
document.getElementById('searchInput').addEventListener('input', (e) => {
  const keyword = e.target.value.toLowerCase();
  const filtered = allItems.filter(item =>
    item.namaBarang.toLowerCase().includes(keyword) ||
    item.kategori.toLowerCase().includes(keyword) ||
    item.lokasi.toLowerCase().includes(keyword) ||
    (item.keterangan && item.keterangan.toLowerCase().includes(keyword))
  );
  renderTable(filtered);
});

// ========== Logout ==========
document.getElementById('btnLogout').addEventListener('click', () => {
  localStorage.clear();
  window.location.href = 'index.html';
});

// ========== Init ==========
fetchItems();
