// ===== STATE =====
const store = {
  barang: [
    { id: 1, nama: "Mi goreng", harga: 3500, modal: 2800, stok: 48 },
    { id: 2, nama: "Telur ayam", harga: 2500, modal: 2000, stok: 40 },
    { id: 3, nama: "Air mineral", harga: 4000, modal: 2500, stok: 0 },
    { id: 4, nama: "Kopi sachet", harga: 3000, modal: 2200, stok: 37 },
    { id: 5, nama: "Minyak 1L", harga: 15000, modal: 13500, stok: 8 },
    { id: 6, nama: "Gula 1kg", harga: 17000, modal: 15000, stok: 12 },
  ],
  keranjang: [],
  kasbon: [
    { id: 1, nama: "Bu Ani", total: 15000, lunas: false, tanggal: "Hari ini" },
    { id: 2, nama: "Pak Budi", total: 22000, lunas: true, tanggal: "Kemarin" },
  ],
  transaksi: [],
  pengeluaran: [],
  barangMasuk: [],
  screen: "jualan",
  search: "",
  tabBarang: "semua",
};

const rupiah = (n) => "Rp" + Number(n).toLocaleString("id-ID");
const initial = (nama) => nama.trim().slice(0, 2).toUpperCase();

function produkSvg(nama) {
  const n = nama.toLowerCase();
  if (n.includes("mi") || n.includes("mie") || n.includes("indomie")) {
    return '<svg viewBox="0 0 64 64" fill="none"><ellipse cx="32" cy="40" rx="24" ry="12" fill="#F6C177"/><ellipse cx="32" cy="37" rx="22" ry="10" fill="#FFF3D6"/><path d="M14 36c4-9 32-9 36 0" fill="#F7A65B"/><path d="M22 31c4-5 16-5 20 0" stroke="#E2873C" stroke-width="2.5" stroke-linecap="round"/><path d="M25 26l10-9M32 27l10-8" stroke="#C97B3A" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="32" cy="46" rx="18" ry="5" fill="#D9934E" opacity=".35"/></svg>';
  }
  if (n.includes("telur")) {
    return '<svg viewBox="0 0 64 64" fill="none"><ellipse cx="24" cy="36" rx="14" ry="18" fill="#FFF6E6" stroke="#F0D9B5" stroke-width="2"/><ellipse cx="40" cy="38" rx="15" ry="19" fill="#FFEFD6" stroke="#EFCFA4" stroke-width="2"/><ellipse cx="40" cy="42" rx="9" ry="10" fill="#F5B971" opacity=".55"/><circle cx="36" cy="34" r="2" fill="#fff" opacity=".8"/></svg>';
  }
  if (n.includes("air")) {
    return '<svg viewBox="0 0 64 64" fill="none"><rect x="23" y="12" width="18" height="7" rx="3" fill="#BBD7FF"/><path d="M25 19h14l2 31a4 4 0 0 1-4 4H27a4 4 0 0 1-4-4l2-31Z" fill="#E7F1FF" stroke="#9DC3F5" stroke-width="2"/><rect x="25" y="29" width="14" height="12" rx="2" fill="#7FB4F2" opacity=".7"/><path d="M30 33h4M32 31v4" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>';
  }
  if (n.includes("kopi") || n.includes("coffee")) {
    return '<svg viewBox="0 0 64 64" fill="none"><rect x="16" y="20" width="26" height="30" rx="6" fill="#DDA56B"/><rect x="16" y="20" width="26" height="8" rx="4" fill="#B97B44"/><path d="M42 28h5a6 6 0 0 1 0 12h-5" stroke="#C08A55" stroke-width="4"/><path d="M24 14c0 3 3 3 3 6M32 13c0 3 3 3 3 6" stroke="#C08A55" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="29" cy="36" rx="7" ry="7" fill="#FFF4E4" opacity=".55"/></svg>';
  }
  if (n.includes("minyak")) {
    return '<svg viewBox="0 0 64 64" fill="none"><rect x="27" y="9" width="10" height="8" rx="2" fill="#F2C94C"/><path d="M24 17h16l3 30a5 5 0 0 1-5 5H26a5 5 0 0 1-5-5l3-30Z" fill="#FFE9A8" stroke="#E7C466" stroke-width="2"/><rect x="24" y="30" width="16" height="12" rx="2" fill="#F6C94C" opacity=".75"/><path d="M32 33v6M29 36h6" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>';
  }
  if (n.includes("gula")) {
    return '<svg viewBox="0 0 64 64" fill="none"><path d="M18 24h28l-2 28a4 4 0 0 1-4 3.5H24a4 4 0 0 1-4-3.5L18 24Z" fill="#FFF8EC" stroke="#EAD8BC" stroke-width="2"/><rect x="15" y="18" width="34" height="8" rx="4" fill="#F3E3CB"/><circle cx="27" cy="38" r="2.2" fill="#E9D2AE"/><circle cx="35" cy="44" r="2.2" fill="#E9D2AE"/><circle cx="38" cy="34" r="2.2" fill="#E9D2AE"/><circle cx="29" cy="46" r="1.8" fill="#E9D2AE"/></svg>';
  }
  return '<svg viewBox="0 0 64 64" fill="none"><rect x="16" y="18" width="32" height="34" rx="8" fill="#E9EEFB"/><path d="M22 28h20M22 36h14" stroke="#A7B5D6" stroke-width="3" stroke-linecap="round"/></svg>';
}
const totalKeranjang = () => store.keranjang.reduce((a, c) => a + c.harga * c.qty, 0);
const jumlahItem = () => store.keranjang.reduce((a, c) => a + c.qty, 0);

