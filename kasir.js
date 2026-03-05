// =============================================
//   KasirKu — JavaScript
// =============================================

// ── STATE ──
let produkList = JSON.parse(localStorage.getItem('kasirku_produk') || '[]');
let transaksiList = JSON.parse(localStorage.getItem('kasirku_transaksi') || '[]');
let cart = [];
let currentStruk = null;

// Default produk jika kosong
if (produkList.length === 0) {
  produkList = [
    { id: 1, nama: 'Nasi Goreng',      kategori: 'Makanan',  harga: 15000, stok: 20, emoji: '🍳' },
    { id: 2, nama: 'Es Teh Manis',     kategori: 'Minuman',  harga: 5000,  stok: 30, emoji: '🧋' },
    { id: 3, nama: 'Mie Ayam',         kategori: 'Makanan',  harga: 13000, stok: 15, emoji: '🍜' },
    { id: 4, nama: 'Kopi Hitam',       kategori: 'Minuman',  harga: 8000,  stok: 25, emoji: '☕' },
    { id: 5, nama: 'Keripik Singkong', kategori: 'Snack',    harga: 7000,  stok: 4,  emoji: '🍟' },
    { id: 6, nama: 'Jus Jeruk',        kategori: 'Minuman',  harga: 10000, stok: 12, emoji: '🍊' },
  ];
  saveData();
}

// ── UTILS ──
function saveData() {
  localStorage.setItem('kasirku_produk', JSON.stringify(produkList));
  localStorage.setItem('kasirku_transaksi', JSON.stringify(transaksiList));
}

function rupiahFormat(n) {
  return 'Rp ' + Math.round(n).toLocaleString('id-ID');
}

function genId() {
  return Date.now() + Math.random();
}

function showToast(msg, dur = 2500) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), dur);
}

function closeModal(id) { document.getElementById(id).classList.remove('open'); }
function openModal(id)  { document.getElementById(id).classList.add('open'); }

// ── NAVIGATION ──
const topbarTitles = {
  dashboard: ['Dashboard',           'Ringkasan aktivitas toko kamu'],
  kasir:     ['Kasir',               'Proses transaksi penjualan'],
  produk:    ['Manajemen Produk',    'Tambah, edit, hapus produk'],
  riwayat:   ['Riwayat Transaksi',   'Semua transaksi yang sudah diproses'],
  laporan:   ['Laporan Penjualan',   'Analisis dan rekap penjualan'],
};

function showPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');
  document.querySelector(`[onclick="showPage('${page}')"]`).classList.add('active');
  document.getElementById('topbar-title').textContent = topbarTitles[page][0];
  document.getElementById('topbar-sub').textContent   = topbarTitles[page][1];

  if (page === 'dashboard') renderDashboard();
  if (page === 'produk')    renderTabelProduk();
  if (page === 'riwayat')   renderRiwayat();
  if (page === 'kasir')     renderProdukKasir();
  if (page === 'laporan')   renderLaporan('hari');
}

// ── DASHBOARD ──
function renderDashboard() {
  const today = new Date().toDateString();
  const txHariIni         = transaksiList.filter(t => new Date(t.waktu).toDateString() === today);
  const pendapatanHariIni = txHariIni.reduce((s, t) => s + t.total, 0);
  const stokMenipis       = produkList.filter(p => p.stok <= 5);

  document.getElementById('stat-pendapatan').textContent      = rupiahFormat(pendapatanHariIni);
  document.getElementById('stat-transaksi-hari').textContent  = txHariIni.length + ' transaksi';
  document.getElementById('stat-produk').textContent          = produkList.length;
  document.getElementById('stat-total-tx').textContent        = transaksiList.length;
  document.getElementById('stat-stok-menipis').textContent    = stokMenipis.length;

  // Transaksi terbaru
  const tbody  = document.getElementById('tbody-recent-tx');
  const recent = [...transaksiList].reverse().slice(0, 5);
  if (recent.length === 0) {
    tbody.innerHTML = '<tr><td colspan="3" class="text-muted" style="text-align:center;padding:1.5rem">Belum ada transaksi</td></tr>';
  } else {
    tbody.innerHTML = recent.map(t => `
      <tr>
        <td>${new Date(t.waktu).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</td>
        <td>${t.items.length} item</td>
        <td style="font-weight:700;color:var(--accent)">${rupiahFormat(t.total)}</td>
      </tr>`).join('');
  }

  // Stok menipis
  const listEl = document.getElementById('list-stok-menipis');
  if (stokMenipis.length === 0) {
    listEl.innerHTML = '<p class="text-muted" style="text-align:center;padding:1.5rem">Semua stok aman ✓</p>';
  } else {
    listEl.innerHTML = stokMenipis.map(p => `
      <div style="display:flex;align-items:center;justify-content:space-between;padding:0.6rem 0;border-bottom:1px solid var(--border)">
        <span>${p.emoji} ${p.nama}</span>
        <span class="chip ${p.stok === 0 ? 'chip-red' : 'chip-yellow'}">${p.stok} unit</span>
      </div>`).join('');
  }
}

