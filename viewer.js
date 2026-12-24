(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const blurMs = 160;
  const expandMs = 560;
  const shade = document.createElement('div');
  shade.className = 'viewer-shade';
  let source, preview, slot, ratio, savedScroll, motion, fade, closing;
  const notify = () => document.dispatchEvent(new Event('viewerchange'));

  function fit() {
    if (!source) return;
    const width = Math.min(root.clientWidth - 24, (innerHeight - 48) * ratio);
    preview.style.setProperty('--preview-width', width + 'px');
    preview.style.setProperty('--preview-height', width / ratio + 'px');
  }

  function open(tile) {
    source = tile;
    savedScroll = scrollY;
    const image = tile.querySelector('.screen-image');
    const panel = image ? null : getComputedStyle(tile).backgroundColor;
    const start = (image || tile).getBoundingClientRect();
    ratio = start.width / start.height;
    // The gallery crops the bottom of the screenshot before it opens.
    const crop = image ? Math.max(0, start.bottom - tile.getBoundingClientRect().bottom) / start.height : 0;
    if (image) {
      preview = image.cloneNode();
      document.body.append(preview);
    } else {
      // Keep the original DOM and animation clocks alive throughout the transition.
      slot = document.createElement('div');
      slot.style.aspectRatio = String(ratio);
      tile.before(slot);
      preview = tile;
    }
    document.body.append(shade);
    root.classList.add('viewing');
    preview.classList.add('expanded');
    source.setAttribute('aria-expanded', 'true');
    fit();
    const end = preview.getBoundingClientRect();
    const dx = start.left + start.width / 2 - end.left - end.width / 2;
    const dy = start.top + start.height / 2 - end.top - end.height / 2;
    const initial = {
      transform: `translate(${dx}px, ${dy}px) scale(${start.width / end.width}, ${start.height / end.height})`,
      ...(image && {clipPath: `inset(0 0 ${100 * crop}% 0)`})
    };
    // Share a timeline so closing midway also reverses the two phases in order.
    const split = blurMs / (blurMs + expandMs);
    const timing = {duration: reduced.matches ? 0 : blurMs + expandMs, fill: 'both'};
    motion = preview.animate([
      {...initial, backgroundColor: panel || 'transparent', easing: 'ease-in-out'},
      {...initial, backgroundColor: 'transparent', offset: split, easing: 'cubic-bezier(.42,0,.18,1)'},
      {transform: 'none', backgroundColor: 'transparent', ...(image && {clipPath: 'inset(0)'})}
    ], timing);
    fade = shade.animate([
      {opacity: 0, easing: 'ease-in-out'},
      {opacity: 1, offset: split},
      {opacity: 1}
    ], timing);
    notify();
  }
  function finish() {
    motion.cancel();
    fade.cancel();
    shade.remove();
    preview.classList.remove('expanded');
    preview.style.removeProperty('--preview-width');
    preview.style.removeProperty('--preview-height');
    if (slot) slot.remove();
    else preview.remove();
    root.classList.remove('viewing');
    source.setAttribute('aria-expanded', 'false');
    source.focus({preventScroll:true});
    scrollTo(0, savedScroll);
    source = preview = slot = null;
    closing = false;
    notify();
  }
  function close() {
    if (!source || closing) return;
    closing = true;
    if (reduced.matches || !motion.currentTime) return finish();
    motion.onfinish = finish;
    for (const animation of [motion, fade]) {
      animation.updatePlaybackRate(-1.35);
      animation.play();
    }
  }
  window.addEventListener('resize', fit);
  document.addEventListener('click', e => {
    if (!source) return;
    e.preventDefault();
    e.stopPropagation();
    close();
  }, true);
  document.addEventListener('keydown', e => {
    if (!source) return;
    if (['Escape','Enter',' ','Tab'].includes(e.key)) {
      e.preventDefault();
      e.stopPropagation();
      if (e.key !== 'Tab') close();
    }
  }, true);

  for (const tile of document.querySelectorAll('.project > .screen-gallery, .project-pair > :is(.project-demo,canvas,.sp-phone), .project > :is(.sp-landing,.sp-steps)')) {
    tile.classList.add('zoomable');
    tile.tabIndex = 0;
    tile.setAttribute('aria-expanded','false');
    tile.addEventListener('click', e => {
      if (!e.target.closest('button,a,[data-open-token],.st-graph')) open(tile);
    });
    tile.addEventListener('keydown', e => {
      if (e.target === tile && ['Enter',' '].includes(e.key)) {
        e.preventDefault();
        open(tile);
      }
    });
  }
})();
