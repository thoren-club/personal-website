const demoObserver = new IntersectionObserver(entries => {
  for (const entry of entries) entry.target.classList.toggle('is-visible', entry.isIntersecting);
}, { threshold: .12 });

const glyphCharacters = "0123456789.,$−-+%WETH";
const glyphAdvances = [[52,27,48,51,56,52,53,47,48,52,20,18,48,57,35,57,78,90,45,44,56],[56,33,53,53,54,53,55,52,53,55,20,20,56,54,39,54,88,94,54,58,61],[58,58,58,58,58,58,58,58,58,58,58,58,58,58,58,58,58,58,58,58,58]];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

for (const button of document.querySelectorAll('.contacts .message')) {
  const plane = button.querySelector('.message-plane');
  let hover = false, focus = false, flight, route;
  const active = () => !reducedMotion.matches && (hover || focus);

  function fly(path, duration, from, to, easing, iterations = 1) {
    route = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    route.setAttribute('d', path);
    const frame = (distance, scale) => ({
      offsetPath: `path("${path}")`, offsetDistance: distance,
      transform: `scale(${scale})`,
      filter: `drop-shadow(0 0 ${scale === 1 ? 0 : .7}px #000)`
    });
    flight?.cancel();
    flight = plane.animate([frame('0%', from), frame('100%', to)],
      { duration, easing, iterations, fill: 'forwards' });
  }

  function launch() {
    // All coordinates are relative to the 16px icon, with the plane at (8, 8).
    const rect = button.getBoundingClientRect();
    const icon = plane.parentElement.getBoundingClientRect();
    const right = rect.right - icon.left + 11;
    const left = Math.max(8, rect.left - 11) - icon.left;
    const top = 8 - rect.height / 2 - 16;
    const bottom = 16 - top;
    const r = 30;
    const orbit = [
      `M48 ${top} H${right-r} Q${right} ${top} ${right} 8`,
      `Q${right} ${bottom} ${right-r} ${bottom} H${left+r}`,
      `Q${left} ${bottom} ${left} 8 Q${left} ${top} ${left+r} ${top} Z`
    ].join(' ');
    fly(`M8 8 C24 -4 23 ${top} 48 ${top}`, 360, 1, 1.8, 'ease-in');
    flight.onfinish = () => fly(orbit, 2100, 1.8, 1.8, 'linear', Infinity);
  }

  function land() {
    // Leave the orbit along its tangent, even if the pointer leaves mid-takeoff.
    const progress = flight.effect.getComputedTiming().progress ?? 0;
    const distance = progress * route.getTotalLength();
    const { x, y } = route.getPointAtLength(distance);
    const next = route.getPointAtLength(distance + 1);
    const scale = new DOMMatrix(getComputedStyle(plane).transform).a;
    const bend = Math.min(24, Math.hypot(x - 8, y - 8) * .65);
    const cx = x + (next.x - x) * bend;
    const cy = y + (next.y - y) * bend;
    fly(`M${x} ${y} C${cx} ${cy} ${8 - bend * .5} ${8 + bend * .375} 8 8`,
      200 + bend * 12, scale, 1, 'ease-out');
    flight.onfinish = reset;
  }

  function reset() {
    flight?.cancel();
    flight = null;
    if (active()) launch();
  }

  function update() {
    if (active()) {
      if (!flight) launch();
    } else if (flight && flight.onfinish !== reset) land();
  }

  button.addEventListener('pointerenter', () => { hover = true; update(); });
  button.addEventListener('pointerleave', () => { hover = false; update(); });
  button.addEventListener('focus', () => { focus = button.matches(':focus-visible'); update(); });
  button.addEventListener('blur', () => { focus = false; update(); });
  reducedMotion.addEventListener('change', reset);
}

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
  let markerX;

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
    x = Math.max(41, Math.min(745, x));
    if (x === markerX) return;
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

  draw(191);
  return { svg, plot, card, draw };
}

