/* situs.js — perilaku halaman publik. Halaman tetap terbaca penuh tanpa berkas ini. */
(function () {
  'use strict';
  var W = window, D = document, R = D.documentElement, CFG = W.APP_CONFIG || {}, V = D.body.dataset.v || '1';
  var qs = function (s, e) { return (e || D).querySelector(s); }, qsa = function (s, e) { return Array.prototype.slice.call((e || D).querySelectorAll(s)); };
  var kurang = W.matchMedia('(prefers-reduced-motion: reduce)').matches, halus = W.matchMedia('(hover: hover) and (pointer: fine)').matches, siapGas = /^https?:\/\/.+\/exec$/.test(CFG.GAS_URL || '') && !/GANTI/.test(CFG.GAS_URL);
  var TX = { id: { kirimOk: 'Pesan terkirim. Terima kasih, saya akan membalas lewat kontak yang Anda tulis.', putus: 'Koneksi terputus. Pesan belum terkirim, coba tekan kirim sekali lagi.', belum: 'Form belum tersambung ke server.', batas: 'Anda sudah mengirim beberapa pesan. Coba lagi satu jam lagi.', nama: 'Tulis nama Anda.', kontak: 'Isi email atau nomor WhatsApp yang benar.', layanan: 'Pilih salah satu layanan.', pesan: 'Ceritakan sedikit lebih panjang, minimal 10 huruf.', salin: 'Tautan tersalin.' }, en: { kirimOk: 'Message sent. Thank you, I will reply through the contact you left.', putus: 'Connection lost. Your message was not sent, please press send again.', belum: 'This form is not connected to the server yet.', batas: 'You have sent several messages. Please try again in an hour.', nama: 'Please write your name.', kontak: 'Enter a valid email or WhatsApp number.', layanan: 'Choose a service.', pesan: 'Please write a little more, at least 10 letters.', salin: 'Link copied.' } };
  var bhs = function () { return R.lang === 'en' ? 'en' : 'id'; }, tx = function (k) { return TX[bhs()][k]; }, akar = function () { return D.body.dataset.akar || './'; };
  var ik = function (n) { return '<svg class="ik" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  var simpan = { ambil: function (k) { try { return localStorage.getItem('mn_' + k); } catch (e) { return null; } }, taruh: function (k, v) { try { localStorage.setItem('mn_' + k, v); } catch (e) { } } };
  function muatJs(u) { return new Promise(function (ok, gagal) { var s = D.createElement('script'); s.src = u + '?v=' + V; s.async = false; s.onload = ok; s.onerror = function () { gagal(new Error('Gagal memuat ' + u)); }; D.head.appendChild(s); }); }
  function santai(fn, ms) { W.requestIdleCallback ? requestIdleCallback(fn, { timeout: ms || 2000 }) : setTimeout(fn, 200); }

  /* ===== Pintu panel: cocokkan SHA-256 dari hash alamat ===== */
  function cekPanel() {
    var h = decodeURIComponent(location.hash.slice(1)).split('/')[0]; if (!h || D.getElementById(h) || !CFG.PANEL_SHA) return Promise.resolve(false);
    if (!(W.crypto && crypto.subtle)) { if (location.protocol === 'http:') location.protocol = 'https:'; return Promise.resolve(false); }
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(h)).then(function (b) { return Array.from(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('') === CFG.PANEL_SHA ? h : false; });
  }
  function bukaPanel(h) {
    W.MN_PANEL = { awalan: h, akar: akar(), v: V }; var m = D.createElement('meta'); m.name = 'robots'; m.content = 'noindex, nofollow'; D.head.appendChild(m); D.title = 'Panel';
    qsa('link[rel=stylesheet]').forEach(function (l) { l.disabled = true; }); var c = D.createElement('link'); c.rel = 'stylesheet'; c.href = akar() + 'css/panel.css?v=' + V; D.head.appendChild(c); D.body.className = ''; D.body.innerHTML = '<div id="panel"></div>'; R.className = 'js panel';
    ['ikon', 'render', 'panel-inti', 'panel-alat', 'panel-halaman', 'panel-cerita'].reduce(function (p, n) { return p.then(function () { return muatJs(akar() + 'js/' + n + '.js'); }); }, Promise.resolve()).then(function () { W.MNPanel.mulai(); }, function (e) { D.body.innerHTML = '<p style="color:#fff;font:16px sans-serif;padding:40px">' + e.message + '. Muat ulang halaman.</p>'; });
  }

  /* ===== Kunjungan & klik (tanpa cookie, tanpa IP) ===== */
  var bot = /bot|crawl|spider|slurp|lighthouse|headless|preview|facebookexternalhit|whatsapp\//i.test(navigator.userAgent) || navigator.webdriver;
  function kirimCatat(o) { if (!siapGas || bot || simpan.ambil('admin')) return; var b = JSON.stringify({ action: 'catatKunjungan', payload: o }); try { if (navigator.sendBeacon && navigator.sendBeacon(CFG.GAS_URL, new Blob([b], { type: 'text/plain;charset=UTF-8' }))) return; fetch(CFG.GAS_URL, { method: 'POST', body: b, mode: 'no-cors', keepalive: true }).catch(function () { }); } catch (e) { } }
  function catatLihat() {
    var t = new Date(), hari = t.getFullYear() + '-' + (t.getMonth() + 1) + '-' + t.getDate(), unik = simpan.ambil('hari') !== hari, baru = !simpan.ambil('hari'), asal = ''; simpan.taruh('hari', hari);
    try { var q = new URLSearchParams(location.search).get('utm_source'); asal = q ? q.toLowerCase() : D.referrer ? new URL(D.referrer).hostname.replace(/^(www|m|l|lm)\./, '') : ''; if (asal === location.hostname) asal = ''; } catch (e) { }
    kirimCatat({ jenis: 'lihat', hal: D.body.dataset.hal, bahasa: bhs(), alat: innerWidth < 768 ? 'hp' : innerWidth < 1100 && !halus ? 'tablet' : 'desktop', asal: asal, unik: unik ? 1 : 0, baru: baru ? 1 : 0 });
  }
  function catatKlik(n) { kirimCatat({ jenis: 'klik', nama: n }); }

  /* ===== Umpan balik ===== */
  var tToast; function toast(t, salah) { var e = qs('.toast'); if (e) e.remove(); e = D.createElement('div'); e.className = 'toast' + (salah ? ' salah' : ''); e.setAttribute('role', salah ? 'alert' : 'status'); e.innerHTML = ik(salah ? 'circle-x' : 'circle-check') + '<span></span>'; e.lastChild.textContent = t; D.body.appendChild(e); void e.offsetWidth; e.classList.add('buka'); clearTimeout(tToast); tToast = setTimeout(function () { e.classList.remove('buka'); setTimeout(function () { e.remove(); }, 350); }, salah ? 6000 : 4500); }

  /* ===== Navigasi ===== */
  var mati = [];
  function kunci(v) { D.body.classList.toggle('kunci', v); }
  function tutupLaci() { var l = qs('#laci'), b = qs('.nav-menu'); if (!l || l.hidden) return; l.hidden = true; b.setAttribute('aria-expanded', 'false'); b.innerHTML = ik('menu'); qs('#nav').classList.remove('buka'); kunci(false); }
  function gulirKe(id) { var e = D.getElementById(id); if (!e) return false; if (id === 'home' || id === 'isi') W.scrollTo({ top: 0, behavior: kurang ? 'auto' : 'smooth' }); else e.scrollIntoView({ behavior: kurang ? 'auto' : 'smooth' }); return true; }
  D.addEventListener('click', function (e) {
    var k = e.target.closest('[data-klik]'); if (k) catatKlik(k.dataset.klik);
    if (e.target.closest('.nav-menu')) { var l = qs('#laci'); if (l.hidden) { l.hidden = false; var b = qs('.nav-menu'); b.setAttribute('aria-expanded', 'true'); b.innerHTML = ik('x'); qs('#nav').classList.add('buka'); kunci(true); } else tutupLaci(); return; }
    var bh = e.target.closest('[data-bahasa]'); if (bh && !e.metaKey && !e.ctrlKey) { e.preventDefault(); gantiBahasa(bh.href, bh.lang); return; }
    var dt = e.target.closest('[data-detail]'); if (dt && !e.metaKey && !e.ctrlKey && !e.shiftKey && bukaDetail(dt.dataset.detail, dt)) { e.preventDefault(); return; }
    var a = e.target.closest('a[href*="#"]'); if (a && a.pathname === location.pathname && a.hash.length > 1 && !a.dataset.bahasa) { var id = a.hash.slice(1); tutupLaci(); if (D.getElementById(id)) { e.preventDefault(); gulirKe(id); if (id !== 'isi' && location.hash !== '#' + id) history.pushState(history.state, '', '#' + id); } }
  });
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (modal) modal.tutup(); else tutupLaci(); } });

  /* ===== Ganti bahasa tanpa memuat ulang ===== */
  var simpanHal = {};
  function ambilHal(u) { return simpanHal[u] || (simpanHal[u] = fetch(u).then(function (r) { if (!r.ok) throw 0; return r.text(); }).catch(function (e) { delete simpanHal[u]; throw e; })); }
  function gantiBahasa(url, lang, mundur) {
    simpan.taruh('bahasa', lang); var y = scrollY, jangkar = null, jarak = 0;
    qsa('main > section[id]').some(function (s) { var r = s.getBoundingClientRect(); if (r.bottom > 90) { jangkar = s.id; jarak = r.top; return true; } });
    ambilHal(url).then(function (t) {
      var d = new DOMParser().parseFromString(t, 'text/html'), baru = d.getElementById('situs'); if (!baru) throw 0;
      if (!mundur) history.pushState({}, '', url); tutupLaci(); mati.splice(0).forEach(function (f) { f(); });
      R.lang = d.documentElement.lang; D.title = d.title; ['hal', 'akar'].forEach(function (k) { D.body.dataset[k] = d.body.dataset[k]; });
      qsa('meta[name=description],link[rel=canonical]').forEach(function (m) { var n = d.querySelector(m.tagName === 'META' ? 'meta[name=description]' : 'link[rel=canonical]'); if (n) m.tagName === 'META' ? m.content = n.content : m.href = n.href; });
      baru = D.importNode(baru, true);
      qs('#situs').replaceWith(baru); siapkan(); var j = jangkar && D.getElementById(jangkar); W.scrollTo(0, j ? j.getBoundingClientRect().top + scrollY - jarak : y); var f = qs('.bahasa a'); if (f && !mundur) f.focus({ preventScroll: true });
    }).catch(function () { location.href = url; });
  }
  W.addEventListener('popstate', function () { if (W.MN_PANEL) return; if (modal) modal.tutup(true); var u = location.href.split('#')[0]; if (u !== halKini) { halKini = u; gantiBahasa(location.href, bhs() === 'en' ? 'id' : 'en', true); } });
  var halKini = location.href.split('#')[0];

  /* ===== Modal detail proyek ===== */
  var modal = null;
  function bukaDetail(slug, asal) {
    var el = qs('#data-proyek'); if (!el) return false; var p = JSON.parse(el.textContent).find(function (x) { return x.s === slug; }); if (!p) return false;
    var e = function (s) { var d = D.createElement('i'); d.textContent = s == null ? '' : s; return d.innerHTML.replace(/"/g, '&quot;'); }, kartu = asal.closest('.proyek'), kat = kartu ? qs('.kat', kartu).textContent : '', en = bhs() === 'en', par = function (s) { return String(s || '').split(/\n{2,}/).filter(Boolean).map(function (x) { return '<p>' + e(x) + '</p>'; }).join(''); };
    var t = D.createElement('div'); t.className = 'tirai k-' + p.k; 
    t.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mj"><div class="modal-atas"><div><span class="kat">' + e(kat) + '</span><h2 id="mj">' + e(p.j) + '</h2></div><button class="tutup" type="button" aria-label="' + (en ? 'Close' : 'Tutup') + '">' + ik('x') + '</button></div><div class="modal-isi">' + (p.g.length ? '<div class="modal-gbr"><img src="' + e(p.g[0]) + '" alt="' + e(p.a) + '"></div>' : '') + (p.g.length > 1 ? '<div class="modal-kecil">' + p.g.map(function (g, i) { return '<button type="button" aria-pressed="' + (i === 0) + '" data-g="' + i + '" aria-label="' + (en ? 'Image ' : 'Gambar ') + (i + 1) + '"><img src="' + e(g) + '" alt="" loading="lazy"></button>'; }).join('') + '</div>' : '') + '<p>' + e(p.d) + '</p><div class="ms">' + (p.m ? '<section><h2>' + (en ? 'Problem' : 'Masalah') + '</h2>' + par(p.m) + '</section>' : '') + (p.o ? '<section><h2>' + (en ? 'Solution' : 'Solusi') + '</h2>' + par(p.o) + '</section>' : '') + '</div><p class="keterangan"><span>' + e(p.t) + '</span>' + (p.c ? '<span class="contoh">' + (en ? 'Sample' : 'Contoh') + '</span>' : '') + '</p></div><div class="modal-bawah">' + (p.demo ? '<a class="btn utama kecil" target="_blank" rel="noopener" data-klik="demo:' + p.s + '" href="' + e(p.demo) + '">' + (en ? 'Live demo' : 'Lihat demo') + ik('arrow-up-right') + '</a>' : '') + (p.repo ? '<a class="btn garis-tepi kecil" target="_blank" rel="noopener" data-klik="repo:' + p.s + '" href="' + e(p.repo) + '">' + ik('m-github') + (en ? 'Source code' : 'Kode sumber') + '</a>' : '') + '<a class="btn garis-tepi kecil" href="' + e(p.u) + '">' + (en ? 'Open full page' : 'Buka halaman penuh') + '</a><button class="btn garis-tepi kecil salin" type="button">' + ik('copy') + '<span class="sr">' + (en ? 'Copy link' : 'Salin tautan') + '</span></button></div></div>';
    D.body.appendChild(t); kunci(true); void t.offsetWidth; t.classList.add('buka'); catatKlik('proyek:' + p.s); var tutupB = qs('.tutup', t); tutupB.focus({ preventScroll: true });
    t.addEventListener('click', function (ev) { if (ev.target === t || ev.target.closest('.tutup')) modal.tutup(); var g = ev.target.closest('[data-g]'); if (g) { qs('.modal-gbr img', t).src = p.g[+g.dataset.g]; qsa('[data-g]', t).forEach(function (x) { x.setAttribute('aria-pressed', x === g); }); } if (ev.target.closest('.salin')) { var u = new URL(p.u, location.href).href; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { toast(tx('salin')); }, function () { W.prompt('', u); }); } });
    t.addEventListener('keydown', function (ev) { if (ev.key !== 'Tab') return; var f = qsa('a[href],button', t), a = f[0], z = f[f.length - 1]; if (ev.shiftKey && D.activeElement === a) { ev.preventDefault(); z.focus(); } else if (!ev.shiftKey && D.activeElement === z) { ev.preventDefault(); a.focus(); } });
    history.pushState({ modal: 1 }, '');   // tombol kembali di HP menutup modal, bukan meninggalkan halaman
    modal = { tutup: function (mundur) { t.classList.remove('buka'); modal = null; kunci(false); if (!mundur && history.state && history.state.modal) history.back(); setTimeout(function () { t.remove(); }, 260); if (asal.isConnected) asal.focus({ preventScroll: true }); } }; return true;
  }

  /* ===== Bagian interaktif ===== */
  function saring() {
    var b = qsa('.saring button'), k = qsa('#projects .proyek');
    b.forEach(function (x) { x.onclick = function () {
      if (x.getAttribute('aria-pressed') === 'true') return; b.forEach(function (y) { y.setAttribute('aria-pressed', x === y); }); var f = x.dataset.saring, dulu = k.map(function (c) { return c.hidden ? null : c.getBoundingClientRect(); });
      k.forEach(function (c) { c.hidden = !!f && c.dataset.kat !== f; }); qsa('#projects .sela').forEach(function (c) { c.hidden = !!f; }); if (kurang || !k[0] || !k[0].animate) return;
      k.forEach(function (c, i) { if (c.hidden) return; var r = c.getBoundingClientRect(), a = dulu[i], o = { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' }; if (a) { if (a.left !== r.left || a.top !== r.top) c.animate([{ transform: 'translate(' + (a.left - r.left) + 'px,' + (a.top - r.top) + 'px)' }, { transform: 'none' }], o); } else c.animate([{ opacity: 0, transform: 'scale(.95)' }, { opacity: 1, transform: 'none' }], o); });
    }; });
  }
  function form() {
    var f = qs('#form-kontak'); if (!f) return; var t0 = Date.now(), idKirim = '';
    var tandai = function (g) { qsa('.isian', f).forEach(function (x) { var s = g[x.dataset.k], i = qs('input,select,textarea', x); x.classList.toggle('salah', !!s); qs('.galat', x).textContent = s || ''; s ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid'); }); var a = qs('.salah :is(input,select,textarea)', f); if (a) a.focus(); };
    f.addEventListener('input', function (e) { var x = e.target.closest('.isian.salah'); if (x) { x.classList.remove('salah'); e.target.removeAttribute('aria-invalid'); } });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var b = qs('[type=submit]', f); if (b.classList.contains('memuat')) return;
      var d = { nama: f.nama.value.trim(), kontak: f.kontak.value.trim(), layanan: f.layanan.value, pesan: f.pesan.value.trim(), situs: f.situs.value, bahasa: bhs() }, g = {};
      if (d.nama.length < 2) g.nama = tx('nama'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.kontak) && !/^\+?\d{9,15}$/.test(d.kontak.replace(/[\s().-]/g, ''))) g.kontak = tx('kontak'); if (!d.layanan) g.layanan = tx('layanan'); if (d.pesan.length < 10) g.pesan = tx('pesan'); tandai(g); if (Object.keys(g).length) return;
      if (!siapGas) return toast(tx('belum'), true); var riw = []; try { riw = JSON.parse(sessionStorage.getItem('mn_kirim') || '[]').filter(function (t) { return Date.now() - t < 3600000; }); } catch (x) { } if (riw.length >= 3) return toast(tx('batas'), true);
      idKirim = idKirim || Date.now().toString(36) + Math.random().toString(36).slice(2, 12); d.idKirim = idKirim; d.lama = Math.max(Date.now() - t0, 0); b.classList.add('memuat'); b.setAttribute('aria-busy', 'true');
      var kirim = function (n) { return fetch(CFG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'submitContact', payload: d }) }).then(function (r) { return r.json(); }).then(function (r) { if (!r.ok && n < 3 && /SERVER_BUSY|TERLALU_CEPAT/.test(r.error.code)) return new Promise(function (ok) { setTimeout(ok, 1500 * (n + 1)); }).then(function () { d.lama = Date.now() - t0; return kirim(n + 1); }); return r; }, function (er) { if (n < 1) return kirim(n + 1); throw er; }); };
      kirim(0).then(function (r) { if (r.ok) { f.reset(); idKirim = ''; riw.push(Date.now()); try { sessionStorage.setItem('mn_kirim', JSON.stringify(riw)); } catch (x) { } toast(tx('kirimOk')); catatKlik('kirim'); if (r.data && r.data.nq) fetch(CFG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'kurasNotif' }), keepalive: true }).catch(function () { }); } else { if (r.error.fields) { var h = {}; Object.keys(r.error.fields).forEach(function (k) { h[k] = tx(k) || r.error.fields[k]; }); tandai(h); } else toast(r.error.message, true); } }, function () { toast(tx('putus'), true); }).then(function () { b.classList.remove('memuat'); b.removeAttribute('aria-busy'); });
    });
  }
  /* ===== Paling atas: ujung kalimat diketik berganti, dan tiap ganti membawa foto serta warna peran itu =====
     Berhenti sendiri saat tab dipilih, tombol jeda ditekan, kursor di atas foto, atau bagian ini tidak terlihat. */
  var sudahKetik = false;
  function ketik() {
    var h = qs('.hero h1'), k = h && qs('.ketik', h); if (!k) return; var hero = qs('.hero'), kata = [], br = qsa('.h-br', k), w = qsa('.hero-warna > i'), f = qsa('.hero-foto figure'), t = qsa('.hero-tab button:not(.jeda)'), jd = qs('.hero-tab .jeda'), st = qs('.stiker', hero);
    try { kata = JSON.parse(k.dataset.kata); } catch (e) { } if (!kata.length) return; h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
    var ps = terminal(qs('.ps', hero)), n = f.length > 1 ? Math.min(kata.length, f.length) : 1, i = 0, hidup = true, jam = 0, no = 0, bar = null, henti = kurang || n < 2, tampak = true, tahanDulu = false, teks = kata[0], kur = D.createElement('span'); kur.className = 'kursor'; kur.setAttribute('aria-hidden', 'true');
    var tulis = function (s, m) { if (br.length < 2) { br[0].textContent = s.slice(0, m); br[0].appendChild(kur); return; } var p = s.indexOf(' '); if (p < 0) p = s.length; br[0].textContent = s.slice(0, Math.min(m, p)); br[1].textContent = m > p ? s.slice(p + 1, m) : ''; br[m > p + 1 ? 1 : 0].appendChild(kur); };
    var tunggu = function (ms) { return new Promise(function (ok) { clearTimeout(jam); jam = setTimeout(ok, ms); }); };
    var muatFoto = function (j) { var g = f[j] && qs('img', f[j]); if (!g || !g.dataset.src) return Promise.resolve(); if (g.dataset.srcset) g.srcset = g.dataset.srcset; g.src = g.dataset.src; delete g.dataset.src; return g.decode ? g.decode().catch(function () { }) : Promise.resolve(); };
    var ganti = function (j) {
      var dari = i; if (j === dari) return; i = j; t.forEach(function (e, x) { e.setAttribute('aria-pressed', x === j); });
      muatFoto(j).then(function () {
        if (!hidup || i !== j) return; [w, f].forEach(function (L, b) { L.forEach(function (e, x) { e.classList.toggle('bawah', x === dari); e.classList.toggle('on', x === j); }); if (!kurang && L[j] && L[j].animate) L[j].animate([{ transform: 'translate3d(0,101%,0)' }, { transform: 'none' }], { duration: b ? 820 : 620, easing: 'cubic-bezier(.7,0,.15,1)' }); });
        f.forEach(function (e, x) { x === j ? e.removeAttribute('aria-hidden') : e.setAttribute('aria-hidden', 'true'); var a = qs('a', e); if (a) x === j ? a.removeAttribute('tabindex') : a.setAttribute('tabindex', '-1'); }); if (st) st.classList.toggle('on', j === 0); if (j === 0) ps.mulai(); else ps.henti(); muatFoto((j + 1) % n);
      });
    };
    var lepas = function () { if (bar) { bar.onfinish = null; bar.cancel(); bar = null; } };
    var jaga = function () { if (!bar) return; tampak && !D.hidden && !tahanDulu ? bar.play() : bar.pause(); };
    var tahan = function () { lepas(); if (henti || !hidup) return; var g = qs('i > i', t[i]); if (!g || !g.animate) return; bar = g.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: i === 0 && ps.ada ? 13000 : 3600, fill: 'forwards' }); bar.onfinish = function () { ke((i + 1) % n); }; jaga(); };
    function ke(j) {
      var g = ++no, sah = function () { return hidup && g === no; }, baru = kata[j]; lepas(); if (kurang) { ganti(j); tulis(baru, 999); teks = baru; return; }
      (function hapus(m) { if (!sah()) return; teks = teks.slice(0, m); tulis(teks, m); if (m > 0) return tunggu(20).then(function () { hapus(m - 1); }); ganti(j); tunggu(170).then(function () { ketikkan(baru, 1, sah); }); })(teks.length);
    }
    function ketikkan(s, m, sah) { if (!sah()) return; teks = s.slice(0, m); tulis(s, m); if (m < s.length) return tunggu(40 + Math.random() * 45).then(function () { ketikkan(s, m + 1, sah); }); kur.classList.add('diam'); tahan(); }
    t.forEach(function (e, j) { e.onclick = function () { henti = true; if (jd) jd.setAttribute('aria-pressed', 'true'); if (j !== i) ke(j); else lepas(); catatKlik('peran:' + e.textContent.trim()); }; });
    if (jd) { if (kurang) jd.hidden = true; jd.onclick = function () { henti = !henti; jd.setAttribute('aria-pressed', henti); henti ? lepas() : tahan(); }; }
    if (halus) qsa('.hero-foto, .hero-tab', hero).forEach(function (e) { e.addEventListener('pointerenter', function () { tahanDulu = true; jaga(); }); e.addEventListener('pointerleave', function () { tahanDulu = false; jaga(); }); });
    var o = new IntersectionObserver(function (e) { tampak = e[e.length - 1].isIntersecting; jaga(); }), lihat = function () { jaga(); }; o.observe(hero); D.addEventListener('visibilitychange', lihat);
    mati.push(function () { hidup = false; clearTimeout(jam); lepas(); ps.henti(); o.disconnect(); D.removeEventListener('visibilitychange', lihat); }); if (!kurang) ps.mulai(500); else ps.utuh();
    if (kurang || sudahKetik) { tulis(kata[0], 999); k.classList.add('siap'); tahan(); } else { sudahKetik = true; tulis(kata[0], 0); k.classList.add('siap'); var g0 = ++no; tunggu(260).then(function () { ketikkan(kata[0], 1, function () { return hidup && g0 === no; }); }); }
    usai(function () { if (hidup && n > 1) muatFoto(1); });
  }

  /* ===== Layar PowerShell: perintah diketik huruf demi huruf, hasilnya muncul per baris, dan layar naik sendiri bila penuh ===== */
  function terminal(el) {
    if (!el) return { ada: false, mulai: function () { }, henti: function () { }, utuh: function () { } };
    var pre = qs('pre', el), kotak = qs('.ps-isi', el), jam = 0, L = [];
    var baris = qsa('.ps-b', el).map(function (x) { var t = []; if (x.classList.contains('ps-ketik')) { var w = D.createTreeWalker(qs('b', x), NodeFilter.SHOW_TEXT); while (w.nextNode()) t.push({ n: w.currentNode, t: w.currentNode.data }); } return { el: x, t: t, p: t.reduce(function (a, z) { return a + z.t.length; }, 0) }; });
    var potong = function (b, m) { b.t.forEach(function (z) { z.n.data = z.t.slice(0, Math.max(0, m)); m -= z.t.length; }); }, naik = function () { var k = pre.offsetHeight - kotak.clientHeight; pre.style.transform = k > 0 ? 'translate3d(0,' + -k + 'px,0)' : ''; };
    baris.forEach(function (b, i) {
      if (!b.p) return L.push([i && baris[i - 1].p ? 380 : 95, function () { b.el.hidden = false; naik(); }]);
      L.push([i ? 620 : 120, function () { baris.forEach(function (z) { z.el.classList.remove('kini'); }); b.el.hidden = false; b.el.classList.add('kini'); naik(); }]);
      for (var m = 1; m <= b.p; m++) (function (m) { L.push([m === 1 ? 420 : 34 + (m * 7) % 5 * 9, function () { potong(b, m); }]); })(m);
    });
    var jalan = function (i) { if (i >= L.length) return; jam = setTimeout(function () { L[i][1](); jalan(i + 1); }, L[i][0]); }, henti = function () { clearTimeout(jam); };
    return { ada: true, henti: henti, utuh: function () { el.classList.add('siap'); naik(); }, mulai: function (tunda) { henti(); baris.forEach(function (b) { b.el.hidden = true; b.el.classList.remove('kini'); potong(b, 0); }); pre.style.transform = ''; el.classList.add('siap'); jam = setTimeout(function () { jalan(0); }, tunda || 250); } };
  }

  /* ===== Peragaan tiga lapis: isian -> server -> data -> balasan. Semuanya berjalan di browser ini, tidak ada yang dikirim ke mana pun ===== */
  function lapis() {
    var w = qs('.lp'); if (!w) return; var f = qs('form', w), nama = qs('#lp-nama', w), jml = qs('#lp-jumlah', w), tb = qs('tbody', w), kb = qs('.lp-kabar', w), pk = qs('.lp-paket', w), br = qsa('.brs', w), btn = qs('button', f), kode = qs('pre', w), sibuk = false, disentuh = false, hidup = true, jam = 0, nomor = tb.rows.length, T = w.dataset;
    var tunggu = function (ms) { return new Promise(function (ok) { jam = setTimeout(ok, kurang ? 0 : ms); }); }, nyala = function (a, b, tolak) { br.forEach(function (x, i) { x.classList.toggle('jalan', i >= a && i <= b); x.classList.toggle('tolak', !!tolak && i >= a && i <= b); }); };
    var titik = function (e) { var r = e.getBoundingClientRect(), o = w.getBoundingClientRect(); return [r.left - o.left + r.width / 2, r.top - o.top + Math.min(r.height / 2, 60)]; };
    var kirim = function (teks, dari, ke) { if (kurang || !pk.animate) return Promise.resolve(); pk.textContent = teks; var a = titik(dari), b = titik(ke), g = function (p, z) { return 'translate3d(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px,0) translate(-50%,-50%) scale(' + z + ')'; }; return pk.animate([{ transform: g(a, .7), opacity: 0 }, { transform: g(a, 1), opacity: 1, offset: .2 }, { transform: g(b, 1), opacity: 1, offset: .8 }, { transform: g(b, .7), opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.6,0,.2,1)' }).finished.catch(function () { }); };
    var kabari = function (t, salah) { kb.textContent = t; kb.classList.toggle('salah', !!salah); }, cek = function (v) { if (!hidup) throw 0; return v; };
    var tambah = function (n, j) { nomor++; var r = tb.insertRow(); [nomor + 1, nomor, n, j].forEach(function (x) { r.insertCell().textContent = x; }); r.className = 'baru'; if (tb.rows.length > 5) tb.deleteRow(0); return r; };
    function simpan(oto) {
      if (sibuk) return; sibuk = true; btn.classList.add('memuat'); kabari(''); var n = nama.value.trim(), j = Math.max(1, Math.min(99, parseInt(jml.value, 10) || 1)), sel = null; jml.value = j;
      kirim("{ nama: '" + n + "', jumlah: " + j + ' }', btn, kode).then(cek).then(function () { nyala(0, 0); return tunggu(260); }).then(cek).then(function () { nyala(1, 1, !n); return tunggu(n ? 340 : 700); }).then(cek).then(function () {
        if (!n) return kirim('{ ok: false }', br[1], btn).then(cek).then(function () { kabari(T.tolak, true); nama.focus({ preventScroll: true }); });
        nyala(2, 3); return tunggu(420).then(cek).then(function () { nyala(4, 6); return kirim('[' + (nomor + 1) + ", '" + n + "', " + j + ']', br[5], tb); }).then(cek).then(function () { sel = tambah(n, j); return tunggu(260); }).then(cek).then(function () { nyala(7, 7); return kirim('{ ok: true, nomor: ' + nomor + ' }', br[7], btn); }).then(cek).then(function () { kabari((oto ? T.coba : T.simpan).replace('{n}', nomor)); if (oto) nama.value = ''; });
      }).then(function () { nyala(-1, -1); btn.classList.remove('memuat'); sibuk = false; }, function () { sibuk = false; });
    }
    f.addEventListener('submit', function (e) { e.preventDefault(); disentuh = true; simpan(); catatKlik('peragaan'); }); f.addEventListener('focusin', function () { disentuh = true; });
    if (kurang) return; var o = new IntersectionObserver(function (e) { if (!e[0].isIntersecting) return; o.disconnect(); var i = 0; (function ketik() { if (!hidup || disentuh) { if (hidup && i && nama.value === T.contoh.slice(0, i)) nama.value = ''; return; } nama.value = T.contoh.slice(0, ++i); jam = setTimeout(i < T.contoh.length ? ketik : function () { if (hidup && !disentuh) simpan(true); }, i < T.contoh.length ? 130 : 520); })(); }, { rootMargin: '-25% 0px -35% 0px' }); o.observe(kode);
    mati.push(function () { hidup = false; clearTimeout(jam); o.disconnect(); });
  }

  /* ===== Perjalanan: satu nilai guliran (kini) menentukan bingkai animasi 3D, teks, dan rel sekaligus =====
     Tiap ikon punya selembar 30 bingkai (6 x 5) dan satu gambar akhir yang tajam di assets/img/gerak/. */
  var LEMBAR = {}, BK = 30;
  function perjalanan() { if (!kurang) qsa('.alur').forEach(alur); }
  /* Kerja yang bisa menunggu sampai halaman selesai dimuat dan peramban senggang */
  function usai(f) { var g = function () { W.requestIdleCallback ? requestIdleCallback(f, { timeout: 900 }) : setTimeout(f, 200); }; D.readyState === 'complete' ? g() : W.addEventListener('load', g, { once: true }); }
  function alur(al) {
    var tunggal = al.dataset.satu, wl = qsa('.alur-warna > i', al), b = qsa('.bab', al), n = b.length, kv = qs('.panggung canvas', al), x = kv.getContext('2d'), hud = qs('.hud b', al), hb = qs('.hud-bar i', al), ri = qs('.rel-isi', al), rb = qsa('.rel button', al), kini = -1, tuju = 0, id = 0, hidup = true, dekat = false, bab = -1, kecil = innerWidth < 768, sel = kecil ? 400 : 600; al.classList.add('hidup');
    if (!n) return; var ikon = b.map(function (e) { return tunggal || e.dataset.ikon; }), gbr = b.map(function (e) { return tunggal ? qs('.bab-gbr', al) : qs('img', e); }), jepit = function (v) { return Math.min(1, Math.max(0, v)); }, halusi = function (v) { return v * v * (3 - 2 * v); };
    var muat = function (i) { var k = ikon[i]; if (k == null || LEMBAR[k]) return; var g = new Image(); LEMBAR[k] = { g: g, siap: false }; g.src = al.dataset.gerak + k + (kecil ? '-kecil' : '') + '.webp?v=' + V; (g.decode ? g.decode() : new Promise(function (ok, no) { g.onload = ok; g.onerror = no; })).then(function () { LEMBAR[k].siap = true; if (hidup) gambar(true); }, function () { LEMBAR[k].gagal = true; }); gbr[i].loading = 'eager'; };
    var ukur = function () { var s = Math.round(Math.min(1000, kv.clientWidth * Math.min(W.devicePixelRatio || 1, 2))) || 600; if (kv.width !== s) kv.width = kv.height = s; };
    var hitung = function () { var r = al.getBoundingClientRect(), v = innerHeight, sisa = r.height - v; return jepit(-r.top / sisa) * n - (r.top > 0 ? jepit(r.top / v) * .42 : 0); };
    var satu = function (i, f, a, s, dy) { var S = kv.width, l = LEMBAR[ikon[i]], q = S * s, d = (S - q) / 2; if (a <= .004) return; x.globalAlpha = a; var ak = gbr[i]; if ((f >= BK - 1 || !l || !l.siap) && ak.complete && ak.naturalWidth) x.drawImage(ak, d, d + dy * S, q, q); else if (l && l.siap) x.drawImage(l.g, f % 6 * sel, (f / 6 | 0) * sel, sel, sel, d, d + dy * S, q, q); };
    var fg = 0, sasaran = function () { var i = Math.min(n - 1, Math.max(0, Math.floor(kini))), u = kini - i; return Math.min(BK - 1, (i + halusi(jepit((u + (i ? .06 : .34)) / (i ? .72 : 1)))) / n * (BK - 1)); };
    var gambar = function (paksa) {
      var i = Math.min(n - 1, Math.max(0, Math.floor(kini))), u = kini - i, akhir = i < n - 1 ? jepit((u - .84) / .16) : 0, dep = akhir > .5 ? i + 1 : i, S = kv.width; x.clearRect(0, 0, S, S);
      var bk = function (j, l) { return Math.round(jepit((l + (j ? .08 : .34)) / (j ? .74 : .98)) * (BK - 1)); };
      if (tunggal) {   // benda maju sebagian di tiap langkah, lalu diam sejenak. Dua bingkai yang berdekatan dicampur supaya halus.
        if (paksa) fg = Math.round(sasaran()); var f = fg, f0 = Math.floor(f), sis = f - f0, l0 = LEMBAR[tunggal];
        if (sis < .02 || !l0 || !l0.siap) satu(0, Math.round(f), 1, 1, 0); else { x.globalCompositeOperation = 'lighter'; satu(0, f0, 1 - sis, 1, 0); satu(0, f0 + 1, sis, 1, 0); x.globalCompositeOperation = 'source-over'; }
      } else if (akhir < .5) satu(i, bk(i, u), 1 - halusi(akhir * 2), 1 - .16 * akhir * 2, -.1 * akhir * 2); else satu(i + 1, bk(i + 1, u - 1), halusi(akhir * 2 - 1), .84 + .16 * (akhir * 2 - 1), .1 * (2 - akhir * 2));
      b.forEach(function (e, j) { var o = j === i ? 1 - halusi(jepit(akhir * 2)) : j === i + 1 ? halusi(jepit(akhir * 2 - 1)) : 0, g = j === i ? -46 * jepit(akhir * 2) : j === i + 1 ? 46 * (1 - jepit(akhir * 2 - 1)) : 0; if (e._o !== o) { e.style.opacity = e._o = o; e.style.transform = 'translate3d(0,' + g.toFixed(1) + 'px,0)'; } });
      x.globalAlpha = 1; hb.style.transform = 'scaleX(' + jepit(akhir > .5 ? 0 : u / .84).toFixed(3) + ')'; if (ri) ri.style.transform = 'scaleY(' + jepit((i + (i < n - 1 ? halusi(jepit((u - .5) / .5)) : 0)) / Math.max(1, n - 1)).toFixed(4) + ')';
      if (dep !== bab) { bab = dep; al.dataset.bab = dep; wl.forEach(function (e, j) { e.classList.toggle('on', j === dep); }); b.forEach(function (e, j) { e.classList.toggle('aktif', j === dep); }); hud.textContent = ('0' + (dep + 1)).slice(-2); rb.forEach(function (e, j) { e.classList.toggle('kini', j === dep); e.classList.toggle('lewat', j < dep); }); if (dekat) [dep, dep + 1, dep - 1].forEach(muat); }
    };
    var langkah = function () { id = 0; if (!hidup) return; var d = tuju - kini; if (Math.abs(d) > 1.2) kini = tuju - (d > 0 ? 1.2 : -1.2) * .5; kini += (tuju - kini) * .2; if (Math.abs(tuju - kini) < .0012) kini = tuju; var ft = fg; if (tunggal) { ft = sasaran(); if (kini === tuju) ft = Math.round(ft); fg += (ft - fg) * .3; if (Math.abs(ft - fg) < .03) fg = ft; } gambar(); if (kini !== tuju || fg !== ft) id = requestAnimationFrame(langkah); };
    var minta = function () { var r = al.getBoundingClientRect(); if (r.top > innerHeight * 1.2 || r.bottom < -innerHeight * .2) return; tuju = hitung(); if (!id && tuju !== kini) id = requestAnimationFrame(langkah); }, lb = innerWidth, ub = function () { if (innerWidth !== lb) { lb = innerWidth; ukur(); } tuju = kini = hitung(); gambar(true); };
    ukur(); tuju = kini = hitung(); var ob = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { ob.disconnect(); usai(function () { if (!hidup) return; dekat = true; muat(Math.max(0, Math.floor(kini))); muat(Math.max(0, Math.floor(kini)) + 1); minta(); gambar(true); }); } }, { rootMargin: '120% 0px' }); ob.observe(al); if (al.getBoundingClientRect().top < innerHeight) gambar(true);
    gbr.forEach(function (g) { if (g) g.addEventListener('load', function () { if (hidup && dekat) gambar(true); }); });
    var keBab = function (j, halusi_) { var r = al.getBoundingClientRect(); W.scrollTo({ top: r.top + scrollY + (r.height - innerHeight) * (j + .72) / n, behavior: halusi_ ? 'smooth' : 'auto' }); };
    rb.forEach(function (e, j) { e.onclick = function () { keBab(j, true); }; });
    /* bab yang bertumpuk: hanya yang tampil bisa diklik. Tombol Tab ke bab lain menggulir halaman ke bab itu. */
    b.forEach(function (e, j) { e.addEventListener('focusin', function () { if (j !== bab) keBab(j); }); });
    W.addEventListener('scroll', minta, { passive: true }); W.addEventListener('resize', ub); mati.push(function () { hidup = false; cancelAnimationFrame(id); ob.disconnect(); W.removeEventListener('scroll', minta); W.removeEventListener('resize', ub); });
  }

  /* ===== Gerak kecil: cahaya kursor di kartu, angka menghitung naik, elemen muncul, tuts tertekan, garis kemajuan ===== */
  function garisGulir() { var g = qs('.gulir-bar'); if (!g) return; var antre = false, f = function () { antre = false; var t = R.scrollHeight - innerHeight; g.style.transform = 'scaleX(' + (t > 0 ? Math.min(1, scrollY / t) : 0).toFixed(4) + ')'; }, m = function () { if (!antre) { antre = true; requestAnimationFrame(f); } }; W.addEventListener('scroll', m, { passive: true }); f(); mati.push(function () { W.removeEventListener('scroll', m); }); }
  function munculkan() {
    if (kurang || !W.IntersectionObserver) return; var v = innerHeight, e = qsa('.bw').filter(function (x) { return x.offsetParent && x.getBoundingClientRect().top > v * .96; });
    var o = new IntersectionObserver(function (a) { var n = 0; a.forEach(function (x) { if (!x.isIntersecting) return; o.unobserve(x.target); x.target.style.setProperty('--tunda', n++ * .07 + 's'); x.target.classList.add('tampil'); x.target.classList.remove('nanti'); setTimeout(function () { x.target.classList.remove('tampil'); x.target.style.removeProperty('--tunda'); }, 1500); }); }, { rootMargin: '0px 0px -7% 0px' }); e.forEach(function (x) { x.classList.add('nanti'); o.observe(x); });
    var s = new IntersectionObserver(function (a) { a.forEach(function (x) { if (!x.isIntersecting) return; s.unobserve(x.target); if (x.target.matches('[data-hitung]')) return naik(x.target); qsa('li', x.target).forEach(function (l, i) { setTimeout(function () { l.classList.add('tekan'); setTimeout(function () { l.classList.remove('tekan'); }, 520); }, 260 + i * 85); }); }); }, { threshold: .4 }); qsa('[data-hitung], .tuts').forEach(function (x) { s.observe(x); });
    function naik(d) { var t = d.textContent, m = t.match(/^(\D*)(\d+)(.*)$/); if (!m || +m[2] < 2) return; var a = +m[2], t0 = performance.now(), l = d.offsetWidth; d.style.minWidth = l + 'px'; d.setAttribute('aria-label', t); (function f(k) { var p = Math.min(1, (k - t0) / 1300); d.textContent = m[1] + Math.round(a * (1 - Math.pow(1 - p, 3))) + m[3]; if (p < 1 && d.isConnected) requestAnimationFrame(f); else { d.textContent = t; d.style.minWidth = ''; } })(t0); }
    mati.push(function () { o.disconnect(); s.disconnect(); });
  }
  /* Tombol WhatsApp: menyapa sekali, lalu minggir bila menutupi isian atau tombol lain */
  function waApung() {
    var a = qs('.wa-apung'); if (!a) return; var t = [], antre = false, hal = qsa('.form input:not([tabindex]), .form select, .form textarea, .form .btn, .kaki-bawah a, .proyek-aksi a, .ajakan .btn, .bab a, .hero-foto .on a, .hero-tab button, .lp-layar button, .lp-layar input');
    a.addEventListener('animationend', function (e) { if (e.target === a) a.classList.add('sudah'); });
    var sapa = function () { if (sapaWa || !a.isConnected) return; sapaWa = true; a.classList.add('sapa-dulu'); t.push(setTimeout(function () { a.classList.remove('sapa-dulu'); }, 5000)); }; t.push(setTimeout(sapa, 12000));
    var teks = qs('.wa-teks', a), hitung = function () { antre = false; var s = innerWidth < 768 ? 58 : 62, x = innerWidth - s - 22, y = innerHeight - s - 22; var tindih = function (kiri) { return hal.some(function (e) { var bb = e.closest('.hidup .bab'); if (bb && !bb.classList.contains('aktif')) return false; var r = e.getBoundingClientRect(); return r.width && r.right > kiri && r.bottom > y - 6 && r.top < y + s + 6 && r.left < x + s + 6; }); }, mg = tindih(x - 6);
      /* gelembung sapaan juga tidak boleh menindih tombol */ if (tindih(x - teks.offsetWidth - 20)) a.classList.remove('sapa-dulu'); else if (scrollY > 420) sapa();
      if (mg) a.classList.add('sudah'); a.classList.toggle('minggir', mg); };
    /* kartu masih bergeser naik saat baru muncul, jadi dihitung ulang sampai diam */ var akhir = 0, ulang = function (n) { clearTimeout(akhir); akhir = setTimeout(function () { hitung(); if (n) ulang(n - 1); }, 120); }, minta = function () { if (!antre) { antre = true; requestAnimationFrame(hitung); } ulang(8); }; hitung(); W.addEventListener('scroll', minta, { passive: true }); W.addEventListener('resize', minta); mati.push(function () { clearTimeout(akhir); t.forEach(clearTimeout); W.removeEventListener('scroll', minta); W.removeEventListener('resize', minta); });
  }
  var sapaWa = false;
  function navigasi() {
    var n = qs('#nav'), a = qsa('.nav-tautan a'), g = function () { n.classList.toggle('gulir', scrollY > 80); }; g(); W.addEventListener('scroll', g, { passive: true }); mati.push(function () { W.removeEventListener('scroll', g); });
    var o = new IntersectionObserver(function (e) { e.forEach(function (x) { if (x.isIntersecting) a.forEach(function (l) { l.classList.toggle('on', l.hash === '#' + x.target.id); }); }); }, { rootMargin: '-45% 0px -50% 0px' }); qsa('main > section[id]').forEach(function (s) { o.observe(s); }); mati.push(function () { o.disconnect(); });
  }
  /* Karakter menoleh ke arah kursor dan sesekali berkedip. Bingkainya dimuat setelah halaman tampil; layar sentuh hanya memuat kedipan. */
  var KEPALA = { x: 114, y: 0, l: 671, t: 654 }, bingkai = null;
  function karakter() {
    var w = qs('.potret[data-kepala]'); if (!w || kurang) return; var img = qs('img', w), k = D.createElement('canvas'), x = k.getContext('2d'), kini = 4, tuju = 4, kedip = false, jam = 0, jamKedip = 0, hidup = true;
    var muat = function (n) { return new Promise(function (ok, gagal) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = gagal; i.src = w.dataset.kepala + n + '.webp?v=' + V; }); };
    bingkai = bingkai || Promise.all([img.decode ? img.decode() : 0].concat((halus ? [0, 1, 2, 3, 5, 6, 7, 8] : []).map(muat), [muat('kedip')])).then(function (h) { var b = {}; if (halus) [0, 1, 2, 3, 5, 6, 7, 8].forEach(function (n, i) { b[n] = h[i + 1]; }); b.kedip = h[h.length - 1]; return b; });
    bingkai.then(function (b) {
      if (!hidup || !w.isConnected) return; k.width = 900; k.height = 1330; k.setAttribute('aria-hidden', 'true');
      var gambar = function () { x.clearRect(0, 0, 900, 1330); x.drawImage(img, 0, 0, 900, 1330); var f = kedip && kini === 4 ? b.kedip : b[kini]; if (f) { x.clearRect(KEPALA.x, KEPALA.y, KEPALA.l, KEPALA.t); x.drawImage(f, KEPALA.x, KEPALA.y, KEPALA.l, KEPALA.t); } };
      gambar(); w.appendChild(k); img.style.opacity = 0; var langkah = function () { jam = 0; if (kini === tuju) return; kini += kini < tuju ? 1 : -1; gambar(); jam = setTimeout(langkah, 42); };
      var gerak = function (e) { if (scrollY > innerHeight) return; var r = w.getBoundingClientRect(), d = (e.clientX - (r.left + r.width * .5)) / (innerWidth * .45); tuju = 4 + Math.round(Math.max(-1, Math.min(1, d)) * 4); if (!jam) langkah(); }, pulang = function () { tuju = 4; if (!jam) langkah(); };
      if (halus) { W.addEventListener('pointermove', gerak, { passive: true }); D.documentElement.addEventListener('pointerleave', pulang); }
      (function berkedip() { jamKedip = setTimeout(function () { if (!D.hidden && kini === 4 && scrollY < innerHeight) { kedip = true; gambar(); setTimeout(function () { kedip = false; gambar(); }, 130); } berkedip(); }, 2600 + Math.random() * 3200); })();
      mati.push(function () { clearTimeout(jam); clearTimeout(jamKedip); W.removeEventListener('pointermove', gerak); D.documentElement.removeEventListener('pointerleave', pulang); });
    }, function () { bingkai = null; }); mati.push(function () { hidup = false; });
  }
  var ringan = false, ALAT = W.MNAlat = { usai: usai, qs: qs, qsa: qsa, mati: mati, kurang: kurang, halus: halus, kunci: kunci, bhs: bhs, ik: ik };
  function siapkan() { [ketik, lapis, navigasi, saring, form, perjalanan, garisGulir, munculkan, waApung, W.MNCerita].concat(ringan ? [karakter] : []).forEach(function (f) { try { if (f) f(ALAT); } catch (e) { console.error(e); } }); halKini = location.href.split('#')[0]; var l = qs('[data-bahasa]'); if (l) ['pointerenter', 'touchstart', 'focus'].forEach(function (v) { l.addEventListener(v, function () { ambilHal(l.href).catch(function () { }); }, { passive: true, once: true }); }); }
  function ga() { var id = D.body.dataset.ga; if (!id || simpan.ambil('admin')) return; W.dataLayer = W.dataLayer || []; W.gtag = function () { dataLayer.push(arguments); }; gtag('js', new Date()); gtag('config', id); var s = D.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id); D.head.appendChild(s); }

  qsa('link[rel~=icon],link[rel=apple-touch-icon]').forEach(function (l) { l.href = l.href; });   // jadi alamat mutlak: tetap benar setelah ganti bahasa
  cekPanel().then(function (h) {
    if (h) return bukaPanel(h); R.classList.remove('cek'); W.addEventListener('hashchange', function () { if (W.MN_PANEL) return; cekPanel().then(function (x) { if (!x) return; if (!W.MN_DEMO) return location.reload(); mati.splice(0).forEach(function (f) { f(); }); W.scrollTo(0, 0); bukaPanel(x); }); });
    var pil = simpan.ambil('bahasa'), l = qs('[data-bahasa]'); if (pil && l && l.lang === pil && !D.referrer.startsWith(location.origin) && !location.hash) { location.replace(l.href); return; }
    siapkan(); var setelah = function () { santai(function () { catatLihat(); ga(); }, 3000); setTimeout(function () { santai(function () { ringan = true; karakter(); }, 1500); }, halus ? 400 : 1800); };
    D.readyState === 'complete' ? setelah() : W.addEventListener('load', setelah);
  });
})();