// ── PRODUK ──
function renderTabelProduk() {
  const q     = (document.getElementById('search-produk')?.value || '').toLowerCase();
  const list  = produkList.filter(p => p.nama.toLowerCase().includes(q) || p.kategori.toLowerCase().includes(q));
  const tbody = document.getElementById('tbody-produk');

  if (list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-muted" style="text-align:center;padding:2rem">Tidak ada produk ditemukan</td></tr>';
    return;
  }

  tbody.innerHTML = list.map(p => `
    <tr>
      <td><span style="font-size:1.2rem">${p.emoji}</span> <strong>${p.nama}</strong></td>
      <td>${p.kategori}</td>
      <td style="font-weight:700">${rupiahFormat(p.harga)}</td>
      <td><strong>${p.stok}</strong> unit</td>
      <td>
        <span class="chip ${p.stok === 0 ? 'chip-red' : p.stok <= 5 ? 'chip-yellow' : 'chip-green'}">
          ${p.stok === 0 ? 'Habis' : p.stok <= 5 ? 'Menipis' : 'Tersedia'}
        </span>
      </td>
      <td>
        <div style="display:flex;gap:0.4rem">
          <button class="btn btn-outline btn-sm" onclick="editProduk(${p.id})">✏️ Edit</button>
          <button class="btn btn-danger btn-sm"  onclick="hapusProduk(${p.id})">🗑</button>
        </div>
      </td>
    </tr>`).join('');
}

function openModalProduk(id = null) {
  document.getElementById('modal-produk-title').textContent = id ? 'Edit Produk' : 'Tambah Produk';
  document.getElementById('edit-produk-id').value = id || '';

  if (id) {
    const p = produkList.find(x => x.id === id);
    document.getElementById('input-nama').value      = p.nama;
    document.getElementById('input-kategori').value  = p.kategori;
    document.getElementById('input-harga').value     = p.harga;
    document.getElementById('input-stok').value      = p.stok;
    document.getElementById('input-emoji').value     = p.emoji;
  } else {
    document.getElementById('input-nama').value      = '';
    document.getElementById('input-harga').value     = '';
    document.getElementById('input-stok').value      = '';
    document.getElementById('input-emoji').value     = '🛍️';
    document.getElementById('input-kategori').value  = 'Makanan';
  }

  openModal('modal-produk');
}

function editProduk(id) { openModalProduk(id); }

function simpanProduk() {
  const nama     = document.getElementById('input-nama').value.trim();
  const harga    = parseFloat(document.getElementById('input-harga').value);
  const stok     = parseInt(document.getElementById('input-stok').value);
  const kategori = document.getElementById('input-kategori').value;
  const emoji    = document.getElementById('input-emoji').value || '🛍️';
  const editId   = document.getElementById('edit-produk-id').value;

  if (!nama || isNaN(harga) || isNaN(stok)) return showToast('⚠️ Isi semua field dengan benar!');

  if (editId) {
    const idx = produkList.findIndex(p => p.id == editId);
    produkList[idx] = { ...produkList[idx], nama, harga, stok, kategori, emoji };
    showToast('✅ Produk berhasil diperbarui!');
  } else {
    produkList.push({ id: genId(), nama, harga, stok, kategori, emoji });
    showToast('✅ Produk berhasil ditambahkan!');
  }

  saveData();
  closeModal('modal-produk');
  renderTabelProduk();
}

