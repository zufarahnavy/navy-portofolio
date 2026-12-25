/* cerita.js — gerak khusus halaman cerita. Dimuat hanya di /cerita/ dan /en/stories/. Tanpa berkas ini halaman tetap terbaca penuh. */
(function (W, D) {
  'use strict';
  var pembesar = null;

  /* Galeri film: di layar lebar pita bergerak ke samping saat halaman digulir. Di HP digeser dengan jari. */
  function film(A) {
    A.qsa('.cr-film').forEach(function (f) {
      var p = A.qs('.cr-film-pita', f), bar = A.qs('.cr-film-bar i', f), otomatis = false, jarak = 0, antre = 0, kini = 0, tuju = 0;
      var ukur = function () {
        otomatis = !A.kurang && A.halus && innerWidth >= 900; f.classList.toggle('jalan', otomatis);
        if (!otomatis) { f.style.height = ''; p.style.transform = ''; kini = tuju = 0; return; }
        tinggi(); jarak = Math.max(0, p.scrollWidth - innerWidth); f.style.height = innerHeight + jarak + 'px'; posisi(); kini = tuju; pasang();
      };
      /* tinggi foto = sisa layar setelah menu, judul, keterangan, dan garis, supaya judulnya tidak pernah masuk ke bawah menu */
      var tinggi = function () { var l = A.qs('.cr-film-lengket', f), g = A.qs('img', p), c = getComputedStyle(l), lain = 0; if (!g) return; A.qsa('li', p).forEach(function (x) { lain = Math.max(lain, x.offsetHeight - A.qs('button', x).offsetHeight); }); var pc = getComputedStyle(p); lain += parseFloat(pc.paddingTop) + parseFloat(pc.paddingBottom); [].forEach.call(l.children, function (x, i) { if (x !== p) lain += x.offsetHeight + parseFloat(getComputedStyle(x).marginTop); if (i) lain += parseFloat(c.rowGap) || 0; }); f.style.setProperty('--tg', Math.round(Math.max(220, Math.min(640, l.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom) - lain))) + 'px'); };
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
  W.MNCerita = function (A) { [film, mekar, besar].forEach(function (f) { try { f(A); } catch (e) { console.error(e); } }); };
})(window, document);
