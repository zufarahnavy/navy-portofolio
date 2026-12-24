/* cerita.js — gerak khusus halaman cerita. Dimuat hanya di /cerita/ dan /en/stories/. Tanpa berkas ini halaman tetap terbaca penuh. */
(function (W, D) {
  'use strict';
  var pembesar = null;

  /* Benda-benda kecil yang melayang di belakang sampul. Bentuknya mengikuti tema halaman. */
  var UDARA = {
    /* huruf hijaiah sebagai garis bentuk (dari DejaVu Sans Bold) supaya sama di semua HP dan tidak menunggu font */
    buku: { jalur: ['M-9 -38H9V38H-9Z', 'M-6 16H2V24H-6ZM42 -24Q45 -11 40 -4Q34 2 23 6Q9 9 -10 9Q-21 9 -27 8Q-43 4 -43 -10Q-43 -17 -40 -21Q-40 -21 -23 -21Q-25 -16 -25 -12Q-25 -8 -16 -4Q-12 -3 -8 -3Q2 -3 9 -5Q21 -9 24 -13Q27 -19 25 -24Q25 -24 42 -24Z', 'M0 -21H8V-14H0ZM-12 -21H-4V-14H-12ZM42 -12Q45 0 40 7Q34 14 23 17Q9 21 -10 21Q-21 21 -27 20Q-43 16 -43 2Q-43 -5 -40 -9Q-40 -9 -23 -9Q-25 -5 -25 0Q-25 4 -16 7Q-12 8 -8 8Q2 8 9 6Q21 3 24 -2Q27 -7 25 -12Q25 -12 42 -12Z', 'M-6 -27H2V-20H-6ZM0 -15H8V-8H0ZM-12 -15H-4V-8H-12ZM42 -6Q45 6 40 13Q34 20 23 23Q9 27 -10 27Q-21 27 -27 26Q-43 22 -43 8Q-43 1 -40 -3Q-40 -3 -23 -3Q-25 1 -25 6Q-25 10 -16 13Q-12 15 -8 15Q2 15 9 12Q21 9 24 4Q27 -1 25 -6Q25 -6 42 -6Z', 'M5 0H13V7H5ZM22 -19Q6 -20 -4 -12Q-14 -4 -14 5Q-14 11 -9 16Q-4 21 7 21Q22 21 32 13Q32 13 32 27Q24 33 8 33Q-14 33 -23 24Q-31 16 -31 5Q-31 -3 -24 -12Q-19 -18 -10 -22Q-14 -22 -21 -21Q-28 -20 -32 -18Q-32 -18 -32 -30Q-19 -33 -9 -33Q8 -33 22 -32Q22 -32 22 -19Z', 'M22 -19Q6 -20 -4 -12Q-14 -4 -14 5Q-14 11 -9 16Q-4 21 7 21Q22 21 32 13Q32 13 32 27Q24 33 8 33Q-14 33 -23 24Q-31 16 -31 5Q-31 -3 -24 -12Q-19 -18 -10 -22Q-14 -22 -21 -21Q-28 -20 -32 -18Q-32 -18 -32 -30Q-19 -33 -9 -33Q8 -33 22 -32Q22 -32 22 -19Z', 'M-9 -41H-2V-34H-9ZM22 -11Q6 -12 -4 -5Q-14 3 -14 13Q-14 19 -9 24Q-4 29 7 29Q22 29 32 21Q32 21 32 35Q24 41 8 41Q-14 41 -23 31Q-31 24 -31 13Q-31 4 -24 -4Q-19 -10 -10 -14Q-14 -14 -21 -13Q-28 -12 -32 -10Q-32 -10 -32 -23Q-19 -26 -9 -26Q8 -26 22 -24Q22 -24 22 -11Z', 'M-7 9Q2 7 3 3Q4 -1 1 -8Q-2 -14 -10 -22Q-10 -22 8 -22Q15 -14 16 -11Q22 0 18 10Q15 19 -3 21Q-13 23 -20 20Q-20 20 -20 7Q-12 10 -7 9Z', 'M-5 -30H2V-23H-5ZM-7 17Q2 15 3 11Q4 7 1 0Q-2 -6 -10 -14Q-10 -14 8 -14Q15 -6 16 -3Q22 8 18 18Q15 27 -3 30Q-13 31 -20 28Q-20 28 -20 16Q-12 19 -7 17Z', 'M7 1Q10 -4 10 -13Q10 -20 8 -26Q8 -26 25 -26Q27 -18 27 -13Q27 0 23 7Q17 16 6 21Q-5 26 -27 26Q-27 26 -27 13Q-12 13 -5 10Q3 7 7 1Z', 'M12 -35H19V-28H12ZM7 11Q10 6 10 -3Q10 -10 8 -16Q8 -16 25 -16Q27 -9 27 -3Q27 10 23 16Q17 25 6 30Q-5 35 -27 35Q-27 35 -27 23Q-12 23 -5 19Q3 16 7 11Z', 'M-17 8Q-15 3 -15 -3Q-15 -9 -15 -12Q-15 -12 -19 -23Q-19 -23 -1 -23Q-1 -23 1 -16Q2 -12 3 -9Q4 -6 8 -6Q12 -6 13 -9Q15 -13 15 -23Q15 -23 32 -23Q32 -13 33 -11Q35 -6 38 -6Q44 -6 44 -16Q44 -16 44 -31Q44 -31 62 -31Q62 -31 62 -14Q62 -4 57 1Q54 6 47 7Q44 8 38 8Q34 8 31 6Q24 3 23 -2Q22 4 15 6Q11 7 8 7Q4 7 1 3Q1 12 -3 17Q-9 26 -21 29Q-25 31 -33 31Q-42 31 -47 29Q-62 24 -62 7Q-62 -2 -57 -11Q-57 -11 -39 -11Q-44 -1 -44 7Q-44 15 -37 17Q-35 17 -33 17Q-27 17 -24 15Q-19 11 -17 8Z'] },
    kode: { huruf: ['</>', '{}', '01', ';', '=>', '[]', '10', '()', '#', '&&'], font: '700 {u}px "JetBrains Mono",monospace' },
    halal: { bentuk: 'centang' }, kuliner: { bentuk: 'remah' }, perjalanan: { bentuk: 'pesawat' }, strategi: { bentuk: 'batang' }, desain: { bentuk: 'segi' }
  };
  function bentuk(x, n, u, i) {
    x.beginPath();
    if (n === 'centang') { x.lineWidth = u * .2; x.lineCap = x.lineJoin = 'round'; x.moveTo(-u * .5, 0); x.lineTo(-u * .1, u * .4); x.lineTo(u * .55, -u * .45); x.stroke(); }
    else if (n === 'remah') { if (i % 3) { x.ellipse(0, 0, u * .42, u * .27, 0, 0, 6.3); x.fill(); } else { x.moveTo(-u * .5, u * .1); x.quadraticCurveTo(0, -u * .5, u * .5, u * .1); x.quadraticCurveTo(0, u * .36, -u * .5, u * .1); x.fill(); } }
    else if (n === 'pesawat') { x.moveTo(u * .7, 0); x.lineTo(u * .1, -u * .1); x.lineTo(-u * .16, -u * .6); x.lineTo(-u * .34, -u * .6); x.lineTo(-u * .2, -u * .1); x.lineTo(-u * .52, -u * .08); x.lineTo(-u * .68, -u * .28); x.lineTo(-u * .78, -u * .28); x.lineTo(-u * .7, 0); x.lineTo(-u * .78, u * .28); x.lineTo(-u * .68, u * .28); x.lineTo(-u * .52, u * .08); x.lineTo(-u * .2, u * .1); x.lineTo(-u * .34, u * .6); x.lineTo(-u * .16, u * .6); x.lineTo(u * .1, u * .1); x.closePath(); x.fill(); }
    else if (n === 'batang') { [.3, .6, .9].forEach(function (h, k) { x.rect((k - 1) * u * .34 - u * .12, u * .45 - h * u, u * .24, h * u); }); x.fill(); }
    else { x.rect(-u * .35, -u * .35, u * .7, u * .7); x.fill(); }
  }
  function udara(A) {
    var k = A.qs('.cr-udara'); if (!k || A.kurang) return; var x = k.getContext('2d'), T = UDARA[k.dataset.ikon] || UDARA.kode, hp = innerWidth < 768, n = hp ? 16 : 34, L = 0, H = 0, hidup = true, tampak = false, id = 0, lalu = 0, mx = 0, my = 0, tx = 0, ty = 0, s = 29;
    var acak = function () { s = s * 16807 % 2147483647; return s / 2147483647; }, warna = getComputedStyle(k).getPropertyValue('--cr-rgb').trim() || '69,216,255';
    var titik = Array.from({ length: n }, function (_, i) { var z = .25 + acak() * .75; return { x: acak(), y: acak(), z: z, u: 12 + z * 26, r: acak() * 6.28, vr: (acak() - .5) * .00035, vy: .000006 + z * .000014, i: i }; });
    var dp = Math.min(W.devicePixelRatio || 1, 1.5), ukur = function () { L = k.clientWidth; H = k.clientHeight; k.width = L * dp; k.height = H * dp; };
    /* tiap benda dilukis sekali ke kanvas kecilnya, satu per bingkai, lalu tinggal ditempel */
    var lukis = function (p) { var g = D.createElement('canvas'), y = g.getContext('2d'), z = Math.ceil(p.u * (T.huruf ? 2.6 : 1.9) * dp); g.width = g.height = z; y.setTransform(dp, 0, 0, dp, z / 2, z / 2); y.fillStyle = y.strokeStyle = 'rgba(' + warna + ',' + (.05 + p.z * .2).toFixed(3) + ')'; if (T.huruf) { y.font = T.font.replace('{u}', Math.round(p.u)); y.textAlign = 'center'; y.textBaseline = 'middle'; y.fillText(T.huruf[p.i % T.huruf.length], 0, 0); } else if (T.jalur) { y.scale(p.u / 100, p.u / 100); y.fill(new Path2D(T.jalur[p.i % T.jalur.length])); } else bentuk(y, T.bentuk, p.u, p.i); return g; };
    var gambar = function (t) {
      id = 0; if (!hidup || !tampak) return; id = requestAnimationFrame(gambar); var dt = Math.min(60, t - lalu); if (dt < (hp ? 30 : 15)) return; lalu = t; tx += (mx - tx) * .05; ty += (my - ty) * .05; x.setTransform(dp, 0, 0, dp, 0, 0); x.clearRect(0, 0, L, H); var dibuat = false;
      titik.forEach(function (p) { p.y -= p.vy * dt; if (p.y < -.08) { p.y = 1.08; p.x = acak(); } p.r += p.vr * dt; if (!p.g) { if (dibuat) return; dibuat = true; p.g = lukis(p); } var q = p.g.width / dp, r = T.huruf || T.jalur ? Math.sin(p.r) * .3 : T.bentuk === 'pesawat' ? -.5 + Math.sin(p.r) * .16 : T.bentuk === 'centang' ? Math.sin(p.r) * .4 : p.r, c = Math.cos(r) * dp, d = Math.sin(r) * dp; x.setTransform(c, d, -d, c, (p.x * L + tx * 46 * p.z) * dp, (p.y * H + ty * 34 * p.z) * dp); x.drawImage(p.g, -q / 2, -q / 2, q, q); });
    };
    var jalan = function () { if (hidup && tampak && !D.hidden && !id) { lalu = performance.now() - 16; id = requestAnimationFrame(gambar); } }, geser = function (e) { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, lihat = function () { D.hidden ? (cancelAnimationFrame(id), id = 0) : jalan(); }, lb = innerWidth, ub = function () { if (Math.abs(innerWidth - lb) < 20) return; lb = innerWidth; if (k.width) ukur(); };
    var o = new IntersectionObserver(function (e) { tampak = e[e.length - 1].isIntersecting; tampak ? jalan() : (cancelAnimationFrame(id), id = 0); }); A.usai(function () { if (hidup) { ukur(); k.classList.add('on'); o.observe(k); } });
    if (A.halus) W.addEventListener('pointermove', geser, { passive: true }); D.addEventListener('visibilitychange', lihat); W.addEventListener('resize', ub);
    A.mati.push(function () { hidup = false; cancelAnimationFrame(id); o.disconnect(); W.removeEventListener('pointermove', geser); D.removeEventListener('visibilitychange', lihat); W.removeEventListener('resize', ub); });
  }

  /* Bingkai sampul miring mengikuti kursor */
  function miring(A) {
    var l = A.qs('.cr-layar'), s = A.qs('.cr-sampul'); if (!l || A.kurang || !A.halus) return; var antre = 0, a = 0, b = 0;
    var g = function (e) { a = (e.clientX / innerWidth - .5) * 9; b = (e.clientY / innerHeight - .5) * -7; if (!antre) antre = requestAnimationFrame(function () { antre = 0; l.style.transform = 'perspective(1300px) rotateY(' + a.toFixed(2) + 'deg) rotateX(' + b.toFixed(2) + 'deg)'; }); }, p = function () { cancelAnimationFrame(antre); antre = 0; l.style.transform = ''; };
    s.addEventListener('pointermove', g, { passive: true }); s.addEventListener('pointerleave', p); A.mati.push(function () { cancelAnimationFrame(antre); });
  }

  /* Galeri film: di layar lebar pita bergerak ke samping saat halaman digulir. Di HP digeser dengan jari. */
  function film(A) {
    A.qsa('.cr-film').forEach(function (f) {
      var p = A.qs('.cr-film-pita', f), bar = A.qs('.cr-film-bar i', f), otomatis = false, jarak = 0, antre = 0, kini = 0, tuju = 0;
      var ukur = function () {
        otomatis = !A.kurang && A.halus && innerWidth >= 900; f.classList.toggle('jalan', otomatis);
        if (!otomatis) { f.style.height = ''; p.style.transform = ''; kini = tuju = 0; return; }
        jarak = Math.max(0, p.scrollWidth - innerWidth); f.style.height = innerHeight + jarak + 'px'; posisi(); kini = tuju; pasang();
      };
      var posisi = function () { var r = f.getBoundingClientRect(), s = r.height - innerHeight; tuju = s > 0 ? Math.min(1, Math.max(0, -r.top / s)) : 0; };
      var pasang = function () { p.style.transform = 'translate3d(' + (-kini * jarak).toFixed(1) + 'px,0,0)'; if (bar) bar.style.transform = 'scaleX(' + kini.toFixed(4) + ')'; };
      var langkah = function () { antre = 0; kini += (tuju - kini) * .16; if (Math.abs(tuju - kini) < .0004) kini = tuju; pasang(); if (kini !== tuju) antre = requestAnimationFrame(langkah); };
      var gulir = function () { if (!otomatis) return; posisi(); if (!antre && kini !== tuju) antre = requestAnimationFrame(langkah); }, geserPita = function () { if (!otomatis && bar) bar.style.transform = 'scaleX(' + (p.scrollLeft / Math.max(1, p.scrollWidth - p.clientWidth)).toFixed(4) + ')'; };
      /* fokus keyboard pada foto di luar layar menggulir halaman ke tempatnya */
      p.addEventListener('focusin', function (e) { if (!otomatis || !e.target.matches(':focus-visible')) return; var li = e.target.closest('li'); if (!li) return; p.scrollLeft = 0; A.qs('.cr-film-lengket', f).scrollLeft = 0; var t = Math.min(1, Math.max(0, (li.offsetLeft - 40) / Math.max(1, jarak))); W.scrollTo({ top: f.getBoundingClientRect().top + scrollY + t * jarak }); });
      p.addEventListener('scroll', geserPita, { passive: true }); W.addEventListener('scroll', gulir, { passive: true }); W.addEventListener('resize', ukur);
      A.qsa('img', p).forEach(function (g) { if (!g.complete) g.addEventListener('load', ukur, { once: true }); });
      var o = new IntersectionObserver(function (e) { if (!e[0].isIntersecting) return; o.disconnect(); A.qsa('img', p).forEach(function (g) { g.loading = 'eager'; }); }, { rootMargin: '80% 0px' }); o.observe(f); ukur();
      A.mati.push(function () { cancelAnimationFrame(antre); o.disconnect(); W.removeEventListener('scroll', gulir); W.removeEventListener('resize', ukur); });
    });
  }

  /* Foto di dalam bingkai bergeser lebih lambat dari halaman */
  function kedalaman(A) {
    var g = A.qsa('.cr-bingkai img'); if (!g.length || A.kurang) return; var antre = 0, kerja = function () { antre = 0; var v = innerHeight; g.forEach(function (i) { var r = i.parentNode.getBoundingClientRect(); if (r.bottom < -60 || r.top > v + 60) return; i.style.transform = 'translate3d(0,' + (((r.top + r.height / 2) / v - .5) * -7).toFixed(2) + '%,0) scale(1.12)'; }); }, m = function () { if (!antre) antre = requestAnimationFrame(kerja); };
    kerja(); W.addEventListener('scroll', m, { passive: true }); W.addEventListener('resize', m); A.mati.push(function () { cancelAnimationFrame(antre); W.removeEventListener('scroll', m); W.removeEventListener('resize', m); });
  }

  /* Dokumen menyebar dari satu tumpukan, garis alur dan garis tahun terisi saat terlihat */
  function mekar(A) {
    var d = A.qsa('.cr-dokumen, .cr-proses, .cr-masa'); if (A.kurang || !W.IntersectionObserver) return; d.forEach(function (x) { if (x.getBoundingClientRect().top > innerHeight * .9 || x.matches('.cr-masa')) x.classList.add('siap'); });
    var o = new IntersectionObserver(function (e) { e.forEach(function (x) { if (x.isIntersecting) { o.unobserve(x.target); x.target.classList.add('mekar'); } }); }, { threshold: .3 }); d.forEach(function (x) { o.observe(x); }); A.mati.push(function () { o.disconnect(); });
  }

  /* Pembesar gambar: panah untuk berpindah, Escape atau ketuk luar untuk menutup */
  function besar(A) {
    var situs = A.qs('.cerita'); if (!situs) return; var en = A.bhs() === 'en';
    var klik = function (e) {
      var b = e.target.closest('[data-besar]'); if (!b || !b.dataset.besar) return; var wadah = b.closest('.cr-film-pita, .cr-dokumen, .cr-baris-baris') || situs, D_ = A.qsa('[data-besar]', wadah), i = D_.indexOf(b), t = D.createElement('div'); t.className = 'cr-pembesar'; t.setAttribute('role', 'dialog'); t.setAttribute('aria-modal', 'true');
      t.innerHTML = '<img alt=""><p></p><button type="button" class="cr-tutup" aria-label="' + (en ? 'Close' : 'Tutup') + '">' + A.ik('x') + '</button>' + (D_.length > 1 ? '<button type="button" class="cr-lalu" aria-label="' + (en ? 'Previous' : 'Sebelumnya') + '">' + A.ik('chevron-left') + '</button><button type="button" class="cr-lagi" aria-label="' + (en ? 'Next' : 'Berikutnya') + '">' + A.ik('chevron-right') + '</button>' : '');
      var g = A.qs('img', t), p = A.qs('p', t), tampil = function (n) { i = (n + D_.length) % D_.length; var s = D_[i], a = A.qs('img', s), li = s.closest('li, article'), j = li && A.qs('h3, :scope > p', li); g.src = s.dataset.besar; g.alt = a ? a.alt : ''; t.setAttribute('aria-label', g.alt); p.textContent = j ? j.textContent : ''; };
      var tutup = function (mundur) { if (!pembesar) return; pembesar = null; t.classList.remove('buka'); A.kunci(false); D.removeEventListener('keydown', kunci, true); W.removeEventListener('popstate', pop); if (!mundur && history.state && history.state.besar) history.back(); setTimeout(function () { t.remove(); }, 240); if (b.isConnected) b.focus({ preventScroll: true }); }, pop = function () { tutup(true); };
      var kunci = function (v) { if (v.key === 'Escape') { v.stopPropagation(); tutup(); } else if (v.key === 'ArrowRight') tampil(i + 1); else if (v.key === 'ArrowLeft') tampil(i - 1); else if (v.key === 'Tab') { var f = A.qsa('button', t), z = f.indexOf(D.activeElement); v.preventDefault(); f[(z + (v.shiftKey ? f.length - 1 : 1)) % f.length].focus(); } };
      var sx = 0; t.addEventListener('pointerdown', function (v) { sx = v.clientX; }); t.addEventListener('pointerup', function (v) { var d = v.clientX - sx; if (Math.abs(d) > 60 && D_.length > 1) tampil(i + (d < 0 ? 1 : -1)); });
      t.addEventListener('click', function (v) { if (v.target.closest('.cr-lalu')) return tampil(i - 1); if (v.target.closest('.cr-lagi')) return tampil(i + 1); if (v.target === t || v.target.closest('.cr-tutup')) tutup(); });
      tampil(i); D.body.appendChild(t); A.kunci(true); pembesar = { tutup: tutup }; history.pushState({ besar: 1 }, ''); D.addEventListener('keydown', kunci, true); W.addEventListener('popstate', pop); void t.offsetWidth; t.classList.add('buka'); A.qs('.cr-tutup', t).focus({ preventScroll: true });
    };
    situs.addEventListener('click', klik); A.mati.push(function () { if (pembesar) pembesar.tutup(true); });
  }
  W.MNCerita = function (A) { [udara, miring, film, kedalaman, mekar, besar].forEach(function (f) { try { f(A); } catch (e) { console.error(e); } }); };
})(window, document);
