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
        '<div class="icon">' + initial(b.nama) + '</div>' +
        '<div class="name">' + b.nama + '</div>' +
        '<div class="price">' + rupiah(b.harga) + '</div>' +
        (b.stok === 0 ? '<span class="badge">Habis</span>' : b.stok <= 10 ? '<span class="badge">Sisa ' + b.stok + '</span>' : '') +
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
        keb.style.color = v >= total ? "var(--success)" : "var(--danger)";
      };
      uang.oninput = hitung;
      body.querySelectorAll("[data-nom]").forEach((c) => {
        c.onclick = () => { uang.value = c.dataset.nom; hitung(); };
      });
    } else if (metode === "qris") {
      body.innerHTML =
        '<div class="center"><div style="width:200px;height:200px;margin:0 auto;border:1px solid var(--border);border-radius:16px;display:grid;place-items:center;color:var(--muted);font-size:14px">QRIS Warung</div>' +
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
        '<div class="icon" style="width:40px;height:40px;border-radius:12px;background:var(--blue-50);color:var(--blue-600);display:grid;place-items:center;font-weight:800;font-size:14px">' + initial(b.nama) + '</div>' +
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
        ? '<span class="badge" style="background:#EAFBF2;color:var(--success);padding:6px 10px;border-radius:999px;font-size:11px;font-weight:700">Lunas</span>'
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
      '<div class="field"><label>Pilih barang</label><select id="mBarang" style="min-height:48px;border-radius:14px;border:1px solid var(--border);padding:0 12px;width:100%;font-size:16px">' +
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
    '<div style="display:flex;align-items:flex-end;gap:8px;height:120px;margin-top:12px;padding:12px;background:#fff;border-radius:16px;border:1px solid var(--border)">' +
      [40, 65, 30, 80, 55, 90, 45].map((h) =>
        '<div style="flex:1;height:' + h + '%;background:linear-gradient(180deg,var(--blue-500),var(--blue-600));border-radius:8px"></div>'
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