const screenEl = document.getElementById("screen");
const cartBarEl = document.getElementById("cartBar");
const modalRoot = document.getElementById("modalRoot");
const bottomNav = document.getElementById("bottomNav");

bottomNav.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-nav]");
  if (!btn) return;
  store.screen = btn.dataset.nav;
  render();
});

function renderNav() {
  document.querySelectorAll(".bottom-nav button").forEach((b) => {
    b.classList.toggle("active", b.dataset.nav === store.screen);
  });
}

function renderCartBar() {
  if (store.screen !== "jualan" || jumlahItem() === 0) {
    cartBarEl.style.display = "none";
    return;
  }
  cartBarEl.style.display = "flex";
  cartBarEl.innerHTML =
    '<div><div class="info">' + jumlahItem() + ' barang</div>' +
    '<div class="total">' + rupiah(totalKeranjang()) + '</div></div>' +
    '<button class="btn" id="openCart">Keranjang - ' + jumlahItem() + '</button>';
  document.getElementById("openCart").onclick = bukaKeranjang;
}

// ===== SCREEN: JUALAN =====
function renderJualan() {
  const list = store.barang
    .filter((b) => b.nama.toLowerCase().includes(store.search.toLowerCase()))
    .sort((a, b) => b.stok - a.stok);

  screenEl.innerHTML =
    '<h1>Jualan</h1>' +
    '<div class="search"><input id="searchInput" placeholder="Cari barang" value="' + store.search + '" /></div>' +
    '<div class="section-head"><h2>Paling laku</h2><span>' + list.length + ' barang</span></div>' +
    '<div class="grid">' +
    list.map((b) =>
      '<button class="card" data-add="' + b.id + '">' +
        '<div class="thumb">' +
          produkSvg(b.nama) +
          (b.stok === 0 ? '<span class="badge">Habis</span>' : b.stok <= 10 ? '<span class="badge">Sisa ' + b.stok + '</span>' : '') +
        '</div>' +
        '<div class="name">' + b.nama + '</div>' +
        '<div class="card-foot">' +
          '<div class="price">' + rupiah(b.harga) + '</div>' +
          '<span class="plus">+</span>' +
        '</div>' +
      '</button>'
    ).join("") +
    '</div>';

  const input = screenEl.querySelector("#searchInput");
  input.oninput = (e) => {
    store.search = e.target.value;
    renderJualan();
    const i2 = screenEl.querySelector("#searchInput");
    i2.focus();
    i2.setSelectionRange(i2.value.length, i2.value.length);
  };

  screenEl.querySelectorAll("[data-add]").forEach((el) => {
    el.onclick = () => {
      const id = Number(el.dataset.add);
      const brg = store.barang.find((b) => b.id === id);
      const item = store.keranjang.find((k) => k.id === id);
      if (item) item.qty++;
      else store.keranjang.push({ id: brg.id, nama: brg.nama, harga: brg.harga, qty: 1 });
      render();
    };
  });
}

