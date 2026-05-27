// script.js - enhanced: localStorage persistence, validation, edit/delete

const STORAGE_KEY = 'wep_produk_v1';
const produkGrid = document.getElementById('produk-grid');
const form = document.getElementById('form-obat');
const submitBtn = document.getElementById('submit-btn');
const resetBtn = document.getElementById('reset-btn');
const editingIdInput = document.getElementById('editingId');
const yearSpan = document.getElementById('year');

yearSpan.textContent = new Date().getFullYear();

// Utility: load/save
function loadProduk() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : defaultProduk();
  } catch {
    return defaultProduk();
  }
}

function saveProduk(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

// Default sample products
function defaultProduk() {
  return [
    {
      id: generateId(),
      nama: 'Vitamin C 500mg',
      kategori: 'vitamin',
      tipe: 'Tablet',
      gambar: 'https://via.placeholder.com/300x200?text=Vitamin+C',
      deskripsi: 'Meningkatkan daya tahan tubuh.'
    },
    {
      id: generateId(),
      nama: 'Paracetamol 500mg',
      kategori: 'obat',
      tipe: 'Tablet',
      gambar: 'https://via.placeholder.com/300x200?text=Paracetamol',
      deskripsi: 'Pereda nyeri dan demam.'
    },
    {
      id: generateId(),
      nama: 'Tensimeter Digital',
      kategori: 'alat',
      tipe: 'Elektronik',
      gambar: 'https://via.placeholder.com/300x200?text=Tensimeter',
      deskripsi: 'Alat pengukur tekanan darah.'
    }
  ];
}

function generateId() {
  return 'p-' + Date.now().toString(36) + Math.random().toString(36).slice(2,8);
}

// Render
function renderProduk(list) {
  produkGrid.innerHTML = '';
  if (!list.length) {
    produkGrid.innerHTML = '<p class="empty">Belum ada produk.</p>';
    return;
  }
  list.forEach(p => {
    const card = document.createElement('article');
    card.className = 'produk-card';
    card.setAttribute('data-kategori', p.kategori);
    card.setAttribute('data-id', p.id);
    card.innerHTML = `
      <div class="card-media">
        <img src="${escapeHtml(p.gambar || '')}" alt="${escapeHtml(p.nama)}" onerror="this.onerror=null;this.src='https://via.placeholder.com/300x200?text=No+Image';" />
      </div>
      <div class="card-body">
        <h4 class="card-title">${escapeHtml(p.nama)}</h4>
        <div class="badge">${kategoriLabel(p.kategori)}</div>
        <p class="card-type">${escapeHtml(p.tipe || '')}</p>
        <p class="card-desc">${escapeHtml(p.deskripsi || '')}</p>
        <div class="card-actions">
          <button class="btn-edit" data-id="${p.id}" aria-label="Edit ${escapeHtml(p.nama)}">Edit</button>
          <button class="btn-delete" data-id="${p.id}" aria-label="Hapus ${escapeHtml(p.nama)}">Hapus</button>
        </div>
      </div>
    `;
    produkGrid.appendChild(card);
  });
}

// Helpers
function kategoriLabel(k) {
  if (k === 'obat') return 'Obat Bebas';
  if (k === 'vitamin') return 'Vitamin & Suplemen';
  if (k === 'alat') return 'Alat Kesehatan';
  return 'Lainnya';
}

function escapeHtml(s) {
  if (!s) return '';
  return s.replace(/[&<>"']/g, function(m) {
    return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m];
  });
}

// Filtering
document.querySelectorAll('.btn-filter').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.btn-filter').forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-pressed', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
    const kategori = btn.getAttribute('data-kategori');
    applyFilter(kategori);
  });
});

function applyFilter(kategori) {
  const cards = document.querySelectorAll('.produk-card');
  cards.forEach(c => {
    const k = c.getAttribute('data-kategori');
    if (kategori === 'all' || k === kategori) {
      c.style.display = 'flex';
    } else {
      c.style.display = 'none';
    }
  });
}

// Form handling: validation, add, edit
function clearErrors() {
  document.getElementById('err-nama').textContent = '';
  document.getElementById('err-kategori').textContent = '';
}

function validateForm(data) {
  clearErrors();
  let ok = true;
  if (!data.nama || !data.nama.trim()) {
    document.getElementById('err-nama').textContent = 'Nama produk wajib diisi.';
    ok = false;
  }
  if (!data.kategori) {
    document.getElementById('err-kategori').textContent = 'Pilih kategori.';
    ok = false;
  }
  return ok;
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = {
    id: editingIdInput.value || generateId(),
    nama: form.nama.value.trim(),
    kategori: form.kategori.value,
    tipe: form.tipe.value.trim(),
    gambar: form.gambar.value.trim(),
    deskripsi: form.deskripsi.value.trim()
  };
  if (!validateForm(data)) return;

  const list = loadProduk();
  const existingIndex = list.findIndex(x => x.id === data.id);
  if (existingIndex >= 0) {
    list[existingIndex] = data;
    alert('Produk diperbarui.');
  } else {
    list.unshift(data);
    alert('Produk ditambahkan.');
  }
  saveProduk(list);
  renderProduk(list);
  form.reset();
  editingIdInput.value = '';
  submitBtn.textContent = 'Tambah Produk';
});

// Reset button
resetBtn.addEventListener('click', () => {
  form.reset();
  editingIdInput.value = '';
  clearErrors();
  submitBtn.textContent = 'Tambah Produk';
});

// Delegated edit/delete
produkGrid.addEventListener('click', (e) => {
  const editBtn = e.target.closest('.btn-edit');
  const delBtn = e.target.closest('.btn-delete');
  if (editBtn) {
    const id = editBtn.getAttribute('data-id');
    startEdit(id);
  } else if (delBtn) {
    const id = delBtn.getAttribute('data-id');
    deleteProduk(id);
  }
});

function startEdit(id) {
  const list = loadProduk();
  const p = list.find(x => x.id === id);
  if (!p) return;
  form.nama.value = p.nama;
  form.kategori.value = p.kategori;
  form.tipe.value = p.tipe;
  form.gambar.value = p.gambar;
  form.deskripsi.value = p.deskripsi;
  editingIdInput.value = p.id;
  submitBtn.textContent = 'Simpan Perubahan';
  window.scrollTo({ top: document.getElementById('dashboard').offsetTop - 20, behavior: 'smooth' });
}

function deleteProduk(id) {
  if (!confirm('Hapus produk ini?')) return;
  let list = loadProduk();
  list = list.filter(x => x.id !== id);
  saveProduk(list);
  renderProduk(list);
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  const list = loadProduk();
  renderProduk(list);
  applyFilter(document.querySelector('.btn-filter.active').getAttribute('data-kategori'));
});
