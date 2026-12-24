(() => {
  const dialog = document.createElement('dialog');
  dialog.className = 'viewer';
  dialog.setAttribute('aria-label', 'Project preview');
  dialog.innerHTML = `
    <div class="viewer-stage"></div>
    <div class="viewer-tools">
      <button aria-label="Zoom out">−</button>
      <button aria-label="Fit to window">100%</button>
      <button aria-label="Zoom in">+</button>
      <button aria-label="Close preview" autofocus>×</button>
    </div>`;
  document.body.append(dialog);
  const stage = dialog.firstElementChild;
  const [minus, reset, plus, close] = dialog.querySelectorAll('button');
  const pointers = new Map();
  let item, slot, savedScroll, ratio, scale, x, y, width, height, dragged;
  const clamp = (n, limit) => Math.max(-limit, Math.min(n, limit));
  function paint() {
    x = clamp(x, Math.max(0, (width * scale - dialog.clientWidth) / 2));
    y = clamp(y, Math.max(0, (height * scale - dialog.clientHeight) / 2));
    stage.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')';
    stage.style.cursor = scale > 1 ? 'grab' : 'zoom-in';
    reset.textContent = Math.round(scale * 100) + '%';
    minus.disabled = scale <= 1;
    plus.disabled = scale >= 5;
  }
  function fit() {
    if (!dialog.open) return;
    width = Math.min(dialog.clientWidth - 16, (dialog.clientHeight - 92) * ratio);
    height = width / ratio;
    stage.style.width = width + 'px';
    stage.style.height = height + 'px';
    scale = 1;
    x = y = 0;
    paint();
  }
  function zoom(value, cx = dialog.clientWidth/2, cy = dialog.clientHeight/2) {
    const next = Math.max(1, Math.min(5, value));
    x += (cx - dialog.clientWidth/2 - x) * (1 - next/scale);
    y += (cy - dialog.clientHeight/2 - y) * (1 - next/scale);
    scale = next;
    paint();
  }
  function open(source) {
    if (item) return;
    savedScroll = window.scrollY;
    item = source;
    const rect = item.getBoundingClientRect();
    ratio = rect.width / rect.height;
    slot = document.createElement('div');
    slot.style.aspectRatio = String(ratio);
    item.replaceWith(slot);
    stage.className = 'viewer-stage' + (item.matches('.sp-phone') ? ' sp-pair' : '');
    if (item.matches('[data-gallery]')) {
      const image = item.querySelector('img').cloneNode();
      ratio = image.width / image.height;
      stage.append(image);
    } else {
      stage.append(item);
    }
    dialog.showModal();
    fit();
    document.dispatchEvent(new Event('viewerchange'));
  }
  dialog.onclose = () => {
    slot.replaceWith(item);
    stage.replaceChildren();
    pointers.clear();
    item.focus({preventScroll:true});
    window.scrollTo(0, savedScroll);
    item = null;
    document.dispatchEvent(new Event('viewerchange'));
  };
  window.addEventListener('resize', fit);
  minus.onclick = () => zoom(scale / 1.5);
  plus.onclick = () => zoom(scale * 1.5);
  reset.onclick = fit;
  close.onclick = () => dialog.close();
  dialog.onwheel = e => {
    e.preventDefault();
    zoom(scale * Math.exp(-e.deltaY * .002), e.clientX, e.clientY);
  };
  function distance() {
    const [a,b] = pointers.values();
    return Math.hypot(a.clientX-b.clientX, a.clientY-b.clientY);
  }
  stage.onpointerdown = e => {
    if (e.button !== 0) return;
    dragged = pointers.size > 0;
    stage.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, e);
  };
  stage.onpointermove = e => {
    const prev = pointers.get(e.pointerId);
    if (!prev) return;
    const dx = e.clientX-prev.clientX, dy = e.clientY-prev.clientY;
    if (!dragged && Math.hypot(dx,dy) < 4) return;
    dragged = true;
    const before = pointers.size === 2 && distance();
    pointers.set(e.pointerId, e);
    if (before) {
      const [a,b] = pointers.values();
      zoom(scale * distance()/before, (a.clientX+b.clientX)/2, (a.clientY+b.clientY)/2);
    } else {
      x += dx;
      y += dy;
      paint();
    }
  };
  stage.onpointercancel = e => pointers.delete(e.pointerId);
  stage.onpointerup = e => {
    if (pointers.delete(e.pointerId) && !dragged) zoom(scale > 1 ? 1 : 2, e.clientX, e.clientY);
  };
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  for (const tile of document.querySelectorAll('.project > .screen-gallery, .project-pair > :is(.project-demo,canvas,.sp-phone), .project > :is(.sp-landing,.sp-steps)')) {
    tile.classList.add('zoomable');
    tile.tabIndex = 0;
    tile.setAttribute('aria-haspopup','dialog');
    tile.title = 'Enlarge preview';
    tile.addEventListener('click', e => {
      if (!e.target.closest('button,a,[data-open-token],.st-graph') && !dialog.open) open(tile);
    });
    tile.addEventListener('keydown', e => {
      if (e.target === tile && ['Enter',' '].includes(e.key)) {
        e.preventDefault();
        open(tile);
      }
    });
  }
})();
