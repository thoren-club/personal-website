const demoObserver = new IntersectionObserver(entries => {
  for (const entry of entries) entry.target.classList.toggle('is-visible', entry.isIntersecting);
}, { threshold: .12 });

const glyphCharacters = "0123456789.,$−-+%WETH";
const glyphAdvances = [[52,27,48,51,56,52,53,47,48,52,20,18,48,57,35,57,78,90,45,44,56],[56,33,53,53,54,53,55,52,53,55,20,20,56,54,39,54,88,94,54,58,61],[58,58,58,58,58,58,58,58,58,58,58,58,58,58,58,58,58,58,58,58,58]];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const glyphAtlas = new Image();
glyphAtlas.src = './projects/portfolio-number-glyphs.png';

function glyphWidth(character, face) {
  if (face === 1 && /[0-9]/.test(character)) return 56;
  return glyphAdvances[face][glyphCharacters.indexOf(character)] || 24;
}

function makeGlyph(character, face) {
  const glyph = document.createElement('span');
  glyph.className = 'rolling-glyph';
  if (face === 1) {
    glyph.classList.add('rolling-text');
    glyph.textContent = character;
    return glyph;
  }
  const index = glyphCharacters.indexOf(character);
  if (index >= 0) {
    glyph.classList.add('has-ink');
    glyph.style.setProperty('--glyph-index', index);
  }
  return glyph;
}

function renderNumber(element, value, face) {
  const previous = element.dataset.figure;
  if (previous === value) return;
  const roll = previous !== undefined && !reducedMotion.matches;
  const length = roll ? Math.max(previous.length, value.length) : value.length;
  const oldDigits = roll ? previous.padStart(length, ' ') : value;
  const newDigits = value.padStart(length, ' ');
  const row = document.createDocumentFragment();

  for (let index = 0; index < length; index++) {
    const next = newDigits[index];
    const old = oldDigits[index];
    const spin = roll && next !== old && /[0-9]/.test(next + old);
    const column = document.createElement('span');
    column.className = 'rolling-column';
    const newWidth = glyphWidth(next, face);
    const oldWidth = glyphWidth(old, face);
    const startWidth = spin ? (face === 0 ? oldWidth : Math.max(oldWidth, newWidth)) : newWidth;
    column.style.setProperty('--column-advance', (startWidth / 96) + 'em');

    if (spin) {
      const strip = document.createElement('span');
      strip.style.display = 'block';
      strip.append(makeGlyph(old, face), makeGlyph(next, face));
      column.append(strip);
      const timing = { duration: 540, delay: Math.min(5, length - index - 1) * 18, easing: 'cubic-bezier(.22,.7,.25,1)', fill: 'both' };
      const animation = strip.animate(
        [{ transform: 'translateY(0)' }, { transform: 'translateY(-50%)' }],
        timing
      );
      const resize = face === 0 && startWidth !== newWidth
        ? column.animate([{ width: (startWidth / 96) + 'em' }, { width: (newWidth / 96) + 'em' }], timing)
        : null;
      animation.onfinish = () => {
        if (next === ' ' && index < length - value.length) {
          column.remove();
          return;
        }
        column.style.setProperty('--column-advance', (newWidth / 96) + 'em');
        resize?.cancel();
        column.replaceChildren(makeGlyph(next, face));
      };
    } else {
      if (next === ' ' && index < length - value.length) continue;
      column.append(makeGlyph(next, face));
    }
    row.append(column);
  }

  element.classList.add('rolling-number');
  element.dataset.figure = value;
  element.replaceChildren(row);
}