function hapusProduk(id) {
  if (!confirm('Yakin ingin menghapus produk ini?')) return;
  produkList = produkList.filter(p => p.id !== id);
  saveData();
  renderTabelProduk();
  showToast('🗑 Produk dihapus');
}

// ── KASIR ──
function renderProdukKasir() {
  const q    = (document.getElementById('search-produk-kasir')?.value || '').toLowerCase();
  const list = produkList.filter(p => p.nama.toLowerCase().includes(q));
  const grid = document.getElementById('produk-grid-kasir');

  grid.innerHTML = list.map(p => `
    <div class="produk-item ${p.stok === 0 ? 'out-of-stock' : ''}" onclick="${p.stok > 0 ? `addToCart(${p.id})` : ''}">
      <div class="produk-emoji">${p.emoji}</div>
      <div class="produk-name">${p.nama}</div>
      <div class="produk-price">${rupiahFormat(p.harga)}</div>
      <div class="produk-stok">${p.stok === 0 ? '❌ Habis' : `Stok: ${p.stok}`}</div>
    </div>`).join('');
}

function addToCart(id) {
  const produk   = produkList.find(p => p.id === id);
  const existing = cart.find(c => c.id === id);

  if (existing) {
    if (existing.qty >= produk.stok) return showToast('⚠️ Stok tidak mencukupi!');
    existing.qty++;
  } else {
    cart.push({ id: produk.id, nama: produk.nama, harga: produk.harga, qty: 1, emoji: produk.emoji });
  }
  renderCart();
}

