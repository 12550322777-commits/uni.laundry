/* Uni Laundry - versi HTML + CSS + JavaScript (tanpa PHP / MySQL)
 * Data disimpan di localStorage browser. Ini prototipe, bukan sistem produksi. */
(function () {
  'use strict';

  /* ---------- Konstanta & helper ---------- */
  var DB_KEY = 'uni_laundry_db_v1';
  var SESSION_KEY = 'uni_laundry_session';
  var TX_STATUS = ['Menunggu antrean', 'Sedang dicuci', 'Dikeringkan', 'Disetrika', 'Selesai'];
  var CP_STATUS = ['Diterima', 'Diverifikasi', 'Diproses', 'Selesai', 'Ditolak'];
  var CP_TYPES = ['Pakaian hilang', 'Pakaian rusak', 'Pakaian tertukar'];
  var ROLE_LABEL = { admin: 'Admin', customer: 'Pelanggan', owner: 'Pemilik' };

  var app = document.getElementById('app');

  function h(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function rupiah(n) { return 'Rp ' + Number(n || 0).toLocaleString('id-ID'); }
  function two(n) { return String(n).padStart(2, '0'); }
  function stamp(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + ' ' +
      two(d.getHours()) + ':' + two(d.getMinutes()) + ':' + two(d.getSeconds());
  }
  function today() { return stamp().slice(0, 10); }
  function yymmdd() { return stamp().slice(2, 10).replace(/-/g, ''); }
  function daysAgo(n) { var d = new Date(); d.setDate(d.getDate() - n); return stamp(d); }
  function randInt(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
  function sel(a, b) { return a === b ? ' selected' : ''; }

  /* ---------- Database (localStorage) ---------- */
  function demoTx(startId, custIds, days, seedN) {
    var now = new Date(), out = [], id = startId, prices = [5000, 7000, 4000, 10000];
    function rnd() { seedN = (seedN * 9301 + 49297) % 233280; return seedN / 233280; }
    for (var dd = days - 1; dd >= 0; dd--) {
      var n = 4 + Math.floor(rnd() * 5) + (dd < 3 ? 2 : 0);
      for (var i = 0; i < n; i++) {
        var c = new Date();
        c.setDate(c.getDate() - dd);
        c.setHours(8 + Math.floor(rnd() * 9), Math.floor(rnd() * 60), 0, 0);
        if (c > now) continue;
        var sv = Math.floor(rnd() * 4), w = Math.round((2 + rnd() * 6) * 10) / 10;
        // data contoh: pengerjaan makin lambat dalam 4 hari terakhir (untuk bahan skenario keputusan)
        var fin = new Date(c.getTime() + (14 + rnd() * 10 + (dd < 4 ? (4 - dd) * 3.5 : 0)) * 36e5);
        var finished = fin <= now;
        var t = { id: id, code: 'UNI' + stamp(c).slice(2, 10).replace(/-/g, '') + String(id).padStart(4, '0'),
          customer_id: custIds[Math.floor(rnd() * custIds.length)], service_id: sv + 1, weight: w,
          items: 'Pakaian campur', condition_note: '-', total: Math.round(w * prices[sv]),
          payment_method: rnd() < 0.5 ? 'Tunai' : 'QRIS',
          payment_status: (finished ? rnd() < 0.9 : rnd() < 0.4) ? 'Lunas' : 'Belum Lunas',
          status: finished ? 'Selesai' : TX_STATUS[Math.floor(rnd() * 4)], created_at: stamp(c) };
        if (finished) t.finished_at = stamp(fin);
        out.push(t); id++;
      }
    }
    return out;
  }
  function seed() {
    var d3 = daysAgo(3), d1 = daysAgo(1);
    var code = function (s, n) { return 'UNI' + s.slice(2, 10).replace(/-/g, '') + n; };
    var fin1 = new Date(); fin1.setDate(fin1.getDate() - 3); fin1.setHours(fin1.getHours() + 20);
    var db0 = {
      users: [
        { id: 1, name: 'Admin Uni Laundry', email: 'admin@unilaundry.test', password: 'password', role: 'admin', phone: '', address: '', active: 1 },
        { id: 2, name: 'Pelanggan Demo', email: 'pelanggan@unilaundry.test', password: 'password', role: 'customer', phone: '081234567890', address: 'Jl. Contoh No. 1', active: 1 },
        { id: 3, name: 'Pemilik Uni Laundry', email: 'pemilik@unilaundry.test', password: 'password', role: 'owner', phone: '', address: '', active: 1 },
        { id: 4, name: 'Budi Santoso', email: 'budi@unilaundry.test', password: 'password', role: 'customer', phone: '082111111111', address: 'Kos Mawar', active: 1 },
        { id: 5, name: 'Siti Rahma', email: 'siti@unilaundry.test', password: 'password', role: 'customer', phone: '082222222222', address: 'Kos Melati', active: 1 },
        { id: 6, name: 'Andi Pratama', email: 'andi@unilaundry.test', password: 'password', role: 'customer', phone: '082333333333', address: 'Asrama Putra', active: 1 },
        { id: 7, name: 'Dewi Lestari', email: 'dewi@unilaundry.test', password: 'password', role: 'customer', phone: '082444444444', address: 'Asrama Putri', active: 1 }
      ],
      // Harga contoh: sesuaikan dengan tarif Uni Laundry hasil wawancara.
      services: [
        { id: 1, name: 'Cuci Kering', price: 5000 },
        { id: 2, name: 'Cuci Setrika', price: 7000 },
        { id: 3, name: 'Setrika Saja', price: 4000 },
        { id: 4, name: 'Cuci Setrika Express', price: 10000 }
      ],
      transactions: [
        { id: 1, code: code(d3, '0101'), customer_id: 2, service_id: 2, weight: 3.5, items: '3 kemeja, 2 celana', condition_note: 'Kancing kemeja satu lepas', total: 24500, payment_method: 'Tunai', payment_status: 'Lunas', status: 'Selesai', created_at: d3, finished_at: stamp(fin1) },
        { id: 2, code: code(d1, '0202'), customer_id: 2, service_id: 1, weight: 4, items: 'Seprai, 2 handuk', condition_note: '-', total: 20000, payment_method: 'QRIS', payment_status: 'Belum Lunas', status: 'Sedang dicuci', created_at: d1 }
      ],
      complaints: [],
      settings: { sla: 24 }
    };
    db0.transactions = db0.transactions.concat(demoTx(3, [2, 4, 5, 6, 7], 14, 7));
    var T = db0.transactions, picks = [[6, 'Pakaian hilang', 'Diterima', ''], [14, 'Pakaian rusak', 'Diproses', 'Sedang dicek bersama pelanggan'],
      [22, 'Pakaian tertukar', 'Selesai', 'Pakaian sudah dikembalikan'], [T.length - 3, 'Pakaian rusak', 'Diverifikasi', '']];
    picks.forEach(function (p, i) {
      var t = T[p[0]]; if (!t) return;
      db0.complaints.push({ id: i + 1, ticket: 'ADU' + t.created_at.slice(2, 10).replace(/-/g, '') + (101 + i), transaction_id: t.id,
        customer_id: t.customer_id, type: p[1], story: 'Contoh pengaduan untuk data demo.', status: p[2], resolution: p[3], created_at: t.created_at });
    });
    return db0;
  }
  function load() {
    try {
      var raw = localStorage.getItem(DB_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* abaikan, pakai data awal */ }
    var d = seed();
    try { localStorage.setItem(DB_KEY, JSON.stringify(d)); } catch (e) { /* ignore */ }
    return d;
  }
  var db = load();
  function save() { try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch (e) { /* ignore */ } }
  function nextId(list) { return list.reduce(function (m, x) { return Math.max(m, x.id); }, 0) + 1; }
  function byId(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }
  function userName(id) { var u = byId(db.users, id); return u ? u.name : '-'; }
  function serviceName(id) { var s = byId(db.services, id); return s ? s.name : '-'; }
  function txCode(id) { var t = byId(db.transactions, id); return t ? t.code : '-'; }

  /* ---------- Sesi & notifikasi ---------- */
  function currentUser() {
    var id = null;
    try { id = Number(sessionStorage.getItem(SESSION_KEY)); } catch (e) { /* ignore */ }
    return id ? byId(db.users, id) || null : null;
  }
  var flash = null;
  function notify(msg, type) { flash = { msg: msg, type: type || 'success' }; }
  function can() {
    var u = currentUser(), roles = Array.prototype.slice.call(arguments);
    return !!u && roles.indexOf(u.role) !== -1;
  }

  /* ---------- Komponen tampilan ---------- */
  function badge(text) {
    var cls = '';
    if (text === 'Selesai' || text === 'Lunas') cls = ' green';
    else if (text === 'Ditolak') cls = ' red';
    else if (text === 'Belum Lunas') cls = ' amber';
    return '<span class="badge' + cls + '">' + h(text) + '</span>';
  }
  function title(t) { return '<h2 class="page-title">' + h(t) + '</h2>'; }
  function table(head, rows, colspan) {
    var body = rows.length ? rows.join('') : '<tr><td class="empty" colspan="' + colspan + '">Belum ada data.</td></tr>';
    return '<div class="card p-sm"><div class="table-wrap"><table><thead><tr>' +
      head.map(function (x) { return '<th>' + x + '</th>'; }).join('') +
      '</tr></thead><tbody>' + body + '</tbody></table></div></div>';
  }
  function options(list, selected) {
    return list.map(function (x) { return '<option' + sel(x, selected) + '>' + h(x) + '</option>'; }).join('');
  }

  /* ---------- Halaman ---------- */
  var views = {};

  views.dashboard = function (u) {
    var isC = u.role === 'customer';
    var tx = isC ? db.transactions.filter(function (t) { return t.customer_id === u.id; }) : db.transactions;
    var active = tx.filter(function (t) { return t.status !== 'Selesai'; }).length;
    var cards;
    if (isC) {
      var mine = db.complaints.filter(function (c) { return c.customer_id === u.id; }).length;
      cards = [['Total pesanan', tx.length, '🧺'], ['Pesanan diproses', active, '⏳'], ['Pengaduan saya', mine, '📩']];
    } else {
      var open = db.complaints.filter(function (c) { return c.status !== 'Selesai'; }).length;
      var income = db.transactions.filter(function (t) { return t.payment_status === 'Lunas'; })
        .reduce(function (s, t) { return s + t.total; }, 0);
      cards = [['Total transaksi', tx.length, '🧾'], ['Pesanan belum selesai', active, '🫧'],
        ['Pengaduan aktif', open, '📩'], ['Pendapatan lunas', rupiah(income), '💰']];
    }
    var flow = ['Terima pakaian', 'Timbang & catat', 'Cuci', 'Keringkan', 'Setrika', 'Siap diambil', 'Selesai'];
    var quick = isC
      ? '<a class="btn btn-primary btn-block mb-2" href="#/my-orders">Lihat pesanan saya</a><a class="btn btn-outline btn-block" href="#/complaints">Ajukan pengaduan</a>'
      : '<a class="btn btn-primary btn-block mb-2" href="#/management">Management Dashboard</a><a class="btn btn-outline btn-block mb-2" href="#/transactions">Kelola transaksi</a><a class="btn btn-outline btn-block" href="#/reports">Lihat laporan</a>';
    return '<div class="flex-between mb-4"><div><div class="muted">Selamat datang di</div>' +
      '<h2 class="page-title" style="margin:0">Dashboard Uni Laundry</h2></div>' +
      '<span class="badge">Area ' + h(ROLE_LABEL[u.role]) + '</span></div>' +
      '<div class="stats">' + cards.map(function (c) {
        return '<div class="card stat"><div class="top"><span>' + h(c[0]) + '</span><span>' + c[2] + '</span></div><h3>' + h(c[1]) + '</h3></div>';
      }).join('') + '</div>' +
      '<div class="two-col"><div class="card"><h5>Alur pelayanan</h5><div class="chips">' +
      flow.map(function (x) { return '<span class="badge">' + h(x) + '</span>'; }).join('') +
      '</div><p class="muted mt-3" style="margin-bottom:0">Admin mencatat pesanan dan kondisi pakaian. Karyawan memperbarui status pengerjaan. Pelanggan dapat memantau status dan mengajukan pengaduan melalui sistem.</p></div>' +
      '<div class="card"><h5 class="mb-3">Akses cepat</h5>' + quick + '</div></div>';
  };

  views['my-orders'] = function (u) {
    var rows = db.transactions.filter(function (t) { return t.customer_id === u.id; })
      .sort(function (a, b) { return b.id - a.id; })
      .map(function (r) {
        return '<tr><td>' + h(r.code) + '</td><td>' + h(serviceName(r.service_id)) + '</td><td>' + h(r.weight) + ' kg</td><td>' +
          rupiah(r.total) + '</td><td>' + badge(r.status) + '</td><td>' + badge(r.payment_status) +
          '</td><td><a class="btn btn-sm btn-outline" href="#/complaints?transaction=' + r.id + '">Ajukan keluhan</a></td></tr>';
      });
    return title('Pesanan Saya') + table(['Kode', 'Layanan', 'Berat', 'Total', 'Status cucian', 'Pembayaran', ''], rows, 7);
  };

  views.transactions = function () {
    var customers = db.users.filter(function (x) { return x.role === 'customer'; })
      .sort(function (a, b) { return a.name.localeCompare(b.name); });
    var services = db.services.slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
    var form = '<div class="card mb-4"><h5 class="mb-3">Input pesanan baru</h5><form data-form="create-transaction" class="grid">' +
      '<div class="col-4"><label>Pelanggan</label><select name="customer_id" required><option value="">Pilih pelanggan</option>' +
      customers.map(function (c) { return '<option value="' + c.id + '">' + h(c.name) + '</option>'; }).join('') + '</select></div>' +
      '<div class="col-4"><label>Jenis layanan</label><select name="service_id" required><option value="">Pilih layanan</option>' +
      services.map(function (s) { return '<option value="' + s.id + '">' + h(s.name) + ' — ' + rupiah(s.price) + '/kg</option>'; }).join('') + '</select></div>' +
      '<div class="col-2"><label>Berat (kg)</label><input name="weight" type="number" min="0.1" step="0.1" required></div>' +
      '<div class="col-2"><label>Pembayaran</label><select name="payment_method"><option>Tunai</option><option>QRIS</option></select></div>' +
      '<div class="col-6"><label>Jenis/jumlah item pakaian</label><input name="items" placeholder="Contoh: 3 kemeja, 2 celana"></div>' +
      '<div class="col-6"><label>Catatan kondisi pakaian saat diterima</label><input name="condition_note" placeholder="Contoh: noda, sobek, kancing lepas"></div>' +
      '<div class="col-12"><button class="btn btn-primary">Simpan transaksi</button></div></form></div>';
    var rows = db.transactions.slice().sort(function (a, b) { return b.id - a.id; }).map(function (r) {
      var pay = r.payment_status !== 'Lunas'
        ? '<form data-form="confirm-payment"><input type="hidden" name="id" value="' + r.id + '"><button class="btn btn-sm btn-green">Konfirmasi</button></form>'
        : '<span class="small" style="color:var(--green)">Lunas</span>';
      return '<tr><td><b>' + h(r.code) + '</b><br>' + h(userName(r.customer_id)) + '</td><td>' + h(serviceName(r.service_id)) +
        '</td><td>' + h(r.weight) + ' kg</td><td>' + rupiah(r.total) + '</td>' +
        '<td><form data-form="update-status" class="inline-form"><input type="hidden" name="id" value="' + r.id + '">' +
        '<select class="input-sm" name="status">' + options(TX_STATUS, r.status) + '</select>' +
        '<button class="btn btn-sm btn-outline">Simpan</button></form></td>' +
        '<td>' + badge(r.payment_status) + '<br><span class="small muted">' + h(r.payment_method) + '</span></td><td>' + pay + '</td></tr>';
    });
    return title('Transaksi Laundry') + form +
      table(['Kode / Pelanggan', 'Layanan', 'Berat', 'Total', 'Status', 'Pembayaran', 'Aksi'], rows, 7);
  };

  views.customers = function () {
    var form = '<div class="card mb-4"><h5 class="mb-3">Tambah pelanggan</h5><form data-form="create-customer" class="grid">' +
      '<div class="col-3"><input name="name" placeholder="Nama pelanggan" required></div>' +
      '<div class="col-3"><input type="email" name="email" placeholder="Email untuk login" required></div>' +
      '<div class="col-2"><input name="phone" placeholder="No. HP"></div>' +
      '<div class="col-3"><input name="address" placeholder="Alamat"></div>' +
      '<div class="col-1"><button class="btn btn-primary btn-block">Tambah</button></div></form>' +
      '<div class="small muted mt-2">Akun pelanggan dibuat dengan password awal: password.</div></div>';
    var rows = db.users.filter(function (x) { return x.role === 'customer'; })
      .sort(function (a, b) { return b.id - a.id; }).map(function (r) {
        return '<tr><td>' + h(r.name) + '</td><td>' + h(r.email) + '</td><td>' + h(r.phone) + '</td><td>' + h(r.address) + '</td></tr>';
      });
    return title('Data Pelanggan') + form + table(['Nama', 'Email', 'No. HP', 'Alamat'], rows, 4);
  };

  views.services = function () {
    var form = '<div class="card mb-4"><form data-form="create-service" class="grid">' +
      '<div class="col-6"><input name="name" placeholder="Nama layanan" required></div>' +
      '<div class="col-4"><input type="number" min="1" name="price" placeholder="Harga per kg (Rp)" required></div>' +
      '<div class="col-2"><button class="btn btn-primary btn-block">Tambah</button></div></form></div>';
    var rows = db.services.map(function (r) {
      return '<tr><td>' + h(r.name) + '</td><td>' + rupiah(r.price) + '</td></tr>';
    });
    return title('Jenis Layanan dan Tarif') + form + table(['Layanan', 'Tarif per kg'], rows, 2);
  };

  views.complaints = function (u, params) {
    var isC = u.role === 'customer', form = '', list;
    if (isC) {
      var orders = db.transactions.filter(function (t) { return t.customer_id === u.id; })
        .sort(function (a, b) { return b.id - a.id; });
      var pre = Number(params.transaction || 0);
      form = '<div class="card mb-4"><h5 class="mb-3">Ajukan pengaduan</h5><form data-form="create-complaint" class="grid">' +
        '<div class="col-4"><label>Transaksi terkait</label><select name="transaction_id" required><option value="">Pilih kode pesanan</option>' +
        orders.map(function (o) { return '<option value="' + o.id + '"' + (o.id === pre ? ' selected' : '') + '>' + h(o.code) + '</option>'; }).join('') + '</select></div>' +
        '<div class="col-3"><label>Jenis pengaduan</label><select name="type">' + options(CP_TYPES, '') + '</select></div>' +
        '<div class="col-5"><label>Kronologi singkat</label><input name="story" required placeholder="Jelaskan masalah yang terjadi"></div>' +
        '<div class="col-12"><button class="btn btn-primary">Kirim pengaduan</button></div></form>' +
        '<div class="small muted mt-2">Simpan nomor tiket pengaduan untuk referensi.</div></div>';
      list = db.complaints.filter(function (c) { return c.customer_id === u.id; });
    } else {
      list = db.complaints.slice();
    }
    list.sort(function (a, b) { return b.id - a.id; });
    var head = ['No. tiket'].concat(isC ? [] : ['Pelanggan'], ['Transaksi', 'Jenis', 'Kronologi', 'Status', 'Penyelesaian'], isC ? [] : ['Perbarui']);
    var rows = list.map(function (r) {
      var tds = '<td>' + h(r.ticket) + '</td>' + (isC ? '' : '<td>' + h(userName(r.customer_id)) + '</td>') +
        '<td>' + h(txCode(r.transaction_id)) + '</td><td>' + h(r.type) + '</td><td>' + h(r.story) + '</td><td>' +
        badge(r.status) + '</td><td>' + h(r.resolution) + '</td>';
      if (!isC) {
        tds += '<td><form data-form="update-complaint" class="cell-form"><input type="hidden" name="id" value="' + r.id + '">' +
          '<select class="input-sm" name="status">' + options(CP_STATUS, r.status) + '</select>' +
          '<input class="input-sm" name="resolution" placeholder="Catatan penyelesaian" value="' + h(r.resolution) + '">' +
          '<button class="btn btn-sm btn-primary">Simpan</button></form></td>';
      }
      return '<tr>' + tds + '</tr>';
    });
    return title('Pengaduan Pelayanan') + form + table(head, rows, head.length);
  };

  views.reports = function (u, params) {
    var from = params.from || today().slice(0, 8) + '01';
    var to = params.to || today();
    var inRange = db.transactions.filter(function (t) {
      var d = t.created_at.slice(0, 10);
      return d >= from && d <= to;
    }).sort(function (a, b) { return b.id - a.id; });
    var paid = inRange.filter(function (t) { return t.payment_status === 'Lunas'; });
    var revenue = paid.reduce(function (s, t) { return s + t.total; }, 0);
    var filter = '<div class="card mb-3 no-print"><form data-form="filter-report" class="grid" style="align-items:end">' +
      '<div class="col-4"><label>Dari tanggal</label><input type="date" name="from" value="' + h(from) + '"></div>' +
      '<div class="col-4"><label>Sampai tanggal</label><input type="date" name="to" value="' + h(to) + '"></div>' +
      '<div class="col-2"><button class="btn btn-primary btn-block">Tampilkan</button></div>' +
      '<div class="col-2"><button type="button" data-action="print" class="btn btn-gray btn-block">Cetak</button></div></form></div>';
    var sums = '<div class="grid mb-3"><div class="col-6"><div class="card p-sm"><span class="muted">Transaksi lunas</span><h3>' + paid.length +
      '</h3></div></div><div class="col-6"><div class="card p-sm"><span class="muted">Pendapatan diterima</span><h3>' + rupiah(revenue) + '</h3></div></div></div>';
    var rows = inRange.map(function (r) {
      return '<tr><td>' + h(r.code) + '</td><td>' + h(userName(r.customer_id)) + '</td><td>' + h(serviceName(r.service_id)) + '</td><td>' +
        h(r.weight) + ' kg</td><td>' + rupiah(r.total) + '</td><td>' + h(r.payment_status) + '</td><td>' + h(r.status) + '</td><td>' + h(r.created_at) + '</td></tr>';
    });
    return title('Laporan Transaksi dan Pendapatan') + filter + sums +
      table(['Kode', 'Pelanggan', 'Layanan', 'Berat', 'Total', 'Pembayaran', 'Status', 'Tanggal'], rows, 8);
  };

  /* ---------- Management Dashboard ---------- */
  var DEC = {
    revenue: ['Pendapatan', 'Total pembayaran berstatus Lunas pada periode.', 'Menilai pertumbuhan usaha; dasar menetapkan target bulanan, promo, atau penyesuaian tarif.'],
    trx: ['Jumlah transaksi', 'Banyaknya pesanan yang masuk (beban kerja).', 'Menentukan kebutuhan tenaga kerja, jam operasional, dan kapasitas mesin.'],
    time: ['Rata-rata waktu pengerjaan', 'Selisih waktu pesanan diterima sampai berstatus Selesai, dibanding ambang pemilik.', 'Memutuskan penambahan pekerja/lembur, atau perubahan janji estimasi selesai ke pelanggan.'],
    complaint: ['Pengaduan terbuka', 'Tiket yang belum Selesai atau Ditolak.', 'Memprioritaskan penanganan keluhan dan evaluasi prosedur pencatatan kondisi pakaian.'],
    unpaid: ['Belum dibayar', 'Nilai pesanan berstatus Belum Lunas.', 'Memutuskan penagihan, kewajiban bayar di muka, atau pembatasan pesanan pelanggan tertentu.'],
    g1: ['Grafik 1. Pendapatan harian', 'Tren pendapatan Lunas per tanggal.', 'Mengetahui hari ramai dan sepi: jadwal pekerja dan promo di hari sepi.'],
    g2: ['Grafik 2. Layanan terlaris', 'Pendapatan per jenis layanan.', 'Menentukan layanan yang dipromosikan/dipertahankan, dan kapan perlu menaikkan tarif atau menghentikan layanan.'],
    g3: ['Grafik 3. Waktu pengerjaan', 'Rata-rata jam pengerjaan per tanggal (merah = melewati ambang).', 'Mendeteksi hari bermasalah dan bukti perlunya tambahan kapasitas.'],
    tbl: ['Tabel analisis kinerja harian', 'Rekap transaksi, pendapatan, dan waktu per hari.', 'Evaluasi kinerja harian secara rinci dan bahan laporan ke pemilik.']
  };
  function parseDate(s) { return new Date(String(s).replace(' ', 'T')); }
  function dkey(d) { return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()); }
  function addDays(k, n) { var d = parseDate(k + ' 00:00:00'); d.setDate(d.getDate() + n); return dkey(d); }
  function nDays(a, b) { return Math.round((parseDate(b + ' 00:00:00') - parseDate(a + ' 00:00:00')) / 864e5) + 1; }
  var DAYN = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  function shortDate(k) { var d = parseDate(k + ' 00:00:00'); return DAYN[d.getDay()] + ' ' + d.getDate(); }
  function f1(n) { return n == null ? '-' : n.toFixed(1).replace('.', ','); }
  function kfmt(n) { return n >= 1e6 ? (n / 1e6).toFixed(1).replace('.0', '') + ' jt' : n >= 1e3 ? Math.round(n / 1e3) + 'rb' : String(Math.round(n)); }
  function avg(a) { return a.length ? a.reduce(function (s, x) { return s + x; }, 0) / a.length : null; }
  function nmax(v) { if (v <= 0) return 1; var p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; }

  function calc(from, to) {
    var days = [], map = {}, k = from, r;
    while (k <= to && days.length < 92) { var o = { date: k, n: 0, rev: 0, hrs: [] }; days.push(o); map[k] = o; k = addDays(k, 1); }
    r = { days: days, n: 0, rev: 0, hrs: [], unpaid: 0, svc: {} };
    db.transactions.forEach(function (t) {
      var d = map[t.created_at.slice(0, 10)]; if (!d) return;
      d.n++; r.n++;
      if (t.payment_status === 'Lunas') { d.rev += t.total; r.rev += t.total; var s = serviceName(t.service_id); r.svc[s] = (r.svc[s] || 0) + t.total; }
      else r.unpaid += t.total;
      if (t.finished_at) { var hh = (parseDate(t.finished_at) - parseDate(t.created_at)) / 36e5; d.hrs.push(hh); r.hrs.push(hh); }
    });
    days.forEach(function (d) { d.avg = avg(d.hrs); });
    r.avg = avg(r.hrs);
    return r;
  }
  function pct(cur, prev, goodUp) {
    if (!prev) return { t: 'Belum ada pembanding periode lalu', c: 'muted' };
    var p = (cur - prev) / prev * 100;
    return { t: (p >= 0 ? 'Naik ' : 'Turun ') + f1(Math.abs(p)) + '% dari periode lalu', p: p, c: (p >= 0) === goodUp ? 'good' : 'bad' };
  }

  function lineChart(labels, vals) {
    var W = 560, H = 230, L = 52, R = 14, T = 14, B = 30, max = nmax(Math.max.apply(null, vals)), iw = W - L - R, ih = H - T - B, n = vals.length;
    function X(i) { return L + (n > 1 ? i * iw / (n - 1) : iw / 2); }
    function Y(v) { return T + ih - v / max * ih; }
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="chart" role="img" aria-label="Grafik pendapatan harian">';
    for (var g = 0; g <= 4; g++) {
      var y = Y(max * g / 4);
      s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" stroke="#e2e8f0"/><text x="' + (L - 6) + '" y="' + (y + 4) + '" text-anchor="end" class="ct">' + kfmt(max * g / 4) + '</text>';
    }
    var pts = vals.map(function (v, i) { return X(i) + ',' + Y(v); }).join(' ');
    s += '<polygon points="' + X(0) + ',' + Y(0) + ' ' + pts + ' ' + X(n - 1) + ',' + Y(0) + '" fill="#2563eb" opacity=".1"/><polyline points="' + pts + '" fill="none" stroke="#2563eb" stroke-width="2.5"/>';
    vals.forEach(function (v, i) { s += '<circle cx="' + X(i) + '" cy="' + Y(v) + '" r="3.5" fill="#2563eb"><title>' + h(labels[i]) + ': ' + rupiah(v) + '</title></circle>'; });
    labels.forEach(function (l, i) { if (n <= 10 || i % Math.ceil(n / 10) === 0) s += '<text x="' + X(i) + '" y="' + (H - 8) + '" text-anchor="middle" class="ct">' + h(l) + '</text>'; });
    return s + '</svg>';
  }
  function colChart(labels, vals, thr) {
    var W = 560, H = 230, L = 40, R = 14, T = 16, B = 30, n = vals.length, iw = W - L - R, ih = H - T - B;
    var max = nmax(Math.max(thr * 1.15, Math.max.apply(null, vals.map(function (v) { return v || 0; }))));
    function Y(v) { return T + ih - v / max * ih; }
    var bw = iw / n, s = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="chart" role="img" aria-label="Grafik waktu pengerjaan">';
    for (var g = 0; g <= 4; g++) { var y = Y(max * g / 4); s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" stroke="#e2e8f0"/><text x="' + (L - 6) + '" y="' + (y + 4) + '" text-anchor="end" class="ct">' + Math.round(max * g / 4) + '</text>'; }
    vals.forEach(function (v, i) {
      var x = L + i * bw + bw * .2;
      if (v != null) s += '<rect x="' + x + '" y="' + Y(v) + '" width="' + bw * .6 + '" height="' + (Y(0) - Y(v)) + '" rx="3" fill="' + (v > thr ? '#dc2626' : '#2563eb') + '"><title>' + h(labels[i]) + ': ' + f1(v) + ' jam</title></rect><text x="' + (x + bw * .3) + '" y="' + (Y(v) - 4) + '" text-anchor="middle" class="ct">' + Math.round(v) + '</text>';
      if (n <= 12 || i % Math.ceil(n / 12) === 0) s += '<text x="' + (x + bw * .3) + '" y="' + (H - 8) + '" text-anchor="middle" class="ct">' + h(labels[i]) + '</text>';
    });
    return s + '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(thr) + '" y2="' + Y(thr) + '" stroke="#f97316" stroke-width="1.5" stroke-dasharray="5 4"/><text x="' + (W - R) + '" y="' + (Y(thr) - 4) + '" text-anchor="end" class="ct" fill="#c2410c">ambang ' + thr + ' jam</text></svg>';
  }
  function hbar(items) {
    if (!items.length) return '<p class="muted small">Belum ada pendapatan lunas pada periode ini.</p>';
    var max = Math.max.apply(null, items.map(function (x) { return x[1]; })), H = items.length * 38 + 8;
    var s = '<svg viewBox="0 0 400 ' + H + '" class="chart" role="img" aria-label="Pendapatan per layanan">';
    items.forEach(function (it, i) {
      var y = 6 + i * 38, w = Math.max(3, it[1] / max * 170);
      s += '<text x="0" y="' + (y + 19) + '" class="ct" style="font-size:12px">' + h(it[0]) + '</text><rect x="140" y="' + y + '" width="' + w + '" height="26" rx="4" fill="' + ['#0f2a5c', '#2563eb', '#f97316', '#16a34a'][i % 4] + '"/>' +
        '<text x="' + (146 + w) + '" y="' + (y + 18) + '" class="ct" style="font-size:12px">' + kfmt(it[1]) + '</text>';
    });
    return s + '</svg>';
  }

  views.management = function (u, params) {
    var sla = (db.settings && db.settings.sla) || 24;
    var to = params.to || today(), from = params.from || addDays(to, -6);
    if (from > to) { var tmp = from; from = to; to = tmp; }
    var len = Math.min(nDays(from, to), 92), pTo = addDays(from, -1), pFrom = addDays(pTo, -(len - 1));
    var c = calc(from, to), p = calc(pFrom, pTo);
    var openC = db.complaints.filter(function (x) { return x.status !== 'Selesai' && x.status !== 'Ditolak'; }).length;

    var dRev = pct(c.rev, p.rev, true), dTrx = pct(c.n, p.n, true);
    var dTime = c.avg == null ? { t: 'Belum ada pesanan selesai pada periode ini', c: 'muted' }
      : { t: (c.avg > sla ? 'Di atas ambang ' + sla + ' jam' : 'Sesuai ambang ' + sla + ' jam') + (p.avg != null ? '; ' + (c.avg >= p.avg ? 'lebih lambat ' : 'lebih cepat ') + f1(Math.abs(c.avg - p.avg)) + ' jam dari periode lalu' : ''), c: c.avg > sla ? 'bad' : 'good' };
    function card(color, key, val, d) {
      return '<div class="card stat mcard" style="border-left:5px solid ' + color + '"><div class="top"><span>' + DEC[key][0] + '</span></div><h3>' + val + '</h3>' +
        '<div class="small ' + d.c + '">' + h(d.t) + '</div><div class="small muted mt-2"><b>Keputusan:</b> ' + h(DEC[key][2]) + '</div></div>';
    }
    var cards = '<div class="stats mb-4">' +
      card('#16a34a', 'revenue', rupiah(c.rev), { t: dRev.t + (p.rev ? ' (' + rupiah(p.rev) + ')' : ''), c: dRev.c }) +
      card('#2563eb', 'trx', c.n + ' transaksi', { t: dTrx.t + (p.n ? ' (' + p.n + ' transaksi)' : ''), c: dTrx.c }) +
      card('#dc2626', 'time', f1(c.avg) + ' jam', dTime) +
      card('#f97316', 'complaint', openC + ' tiket', { t: 'Dari ' + db.complaints.length + ' tiket seluruhnya', c: openC ? 'bad' : 'good' }) +
      card('#7c3aed', 'unpaid', rupiah(c.unpaid), { t: 'Pesanan periode ini yang belum Lunas', c: c.unpaid ? 'bad' : 'good' }) + '</div>';

    var labels = c.days.map(function (d) { return shortDate(d.date); });
    var svc = Object.keys(c.svc).map(function (k) { return [k, c.svc[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
    function box(key, body) { return '<div class="card"><h5>' + DEC[key][0] + '</h5>' + body + '<div class="hint small"><b>Keputusan yang didukung:</b> ' + h(DEC[key][2]) + '</div></div>'; }
    var tot = { n: 0, rev: 0 };
    var rows = c.days.map(function (d) {
      tot.n += d.n; tot.rev += d.rev;
      var st = d.avg == null ? '<span class="muted">-</span>' : '<span class="badge ' + (d.avg > sla ? 'red">Melewati' : 'green">Sesuai') + '</span>';
      return '<tr><td>' + h(shortDate(d.date)) + '</td><td>' + d.n + '</td><td>' + rupiah(d.rev) + '</td><td>' + f1(d.avg) + '</td><td>' + st + '</td></tr>';
    });
    rows.push('<tr><td><b>Total</b></td><td><b>' + tot.n + '</b></td><td><b>' + rupiah(tot.rev) + '</b></td><td><b>' + f1(c.avg) + '</b></td><td></td></tr>');
    var tableCard = box('tbl', '<div class="table-wrap mb-2"><table><thead><tr><th>Tanggal</th><th>Trx</th><th>Pendapatan</th><th>Rata-rata jam</th><th>Status</th></tr></thead><tbody>' + rows.join('') + '</tbody></table></div>');

    // Skenario keputusan (dibangun dari data periode terpilih)
    var timed = c.days.filter(function (d) { return d.avg != null; });
    var worst = timed.slice().sort(function (a, b) { return b.avg - a.avg; })[0];
    var quiet = c.days.slice().sort(function (a, b) { return a.n - b.n; })[0];
    var late = timed.filter(function (d) { return d.avg > sla; }).length;
    var sc, top = svc.length ? svc[0][0] : '-', unp = c.unpaid ? ' Tagih piutang ' + rupiah(c.unpaid) + ' dan minta pembayaran di muka untuk pelanggan yang sering menunggak.' : '';
    if (c.avg != null && c.avg > sla) {
      sc = ['Rata-rata waktu pengerjaan ' + f1(c.avg) + ' jam melewati ambang ' + sla + ' jam; ' + late + ' dari ' + timed.length + ' hari melewati ambang, terburuk ' + worst.date + ' (' + f1(worst.avg) + ' jam). Jumlah transaksi ' + dTrx.t.toLowerCase() + '. Pengaduan terbuka: ' + openC + ' tiket.',
        'Jika volume naik tetapi tenaga kerja tetap, antrean cuci/kering/setrika menumpuk, pelanggan menunggu lebih lama, dan risiko pengaduan naik. Layanan penyumbang pendapatan terbesar: ' + top + '.',
        ['A. Tambah 1 pekerja paruh waktu atau lembur pada hari ramai', 'B. Batasi pesanan Express saat antrean penuh dan beri estimasi selesai yang lebih realistis', 'C. Tidak mengubah apa pun'],
        'Pilih A dan B. Target: rata-rata waktu pengerjaan kembali ≤ ' + sla + ' jam dalam 2 minggu tanpa penurunan pendapatan. Pantau Grafik 3 dan kartu Pengaduan Terbuka.' + unp];
    } else {
      sc = ['Waktu pengerjaan ' + f1(c.avg) + ' jam (ambang ' + sla + ' jam). Pendapatan ' + dRev.t.toLowerCase() + '. Hari paling sepi: ' + (quiet ? quiet.date : '-') + ' (' + (quiet ? quiet.n : 0) + ' transaksi).',
        'Kapasitas masih longgar sehingga ada ruang menambah volume tanpa menurunkan kualitas.',
        ['A. Promo diskon di hari sepi', 'B. Pertahankan operasional saat ini', 'C. Naikkan tarif'],
        'Pilih A untuk hari sepi, evaluasi setelah 1 minggu lewat dashboard ini.' + unp];
    }
    var scenario = '<div class="card mt-3"><h5 class="mb-2">Skenario pengambilan keputusan (dibuat otomatis dari data periode ini)</h5>' +
      '<div class="stack"><p><b>Situasi:</b> ' + h(sc[0]) + '</p><p><b>Analisis:</b> ' + h(sc[1]) + '</p><p><b>Alternatif:</b></p><ul>' +
      sc[2].map(function (x) { return '<li>' + h(x) + '</li>'; }).join('') + '</ul><p><b>Keputusan:</b> ' + h(sc[3]) + '</p></div></div>';

    var guide = '<div class="card mt-3"><h5 class="mb-2">Panduan: indikator dan keputusan manajerial</h5><div class="table-wrap"><table><thead><tr><th>Indikator / visualisasi</th><th>Cara membaca</th><th>Keputusan yang didukung</th></tr></thead><tbody>' +
      Object.keys(DEC).map(function (k) { return '<tr><td><b>' + h(DEC[k][0]) + '</b></td><td>' + h(DEC[k][1]) + '</td><td>' + h(DEC[k][2]) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';

    var filter = '<div class="card mb-3 no-print"><form data-form="filter-mgmt" class="grid" style="align-items:end">' +
      '<div class="col-3"><label>Dari tanggal</label><input type="date" name="from" value="' + h(from) + '"></div>' +
      '<div class="col-3"><label>Sampai tanggal</label><input type="date" name="to" value="' + h(to) + '"></div>' +
      '<div class="col-2"><label>Ambang waktu (jam)</label><input type="number" min="1" name="sla" value="' + sla + '"></div>' +
      '<div class="col-2"><button class="btn btn-primary btn-block">Terapkan</button></div>' +
      '<div class="col-2"><button type="button" data-action="print" class="btn btn-gray btn-block">Cetak</button></div></form>' +
      '<div class="small muted mt-2">Pembanding: ' + h(pFrom) + ' s.d. ' + h(pTo) + ' (' + len + ' hari sebelumnya). Semua angka dihitung langsung dari data transaksi dan pengaduan di sistem.</div></div>';
    var demo = '<form data-form="add-demo" class="no-print mt-3"><button class="btn btn-gray btn-sm">Tambah data contoh (14 hari) untuk uji dashboard</button></form>';

    return '<div class="flex-between mb-3"><div><h2 class="page-title" style="margin:0">Management Dashboard | Uni Laundry</h2>' +
      '<div class="muted small">Periode: ' + h(from) + ' s.d. ' + h(to) + '</div></div></div>' + filter + cards +
      '<div class="grid mb-3"><div class="col-7">' + box('g1', lineChart(labels, c.days.map(function (d) { return d.rev; }))) + '</div>' +
      '<div class="col-5">' + box('g2', hbar(svc)) + '</div>' +
      '<div class="col-5">' + box('g3', colChart(labels, c.days.map(function (d) { return d.avg; }), sla)) + '</div>' +
      '<div class="col-7">' + tableCard + '</div></div>' + scenario + guide + demo;
  };

  /* ---------- Rute & layout ---------- */
  var STAFF = ['admin', 'owner'];
  var routes = {
    'dashboard': { label: 'Dashboard', roles: ['admin', 'owner', 'customer'], pageTitle: 'Dashboard' },
    'management': { label: 'Management Dashboard', roles: STAFF, pageTitle: 'Management Dashboard' },
    'my-orders': { label: 'Pesanan Saya', roles: ['customer'], pageTitle: 'Pesanan Saya' },
    'transactions': { label: 'Transaksi', roles: STAFF, pageTitle: 'Transaksi' },
    'customers': { label: 'Pelanggan', roles: STAFF, pageTitle: 'Data Pelanggan' },
    'services': { label: 'Layanan', roles: STAFF, pageTitle: 'Layanan' },
    'complaints': { label: 'Pengaduan', roles: ['admin', 'owner', 'customer'], pageTitle: 'Pengaduan' },
    'reports': { label: 'Laporan', roles: STAFF, pageTitle: 'Laporan' }
  };

  function parseHash() {
    var raw = (location.hash || '').replace(/^#\/?/, '');
    var parts = raw.split('?'), params = {};
    if (parts[1]) {
      parts[1].split('&').forEach(function (kv) {
        var p = kv.split('=');
        try { params[decodeURIComponent(p[0])] = decodeURIComponent((p[1] || '').replace(/\+/g, ' ')); }
        catch (e) { /* abaikan parameter rusak */ }
      });
    }
    return { path: parts[0], params: params };
  }

  function flashHtml() {
    if (!flash) return '';
    var out = '<div class="alert alert-' + (flash.type === 'danger' ? 'danger' : 'success') + '">' + h(flash.msg) + '</div>';
    flash = null;
    return out;
  }

  function renderLogin() {
    document.title = 'Login - Uni Laundry';
    app.innerHTML = '<div class="login-wrap"><div class="card"><div class="text-center mb-4">' +
      '<div class="login-logo">🧺</div><h2 class="page-title">Masuk Uni Laundry</h2><p class="muted">Silakan masuk sesuai akun Anda.</p></div>' +
      flashHtml() +
      '<form data-form="login"><div class="mb-3"><label>Email</label><input type="email" name="email" required></div>' +
      '<div class="mb-3"><label>Password</label><input type="password" name="password" required></div>' +
      '<button class="btn btn-primary btn-block">Login</button></form><hr>' +
      '<div class="small muted"><b>Akun demo:</b><br>Admin: admin@unilaundry.test / password<br>' +
      'Pelanggan: pelanggan@unilaundry.test / password<br>Pemilik: pemilik@unilaundry.test / password</div>' +
      '<div class="mt-3"><button class="link-btn" data-action="reset-demo">Reset semua data ke data demo</button></div></div></div>';
  }

  function render() {
    var r = parseHash(), u = currentUser();
    if (!u) {
      if (r.path !== 'login') { location.hash = '#/login'; return; }
      renderLogin();
      return;
    }
    if (r.path === 'login') { location.hash = '#/dashboard'; return; }
    var route = routes[r.path];
    if (!route) { location.hash = '#/dashboard'; return; }
    if (route.roles.indexOf(u.role) === -1) {
      notify('Anda tidak memiliki akses ke halaman tersebut.', 'danger');
      location.hash = '#/dashboard';
      return;
    }
    document.title = route.pageTitle + ' - Uni Laundry';
    var links = Object.keys(routes).filter(function (k) { return routes[k].roles.indexOf(u.role) !== -1; })
      .map(function (k) {
        return '<a href="#/' + k + '" class="' + (k === r.path ? 'active' : '') + '">' + h(routes[k].label) + '</a>';
      }).join('');
    app.innerHTML = '<nav class="topbar"><span class="brand">🧺 Uni Laundry</span><div class="nav">' + links + '</div>' +
      '<div class="userbox"><span>' + h(u.name) + ' <span class="badge">' + h(ROLE_LABEL[u.role]) + '</span></span>' +
      '<button class="btn btn-sm btn-gray" data-action="logout">Keluar</button></div></nav>' +
      '<main class="container">' + flashHtml() + views[r.path](u, r.params) + '</main>' +
      '<div class="footer">Uni Laundry — prototipe sistem informasi (HTML, CSS, JavaScript)</div>';
  }

  /* ---------- Aksi form ---------- */
  function done(msg, type) { notify(msg, type); render(); }

  var handlers = {
    'login': function (d) {
      var email = String(d.email || '').trim().toLowerCase();
      var user = db.users.filter(function (x) {
        return x.email.toLowerCase() === email && x.active && x.password === String(d.password || '');
      })[0];
      if (!user) { notify('Email atau password tidak sesuai.', 'danger'); render(); return; }
      try { sessionStorage.setItem(SESSION_KEY, String(user.id)); } catch (e) { /* ignore */ }
      location.hash = '#/dashboard';
      render();
    },

    'create-customer': function (d) {
      if (!can('admin', 'owner')) return;
      var name = String(d.name || '').trim(), email = String(d.email || '').trim();
      if (!name || !email) return done('Email sudah digunakan atau data tidak valid.', 'danger');
      var dup = db.users.some(function (x) { return x.email.toLowerCase() === email.toLowerCase(); });
      if (dup) return done('Email sudah digunakan atau data tidak valid.', 'danger');
      db.users.push({ id: nextId(db.users), name: name, email: email, password: 'password', role: 'customer',
        phone: String(d.phone || '').trim(), address: String(d.address || '').trim(), active: 1 });
      save();
      done('Pelanggan berhasil ditambahkan. Password awal: password.');
    },

    'create-service': function (d) {
      if (!can('admin', 'owner')) return;
      var name = String(d.name || '').trim(), price = parseInt(d.price, 10) || 0;
      if (name && price > 0) {
        db.services.push({ id: nextId(db.services), name: name, price: price });
        save();
        return done('Layanan berhasil ditambahkan.');
      }
      done('Nama layanan dan tarif harus diisi dengan benar.', 'danger');
    },

    'create-transaction': function (d) {
      if (!can('admin', 'owner')) return;
      var cust = byId(db.users, Number(d.customer_id));
      var svc = byId(db.services, Number(d.service_id));
      var weight = parseFloat(d.weight) || 0;
      var method = d.payment_method === 'QRIS' ? 'QRIS' : 'Tunai';
      if (cust && cust.role === 'customer' && svc && weight > 0) {
        var code;
        do { code = 'UNI' + yymmdd() + String(randInt(1, 9999)).padStart(4, '0'); }
        while (db.transactions.some(function (t) { return t.code === code; }));
        db.transactions.push({
          id: nextId(db.transactions), code: code, customer_id: cust.id, service_id: svc.id, weight: weight,
          items: String(d.items || '').trim(), condition_note: String(d.condition_note || '').trim(),
          total: Math.round(weight * svc.price), payment_method: method, payment_status: 'Belum Lunas',
          status: 'Menunggu antrean', created_at: stamp()
        });
        save();
        return done('Transaksi dibuat. Kode pesanan: ' + code);
      }
      done('Periksa kembali data transaksi.', 'danger');
    },

    'update-status': function (d) {
      if (!can('admin', 'owner')) return;
      var t = byId(db.transactions, Number(d.id));
      if (t && TX_STATUS.indexOf(d.status) !== -1) {
        t.status = d.status;
        if (d.status === 'Selesai') { if (!t.finished_at) t.finished_at = stamp(); } else { delete t.finished_at; }
        save();
        return done('Status pesanan diperbarui.');
      }
      render();
    },

    'confirm-payment': function (d) {
      if (!can('admin', 'owner')) return;
      var t = byId(db.transactions, Number(d.id));
      if (t) { t.payment_status = 'Lunas'; save(); return done('Pembayaran dikonfirmasi.'); }
      render();
    },

    'create-complaint': function (d) {
      var u = currentUser();
      if (!can('customer')) return done('Data pengaduan belum lengkap atau transaksi tidak valid.', 'danger');
      var t = byId(db.transactions, Number(d.transaction_id));
      var story = String(d.story || '').trim();
      if (t && t.customer_id === u.id && CP_TYPES.indexOf(d.type) !== -1 && story) {
        var ticket;
        do { ticket = 'ADU' + yymmdd() + randInt(100, 999); }
        while (db.complaints.some(function (c) { return c.ticket === ticket; }));
        db.complaints.push({ id: nextId(db.complaints), ticket: ticket, transaction_id: t.id, customer_id: u.id,
          type: d.type, story: story, status: 'Diterima', resolution: '', created_at: stamp() });
        save();
        location.hash = '#/complaints';
        return done('Pengaduan dikirim dengan nomor tiket ' + ticket + '.');
      }
      done('Data pengaduan belum lengkap atau transaksi tidak valid.', 'danger');
    },

    'update-complaint': function (d) {
      if (!can('admin', 'owner')) return;
      var c = byId(db.complaints, Number(d.id));
      if (c && CP_STATUS.indexOf(d.status) !== -1) {
        c.status = d.status;
        c.resolution = String(d.resolution || '').trim();
        save();
        return done('Status pengaduan diperbarui.');
      }
      render();
    },

    'filter-mgmt': function (d) {
      if (!can('admin', 'owner')) return;
      var sla = parseInt(d.sla, 10);
      if (sla > 0) { db.settings = db.settings || {}; db.settings.sla = sla; save(); }
      var next = '#/management?from=' + encodeURIComponent(d.from || '') + '&to=' + encodeURIComponent(d.to || '');
      if (location.hash === next) render(); else location.hash = next;
    },

    'add-demo': function () {
      if (!can('admin', 'owner')) return;
      var ids = db.users.filter(function (x) { return x.role === 'customer'; }).map(function (x) { return x.id; });
      if (!ids.length) return done('Belum ada pelanggan.', 'danger');
      var add = demoTx(nextId(db.transactions), ids, 14, Date.now() % 233280);
      db.transactions = db.transactions.concat(add);
      save();
      done(add.length + ' transaksi contoh ditambahkan.');
    },

    'filter-report': function (d) {
      var next = '#/reports?from=' + encodeURIComponent(d.from || '') + '&to=' + encodeURIComponent(d.to || '');
      if (location.hash === next) render(); else location.hash = next;
    }
  };

  document.addEventListener('submit', function (e) {
    var form = e.target.closest ? e.target.closest('form[data-form]') : null;
    if (!form) return;
    e.preventDefault();
    var fn = handlers[form.getAttribute('data-form')];
    if (!fn) return;
    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = v; });
    fn(data);
  });

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!el) return;
    var action = el.getAttribute('data-action');
    if (action === 'logout') {
      try { sessionStorage.removeItem(SESSION_KEY); } catch (err) { /* ignore */ }
      location.hash = '#/login';
      render();
    } else if (action === 'print') {
      window.print();
    } else if (action === 'reset-demo') {
      if (window.confirm('Semua data akan dikembalikan ke data demo. Lanjutkan?')) {
        try { localStorage.removeItem(DB_KEY); } catch (err) { /* ignore */ }
        db = load();
        notify('Data dikembalikan ke data demo.');
        render();
      }
    }
  });

  window.addEventListener('hashchange', render);
  render();
})();