function startPositionNumbers() {
  const position = document.querySelector('.position-demo');
  const overlay = position.querySelector('.position-values');
  const fields = overlay.querySelectorAll('[data-value]');
  const snapshots = [
    { apy: '3.67%', balance: '433.5403 WETH', market: '$25,000.00', margin: '$21,800.00', spot: '8.00', lent: '+4.00', borrowed: '−2.00', risk: '-$3,000.00', haircut: '−$200.00', adjustment: '−$3,200.00' },
    { apy: '3.92%', balance: '422.7018 WETH', market: '$24,375.00', margin: '$21,255.00', spot: '7.80', lent: '+3.90', borrowed: '−1.95', risk: '-$2,925.00', haircut: '−$195.00', adjustment: '−$3,120.00' },
    { apy: '4.18%', balance: '453.0496 WETH', market: '$26,125.00', margin: '$22,781.00', spot: '8.36', lent: '+4.18', borrowed: '−2.09', risk: '-$3,135.00', haircut: '−$209.00', adjustment: '−$3,344.00' },
  ];
  let index = 0;

  function update() {
    for (const field of fields) {
      const key = field.dataset.value;
      renderNumber(field, snapshots[index][key], key === 'apy' ? 0 : 1);
    }
    overlay.hidden = false;
  }

  update();
  demoObserver.observe(position);
  setInterval(() => {
    if (document.hidden || !position.classList.contains('is-visible')) return;
    index = (index + 1) % snapshots.length;
    update();
  }, 2600);
}

function startMarketsNumbers() {
  const panel = document.querySelector('.markets-ui');
  const prices = panel.querySelectorAll('[data-ticker]');
  const snapshots = [
    { btc: '$77,802', eth: '$2,411', sol: '$99.52', xrp: '$1.34' },
    { btc: '$77,836', eth: '$2,418', sol: '$99.68', xrp: '$1.36' },
    { btc: '$77,791', eth: '$2,408', sol: '$99.43', xrp: '$1.33' },
  ];
  let index = 0;

  function update() {
    for (const price of prices) {
      const value = snapshots[index][price.dataset.ticker];
      renderNumber(price, value, 1);
      price.setAttribute('role', 'img');
      price.setAttribute('aria-label', value);
    }
  }

  update();
  demoObserver.observe(panel);
  setInterval(() => {
    if (document.hidden || !panel.classList.contains('is-visible')) return;
    index = (index + 1) % snapshots.length;
    update();
  }, 2900);
}

const amountFormat = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function animateValue(from, to, draw, duration) {
  if (reducedMotion.matches) {
    draw(to);
    return;
  }

  const start = performance.now();
  function frame(now) {
    const progress = Math.min(1, (now - start) / duration);
    if (progress === 1) {
      draw(to);
      return;
    }
    const eased = 1 - (1 - progress) ** 3;
    draw(from + (to - from) * eased);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function startAnimatedValues(panel, values, draw, interval) {
  let index = 0;
  draw(values[index]);
  demoObserver.observe(panel);
  setInterval(() => {
    if (document.hidden || !panel.classList.contains('is-visible')) return;
    const from = values[index];
    index = (index + 1) % values.length;
    animateValue(from, values[index], draw, 740);
  }, interval);
}

function startStrataChart() {
  const chart = document.querySelector('.strata-ui');
  const card = chart.closest('.project-interface');
  const plot = chart.querySelector('.strata-plot');
  const svg = plot.querySelector('svg');
  const curve = svg.querySelector('#strata-interface-curve');
  const marker = svg.querySelector('circle');
  const tooltip = plot.querySelector('.strata-price-tooltip');
  const month = tooltip.querySelector('.strata-tooltip-month');
  const tooltipPrice = tooltip.querySelector('b');
  const price = chart.querySelector('.strata-price');
  const length = curve.getTotalLength();
  const months = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];
  let markerX = 191;
  let frameId;
  let followingPointer = false;

  function curveY(x) {
    let start = 0;
    let end = length;
    for (let step = 0; step < 15; step++) {
      const middle = (start + end) / 2;
      if (curve.getPointAtLength(middle).x < x - 41) start = middle;
      else end = middle;
    }
    return curve.getPointAtLength((start + end) / 2).y + 46.5;
  }
  const originY = curveY(191);

  function draw(x) {
    markerX = x;
    const y = curveY(x);
    const bounds = svg.getBoundingClientRect();
    const visibleRight = (card.getBoundingClientRect().right - bounds.left) * 746 / bounds.width;
    const tooltipX = Math.max(0, Math.min(x - 63, visibleRight - 128));
    marker.setAttribute('cx', x.toFixed(2));
    marker.setAttribute('cy', y.toFixed(2));
    plot.style.setProperty('--chart-tooltip-x', tooltipX);
    plot.style.setProperty('--chart-tooltip-y', y - 63);
    plot.style.setProperty('--chart-tooltip-tail', x - tooltipX - 4.5);
    const value = 2509.54 + (originY - y) * (2000 / 198);
    price.textContent = '$' + amountFormat.format(value);
    month.textContent = months[Math.min(6, Math.max(0, Math.round((x - 90) / 101)))];
    tooltipPrice.textContent = '$' + (value / 2509.54 * 1.74).toFixed(2) + 'B';
  }

  plot.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    followingPointer = true;
    cancelAnimationFrame(frameId);
    const bounds = svg.getBoundingClientRect();
    const pointerX = (event.clientX - bounds.left) * 746 / bounds.width;
    draw(Math.max(41, Math.min(pointerX, 745)));
  });
  plot.addEventListener('pointerleave', () => { followingPointer = false; });
  demoObserver.observe(chart);
  setInterval(() => {
    if (followingPointer || document.hidden || !chart.classList.contains('is-visible') || reducedMotion.matches) return;
    const from = markerX;
    const to = from < 234 ? 276 : 191;
    const started = performance.now();
    function move(now) {
      const progress = Math.min(1, (now - started) / 1350);
      const eased = progress * progress * (3 - 2 * progress);
      draw(from + (to - from) * eased);
      if (progress < 1) frameId = requestAnimationFrame(move);
    }
    frameId = requestAnimationFrame(move);
  }, 3000);
}