// ===== KERANJANG =====
function bukaKeranjang() {
  if (store.keranjang.length === 0) return;
  modalRoot.innerHTML =
    '<div class="sheet-backdrop" id="backdrop"><div class="sheet">' +
      '<h2>Keranjang</h2><div class="list">' +
      store.keranjang.map((k) =>
        '<div class="list-item"><div class="meta">' +
          '<span class="title">' + k.nama + '</span>' +
          '<span class="small">' + rupiah(k.harga) + ' x ' + k.qty + '</span>' +
        '</div><div class="stepper">' +
          '<button data-minus="' + k.id + '">-</button>' +
          '<span>' + k.qty + '</span>' +
          '<button data-plus="' + k.id + '">+</button>' +
        '</div></div>'
      ).join("") +
      '</div>' +
      '<div class="row between mt-16"><span class="subtitle">Total</span>' +
      '<strong style="font-size:22px">' + rupiah(totalKeranjang()) + '</strong></div>' +
      '<button class="btn btn-accent mt-16" id="keBayar">Bayar</button>' +
    '</div></div>';

  modalRoot.querySelector("#backdrop").onclick = (e) => {
    if (e.target.id === "backdrop") modalRoot.innerHTML = "";
  };
  modalRoot.querySelectorAll("[data-plus]").forEach((b) => {
    b.onclick = () => {
      store.keranjang.find((k) => k.id === Number(b.dataset.plus)).qty++;
      bukaKeranjang();
      render();
    };
  });
  modalRoot.querySelectorAll("[data-minus]").forEach((b) => {
    b.onclick = () => {
      const idx = store.keranjang.findIndex((k) => k.id === Number(b.dataset.minus));
      store.keranjang[idx].qty--;
      if (store.keranjang[idx].qty <= 0) store.keranjang.splice(idx, 1);
      if (store.keranjang.length === 0) modalRoot.innerHTML = "";
      else bukaKeranjang();
      render();
    };
  });
  modalRoot.querySelector("#keBayar").onclick = bukaBayar;
}

