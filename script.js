// --- 1. LOGIKA FILTER KATALOG OBAT ---
function filterProduk(kategori) {
    const tombols = document.querySelectorAll('.btn-filter');
    const produkCards = document.querySelectorAll('.produk-card');

    tombols.forEach(tombol => {
        tombol.classList.remove('active');
    });
    event.target.classList.add('active');

    produkCards.forEach(card => {
        const kategoriProduk = card.getAttribute('data-kategori');
        
        if (kategori === 'semua' || kategoriProduk === kategori) {
            card.style.display = 'flex';
        } else {
            card.style.display = 'none';
        }
    });
}

// --- 2. LOGIKA TAMBAH DATA OBAT BARU ---
document.getElementById('form-obat').addEventListener('submit', function(e) {
    e.preventDefault();

    // Mengambil nilai input tambahan (Jenis & Gambar)
    const namaObat = document.getElementById('nama-obat').value;
    const kategoriObat = document.getElementById('kat-obat').value;
    const jenisObat = document.getElementById('jenis-obat').value;
    const gambarObat = document.getElementById('gambar-obat').value;
    const deskripsiObat = document.getElementById('deskripsi-obat').value;

    let badgeText = 'Obat';
    if(kategoriObat === 'vitamin') badgeText = 'Suplemen';
    if(kategoriObat === 'alkes') badgeText = 'Alkes';

    const produkGrid = document.querySelector('.produk-grid');
    
    const cardBaru = document.createElement('div');
    cardBaru.classList.add('produk-card');
    cardBaru.setAttribute('data-kategori', kategoriObat);

    // Menyusun HTML Baru yang memiliki wadah Gambar serta Jenis Obat
    cardBaru.innerHTML = `
        <div class="produk-badge">${badgeText}</div>
        <div class="produk-image">
            <img src="${gambarObat}" alt="${namaObat}" onerror="this.src='https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=500&q=80';">
        </div>
        <div class="produk-info">
            <h3>${namaObat}</h3>
            <div class="produk-meta"><strong>Jenis:</strong> ${jenisObat}</div>
            <p class="deskripsi">${deskripsiObat}</p>
        </div>
    `;

    // Masukkan data baru di urutan teratas katalog
    produkGrid.insertBefore(cardBaru, produkGrid.firstChild);

    // Reset formulir
    document.getElementById('form-obat').reset();
    alert(`Sukses! Informasi medis mengenai "${namaObat}" berhasil ditayangkan beserta gambar.`);
});