function startStrataNumbers() {
  const swap = document.querySelector('.swap-demo');
  const overlay = swap.querySelector('.swap-values');
  const reverse = swap.querySelector('.swap-reverse');
  const arrows = reverse.querySelector('svg');
  const input = overlay.querySelector('.from-amount');
  const output = overlay.querySelector('.to-amount');
  const estimates = overlay.querySelectorAll('.swap-usd');
  let selling = false;
  let switching = false;
  let amount = 0;
  let sellProgress = 0;
  const buyRate = 1.006;
  const sellRate = 1 / buyRate;

  function draw(value) {
    amount = value;
    const converted = amount * (buyRate + (sellRate - buyRate) * sellProgress);
    input.textContent = amountFormat.format(amount);
    output.textContent = amountFormat.format(converted);
    const estimate = '$' + amountFormat.format(amount * (1 + (sellRate - 1) * sellProgress));
    for (const field of estimates) field.textContent = estimate;
  }

  function changeDirection() {
    if (switching) return;
    function swapAssets() {
      selling = !selling;
      swap.classList.toggle('is-selling', selling);
      reverse.setAttribute('aria-label', selling ? 'Switch to buying senior USDe' : 'Switch to selling senior USDe');
      const target = Number(selling);
      animateValue(sellProgress, target, progress => {
        sellProgress = progress;
        draw(amount);
        if (progress === target) switching = false;
      }, 720);
    }
    if (reducedMotion.matches) {
      swapAssets();
      return;
    }

    switching = true;
    reverse.animate([
      { transform: 'scale(1)', boxShadow: '0 0 0 0 transparent' },
      { transform: 'scale(.84)', boxShadow: '0 0 0 2px #c1d8ff80', offset: .36 },
      { transform: 'scale(1)', boxShadow: '0 0 0 6px transparent' },
    ], { duration: 460, easing: 'ease-out' });
    arrows.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(.5turn)' }], { duration: 540, easing: 'ease-in-out' });
    setTimeout(swapAssets, 100);
  }

  startAnimatedValues(swap, [0, 75, 125, 250, 125, 75], draw, 2400);
  reverse.addEventListener('click', changeDirection);
  setInterval(() => {
    if (!document.hidden && swap.classList.contains('is-visible') && !reducedMotion.matches && !swap.matches(':focus-within')) {
      changeDirection();
    }
  }, 7800);
  overlay.hidden = false;
  reverse.hidden = false;
}