// ===== LAYAR BAYAR =====
function bukaBayar() {
  let metode = "tunai";
  const total = totalKeranjang();
  modalRoot.innerHTML =
    '<div class="sheet-backdrop" id="backdrop"><div class="sheet">' +
      '<h2>Bayar</h2><div class="subtitle">Total harus dibayar</div>' +
      '<div style="font-size:30px;font-weight:800;margin:4px 0 16px">' + rupiah(total) + '</div>' +
      '<div class="chips">' +
        '<button class="chip active" data-metode="tunai">Tunai</button>' +
        '<button class="chip" data-metode="qris">QRIS</button>' +
        '<button class="chip" data-metode="kasbon">Kasbon</button>' +
      '</div>' +
      '<div id="bayarBody"></div>' +
      '<button class="btn btn-accent mt-16" id="konfirmasi">Selesaikan Pembayaran</button>' +
    '</div></div>';

  const body = modalRoot.querySelector("#bayarBody");
  const konfirmasi = modalRoot.querySelector("#konfirmasi");

  function renderMetode() {
    if (metode === "tunai") {
      body.innerHTML =
        '<div class="form"><div class="field"><label>Uang diterima</label>' +
        '<input type="number" id="uang" placeholder="0" /></div>' +
        '<div class="chips">' +
          '<button class="chip" data-nom="50000">Rp50.000</button>' +
          '<button class="chip" data-nom="100000">Rp100.000</button>' +
          '<button class="chip" data-nom="' + total + '">Uang Pas</button>' +
        '</div>' +
        '<div class="subtitle" id="kembalian">Kembalian: -</div></div>';
      const uang = body.querySelector("#uang");
      const keb = body.querySelector("#kembalian");
      const hitung = () => {
        const v = Number(uang.value || 0);
        keb.textContent = v >= total ? "Kembalian: " + rupiah(v - total) : "Uang belum cukup";
        keb.style.color = v >= total ? "var(--green)" : "var(--danger)";
      };
      uang.oninput = hitung;
      body.querySelectorAll("[data-nom]").forEach((c) => {
        c.onclick = () => { uang.value = c.dataset.nom; hitung(); };
      });
    } else if (metode === "qris") {
      body.innerHTML =
        '<div class="center"><div style="width:210px;height:210px;margin:0 auto;background:var(--soft);border-radius:24px;display:grid;place-items:center;color:var(--muted);font-size:14px;font-weight:700">QRIS Warung</div>' +
        '<p class="subtitle mt-12">Tunjukkan QR ke pembeli, lalu tekan tombol.</p></div>';
    } else {
      body.innerHTML =
        '<div class="field"><label>Nama pembeli</label>' +
        '<input id="namaKasbon" placeholder="Contoh: Bu Ani" /></div>';
    }
  }

  modalRoot.querySelectorAll("[data-metode]").forEach((c) => {
    c.onclick = () => {
      metode = c.dataset.metode;
      modalRoot.querySelectorAll("[data-metode]").forEach((x) => x.classList.remove("active"));
      c.classList.add("active");
      renderMetode();
    };
  });

  konfirmasi.onclick = () => {
    if (metode === "kasbon") {
      const nama = modalRoot.querySelector("#namaKasbon").value.trim() || "Tanpa nama";
      store.kasbon.unshift({ id: Date.now(), nama, total, lunas: false, tanggal: "Hari ini" });
    }
    store.transaksi.unshift({
      id: Date.now(),
      total,
      metode,
      waktu: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
      items: [...store.keranjang],
    });
    store.keranjang = [];
    modalRoot.innerHTML = "";
    render();
    tampilSukses(total, metode);
  };

  renderMetode();
}

function tampilSukses(total, metode) {
  modalRoot.innerHTML =
    '<div class="sheet-backdrop"><div class="sheet center">' +
      '<h2 class="mt-12">Pembayaran Berhasil</h2>' +
      '<p class="subtitle">' + rupiah(total) + ' - ' + metode.toUpperCase() + '</p>' +
      '<button class="btn btn-primary mt-16" id="tutupSukses">Selesai</button>' +
      '<button class="btn btn-danger mt-12" id="batalkan">Batalkan transaksi</button>' +
    '</div></div>';
  modalRoot.querySelector("#tutupSukses").onclick = () => (modalRoot.innerHTML = "");
  modalRoot.querySelector("#batalkan").onclick = () => {
    store.transaksi.shift();
    modalRoot.innerHTML = "";
    render();
  };
}