function updateQty(id, delta) {
  const item = cart.find(c => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(c => c.id !== id);
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter(c => c.id !== id);
  renderCart();
}

function clearCart() {
  cart = [];
  document.getElementById('input-bayar').value   = '';
  document.getElementById('input-diskon').value  = '0';
  renderCart();
}

function renderCart() {
  const el = document.getElementById('cart-list');

  if (cart.length === 0) {
    el.innerHTML = '<div class="cart-empty">🛒 Keranjang kosong</div>';
  } else {
    el.innerHTML = cart.map(c => `
      <div class="cart-item">
        <span style="font-size:1.2rem">${c.emoji}</span>
        <div style="flex:1">
          <div class="cart-item-name">${c.nama}</div>
          <div class="cart-item-price">${rupiahFormat(c.harga)} / item</div>
        </div>
        <div class="qty-control">
          <button class="qty-btn" onclick="updateQty(${c.id}, -1)">−</button>
          <span class="qty-num">${c.qty}</span>
          <button class="qty-btn" onclick="updateQty(${c.id}, 1)">+</button>
        </div>
        <span class="cart-subtotal">${rupiahFormat(c.harga * c.qty)}</span>
        <button class="cart-del" onclick="removeFromCart(${c.id})">✕</button>
      </div>`).join('');
  }

  hitungTotal();
}

function hitungTotal() {
  const subtotal = cart.reduce((s, c) => s + c.harga * c.qty, 0);
  const diskon   = parseFloat(document.getElementById('input-diskon').value) || 0;
  const total    = subtotal * (1 - diskon / 100);

  document.getElementById('cart-subtotal').textContent = rupiahFormat(subtotal);
  document.getElementById('cart-total').textContent    = rupiahFormat(total);
  hitungKembalian();
}

function hitungKembalian() {
  const subtotal  = cart.reduce((s, c) => s + c.harga * c.qty, 0);
  const diskon    = parseFloat(document.getElementById('input-diskon').value) || 0;
  const total     = subtotal * (1 - diskon / 100);
  const bayar     = parseFloat(document.getElementById('input-bayar').value) || 0;
  const kembalian = bayar - total;
  const el        = document.getElementById('cart-kembalian');

  el.textContent  = kembalian >= 0 ? rupiahFormat(kembalian) : '—';
  el.style.color  = kembalian >= 0 ? 'var(--green)' : 'var(--red)';
}

function prosesTransaksi() {
  if (cart.length === 0) return showToast('⚠️ Keranjang masih kosong!');

  const subtotal = cart.reduce((s, c) => s + c.harga * c.qty, 0);
  const diskon   = parseFloat(document.getElementById('input-diskon').value) || 0;
  const total    = subtotal * (1 - diskon / 100);
  const bayar    = parseFloat(document.getElementById('input-bayar').value) || 0;

  if (bayar < total) return showToast('⚠️ Uang tidak cukup!');

  // Kurangi stok
  cart.forEach(c => {
    const p = produkList.find(x => x.id === c.id);
    if (p) p.stok -= c.qty;
  });

  const tx = {
    id: genId(),
    waktu: new Date().toISOString(),
    items: [...cart],
    subtotal,
    diskon,
    total,
    bayar,
    kembalian: bayar - total,
  };

  transaksiList.push(tx);
  saveData();
  currentStruk = tx;
  tampilStruk(tx);
  clearCart();
  renderProdukKasir();
  showToast('✅ Transaksi berhasil!');
}

// ── STRUK ──
function tampilStruk(tx) {
  const waktu = new Date(tx.waktu).toLocaleString('id-ID');

  document.getElementById('struk-content').innerHTML = `
    <div class="struk-header">
      <h3>🧾 KasirKu</h3>
      <div style="font-size:0.75rem;color:var(--muted)">${waktu}</div>
    </div>
    ${tx.items.map(i => `
      <div class="struk-row">
        <span>${i.emoji} ${i.nama} x${i.qty}</span>
        <span>${rupiahFormat(i.harga * i.qty)}</span>
      </div>`).join('')}
    ${tx.diskon > 0 ? `
      <div class="struk-row" style="color:var(--muted)">
        <span>Diskon ${tx.diskon}%</span>
        <span>-${rupiahFormat(tx.subtotal * tx.diskon / 100)}</span>
      </div>` : ''}
    <div class="struk-row total">
      <span>TOTAL</span><span>${rupiahFormat(tx.total)}</span>
    </div>
    <div class="struk-row"><span>Bayar</span><span>${rupiahFormat(tx.bayar)}</span></div>
    <div class="struk-row"><span>Kembalian</span><span>${rupiahFormat(tx.kembalian)}</span></div>
    <div class="struk-footer">Terima kasih sudah berbelanja! 🙏</div>
  `;

  openModal('modal-struk');
}

function printStruk() { window.print(); }

// ── RIWAYAT ──
function renderRiwayat() {
  const tbody = document.getElementById('tbody-riwayat');
  const list  = [...transaksiList].reverse();

  if (list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="text-muted" style="text-align:center;padding:2rem">Belum ada transaksi</td></tr>';
    return;
  }

  tbody.innerHTML = list.map((t, i) => `
    <tr>
      <td style="color:var(--muted);font-size:0.78rem">#${list.length - i}</td>
      <td style="font-size:0.8rem">${new Date(t.waktu).toLocaleString('id-ID')}</td>
      <td>${t.items.map(x => `${x.emoji}${x.qty}`).join(' ')}</td>
      <td>${rupiahFormat(t.subtotal)}</td>
      <td>${t.diskon > 0 ? `<span class="chip chip-yellow">${t.diskon}%</span>` : '—'}</td>
      <td style="font-weight:700;color:var(--accent)">${rupiahFormat(t.total)}</td>
      <td>${rupiahFormat(t.bayar)}</td>
      <td><button class="btn btn-outline btn-sm" onclick="lihatStruk(${JSON.stringify(t.id)})">🧾</button></td>
    </tr>`).join('');
}

function lihatStruk(id) {
  const tx = transaksiList.find(t => t.id == id);
  if (tx) tampilStruk(tx);
}

// ── LAPORAN ──
let laporanFilter = 'hari';

function filterLaporan(filter, btn) {
  laporanFilter = filter;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderLaporan(filter);
}

function renderLaporan(filter) {
  const now      = new Date();
  const filtered = transaksiList.filter(t => {
    const d = new Date(t.waktu);
    if (filter === 'hari')  return d.toDateString() === now.toDateString();
    if (filter === 'minggu') {
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay());
      return d >= startOfWeek;
    }
    if (filter === 'bulan') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    return true;
  });

  const totalPendapatan = filtered.reduce((s, t) => s + t.total, 0);
  const totalItem       = filtered.reduce((s, t) => s + t.items.reduce((a, i) => a + i.qty, 0), 0);
  const rataRata        = filtered.length ? totalPendapatan / filtered.length : 0;

  document.getElementById('laporan-stats').innerHTML = `
    <div class="stat-card accent">
      <div class="stat-label">Total Pendapatan</div>
      <div class="stat-value">${rupiahFormat(totalPendapatan)}</div>
      <div class="stat-sub">${filtered.length} transaksi</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Jumlah Transaksi</div>
      <div class="stat-value">${filtered.length}</div>
      <div class="stat-sub">kali transaksi</div>
    </div>
    <div class="stat-card green">
      <div class="stat-label">Item Terjual</div>
      <div class="stat-value">${totalItem}</div>
      <div class="stat-sub">total item</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Rata-rata/Transaksi</div>
      <div class="stat-value" style="font-size:1.3rem">${rupiahFormat(rataRata)}</div>
      <div class="stat-sub">per transaksi</div>
    </div>`;

  // Produk terlaris
  const salesMap = {};
  filtered.forEach(t => t.items.forEach(i => {
    if (!salesMap[i.nama]) salesMap[i.nama] = { qty: 0, total: 0, emoji: i.emoji };
    salesMap[i.nama].qty   += i.qty;
    salesMap[i.nama].total += i.harga * i.qty;
  }));

  const sorted     = Object.entries(salesMap).sort((a, b) => b[1].qty - a[1].qty);
  const terlarisEl = document.getElementById('laporan-terlaris');

  if (sorted.length === 0) {
    terlarisEl.innerHTML = '<p class="text-muted" style="text-align:center;padding:1.5rem">Belum ada data</p>';
  } else {
    const maxQty = sorted[0][1].qty;
    terlarisEl.innerHTML = sorted.slice(0, 5).map(([nama, data], i) => `
      <div style="margin-bottom:0.9rem">
        <div style="display:flex;justify-content:space-between;margin-bottom:0.3rem;font-size:0.875rem">
          <span>${data.emoji} ${nama}</span>
          <span style="font-weight:700">${data.qty} terjual</span>
        </div>
        <div style="height:6px;background:var(--border);border-radius:100px;overflow:hidden">
          <div style="height:100%;width:${(data.qty / maxQty) * 100}%;background:${i === 0 ? 'var(--accent)' : 'var(--primary)'};border-radius:100px;transition:width 0.5s ease"></div>
        </div>
      </div>`).join('');
  }

  // Rekap
  const rekapEl = document.getElementById('laporan-rekap');
  if (filtered.length === 0) {
    rekapEl.innerHTML = '<p class="text-muted" style="text-align:center;padding:1.5rem">Belum ada transaksi</p>';
  } else {
    const recent = [...filtered].reverse().slice(0, 6);
    rekapEl.innerHTML = recent.map(t => `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:0.6rem 0;border-bottom:1px solid var(--border);font-size:0.82rem">
        <div>
          <div style="font-weight:600">${t.items.map(i => i.emoji).join('')} ${t.items.length} item</div>
          <div class="text-muted">${new Date(t.waktu).toLocaleString('id-ID')}</div>
        </div>
        <div style="font-weight:800;color:var(--accent)">${rupiahFormat(t.total)}</div>
      </div>`).join('');
  }
}

// ── INIT ──
document.getElementById('topbar-date').textContent = new Date().toLocaleDateString('id-ID', {
  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
});

renderDashboard();
renderProdukKasir();

// Tutup modal saat klik backdrop
document.querySelectorAll('.modal-backdrop').forEach(el => {
  el.addEventListener('click', e => {
    if (e.target === el) el.classList.remove('open');
  });
});