function startWorkEdges() {
  const work = document.querySelector('.work');
  const edges = document.querySelector('.work-edges');
  let lastTop;
  let lastBottom;

  function updateVisibility() {
    const { top, bottom } = work.getBoundingClientRect();
    const viewport = window.innerHeight;
    const topStrength = Math.max(0, Math.min(1, -top / 64, bottom / 64));
    const bottomStrength = Math.max(0, Math.min(1, (bottom - viewport) / 64, (viewport - top) / 64));
    if (topStrength !== lastTop) {
      edges.style.setProperty('--top-strength', topStrength);
      edges.toggleAttribute('data-top', topStrength > 0);
      lastTop = topStrength;
    }
    if (bottomStrength !== lastBottom) {
      edges.style.setProperty('--bottom-strength', bottomStrength);
      edges.toggleAttribute('data-bottom', bottomStrength > 0);
      lastBottom = bottomStrength;
    }
  }

  function alignEdges() {
    const { left, width } = work.getBoundingClientRect();
    edges.style.setProperty('--work-left', left + 'px');
    edges.style.setProperty('--work-width', width + 'px');
    updateVisibility();
  }

  const observer = new ResizeObserver(alignEdges);
  observer.observe(work);
  window.addEventListener('resize', alignEdges);
  window.addEventListener('scroll', updateVisibility, { passive: true });
  alignEdges();
}

function startSmoothScroll() {
  const scroller = document.scrollingElement;
  const navigationKeys = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);
  let frameId = 0;
  let previousTime;
  let position;
  let target;
  let lastScroll;
  let direction;

  function stop() {
    cancelAnimationFrame(frameId);
    frameId = 0;
  }

  function clampScroll(value) {
    return Math.max(0, Math.min(scroller.scrollHeight - scroller.clientHeight, value));
  }

  function animate(now) {
    if (scroller.scrollTop !== lastScroll) {
      frameId = 0;
      return;
    }

    const change = 1 - Math.exp(-Math.max(0, Math.min(now - previousTime, 50)) / 112);
    previousTime = now;
    target = clampScroll(target);
    position += (target - position) * change;
    const settled = Math.abs(target - position) < .75;
    scroller.scrollTop = settled ? target : position;
    lastScroll = scroller.scrollTop;
    frameId = settled ? 0 : requestAnimationFrame(animate);
  }

  window.addEventListener('wheel', event => {
    const { deltaMode, deltaX, deltaY } = event;
    if (reducedMotion.matches || event.defaultPrevented || !event.cancelable || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (Math.abs(deltaX) >= Math.abs(deltaY)) return;

    const current = scroller.scrollTop;
    const step = deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : deltaMode === WheelEvent.DOM_DELTA_PAGE ? scroller.clientHeight : 1;
    const nextDirection = Math.sign(deltaY);
    if (frameId && current !== lastScroll) stop();
    if (!frameId) {
      position = current;
      target = current;
      lastScroll = current;
      previousTime = performance.now();
    }
    if (direction !== nextDirection) target = position;
    target = clampScroll(target + deltaY * step);
    direction = nextDirection;
    if (!frameId && target === current) return;

    event.preventDefault();
    if (!frameId) frameId = requestAnimationFrame(animate);
  }, { passive: false });

  window.addEventListener('pointerdown', stop, { passive: true });
  window.addEventListener('keydown', event => { if (navigationKeys.has(event.key)) stop(); });
  document.addEventListener('visibilitychange', stop);
  reducedMotion.addEventListener('change', stop);
}

startStrataChart();
startStrataNumbers();
startWorkEdges();
startSmoothScroll();
glyphAtlas.decode().then(() => {
  startPositionNumbers();
  startMarketsNumbers();
}).catch(() => {
  // The original numbers remain visible if the glyph sprite cannot load.
});

for (const gallery of document.querySelectorAll('[data-gallery]')) {
  const project = portfolioProjects[gallery.dataset.gallery];
  if (!project || project.screens.length < 2) continue;
  const image = gallery.querySelector('.screen-image');
  const sequence = project.screens.map(screen => {
    const preview = new Image();
    preview.src = screen.src;
    return preview;
  });
  let current = 0;
  let next = 1;

  async function advance() {
    if (!document.hidden && gallery.getClientRects().length) {
      const index = next;
      next = (next + 1) % sequence.length;
      try {
        await sequence[index].decode();
        if (current !== index && !document.hidden && gallery.getClientRects().length) {
          image.src = project.screens[index].src;
          image.alt = project.screens[index].alt;
          current = index;
        }
      } catch {
        // Keep the current frame if the next image could not load.
      }
    }
    setTimeout(advance, 4000);
  }

  setTimeout(advance, 4000);
}

for (const track of document.querySelectorAll('.artwork-track')) {
  const duplicate = track.firstElementChild.cloneNode(true);
  duplicate.setAttribute('aria-hidden', 'true');
  track.append(duplicate);
  track.classList.add('is-looping');
}
