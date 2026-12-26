/* panel-inti.js — mesin panel: sesi, data di memori (pindah menu tanpa menunggu server), antrean simpan, router, umpan balik. */
(function (W, D) {
  'use strict';
  var CFG = W.APP_CONFIG || {}, MP = W.MN_PANEL, R = W.MNRender, E = R.e, P = W.MNPanel = { hal: {} };
  var qs = function (s, e) { return (e || D).querySelector(s); }, qsa = function (s, e) { return Array.prototype.slice.call((e || D).querySelectorAll(s)); };
  var S = P.S = { token: '', admin: null, data: null, draf: { konten: {}, journey: null, skills: null, proyek: {}, cerita: {} }, tulis: 0, epoch: 0, media: {}, ui: {} };
  var ik = P.ik = function (n, k) { return '<svg class="ik' + (k ? ' ' + k : '') + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  P.qs = qs; P.qsa = qsa; P.E = E;
  P.akarSitus = new URL(MP.akar, location.href.split('#')[0]).href;
  var ss = { ambil: function (k) { try { return JSON.parse(sessionStorage.getItem('mnp_' + k)); } catch (e) { return null; } }, taruh: function (k, v) { try { sessionStorage.setItem('mnp_' + k, JSON.stringify(v)); } catch (e) { } }, hapus: function () { try { Object.keys(sessionStorage).forEach(function (k) { if (/^mnp_/.test(k)) sessionStorage.removeItem(k); }); } catch (e) { } } };
  P.jeda = function (fn, ms) { var t; return function () { var a = arguments; clearTimeout(t); t = setTimeout(function () { fn.apply(null, a); }, ms); }; };

  /* ===== API: POST text/plain (tanpa preflight). Hanya BACA yang diulang otomatis saat jaringan putus. ===== */
  var BACA = { getAdminData: 1, authConfig: 1, ambilMedia: 1, tesGithub: 1, ping: 1 };
  var api = P.api = function (aksi, payload, o) {
    o = o || {}; var coba = o._n || 0, ctrl = new AbortController(), batas = setTimeout(function () { ctrl.abort(); }, o.batas || 60000);
    if (W.MN_DEMO) return W.MN_DEMO(aksi, payload || {}, S.token).then(periksa);
    if (!/\/exec$/.test(CFG.GAS_URL || '') || /GANTI/.test(CFG.GAS_URL)) { clearTimeout(batas); return Promise.reject({ code: 'KONFIG', message: 'js/config.js belum berisi URL /exec dari Apps Script.' }); }
    return fetch(CFG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: aksi, payload: payload || {}, token: S.token }), signal: ctrl.signal, redirect: 'follow' })
      .then(function (r) { return r.text(); }).then(function (t) { clearTimeout(batas); try { return JSON.parse(t); } catch (e) { throw { code: 'SERVER', message: 'Server membalas tidak dikenal. Periksa URL /exec dan akses "Siapa saja".' }; } })
      .then(function (r) { if (!r.ok && r.error.code === 'SERVER_BUSY' && coba < 3) return tunda(800 * (coba + 1)).then(function () { return api(aksi, payload, Object.assign({}, o, { _n: coba + 1 })); }); return periksa(r); }, function (er) { clearTimeout(batas); if (er && er.code) throw er; if (BACA[aksi] && coba < 2) return tunda(700 * (coba + 1)).then(function () { return api(aksi, payload, Object.assign({}, o, { _n: coba + 1 })); }); throw { code: 'JARINGAN', message: er && er.name === 'AbortError' ? 'Server terlalu lama membalas. Coba lagi.' : 'Tidak bisa terhubung ke server. Periksa internet Anda.' }; });
    function periksa(r) { if (r && r._ok) return r.d; if (r.ok) return r.data; if (r.error.code === 'AUTH_REQUIRED') Sesi.berakhir(); throw r.error; }
  };
  function tunda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); } P.tunda = tunda;

  /* ===== Umpan balik ===== */
  var tumpuk = [];
  var UI = P.UI = {
    toast: function (t, jenis, aksi) {
      var w = qs('#toast'), e = D.createElement('div'); if (!w) return; e.className = 'toast ' + (jenis || 'ok'); e.setAttribute('role', jenis === 'salah' ? 'alert' : 'status'); e.innerHTML = ik({ salah: 'circle-x', awas: 'triangle-alert', info: 'info' }[jenis] || 'circle-check') + '<span></span>' + (aksi ? '<button type="button"></button>' : ''); qs('span', e).textContent = t;
      var tutup = function () { if (e.dataset.x) return; e.dataset.x = 1; e.classList.add('keluar'); setTimeout(function () { e.remove(); }, 240); }; if (aksi) { var b = qs('button', e); b.textContent = aksi.label; b.onclick = function () { aksi.fn(); tutup(); }; }
      w.appendChild(e); while (w.children.length > (innerWidth < 860 ? 2 : 4)) w.firstChild.remove(); setTimeout(tutup, jenis === 'salah' ? 7000 : aksi ? 6000 : 3600);
    },
    galat: function (er) { UI.toast(er && er.message ? er.message : 'Terjadi kendala. Coba lagi.', er && er.code === 'VALIDATION' ? 'awas' : 'salah'); },
    modal: function (o) {
      var t = D.createElement('div'); t.className = 'tirai'; t.innerHTML = '<div class="modal' + (o.lebar ? ' lebar' : '') + '" role="dialog" aria-modal="true" aria-label="' + E(o.judul) + '"><div class="modal-atas"><h2>' + (o.ikon ? '<span class="modal-ik ' + (o.warna || '') + '">' + ik(o.ikon) + '</span>' : '') + E(o.judul) + '</h2><button type="button" class="btn-ik" data-tutup aria-label="Tutup">' + ik('x') + '</button></div><div class="modal-isi">' + o.isi + '</div>' + (o.kaki === false ? '' : '<div class="modal-kaki">' + (o.kaki || '<button type="button" class="btn" data-tutup>Tutup</button>') + '</div>') + '</div>';
      D.body.appendChild(t); var fokus = D.activeElement, api = { el: t, tutup: function (v) { if (api.x) return; api.x = 1; t.classList.remove('buka'); tumpuk = tumpuk.filter(function (a) { return a !== api; }); if (!tumpuk.length) D.body.classList.remove('kunci'); setTimeout(function () { t.remove(); }, 240); if (o.saatTutup) o.saatTutup(v); if (fokus && fokus.isConnected) fokus.focus({ preventScroll: true }); } };
      var lahir = Date.now(); t.addEventListener('mousedown', function (e) { if (e.target === t && !o.kukuh && Date.now() - lahir > 400) api.tutup(); });   /* klik dobel tidak langsung menutup */
      t.addEventListener('click', function (e) { if (e.target.closest('[data-tutup]')) api.tutup(); });
      t.addEventListener('keydown', function (e) { if (e.key !== 'Tab') return; var f = qsa('a[href],button:not([disabled]),input,select,textarea', t).filter(function (x) { return x.offsetParent; }), a = f[0], z = f[f.length - 1]; if (e.shiftKey && D.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && D.activeElement === z) { e.preventDefault(); a.focus(); } });
      tumpuk.push(api); D.body.classList.add('kunci'); requestAnimationFrame(function () { void t.offsetWidth; t.classList.add('buka'); }); var f = qs('[autofocus]', t) || qs('.modal-kaki .btn:last-child', t) || qs('[data-tutup]', t); if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 40); return api;
    },
    tanya: function (o) { return new Promise(function (ok) { var m = UI.modal({ judul: o.judul, ikon: o.bahaya ? 'trash-2' : o.ikon || 'triangle-alert', warna: o.bahaya ? 'bahaya' : 'awas', isi: o.html || '<p>' + E(o.pesan) + '</p>', kaki: '<button type="button" class="btn" data-tutup>' + E(o.batal || 'Batal') + '</button><button type="button" class="btn ' + (o.bahaya ? 'bahaya' : 'utama') + '" data-ya>' + E(o.ya || 'Lanjut') + '</button>', saatTutup: function (v) { ok(v === true); } }); qs('[data-ya]', m.el).onclick = function () { m.tutup(true); }; }); },
    /* tombol untuk kerja yang memang harus ditunggu (unggah, impor, terbit) */
    kerja: function (b, fn) { if (b && b.classList.contains('memuat')) return new Promise(function () { }); if (b) { b.classList.add('memuat'); b.setAttribute('aria-busy', 'true'); } var s = function () { if (b) { b.classList.remove('memuat'); b.removeAttribute('aria-busy'); } }; return Promise.resolve().then(fn).then(function (r) { s(); return r; }, function (e) { s(); UI.galat(e); throw e; }); },
    kosong: function (j, t, a) { return '<div class="kosong">' + ik('inbox') + '<b>' + E(j) + '</b><p>' + E(t || '') + '</p>' + (a || '') + '</div>'; }
  };
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (tumpuk.length) tumpuk[tumpuk.length - 1].tutup(); else { var k = qs('.app'); if (k) k.classList.remove('buka'); } } if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's' && S.data) { e.preventDefault(); var b = qs('.bilah-simpan [data-simpan]:not([disabled])'); if (b) b.click(); } });

  /* ===== Data: satu salinan di memori. Simpan tampil seketika, server menyusul lewat antrean. ===== */
  P.pakaiData = function (d) { d.adaCerita = d.adaCerita !== undefined ? d.adaCerita : !!d.halaman; d.halaman = d.halaman || []; d.blok = d.blok || []; S.data = d; S.peta = {}; d.konten.forEach(function (r) { S.peta[r.key] = r; }); ss.taruh('data', d); };
  var antre = Promise.resolve(), simpanSnap = P.jeda(function () { ss.taruh('data', S.data); }, 800);
  /* o.batal dipanggil bila server menolak: keadaan semula dikembalikan dan isian tidak hilang */
  P.tulis = function (aksi, payload, o) {
    o = o || {}; S.tulis++; S.epoch++; bar(); simpanSnap();
    var h = antre.then(function () { return api(aksi, JSON.parse(JSON.stringify(payload).replace(/"baru-[\w-]+"/g, function (m) { return '"' + P.resmi(m.slice(1, -1)) + '"'; }))); }).then(function (d) { S.tulis--; if (d && d.peta) resmikan(d.peta); if (o.sukses) o.sukses(d); S.simpanOk = Date.now(); bar(); setTimeout(bar, 4100); segarNanti(); return d; }, function (e) { S.tulis--; if (o.batal) o.batal(e); bar(); if (e.code !== 'AUTH_REQUIRED') { UI.galat(e); setTimeout(function () { P.segarkan(true).catch(function () { }); }, 1200); } P.gambarDiam(); throw e; });
    antre = h.catch(function () { }); return h;
  };
  /* Baris baru memakai id sementara. Begitu server memberi id tetap, semua yang memegang id lama ikut disesuaikan. */
  var tetap = {}; P.resmi = function (id) { return tetap[id] || id; }; P.idBaru = function () { return 'baru-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); };
  function resmikan(peta) {
    Object.keys(peta).forEach(function (a) {
      var b = tetap[a] = peta[a]; [S.data.projects, S.data.journey, S.data.skills, S.data.halaman, S.data.blok, S.draf.journey || [], S.draf.skills || []].concat(Object.keys(S.draf.cerita).map(function (k) { return S.draf.cerita[k].b.concat(S.draf.cerita[k].h); })).forEach(function (d) { d.forEach(function (x) { if (x.id === a) x.id = b; }); });
      [S.draf.proyek, S.draf.cerita, (S.ui.projects || {}).pilih || {}, (S.ui.cerita || {}).buka || {}].forEach(function (o) { if (a in o) { o[b] = o[a]; delete o[a]; } }); qsa('[data-id="' + a + '"]').forEach(function (e) { e.dataset.id = b; }); qsa('a[href*="' + a + '"]').forEach(function (e) { e.setAttribute('href', e.getAttribute('href').replace(a, b)); });
      if (kini && kini.arg === a) { kini.arg = b; history.replaceState(null, '', '#' + MP.awalan + '/' + kini.id + '/' + b); }
    });
  }
  P.segarkan = function (paksa) {
    if (S.tulis || !S.token) return Promise.resolve(); var ep = S.epoch;
    return api('getAdminData', paksa ? {} : { versi: S.data && S.data.versi }, { batas: 45000 }).then(function (d) {
      if (d.sama || ep !== S.epoch) return; var lama = S.data; P.pakaiData(d); bar(); badge();
      if (lama) { var ada = {}; lama.inbox.forEach(function (m) { ada[m.id] = 1; }); d.inbox.filter(function (m) { return !ada[m.id] && m.status === 'Baru'; }).slice(0, 2).forEach(function (m) { UI.toast('Pesan baru dari ' + m.nama, 'info', { label: 'Buka', fn: function () { P.ke('inbox/' + m.id); } }); }); }
      P.gambarDiam();
    });
  };
  var segarNanti = P.jeda(function () { P.segarkan().catch(function () { }); }, 1500), gerakAkhir = Date.now(); ['pointerdown', 'keydown', 'wheel'].forEach(function (v) { addEventListener(v, function () { gerakAkhir = Date.now(); }, { passive: true }); });
  (function detak() { setTimeout(function () { if (!D.hidden && S.data) P.segarkan().catch(function () { }); detak(); }, Date.now() - gerakAkhir > 120000 ? 180000 : 60000); })();
  D.addEventListener('visibilitychange', function () { if (!D.hidden && S.data) segarNanti(); });

  /* draf isian */
  P.nilai = function (k) { var r = S.peta[k] || { value_id: '', value_en: '' }, d = S.draf.konten[k]; return d ? { id: d.value_id, en: d.value_en } : { id: r.value_id, en: r.value_en }; };
  P.ubah = function (k, bhs, v) { var r = S.peta[k], d = S.draf.konten[k] || { value_id: r.value_id, value_en: r.value_en }; d['value_' + bhs] = v; if (d.value_id === r.value_id && d.value_en === r.value_en) delete S.draf.konten[k]; else S.draf.konten[k] = d; bar(); };
  P.drafDi = function (keys) { return keys.filter(function (k) { return S.draf.konten[k]; }); };
  P.efektif = function () { var d = S.data, k = d.konten.map(function (r) { var x = S.draf.konten[r.key]; return x ? Object.assign({}, r, x) : r; }); return { konten: k, projects: d.projects, journey: S.draf.journey || d.journey, halaman: d.halaman, blok: d.blok, skills: S.draf.skills || d.skills }; };
  P.simpanKonten = function (keys) {
    var ub = P.drafDi(keys); if (!ub.length) return Promise.resolve(); var er = {}; ub.forEach(function (k) { var x = cekKonten(S.peta[k], S.draf.konten[k].value_id); if (x) er[k] = x; }); if (Object.keys(er).length) return Promise.reject({ code: 'VALIDATION', message: er[Object.keys(er)[0]], fields: er });
    var lama = ub.map(function (k) { return Object.assign({}, S.peta[k]); }), kirim = ub.map(function (k) { return Object.assign({ key: k }, S.draf.konten[k]); }), ubahLama = S.data.terbit.ubah;
    ub.forEach(function (k) { Object.assign(S.peta[k], S.draf.konten[k], { contoh: false }); delete S.draf.konten[k]; }); S.data.terbit.ubah = Date.now(); bar();
    return P.tulis('saveContent', { konten: kirim }, { batal: function () { lama.forEach(function (r, i) { var kini = S.peta[r.key]; Object.assign(kini, r); if (!S.draf.konten[r.key]) S.draf.konten[r.key] = { value_id: kirim[i].value_id, value_en: kirim[i].value_en }; }); S.data.terbit.ubah = ubahLama; } });
  };
  function cekKonten(r, v) { v = String(v || '').trim(); if (!v) return ''; if (r.tipe === 'url' && !/^https?:\/\/\S+$/.test(v)) return 'Tautan harus diawali https://'; if (r.tipe === 'warna' && !/^#[0-9a-f]{6}$/i.test(v)) return 'Kode warna harus seperti #1560E8'; if (r.key === 'kontak_email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Alamat email tidak valid'; if (r.key === 'kontak_wa' && !/^\+?[\d\s().-]{9,20}$/.test(v)) return 'Nomor WhatsApp tidak valid'; if (r.key === 'seo_ga4' && !/^G-[A-Z0-9]{4,}$/i.test(v)) return 'ID GA4 diawali G-'; return ''; }
  P.adaDraf = function () { var d = S.draf; return Object.keys(d.konten).length + (d.journey ? 1 : 0) + (d.skills ? 1 : 0) + Object.keys(d.proyek).length + Object.keys(d.cerita).length; };
  addEventListener('beforeunload', function (e) { if (S.tulis || (S.data && P.adaDraf())) { e.preventDefault(); e.returnValue = ''; } });

  /* ===== Gambar: pakai pratinjau lokal dulu, lalu Drive ===== */
  P.src = function (u) { u = String(u || ''); var m = u.match(/(?:\/d\/|id=)([\w-]{10,})#/); if (m) return S.media[m[1]] || u.split('#')[0]; return /^assets\//.test(u) ? P.akarSitus + u : u; };
  D.addEventListener('error', function (e) { var i = e.target; if (i.tagName !== 'IMG' || i.dataset.coba) return; i.dataset.coba = 1; var m = i.src.match(/\/d\/([\w-]{10,})/); if (m && S.token) api('ambilMedia', { id: m[1] }).then(function (d) { S.media[m[1]] = 'data:image/webp;base64,' + d.base64; i.src = S.media[m[1]]; }, function () { i.classList.add('rusak'); }); else i.classList.add('rusak'); }, true);

  /* ===== Router & kerangka ===== */
  var MENU = P.MENU = [['dashboard', 'Dashboard', 'layout-dashboard'], ['kunjungan', 'Kunjungan', 'activity'], ['konten', 'Editor Konten', 'file-pen'], ['projects', 'Kelola Projects', 'folder-open'], ['journey', 'Journey & Skills', 'route'], ['cerita', 'Halaman Cerita', 'book-open'], ['inbox', 'Inbox Pesan', 'inbox'], ['seo', 'Pengaturan SEO', 'search'], ['tampilan', 'Pengaturan Tampilan', 'swatch-book'], ['log', 'Log Admin', 'history'], ['integrasi', 'Integrasi', 'plug'], ['data', 'Data & Cadangan', 'database-backup']];
  P.ke = function (r, ganti) { var h = '#' + MP.awalan + '/' + r; if (ganti) { history.replaceState(null, '', h); tampil(); } else if (location.hash !== h) location.hash = h; else tampil(); };
  var kini = null, seq = 0; P.kini = function () { return kini; };
  function rute() { var s = decodeURIComponent(location.hash.slice(1)).split('/'); return { id: s[1] || 'dashboard', arg: s.slice(2).join('/') }; }
  function tampil(o) {
    o = o || {}; if (!S.data) return; var r = rute(), h = P.hal[r.id]; if (!h) return P.ke('dashboard', true); if (r.id === 'projects' && r.arg) h = P.hal.proyekForm;
    var isi = qs('#isi'), pindah = !kini || kini.id !== r.id || kini.arg !== r.arg, y = scrollY; if (o.diam && !o.paksa && h.tahan && h.tahan(r.arg)) return;
    kini = { id: r.id, arg: r.arg, seq: ++seq }; var w = D.createElement('div'); w.className = 'hal hal-' + r.id + (o.diam ? '' : ' masuk'); var st = S.ui[r.id] = S.ui[r.id] || {}, nanti = [];
    var ctx = { el: w, arg: r.arg, st: st, nanti: function (f) { nanti.push(f); }, ulang: function () { tampil({ diam: true, paksa: true }); }, on: function (ev, s, fn) { w.addEventListener(ev, function (e) { var t = e.target.closest(s); if (t && w.contains(t)) fn(t, e); }); } };
    try { h.gambar(ctx); } catch (x) { console.error(x); w.innerHTML = UI.kosong('Halaman ini gagal dibuka', x.message); }
    var fk = o.diam && D.activeElement && D.activeElement.id && isi.contains(D.activeElement) ? D.activeElement : null, sel = fk && 'selectionStart' in fk ? [fk.selectionStart, fk.selectionEnd] : null; isi.replaceChildren(w); nanti.forEach(function (f) { f(); }); if (fk) { var n = D.getElementById(fk.id); if (n) { n.focus({ preventScroll: true }); if (sel) try { n.setSelectionRange(sel[0], sel[1]); } catch (e) { } } }
    qs('#judul-hal').textContent = typeof h.judul === 'function' ? h.judul(r.arg) : h.judul; D.title = qs('#judul-hal').textContent + ' | Panel'; qsa('[data-menu]').forEach(function (a) { var on = a.dataset.menu === r.id; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
    if (pindah && !o.diam) W.scrollTo(0, 0); else if (o.diam) W.scrollTo(0, y); qs('.app').classList.remove('buka'); D.body.classList.toggle('ada-bilah', !!qs('.bilah-simpan', w)); bar();
  }
  P.gambarDiam = P.jeda(function () { if (!S.data || tumpuk.length || S.seret) return; tampil({ diam: true }); }, 120); P.gambar = function () { tampil({ diam: true, paksa: true }); };
  addEventListener('hashchange', function () { if (decodeURIComponent(location.hash.slice(1)).split('/')[0] !== MP.awalan) return location.reload(); tampil(); });

  function kerangka() {
    var a = S.admin || {}, foto = a.foto ? '<img src="' + E(a.foto) + '" alt="" referrerpolicy="no-referrer">' : '<b>' + E((a.nama || a.email || '?').charAt(0).toUpperCase()) + '</b>';
    qs('#panel').innerHTML = '<div class="app"><aside class="sisi" id="sisi"><a class="sisi-merek" href="#' + E(MP.awalan) + '/dashboard" aria-label="MasNavy Studios, panel admin">' + W.MNRender.logo(P.akarSitus, true, true) + '</a><nav aria-label="Menu panel">' + MENU.map(function (m, i) { return (i === 10 ? '<p class="sisi-kel">Sistem</p>' : '') + '<a href="#' + E(MP.awalan) + '/' + m[0] + '" data-menu="' + m[0] + '">' + ik(m[2]) + '<span>' + m[1] + '</span>' + (m[0] === 'inbox' ? '<i class="lencana" id="badge-inbox" hidden></i>' : '') + '</a>'; }).join('') + '</nav><div class="sisi-bawah"><a href="' + E(P.akarSitus) + '" target="_blank" rel="noopener">' + ik('globe') + '<span>Lihat web</span></a><button type="button" id="keluar">' + ik('log-out') + '<span>Keluar</span></button></div></aside><div class="tirai-sisi"></div>' +
      '<div class="badan"><header class="atas"><button type="button" class="btn-ik tombol-menu" aria-label="Buka menu">' + ik('menu') + '</button><h1 id="judul-hal"></h1><div class="atas-kanan"><span id="pil"></span><button type="button" class="btn utama" id="terbit">' + ik('rocket') + '<span>Terbitkan ke Web</span></button><span class="avatar" title="' + E(a.email) + '">' + foto + '</span></div></header><main id="isi" tabindex="-1"></main></div>' +
      '<nav class="bawah" aria-label="Menu cepat">' + [0, 1, 3, 6].map(function (i) { var m = MENU[i]; return '<a href="#' + E(MP.awalan) + '/' + m[0] + '" data-menu="' + m[0] + '">' + ik(m[2]) + '<span>' + ['Dashboard', 'Kunjungan', '', 'Projects', '', '', 'Inbox'][i] + '</span>' + (m[0] === 'inbox' ? '<i class="lencana" id="badge-inbox2" hidden></i>' : '') + '</a>'; }).join('') + '</nav></div><div id="toast" aria-live="polite"></div>';
    qs('#keluar').onclick = Sesi.keluar; qs('#terbit').onclick = function () { P.terbitkan(this); }; qs('.tombol-menu').onclick = function () { qs('.app').classList.toggle('buka'); }; qs('.tirai-sisi').onclick = function () { qs('.app').classList.remove('buka'); }; badge();
  }
  P.belumTerbit = function () { var t = S.data.terbit; return t.ubah > t.waktu; };
  function bar() {
    var p = qs('#pil'); if (!p || !S.data) return; var n = P.adaDraf(), t = S.tulis ? '<span class="pil info"><i class="putar"></i>Menyimpan</span>' : n ? '<span class="pil awas"><i></i>Draf belum disimpan</span>' : P.belumTerbit() ? '<span class="pil ungu"><i></i>Ada perubahan belum terbit</span>' : S.simpanOk && Date.now() - S.simpanOk < 4000 ? '<span class="pil ok"><i></i>Tersimpan</span>' : '<span class="pil ok"><i></i>Web sudah terbaru</span>'; if (p.innerHTML !== t) p.innerHTML = t;
    qsa('.bilah-simpan').forEach(function (b) { var ada = b.cek ? b.cek() : false; qsa('[data-simpan],[data-batal]', b).forEach(function (x) { x.disabled = !ada; }); });
    var hk = kini && P.hal[kini.id]; if (hk && hk.saatBar) hk.saatBar();
  } P.bar = bar;
  function badge() { var n = S.data ? S.data.inbox.filter(function (m) { return m.status === 'Baru'; }).length : 0; ['#badge-inbox', '#badge-inbox2'].forEach(function (s) { var b = qs(s); if (b) { b.hidden = !n; b.textContent = n > 99 ? '99+' : n; } }); } P.badge = badge;

  /* ===== Sesi & gerbang login ===== */
  var Sesi = P.Sesi = {
    masuk: function (d) { S.token = d.token; S.admin = d.admin; ss.taruh('sesi', { token: d.token, admin: d.admin }); try { localStorage.setItem('mn_admin', '1'); } catch (e) { } P.pakaiData(d.data); mulaiKerja(); },
    berakhir: function () { if (!S.token) return; S.token = ''; ss.taruh('sesi', null); gerbang('Sesi berakhir. Masuk lagi untuk melanjutkan, draf Anda masih ada.'); },
    keluar: function () { var j = function () { S.token = ''; S.draf = { konten: {}, journey: null, skills: null, proyek: {}, cerita: {} }; S.data = null; ss.hapus(); try { if (W.google) google.accounts.id.disableAutoSelect(); } catch (e) { } location.href = P.akarSitus + (W.MN_DEMO ? 'index.html' : ''); }; if (S.tulis || P.adaDraf()) UI.tanya({ judul: 'Keluar dari panel?', pesan: 'Perubahan yang belum disimpan akan hilang.', ya: 'Keluar', batal: 'Tetap di sini' }).then(function (y) { if (y) j(); }); else j(); }
  };
  function mulaiKerja() { var g = qs('.gerbang'); if (g) g.remove(); if (!qs('.app')) kerangka(); tampil(); badge(); }
  function gerbang(pesan) {
    var g = qs('.gerbang'); if (!g) { g = D.createElement('div'); g.className = 'gerbang'; D.body.appendChild(g); }
    g.innerHTML = '<div class="gerbang-kartu">' + W.MNRender.logo(P.akarSitus, true, true) + '<h1>Panel admin</h1><p>Masuk dengan akun Google yang terdaftar.</p><div class="gerbang-pesan" role="alert"' + (pesan ? '' : ' hidden') + '></div><div class="gerbang-tombol" id="gsi"><span class="putar"></span></div><small>Akses dibatasi daftar putih email.</small></div>'; if (pesan) qs('.gerbang-pesan', g).textContent = pesan;
    var kata = function (t) { var p = qs('.gerbang-pesan', g); p.hidden = !t; p.textContent = t || ''; }, tombol = qs('#gsi', g);
    if (W.MN_DEMO) { tombol.innerHTML = '<button type="button" class="btn utama">Masuk ke mode pratinjau</button>'; qs('button', tombol).onclick = function () { masuk('demo.demo.demo'); }; return; }
    function masuk(k) { kata(''); tombol.innerHTML = '<span class="putar"></span><span>Memeriksa akun</span>'; api('adminLogin', { credential: k }).then(Sesi.masuk, function (e) { gerbang(e.message); }); }
    var skrip = new Promise(function (ok, no) { if (W.google && google.accounts) return ok(); var s = D.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = ok; s.onerror = function () { no({ message: 'Layanan login Google tidak bisa dimuat. Periksa internet atau pemblokir iklan.' }); }; D.head.appendChild(s); });
    var cid; try { cid = localStorage.getItem('mn_cid'); } catch (e) { } var conf = api('authConfig').then(function (d) { try { d.googleClientId ? localStorage.setItem('mn_cid', d.googleClientId) : localStorage.removeItem('mn_cid'); } catch (e) { } return d.googleClientId; });
    var pasang = function (id) { return skrip.then(function () { if (!id) throw { message: 'GOOGLE_CLIENT_ID belum diisi di Properti Skrip Apps Script.' }; if (tombol.dataset.id === id || !tombol.isConnected) return; tombol.dataset.id = id; google.accounts.id.initialize({ client_id: id, callback: function (r) { masuk(r.credential); }, ux_mode: 'popup' }); tombol.innerHTML = '<div></div>'; google.accounts.id.renderButton(tombol.firstChild, { theme: 'filled_black', size: 'large', shape: 'pill', text: 'signin_with', width: 280, locale: 'id' }); }); };
    if (cid) pasang(cid).catch(function () { }); conf.then(pasang).catch(function (e) { tombol.innerHTML = '<button type="button" class="btn">Coba lagi</button>'; qs('button', tombol).onclick = function () { gerbang(); }; kata(e.message); });
  }
  P.mulai = function () {
    var sp = D.createElement('div'); sp.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' + Object.keys(W.MNIkon).map(function (n) { return '<symbol id="i-' + n + '" viewBox="0 0 24 24">' + W.MNIkon[n] + '</symbol>'; }).join('') + '</svg>'; D.body.insertBefore(sp.firstChild, D.body.firstChild);
    var s = ss.ambil('sesi'), d = ss.ambil('data'); if (s && s.token) { S.token = s.token; S.admin = s.admin; if (d) { P.pakaiData(d); mulaiKerja(); P.segarkan().catch(function () { }); } else { gerbangTunggu(); api('getAdminData').then(function (x) { P.pakaiData(x); mulaiKerja(); }, function (e) { gerbang(e.code === 'AUTH_REQUIRED' ? 'Sesi berakhir. Silakan masuk lagi.' : e.message); }); } } else gerbang();
  };
  function gerbangTunggu() { var g = D.createElement('div'); g.className = 'gerbang'; g.innerHTML = '<div class="gerbang-tombol"><span class="putar"></span><span>Memuat panel</span></div>'; D.body.appendChild(g); }
})(window, document);