// ===== SCREEN: BARANG =====
function renderBarang() {
  let list = [...store.barang];
  if (store.tabBarang === "laku") list.sort((a, b) => a.stok - b.stok);

  screenEl.innerHTML =
    '<div class="row between"><h1 style="margin:0">Barang</h1>' +
    '<button class="btn btn-primary" style="width:auto;min-height:44px" id="tambahBarang">+ Tambah</button></div>' +
    '<div class="search mt-12"><input id="searchBarang" placeholder="Cari barang" /></div>' +
    '<div class="chips">' +
      '<button class="chip ' + (store.tabBarang === "semua" ? "active" : "") + '" data-tab="semua">Semua barang</button>' +
      '<button class="chip ' + (store.tabBarang === "laku" ? "active" : "") + '" data-tab="laku">Paling laku</button>' +
    '</div>' +
    '<div class="list">' +
    list.map((b) =>
      '<div class="list-item"><div class="row">' +
        '<div style="width:48px;height:48px;border-radius:16px;background:var(--soft);display:grid;place-items:center;flex:none">' +
          '<div style="width:34px;height:34px">' + produkSvg(b.nama) + '</div>' +
        '</div>' +
        '<div class="meta"><span class="title">' + b.nama + '</span>' +
        '<span class="small">' + rupiah(b.harga) + ' - stok ' + b.stok + '</span></div>' +
      '</div><button class="chip" data-edit="' + b.id + '">Ubah</button></div>'
    ).join("") +
    '</div>';

  screenEl.querySelector("#tambahBarang").onclick = () => formBarang();
  screenEl.querySelector("#searchBarang").oninput = (e) => {
    const q = e.target.value.toLowerCase();
    screenEl.querySelectorAll(".list-item").forEach((el) => {
      el.style.display = el.textContent.toLowerCase().includes(q) ? "" : "none";
    });
  };
  screenEl.querySelectorAll("[data-tab]").forEach((c) => {
    c.onclick = () => { store.tabBarang = c.dataset.tab; renderBarang(); };
  });
  screenEl.querySelectorAll("[data-edit]").forEach((b) => {
    b.onclick = () => formBarang(Number(b.dataset.edit));
  });
}

function formBarang(id) {
  const brg = store.barang.find((b) => b.id === id);
  modalRoot.innerHTML =
    '<div class="sheet-backdrop" id="backdrop"><div class="sheet">' +
      '<h2>' + (brg ? "Ubah Barang" : "Tambah Barang") + '</h2>' +
      '<div class="form">' +
        '<div class="field"><label>Nama barang</label><input id="fNama" value="' + (brg ? brg.nama : "") + '" /></div>' +
        '<div class="field"><label>Harga jual</label><input id="fHarga" type="number" value="' + (brg ? brg.harga : "") + '" /></div>' +
        '<div class="field"><label>Harga modal (opsional)</label><input id="fModal" type="number" value="' + (brg ? brg.modal : "") + '" /></div>' +
        '<div class="field"><label>Stok (opsional)</label><input id="fStok" type="number" value="' + (brg ? brg.stok : "") + '" /></div>' +
        '<button class="btn btn-primary" id="simpanBarang">Simpan</button>' +
        (brg ? '<button class="btn btn-danger" id="hapusBarang">Hapus</button>' : '') +
      '</div></div></div>';
  modalRoot.querySelector("#backdrop").onclick = (e) => {
    if (e.target.id === "backdrop") modalRoot.innerHTML = "";
  };
  modalRoot.querySelector("#simpanBarang").onclick = () => {
    const data = {
      nama: modalRoot.querySelector("#fNama").value.trim(),
      harga: Number(modalRoot.querySelector("#fHarga").value || 0),
      modal: Number(modalRoot.querySelector("#fModal").value || 0),
      stok: Number(modalRoot.querySelector("#fStok").value || 0),
    };
    if (!data.nama || !data.harga) return alert("Nama dan harga wajib diisi");
    if (brg) Object.assign(brg, data);
    else store.barang.push({ id: Date.now(), ...data });
    modalRoot.innerHTML = "";
    render();
  };
  if (brg) {
    modalRoot.querySelector("#hapusBarang").onclick = () => {
      store.barang = store.barang.filter((b) => b.id !== id);
      modalRoot.innerHTML = "";
      render();
    };
  }
}

