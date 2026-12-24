(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const shade = document.createElement('div');
  shade.className = 'viewer-shade';
  let source, preview, slot, ratio, savedScroll, motion, fade, closing;
  const notify = () => document.dispatchEvent(new Event('viewerchange'));

  function fit() {
    if (!source) return;
    const width = Math.min(innerWidth - 24, (innerHeight - 48) * ratio);
    preview.style.setProperty('--preview-width', width + 'px');
    preview.style.setProperty('--preview-height', width / ratio + 'px');
  }

  function open(tile) {
    source = tile;
    savedScroll = scrollY;
    const image = tile.querySelector('.screen-image');
    const start = (image || tile).getBoundingClientRect();
    ratio = start.width / start.height;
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
    const dx = start.left + start.width / 2 - innerWidth / 2;
    const dy = start.top + start.height / 2 - innerHeight / 2;
    const scale = start.width / preview.getBoundingClientRect().width;
    const timing = {duration: reduced.matches ? 0 : 520, easing: 'cubic-bezier(.22,.75,.18,1)', fill: 'both'};
    motion = preview.animate([
      {transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + scale + ')'},
      {transform: 'none'}
    ], timing);
    fade = shade.animate([{opacity:0},{opacity:1}], timing);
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