function startStrataNumbers() {
  const swap = document.querySelector('.swap-demo');
  const overlay = swap.querySelector('.swap-values');
  const reverse = swap.querySelector('.swap-reverse');
  const arrows = reverse.querySelector('svg');
  const [buy,sell] = swap.querySelectorAll('.swap-tabs button');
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

  function changeDirection(control) {
    if (switching || (control===sell && selling) || (control===buy && !selling)) return;
    function swapAssets() {
      selling = !selling;
      swap.classList.toggle('is-selling', selling);
      buy.setAttribute('aria-pressed', !selling);
      sell.setAttribute('aria-pressed', selling);
      reverse.setAttribute('aria-label', selling ? 'Switch to buying senior USDe' : 'Switch to selling senior USDe');
      const target = Number(selling);
      animateValue(sellProgress, target, progress => {
        sellProgress = progress;
        draw(amount);
        if (progress === target) switching = false;
      }, 720);
    }
    if (control !== reverse || reducedMotion.matches) {
      switching = true;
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
  for (const control of [buy,sell,reverse]) {
    control.addEventListener('click', ()=>changeDirection(control));
  }
  overlay.hidden = false;
  reverse.hidden = false;
  return { buy, sell, reverse, changeDirection };
}

// The chart and the order form share one pointer across the gap between cards.
function startStrataPair() {
  const pair = document.querySelector('#strata .project-pair');
  const cursor = makeStrataCursor(pair);
  const { svg, plot: plotElement, card, draw } = startStrataChart();
  const { buy, sell, reverse, changeDirection } = startStrataNumbers();
  const clicks = [4390, 7070];
  let visible = false, manual = false, frame, start, action, path, scale, plot, controls;
  let tabButton, hovered;

  function layout() {
    const bounds = pair.getBoundingClientRect();
    scale = bounds.width / 793;
    if (!scale) return;
    function rect(el) {
      const r = el.getBoundingClientRect();
      return { x:(r.left-bounds.left)/scale, y:(r.top-bounds.top)/scale,
               w:r.width/scale, h:r.height/scale };
    }
    plot = rect(svg);
    controls = [buy,sell,reverse].map(el=>({ el, ...rect(el) }));
    plot.right = rect(card).w;
    const tab = controls.find(r=>r.el===tabButton) || controls[1];
    const flip = controls[2];
    const sx = tab.x + tab.w*.57, sy = tab.y + tab.h*.55;
    const fx = flip.x + flip.w*.46, fy = flip.y + flip.h*.52;
    const y = plot.y;
    path = strataPath(148,y+97,[
      [280,920, 153,y+78, 179,y+55, 207,y+63],
      [1160,2100, 238,y+71, 297,y+123, 332,y+114],
      [2380,2880, 312,y+112, 286,y+107, 268,y+101],
      [3250,4040, 335,y+91, 522,86, sx-12,sy+4],
      [4070,4230, sx-7,sy+2, sx-2,sy, sx,sy],
      [4860,5470, sx+18,sy+10, 727,146, 712,166],
      [6030,6700, 696,176, fx+26,fy-12, fx+5,fy-3],
      [6740,6910, fx+2,fy-3, fx,fy-1, fx,fy],
      [7580,8260, fx-18,fy+8, 504,288, 440,301],
      [8420,9250, 361,312, 246,y+46, 148,y+97]
    ]);
  }
  function hover(button) {
    if (hovered === button) return;
    hovered?.classList.remove('st-hover');
    hovered = button;
    hovered?.classList.add('st-hover');
    cursor.classList.toggle('is-hand', !!button);
  }
  function tick(now) {
    start ??= now;
    if (now-start >= 10000) { start = now; action = 0; }
    const t = now-start;
    const [x,y] = path(t);
    const target = controls.find(r=>x>=r.x && x<=r.x+r.w && y>=r.y && y<=r.y+r.h);
    hover(target?.el);
    if (action < clicks.length && t >= clicks[action]) {
      changeDirection(action === 0 ? tabButton : reverse);
      action++;
    }
    if (x < plot.right && x >= plot.x && y >= plot.y && y < plot.y+plot.h) {
      draw((x-plot.x)*746/plot.w);
    }
    moveStrataCursor(cursor,x*scale,y*scale,t,clicks,scale*793/1440);
    frame = requestAnimationFrame(tick);
  }
  function play() {
    cancelAnimationFrame(frame);
    cursor.hidden = true;
    if (controls) hover(null);
    if (document.hidden || reducedMotion.matches) return;
    if (card.classList.contains('expanded')) {
      const startX = Number(svg.querySelector('circle').getAttribute('cx'));
      const phase = Math.acos(Math.max(-1, Math.min(1, (190 - startX) / 149)));
      const begin = performance.now();
      function scan(now) {
        draw(190 - 149 * Math.cos(phase + (now - begin) * .001));
        frame = requestAnimationFrame(scan);
      }
      frame = requestAnimationFrame(scan);
      return;
    }
    if (!visible || manual || document.documentElement.classList.contains('viewing')) return;
    tabButton = sell.getAttribute('aria-pressed') === 'true' ? buy : sell;
    layout();
    start = null;
    action = 0;
    frame = requestAnimationFrame(tick);
  }
  function takeOver() {
    if (!manual) { manual = true; play(); }
  }
  pair.addEventListener('pointermove', event=>{
    if (event.pointerType === 'touch' || document.documentElement.classList.contains('viewing')) return;
    takeOver();
    if (plotElement.contains(event.target)) {
      const r = svg.getBoundingClientRect();
      draw((event.clientX-r.left)*746/r.width);
    }
  });
  function resume() {
    if (manual && !pair.matches(':focus-within, :hover')) {
      manual = false;
      play();
    }
  }
  pair.addEventListener('pointerleave', resume);
  pair.addEventListener('focusin', takeOver);
  pair.addEventListener('focusout', ()=>requestAnimationFrame(resume));
  pair.addEventListener('pointerdown', takeOver);
  new ResizeObserver(layout).observe(pair);
  new IntersectionObserver(([entry])=>{
    visible = entry.isIntersecting && entry.intersectionRatio >= .2;
    if (!entry.isIntersecting) manual = false;
    play();
  }, {threshold:[0,.2]}).observe(pair);
  document.addEventListener('viewerchange', () => { manual = false; play(); });
  document.addEventListener('visibilitychange',play);
  reducedMotion.addEventListener('change',play);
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
    if (document.documentElement.classList.contains("viewing") || reducedMotion.matches || event.defaultPrevented || !event.cancelable || event.ctrlKey || event.metaKey || event.shiftKey) return;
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
  document.addEventListener('viewerchange', stop);
  document.addEventListener('visibilitychange', stop);
  reducedMotion.addEventListener('change', stop);
}

function setupOrbitCursor() {
  const toggle = document.querySelector('.mark-toggle');
  const fine = matchMedia('(any-pointer: fine)');
  const root = document.documentElement;
  // SVG source order is top, left, right, bottom. Follow the outline clockwise.
  const [top, left, right, bottom] = toggle.querySelectorAll('rect');
  const parts = [top, right, bottom, left];
  const dots = parts.map(() => {
    const dot = document.createElement('div');
    dot.className = 'orbit-dot';
    dot.setAttribute('aria-hidden', 'true');
    return dot;
  });
  let enabled = false, frame = 0, target = null, launching = false;
  let x, y, start, duration, origin;
  const quarter = Math.PI / 2;
  let angle = -quarter, initialAngle, offset;
  const points = dots.map(() => ({ x: 0, y: 0, sx: 1, sy: 1 }));

  function markPart(part) {
    const r = part.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, sx: r.width / 6, sy: r.height / 6 };
  }

  function transitionTo(next, ms) {
    target = next;
    start = performance.now();
    duration = ms;
    origin = points.map(point => ({ ...point }));
    initialAngle = angle;
    if (target) {
      // Take the nearest quarter turn so the squares never cross on the way in.
      const first = target === toggle ? -quarter : -1.5 * quarter;
      const turns = Math.round((angle - first) / quarter);
      offset = ((turns % 4) + 4) % 4;
      angle = first + turns * quarter;
    }
  }

  function schedule() {
    if (!frame && dots[0].isConnected) frame = requestAnimationFrame(draw);
  }

  function draw(now) {
    frame = 0;
    const home = target === toggle ? parts.map(markPart) : null;
    const box = !home && target?.getBoundingClientRect();
    const progress = reducedMotion.matches ? 1 : Math.min(1, Math.max(0, (now - start) / duration));
    const ease = 1 - (1 - progress) ** 3;
    if (!target) angle = initialAngle + (reducedMotion.matches ? 0 : (now - start) * Math.PI / 4500);
    for (let i = 0; i < dots.length; i++) {
      const theta = angle + i * quarter;
      const slot = (i + offset) % 4;
      let tx, ty, sx = 1, sy = 1;
      if (home) {
        ({ x: tx, y: ty, sx, sy } = home[slot]);
      } else if (box) {
        tx = slot === 0 || slot === 3 ? box.left - 4 : box.right + 4;
        ty = slot < 2 ? box.top - 4 : box.bottom + 4;
      } else {
        tx = x + 10 * Math.cos(theta);
        ty = y + 10 * Math.sin(theta);
      }
      const point = points[i];
      point.x = origin[i].x + (tx - origin[i].x) * ease;
      point.y = origin[i].y + (ty - origin[i].y) * ease;
      point.sx = origin[i].sx + (sx - origin[i].sx) * ease;
      point.sy = origin[i].sy + (sy - origin[i].sy) * ease;
      dots[i].style.transform = `translate3d(${point.x}px, ${point.y}px, 0) scale(${point.sx}, ${point.sy})`;
    }
    if (progress < 1 || (!target && !reducedMotion.matches)) schedule();
  }

  function track(element) {
    const control = element?.closest('a[href], button:enabled, [role="button"]:not([aria-disabled="true"])');
    if (control !== toggle) launching = false;
    const next = launching ? null : control ?? null;
    if (next !== target) transitionTo(next, next && next !== toggle ? 115 : 160);
    schedule();
  }

  function hide() {
    cancelAnimationFrame(frame);
    frame = 0;
    root.classList.remove('orbit-active');
    dots.forEach(dot => dot.remove());
  }

  function follow(event, launch = false) {
    if (event.pointerType === 'touch') return hide();
    x = event.clientX;
    y = event.clientY;
    if (!enabled) return;
    if (!dots[0].isConnected) {
      launching = launch && toggle.contains(event.target);
      angle = -quarter;
      offset = 0;
      parts.forEach((part, i) => {
        points[i] = launching ? markPart(part) : { x, y, sx: 1, sy: 1 };
      });
      transitionTo(null, launching ? 260 : 1);
      document.body.append(...dots);
      root.classList.add('orbit-active');
      draw(start);
    }
    track(event.target);
  }

  function refresh() {
    if (dots[0].isConnected) track(document.elementFromPoint(x, y));
  }

  function setEnabled(value) {
    enabled = value;
    toggle.setAttribute('aria-pressed', String(value));
    if (!enabled) hide();
  }

  toggle.disabled = !fine.matches;
  fine.addEventListener('change', () => {
    toggle.disabled = !fine.matches;
    if (toggle.disabled) setEnabled(false);
  });
  toggle.addEventListener('click', event => {
    if (event.pointerType === 'touch') return;
    setEnabled(!enabled);
    if (enabled && event.detail) follow(event, true);
    else if (enabled && x != null) follow({ clientX: x, clientY: y, target: document.elementFromPoint(x, y) });
  });
  document.addEventListener('keydown', event => {
    if (enabled && event.key === 'Escape') setEnabled(false);
  });
  document.addEventListener('pointermove', follow, { passive: true });
  document.addEventListener('pointerdown', follow, { passive: true });
  document.addEventListener('pointerout', event => { if (!event.relatedTarget) hide(); });
  document.addEventListener('scroll', refresh, { capture: true, passive: true });
  window.addEventListener('resize', refresh);
  window.addEventListener('blur', hide);
  window.addEventListener('pagehide', hide);
  reducedMotion.addEventListener('change', refresh);
}

setupOrbitCursor();
startStrataPair();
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
  let current = 0;
  let visible = false;
  let timer;
  function scheduleSlide() {
    clearTimeout(timer);
    if (!visible || document.hidden || document.documentElement.classList.contains('viewing')) return;
    timer = setTimeout(async () => {
      const index = (current + 1) % project.screens.length;
      const preview = new Image();
      preview.src = project.screens[index].src;
      try {
        await preview.decode();
        if (visible && !document.hidden && !document.documentElement.classList.contains('viewing')) {
          image.src = preview.src;
          image.alt = project.screens[index].alt;
          current = index;
        }
      } catch { /* Leave the last successful image in place. */ }
      scheduleSlide();
    }, 4000);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    scheduleSlide();
  }).observe(gallery);
  document.addEventListener('visibilitychange', scheduleSlide);
  document.addEventListener('viewerchange', scheduleSlide);
  reducedMotion.addEventListener('change', scheduleSlide);
}

const sparklingObserver = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  sparklingObserver.disconnect();
  entry.target.classList.remove('defer-art');
}, {rootMargin:'650px'});
sparklingObserver.observe(document.querySelector('#sparkling'));