// ===== SCREEN: CATATAN =====
function renderCatatan() {
  const masuk = store.transaksi.reduce((a, t) => a + t.total, 0);
  const keluar = store.pengeluaran.reduce((a, p) => a + p.nominal, 0);

  screenEl.innerHTML =
    '<h1>Catatan Hari Ini</h1>' +
    '<div class="summary-grid">' +
      '<div class="summary-card in"><div class="label">Uang masuk</div><div class="value">' + rupiah(masuk) + '</div></div>' +
      '<div class="summary-card out"><div class="label">Uang keluar</div><div class="value">' + rupiah(keluar) + '</div></div>' +
    '</div>' +
    '<button class="btn btn-ghost" id="tambahKeluar">+ Tambah Pengeluaran</button>' +
    '<div class="section-head"><h2>Transaksi</h2><span>' + store.transaksi.length + '</span></div>' +
    '<div class="list">' +
    (store.transaksi.length
      ? store.transaksi.map((t) =>
          '<div class="list-item"><div class="meta">' +
            '<span class="title">' + t.metode.toUpperCase() + '</span>' +
            '<span class="small">' + t.waktu + '</span>' +
          '</div><div class="row"><span class="amount">' + rupiah(t.total) + '</span>' +
          '<button class="chip" data-batal="' + t.id + '">Batal</button></div></div>'
        ).join("")
      : '<p class="subtitle">Belum ada transaksi.</p>') +
    '</div>' +
    '<div class="section-head"><h2>Pengeluaran</h2><span>' + store.pengeluaran.length + '</span></div>' +
    '<div class="list">' +
    (store.pengeluaran.length
      ? store.pengeluaran.map((p) =>
          '<div class="list-item"><div class="meta"><span class="title">' + p.ket + '</span></div>' +
          '<span class="amount">' + rupiah(p.nominal) + '</span></div>'
        ).join("")
      : '<p class="subtitle">Belum ada pengeluaran.</p>') +
    '</div>';

  screenEl.querySelector("#tambahKeluar").onclick = () => {
    modalRoot.innerHTML =
      '<div class="sheet-backdrop" id="backdrop"><div class="sheet">' +
        '<h2>Tambah Pengeluaran</h2><div class="form">' +
        '<div class="field"><label>Keterangan</label><input id="pKet" placeholder="Contoh: Listrik" /></div>' +
        '<div class="field"><label>Nominal</label><input id="pNom" type="number" /></div>' +
        '<button class="btn btn-primary" id="simpanKeluar">Simpan</button></div></div></div>';
    modalRoot.querySelector("#backdrop").onclick = (e) => {
      if (e.target.id === "backdrop") modalRoot.innerHTML = "";
    };
    modalRoot.querySelector("#simpanKeluar").onclick = () => {
      store.pengeluaran.push({
        id: Date.now(),
        ket: modalRoot.querySelector("#pKet").value.trim() || "Pengeluaran",
        nominal: Number(modalRoot.querySelector("#pNom").value || 0),
      });
      modalRoot.innerHTML = "";
      render();
    };
  };

  screenEl.querySelectorAll("[data-batal]").forEach((b) => {
    b.onclick = () => {
      store.transaksi = store.transaksi.filter((t) => t.id !== Number(b.dataset.batal));
      render();
    };
  });
}

// ===== SCREEN: KASBON =====
function renderKasbon() {
  screenEl.innerHTML =
    '<h1>Kasbon</h1><div class="list">' +
    store.kasbon.map((k) =>
      '<div class="list-item"><div class="meta">' +
        '<span class="title">' + k.nama + '</span>' +
        '<span class="small">' + k.tanggal + ' - ' + (k.lunas ? "Lunas" : "Belum lunas") + '</span>' +
      '</div><div class="row"><span class="amount">' + rupiah(k.total) + '</span>' +
      (k.lunas
        ? '<span class="badge" style="background:var(--mint);color:var(--green);padding:6px 11px;border-radius:999px;font-size:11px;font-weight:700">Lunas</span>'
        : '<button class="chip active" data-lunas="' + k.id + '">Lunasi</button>') +
      '</div></div>'
    ).join("") +
    '</div>';

  screenEl.querySelectorAll("[data-lunas]").forEach((b) => {
    b.onclick = () => {
      const item = store.kasbon.find((k) => k.id === Number(b.dataset.lunas));
      item.lunas = true;
      store.transaksi.unshift({
        id: Date.now(),
        total: item.total,
        metode: "kasbon",
        waktu: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
        items: [],
      });
      render();
    };
  });
}

