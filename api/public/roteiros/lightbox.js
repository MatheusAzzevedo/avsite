(function () {
  if (window.__avoarLightbox) return; window.__avoarLightbox = true;
  const ok = img => img.alt && !/logo/i.test(img.src) && !img.closest('[data-lb-ui]');
  const list = () => [...document.querySelectorAll('img')].filter(ok);
  let ov, pic, cap, cnt, items = [], idx = 0;
  const btn = (html, css, fn, label) => {
    const b = document.createElement('button');
    b.innerHTML = html; b.setAttribute('aria-label', label);
    b.style.cssText = 'position:absolute;border:0;cursor:pointer;width:56px;height:56px;border-radius:50%;background:#fcfbff;color:#2a2257;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 24px rgba(0,0,0,.3);' + css;
    b.onmouseenter = () => b.style.background = '#ddd4fa'; b.onmouseleave = () => b.style.background = '#fcfbff';
    b.onclick = e => { e.stopPropagation(); fn(); }; return b;
  };
  const svg = d => '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  function build() {
    ov = document.createElement('div'); ov.setAttribute('data-lb-ui', '');
    ov.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(20,16,44,.94);display:none;align-items:center;justify-content:center;font-family:Figtree,sans-serif';
    pic = document.createElement('img');
    pic.style.cssText = 'max-width:calc(100vw - 180px);max-height:calc(100vh - 140px);object-fit:contain;border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.5)';
    pic.onclick = e => e.stopPropagation();
    const bar = document.createElement('div');
    bar.style.cssText = 'position:absolute;left:0;right:0;bottom:22px;display:flex;justify-content:center;gap:14px;align-items:center;color:#fcfbff;font-size:15px;padding:0 20px;text-align:center';
    cnt = document.createElement('span'); cnt.style.cssText = 'background:#d63d72;border-radius:999px;padding:4px 12px;font-weight:700;flex:none';
    cap = document.createElement('span');
    bar.append(cnt, cap);
    ov.append(pic, bar,
      btn(svg('<path d="m15 18-6-6 6-6"></path>'), 'left:20px;top:50%;transform:translateY(-50%)', () => go(-1), 'Foto anterior'),
      btn(svg('<path d="m9 18 6-6-6-6"></path>'), 'right:20px;top:50%;transform:translateY(-50%)', () => go(1), 'Próxima foto'),
      btn(svg('<path d="M18 6 6 18M6 6l12 12"></path>'), 'right:20px;top:20px;width:48px;height:48px', close, 'Fechar'));
    ov.onclick = close;
    let x0 = null;
    ov.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
    ov.addEventListener('touchend', e => { if (x0 == null) return; const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 40) go(d < 0 ? 1 : -1); x0 = null; });
    document.body.appendChild(ov);
  }
  function show() { const im = items[idx]; pic.src = im.currentSrc || im.src; pic.alt = im.alt; cap.textContent = im.alt; cnt.textContent = (idx + 1) + ' / ' + items.length; }
  function go(d) { idx = (idx + d + items.length) % items.length; show(); }
  function open(img) { if (!ov) build(); items = list(); idx = Math.max(0, items.indexOf(img)); show(); ov.style.display = 'flex'; document.body.style.overflow = 'hidden'; }
  function close() { ov.style.display = 'none'; document.body.style.overflow = ''; }
  document.addEventListener('click', e => { const img = e.target.closest && e.target.closest('img'); if (img && ok(img)) { e.preventDefault(); open(img); } });
  document.addEventListener('keydown', e => { if (!ov || ov.style.display !== 'flex') return; if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'Escape') close(); });
  const st = document.createElement('style'); st.textContent = 'img[alt]:not([alt=""]):not([src*="logo"]){cursor:zoom-in}'; document.head.appendChild(st);
})();