// ===== SCREEN: LAINNYA =====
let subLainnya = null;

function renderLainnya() {
  if (subLainnya === "masuk") return renderBarangMasuk();
  if (subLainnya === "laporan") return renderLaporan();
  if (subLainnya === "pengaturan") return renderPengaturan();

  screenEl.innerHTML =
    '<h1>Lainnya</h1><div class="list">' +
    '<button class="list-item" data-sub="masuk"><div class="meta"><span class="title">Barang Masuk</span><span class="small">Catat stok masuk</span></div><span class="small">></span></button>' +
    '<button class="list-item" data-sub="laporan"><div class="meta"><span class="title">Laporan Keuangan</span><span class="small">Harian, mingguan, bulanan</span></div><span class="small">></span></button>' +
    '<button class="list-item" data-sub="pengaturan"><div class="meta"><span class="title">Pengaturan</span><span class="small">Nama warung, QRIS, backup</span></div><span class="small">></span></button>' +
    '</div>';

  screenEl.querySelectorAll("[data-sub]").forEach((b) => {
    b.onclick = () => { subLainnya = b.dataset.sub; renderLainnya(); };
  });
}

function backLainnya() {
  subLainnya = null;
  renderLainnya();
}

function renderBarangMasuk() {
  const totalMasuk = store.barangMasuk.reduce((a, m) => a + m.total, 0);
  screenEl.innerHTML =
    '<div class="row between"><h1 style="margin:0">Barang Masuk</h1>' +
    '<button class="btn btn-ghost" style="width:auto;min-height:44px" id="back">Kembali</button></div>' +
    '<div class="subtitle mt-12">Total belanja stok: ' + rupiah(totalMasuk) + '</div>' +
    '<div class="form mt-16">' +
      '<div class="field"><label>Pilih barang</label><select id="mBarang">' +
        store.barang.map((b) => '<option value="' + b.id + '">' + b.nama + '</option>').join("") +
      '</select></div>' +
      '<div class="field"><label>Jumlah</label><input id="mJumlah" type="number" placeholder="0" /></div>' +
      '<div class="field"><label>Total bayar</label><input id="mTotal" type="number" placeholder="0" /></div>' +
      '<button class="btn btn-primary" id="simpanMasuk">Simpan</button>' +
    '</div>' +
    '<div class="section-head"><h2>Riwayat</h2><span>' + store.barangMasuk.length + '</span></div>' +
    '<div class="list">' +
    (store.barangMasuk.length
      ? store.barangMasuk.map((m) =>
          '<div class="list-item"><div class="meta"><span class="title">' + m.nama + '</span>' +
          '<span class="small">' + m.tanggal + ' - ' + m.jumlah + ' pcs</span></div>' +
          '<span class="amount">' + rupiah(m.total) + '</span></div>'
        ).join("")
      : '<p class="subtitle">Belum ada barang masuk.</p>') +
    '</div>';

  screenEl.querySelector("#back").onclick = backLainnya;
  screenEl.querySelector("#simpanMasuk").onclick = () => {
    const id = Number(screenEl.querySelector("#mBarang").value);
    const brg = store.barang.find((b) => b.id === id);
    const jumlah = Number(screenEl.querySelector("#mJumlah").value || 0);
    const total = Number(screenEl.querySelector("#mTotal").value || 0);
    if (!brg || jumlah <= 0) return alert("Isi barang dan jumlah");
    brg.stok += jumlah;
    store.barangMasuk.unshift({
      id: Date.now(), nama: brg.nama, jumlah, total,
      tanggal: new Date().toLocaleDateString("id-ID"),
    });
    renderBarangMasuk();
  };
}

function renderLaporan() {
  const masuk = store.transaksi.reduce((a, t) => a + t.total, 0);
  const keluar = store.pengeluaran.reduce((a, p) => a + p.nominal, 0);
  const selisih = masuk - keluar;
  let perkiraan = 0;
  store.transaksi.forEach((t) =>
    (t.items || []).forEach((it) => {
      const brg = store.barang.find((b) => b.id === it.id);
      const modal = brg ? brg.modal || 0 : 0;
      perkiraan += (it.harga - modal) * it.qty;
    })
  );

  screenEl.innerHTML =
    '<div class="row between"><h1 style="margin:0">Laporan Keuangan</h1>' +
    '<button class="btn btn-ghost" style="width:auto;min-height:44px" id="back">Kembali</button></div>' +
    '<div class="chips mt-12">' +
      '<button class="chip active">Harian</button><button class="chip">Mingguan</button><button class="chip">Bulanan</button>' +
    '</div>' +
    '<div class="summary-grid">' +
      '<div class="summary-card in"><div class="label">Uang masuk</div><div class="value">' + rupiah(masuk) + '</div></div>' +
      '<div class="summary-card out"><div class="label">Uang keluar</div><div class="value">' + rupiah(keluar) + '</div></div>' +
      '<div class="summary-card"><div class="label">Selisih</div><div class="value">' + rupiah(selisih) + '</div></div>' +
      '<div class="summary-card"><div class="label">Perkiraan untung</div><div class="value">' + rupiah(perkiraan) + '</div></div>' +
    '</div>' +
    '<div class="subtitle">Grafik sederhana</div>' +
    '<div style="display:flex;align-items:flex-end;gap:8px;height:130px;margin-top:12px;padding:16px;background:var(--card);border-radius:22px;box-shadow:var(--shadow-sm)">' +
      [40, 65, 30, 80, 55, 90, 45].map((h) =>
        '<div style="flex:1;height:' + h + '%;background:' + (h > 60 ? 'var(--coral)' : 'var(--soft)') + ';border-radius:10px"></div>'
      ).join("") +
    '</div>';

  screenEl.querySelector("#back").onclick = backLainnya;
}

function renderPengaturan() {
  screenEl.innerHTML =
    '<div class="row between"><h1 style="margin:0">Pengaturan</h1>' +
    '<button class="btn btn-ghost" style="width:auto;min-height:44px" id="back">Kembali</button></div>' +
    '<div class="form mt-16">' +
      '<div class="field"><label>Nama warung</label><input id="namaWarung" value="Syren" /></div>' +
      '<div class="field"><label>Upload / ganti QRIS</label><input type="file" accept="image/*" /></div>' +
      '<div class="list-item"><div class="meta"><span class="title">Akun Google</span><span class="small">Belum terhubung</span></div></div>' +
      '<div class="list-item"><div class="meta"><span class="title">Backup terakhir</span><span class="small">Belum pernah</span></div></div>' +
      '<button class="btn btn-primary" id="pulihkan">Pulihkan Data</button>' +
    '</div>';

  screenEl.querySelector("#back").onclick = backLainnya;
  screenEl.querySelector("#pulihkan").onclick = () => alert("Fitur pulihkan data belum tersedia");
}

// ===== RENDER DISPATCHER =====
function render() {
  renderNav();
  if (store.screen === "jualan") renderJualan();
  else if (store.screen === "barang") renderBarang();
  else if (store.screen === "catatan") renderCatatan();
  else if (store.screen === "kasbon") renderKasbon();
  else renderLainnya();
  renderCartBar();
}

render();




