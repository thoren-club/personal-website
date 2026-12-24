// Both Strata walkthroughs use the same artwork, fingertip anchor and motion.
function makeStrataCursor(host) {
  host.insertAdjacentHTML('beforeend', `<div class="st-pointer" hidden aria-hidden="true">
      <svg class="st-hand" width="30" height="34" viewBox="0 0 30 34">
        <path d="M10 19V4a2.5 2.5 0 0 1 5 0v9a2.5 2.5 0 0 1 5 0v1.5a2.5 2.5 0 0 1 5 0v2a2 2 0 0 1 4 0V22c0 4-2 6-3 8v2H12v-2L2 18c-2-3 1-5 4-3Z" fill="white" stroke="#11151d" stroke-linejoin="round" stroke-width="1.8"/>
        <path d="M16 21v5m4-5v5m4-5v5" stroke="#11151d" stroke-width="1.3" stroke-linecap="round"/>
      </svg>
      <svg class="st-arrow" width="28" height="34" viewBox="0 0 28 34"><path d="M2 2L25 20H15L20 30L15 32L10 22L2 29Z" fill="white" stroke="#11151d" stroke-width="2" stroke-linejoin="round"/></svg></div>`);
  return host.lastElementChild;
}

// Each stroke has two control points and a landing point. Gaps are reading pauses.
function strataPath(x, y, strokes) {
  return time => {
    let a = x, b = y;
    for (const [start, end, cx, cy, dx, dy, toX, toY] of strokes) {
      if (time <= start) break;
      if (time < end) {
        const t = (time - start) / (end - start);
        // Peak speed early, leaving more time to aim as the hand slows down.
        const u = 1 - (1 - t) ** 3 * (1 + 3 * t);
        const v = 1 - u;
        return [
          a*v**3 + 3*cx*v*v*u + 3*dx*v*u*u + toX*u**3,
          b*v**3 + 3*cy*v*v*u + 3*dy*v*u*u + toY*u**3
        ];
      }
      a = toX;
      b = toY;
    }
    return [a, b];
  };
}

function moveStrataCursor(cursor, x, y, time, clicks, scale = 1) {
  for (const click of clicks) {
    const dt = time - click;
    if (dt > -90 && dt < 155) {
      scale *= 1 - .11 * Math.cos(Math.PI / 2 * dt / (dt < 0 ? 90 : 155)) ** 2;
    }
  }
  cursor.hidden = false;
  cursor.style.transform = `translate3d(${x}px,${y}px,0) scale(${scale})`;
}

function initStrata(root) {
  if (!root) return;

  // Figma 1942:70231, 1956:136230, 1942:70329 and 1942:69653.
  const art = {
    gitbook: './projects/strata/gitbook.svg',
    twitter: './projects/strata/twitter.svg',
    discord: './projects/strata/discord.svg',
    github: './projects/strata/github.svg',
    mirror: './projects/strata/mirror.svg',
    summaryArrow: './projects/strata/summaryArrow.svg',
    arrowRight: './projects/strata/arrowRight.svg',
    swap: './projects/strata/swap.svg',
    usdeSwap: './projects/strata/usdeSwap.svg',
    triangle: './projects/strata/triangle.svg',
    settings: './projects/strata/settings.svg',
    srSwap: './projects/strata/srSwap.svg',
    plus: './projects/strata/plus.svg',
    info: './projects/strata/info.svg',
    link: './projects/strata/link.svg',
    jr: './projects/strata/jr.svg',
    back: './projects/strata/back.svg',
    usde: './projects/strata/usde.svg',
    ethereum: './projects/strata/ethereum.svg',
    ethena: './projects/strata/ethena.svg',
    open: './projects/strata/open.svg',
    menu: './projects/strata/menu.svg',
    markets: './projects/strata/markets.svg',
    points: './projects/strata/points.svg',
    portfolio: './projects/strata/portfolio.svg',
    symbol: './projects/strata/symbol.svg',
    wordmark: './projects/strata/wordmark.svg',
    wallet: './projects/strata/wallet.svg',
    walletEth: './projects/strata/walletEth.svg',
    dropdown: './projects/strata/dropdown.svg',
    sr: './projects/strata/sr.svg',
    backDim: './projects/strata/backDim.svg',
    base: './projects/strata/base.svg',
    sonic: './projects/strata/sonic.svg',
    eth: './projects/strata/eth.svg',
    hyper: './projects/strata/hyper.svg',
    stripes: './projects/strata/stripes.svg',
    mesh: './projects/strata/mesh.svg',
    srm: './projects/strata/srm.svg',
    jrm: './projects/strata/jrm.svg',
    ethCircle: './projects/strata/ethCircle.svg',
    dots: './projects/strata/dots.svg',
    rewards: './projects/strata/rewards.svg',
    junior: './projects/strata/junior.svg',
    ena: './projects/strata/ena.svg',
    susde: './projects/strata/susde.svg',
    next: './projects/strata/next.svg',
    senior: './projects/strata/senior.svg',
    ethenaPattern: './projects/strata/ethenaPattern.svg',
    usdeCard: './projects/strata/usdeCard.svg',
    ethMini: './projects/strata/ethMini.svg',
    go: './projects/strata/go.svg',
    hyperPattern: './projects/strata/hyperPattern.svg',
    hl: './projects/strata/hl.svg',
    marketsDim: './projects/strata/marketsDim.svg',
    pointsActive: './projects/strata/pointsActive.svg',
    live: './projects/strata/live.svg',
    pointsCoin: './projects/strata/pointsCoin.svg',
    invite: './projects/strata/invite.svg',
    grid: './projects/strata/grid.svg',
    list: './projects/strata/list.svg',
    down: './projects/strata/down.svg',
    filters: './projects/strata/filters.svg',
    pool: './projects/strata/pool.svg',
    ethNet: './projects/strata/ethNet.svg',
    bsc: './projects/strata/bsc.svg',
    mantle: './projects/strata/mantle.svg',
    monad: './projects/strata/monad.svg',
    plasma: './projects/strata/plasma.svg',
    coin: './projects/strata/coin.svg',
    enaReward: './projects/strata/enaReward.svg',
    pendle: './projects/strata/pendle.svg',
    morpho: './projects/strata/morpho.svg',
    star: './projects/strata/star.png',
    stats: './projects/strata/stats.png',
    refer: './projects/strata/refer.png',
    orbitA: './projects/strata/orbitA.svg',
    orbitB: './projects/strata/orbitB.svg',
    orbitC: './projects/strata/orbitC.svg',
    arcLeft: './projects/strata/arcLeft.svg',
    arcRight: './projects/strata/arcRight.svg',
    token: './projects/strata/token.svg',
    hatch: './projects/strata/hatch.svg',
    satellite: './projects/strata/satellite.svg',
  };
  const img = (key, size, cls = '') => `<img class="${cls}" alt="" draggable="false" src="${art[key]}" width="${size}">`;
  const icons = (keys, size) => keys.split(' ').map(key => img(key, size)).join('');
  const $ = selector => root.querySelector(selector);
  const all = selector => root.querySelectorAll(selector);
  const format = number => number.toLocaleString('en-US');
  const networks = ['Ethereum', 'BSC', 'Mantle', 'Monad', 'Plasma'];
  const nets = ['ethNet', 'bsc', 'mantle', 'monad', 'plasma'];
  const description = 'USDe is the synthetic dollar from Ethena, a protocol that combines yield from staked ETH and basis spread from perps and futures to create on-chain money solution. There will be no vesting requirements for Sats earned from this pool.';

  // Each rewards icon has its own network-smallCoin hover variant (1841:57613/19/25).
  const rewards = [['rewards','Strata Points'],['ena','Ethena'],['susde','sUSDe']]
    .map(([icon,label])=>`<i class="st-reward" data-label="${label}">${img(icon,20)}</i>`).join('');

  function vault(isEthena) {
    const title = isEthena ? 'Ethena USDe' : 'Hyperliquid LP';
    const copy = isEthena ? 'Ethena is a synthetic dollar protocol built on Ethereum that provides a crypto-native solution for money.' : 'Hyperliquid LP provides liquidity across markets on Hyperliquid, earning a share of trading fees.';
    const rows = isEthena ? tranches : [
      ['srmHYPER', 'Senior mHYPER', 1.05036, '67.44K', '6.85%'],
      ['jrmHYPER', 'Junior mHYPER', 1.06742, '20.76K', '9.31%']
    ];
    return `<div class="st-card st-open" style="--delay:${isEthena ? 100 : 175}ms">
      <div class="st-cover">
        ${img(isEthena ? 'ethenaPattern' : 'hyperPattern', 1038.9, 'st-pattern')}
        <div class="st-row">${img(isEthena ? 'usdeCard' : 'hl', 40)}<span class="st-network">${img('ethMini',12)}ETHEREUM</span></div>
        <div><strong>${title}</strong><p>${copy}</p>
          <div class="st-caption">TOTAL TVL</div><b>$${isEthena ? tvl : '88.20K'}</b>
        </div>
      </div>
      ${rows.map(([token,label,price,cap,apy],i)=>`<div class="st-asset"${isEthena ? ` role="button" tabindex="0" data-open-token="${i}"` : ''}>
        ${img(isEthena ? (i ? 'junior' : 'senior') : (i ? 'jrm' : 'srm'),40)}
        <div>${token}<small>${label.replace(/^(Junior|Senior)/, t=>t.toUpperCase())}</small></div>
        <div>$${price.toFixed(2)}<small>PRICE</small></div><div>$${cap}<small>MARKET CAP</small></div>
        <div><span>${apy}<i class="st-stack">${rewards}</i></span><small>7D APY</small></div>
        ${img('next',24,'st-chevron')}</div>`).join('')}
      <${isEthena ? 'button data-go="ethena"' : 'div'} class="st-primary st-view">VIEW MARKET ${img('go',20)}</${isEthena ? 'button' : 'div'}>
    </div>`;
  }

  function markets() {
    return `<div class="st-panel st-market-head st-open">
      ${img('stripes',1440,'st-stripes')}
      <strong>Markets <span>9</span></strong>
      <div class="st-row">
        <span class="st-button st-selected">ALL NETWORKS</span>
        ${[['hyper','HYPERLIQUID',2],['eth','ETHEREUM',1],['sonic','SONIC',3],['base','BASE',1]].map(([key,title,n])=>`
          <span class="st-button">${img(key,16)}${title}<em>${n}</em></span>`).join('')}
        <span class="st-button st-push"><small>VIEW</small> CARDS ${img('dropdown',20)}</span>
        <span class="st-button"><small>SORT BY</small> DEFAULT ${img('dropdown',20)}</span>
      </div>
    </div>
    <div class="st-panel st-banner st-open">
      ${img('mesh',1779.79,'st-mesh')}
      <div class="st-pair">${icons('srm jrm',52)}</div>
      <div><div class="st-row">NEW MARKET ON <i>${img('ethCircle',16)}</i></div>
        <strong>Introducing <span>srmHYPER</span> and <span>jrmHYPER</span></strong>
        <p>Earn yield while powering instant liquidity across Midas tokens</p>
      </div>
      <span class="st-push">COMING SOON</span>${img('dots',30,'st-dots')}
    </div>
    <div class="st-panel st-cards st-open">${vault(true)}${vault(false)}</div>
    <div class="st-panel st-faq"><strong>Deposit. Earn. <span>Maximize.</span></strong></div>`;
  }

  function orbits() {
    // Layer origins are in the hero coordinate system, before the -32.547° rotation.
    const layers = [
      ['orbitA',652.87,355.14,735.08], ['orbitB',653.51,354.73,733.58],
      ['orbitC',511.75,135.42,736.59], ['arcLeft',448.31,132.35,420.12],
      ['arcRight',1245.96,-23.38,84.42], ['token',631.32,123.57,522.26],
      ['hatch',631.32,123.57,522.26]
    ];
    return `<div class="st-orbit" aria-hidden="true">
      ${layers.map(([key,x,y,w])=>`<img alt="" src="${art[key]}" style="left:${x}px;top:${y}px;width:${w}px">`).join('')}
      ${[[730,267.46],[846,139.46],[1044,138.46]].map(([x,y])=>`<i style="left:${x}px;top:${y}px"></i>`).join('')}
      ${[[-1,0],[1,1],[1,2]].map(([direction,i])=>`<div class="st-satellite" style="--phase:${angles[i]}deg;animation-direction:${direction<0?'reverse':'normal'}">
        <div>${img('satellite',29.78)}</div></div>`).join('')}
    </div>`;
  }

  function trade() {
    return `<div class="st-panel st-trade st-open">
      <div class="st-row"><div class="st-switch"><span>BUY</span><span>SELL</span></div>
        <span class="st-button">${img('settings',20)}</span></div>
      ${['USDe','srUSDe'].map((name,i)=>`
        ${i ? `<div class="st-swap">${img('swap',20)}</div>` : ''}
        <div class="st-amount">
          <div><div class="st-row"><small>Balance: <span>500</span></small>${!i?'<span class="st-push">MAX</span>':''}</div>
            <strong><span>${name}</span>${img(i?'srSwap':'usdeSwap',24)}${!i?img('triangle',16,'st-push'):''}</strong>
          </div><div><small>$0.00</small><b>0</b></div>
        </div>`).join('')}
      <div class="st-primary">CONNECT WALLET ${img('plus',20)}</div>
      <div class="st-summary"><div class="st-button">1 USDe ${img('arrowRight',16)} <span>${(1/tranches[0][2]).toFixed(3)} srUSDe</span> ${img('summaryArrow',20,'st-push st-chevron')}</div></div>
    </div>`;
  }

  // Public Strata snapshot, 2026-12-17. https://s3.strata.money/tranches/analytics-v19.json
  // Each record stores the UTC date, senior and junior prices, TVLs, APYs and senior coverage.
  const weekly = [
    ["2025-10-05", 1.0004, 1.0004, 20, 20, 4.74, 4.61, 200],
    ["2025-10-12", 1.00129, 1.00138, 4600119, 5984637, 4.75, 5.24, 230.1],
    ["2025-10-19", 1.00218, 1.00056, 94936561, 9157137, 4.75, -4.17, 109.65],
    ["2025-10-26", 1.00299, 0.99883, 154078050, 11045435, 4.27, -8.6, 107.17],
    ["2025-11-02", 1.00369, 1.00176, 184246352, 21739976, 3.7, 16.5, 111.8],
    ["2025-11-09", 1.00458, 1.00314, 152550668, 12155176, 4.75, 7.41, 107.97],
    ["2025-11-16", 1.0054, 1.00585, 159950550, 14539709, 4.32, 15.13, 109.09],
    ["2025-11-23", 1.00612, 1.00938, 171360413, 19482533, 3.85, 20.01, 111.37],
    ["2025-11-30", 1.00677, 1.01246, 183749625, 30589071, 3.4, 17.26, 116.65],
    ["2025-12-07", 1.00745, 1.01445, 187730824, 29498550, 3.61, 10.75, 115.71],
    ["2025-12-14", 1.00818, 1.01617, 188696309, 26114838, 3.82, 9.26, 113.84],
    ["2025-12-21", 1.00874, 1.0189, 186346130, 31773477, 2.94, 14.98, 117.05],
    ["2025-12-28", 1.00927, 1.02121, 184281272, 38521654, 2.78, 12.58, 120.9],
    ["2025-12-31", 1.00952, 1.02201, 183075759, 40974403, 3.09, 9.93, 122.38],
    ["2026-01-04", 1.00987, 1.02335, 183931379, 42730160, 3.18, 12.71, 123.23],
    ["2026-01-11", 1.01046, 1.02569, 182286141, 51007938, 3.09, 12.67, 127.98],
    ["2026-01-18", 1.01124, 1.02758, 91981434, 54183958, 4.11, 10.05, 158.91],
    ["2026-01-25", 1.01192, 1.02909, 87605460, 46530614, 3.6, 7.94, 153.11],
    ["2026-02-01", 1.01257, 1.03048, 87053563, 43410150, 3.35, 7.33, 149.87],
    ["2026-02-08", 1.01309, 1.03207, 103009601, 36729855, 2.74, 8.34, 135.66],
    ["2026-02-15", 1.01357, 1.0335, 113093796, 36787333, 2.47, 7.47, 132.53],
    ["2026-02-22", 1.01399, 1.0349, 111022397, 39173509, 2.19, 7.36, 135.28],
    ["2026-03-01", 1.01457, 1.03582, 122110289, 39608216, 3.05, 4.73, 132.44],
    ["2026-03-08", 1.0151, 1.03699, 150423202, 34085563, 2.74, 6.06, 122.66],
    ["2026-03-15", 1.01562, 1.03819, 205754214, 34158347, 2.7, 6.23, 116.6],
    ["2026-03-22", 1.01613, 1.03958, 225992130, 33577211, 2.68, 7.18, 114.86],
    ["2026-03-29", 1.01667, 1.04122, 217453017, 27836772, 2.78, 8.57, 112.8],
    ["2026-04-05", 1.01735, 1.04268, 64151459, 23870913, 3.59, 7.58, 137.21],
    ["2026-04-12", 1.01792, 1.0438, 99270515, 21595154, 2.93, 5.76, 121.75],
    ["2026-04-19", 1.01862, 1.04439, 106363377, 18781993, 3.68, 3, 117.66],
    ["2026-04-26", 1.01947, 1.04619, 53899398, 14842156, 4.44, 9.42, 127.54],
    ["2026-05-03", 1.02014, 1.04758, 53810848, 14201225, 3.46, 7.14, 126.39],
    ["2026-05-10", 1.02072, 1.04854, 52438536, 11789476, 3.04, 4.91, 122.48],
    ["2026-05-17", 1.02138, 1.04971, 51910552, 10600679, 3.42, 6.01, 120.42],
    ["2026-05-24", 1.02206, 1.05092, 59074246, 9675885, 3.51, 6.17, 116.38],
    ["2026-05-31", 1.02267, 1.05212, 62580581, 9630000, 3.15, 6.15, 115.39],
    ["2026-06-07", 1.02328, 1.0538, 63531951, 9563565, 3.2, 8.66, 115.05],
    ["2026-06-14", 1.02392, 1.0554, 61170595, 9698129, 3.29, 8.22, 115.85],
    ["2026-06-21", 1.02447, 1.05679, 61230465, 9469229, 2.84, 7.12, 115.46],
    ["2026-06-28", 1.02507, 1.0582, 44430605, 8400125, 3.1, 7.22, 118.91],
    ["2026-07-05", 1.02569, 1.05955, 39572652, 7354426, 3.22, 6.87, 118.58],
    ["2026-07-12", 1.02634, 1.06086, 33263459, 6703598, 3.33, 6.63, 120.15],
    ["2026-07-19", 1.02699, 1.06236, 47975843, 6572369, 3.36, 7.66, 113.7],
    ["2026-07-26", 1.02762, 1.06437, 61445222, 6551222, 3.23, 10.36, 110.66],
    ["2026-08-02", 1.02825, 1.06624, 59740382, 6617271, 3.26, 9.55, 111.08],
    ["2026-08-09", 1.02886, 1.06815, 59090782, 6703028, 3.13, 9.81, 111.34],
    ["2026-08-16", 1.02952, 1.07015, 56124607, 6851346, 3.38, 10.25, 112.21],
    ["2026-08-23", 1.03019, 1.07201, 57513627, 7426999, 3.46, 9.43, 112.91],
    ["2026-08-30", 1.03094, 1.07344, 52866687, 7443512, 3.9, 7.23, 114.08],
    ["2026-09-06", 1.03173, 1.07519, 33733702, 7392255, 4.07, 8.84, 121.91],
    ["2026-09-13", 1.03253, 1.07667, 22458240, 7268389, 4.09, 7.44, 132.36],
    ["2026-09-20", 1.03329, 1.07805, 19559777, 7259008, 3.94, 6.92, 137.11],
    ["2026-09-27", 1.03411, 1.0792, 18520619, 7209615, 4.22, 5.71, 138.93],
    ["2026-10-04", 1.03491, 1.08055, 17873555, 7223706, 4.14, 6.75, 140.42],
    ["2026-10-11", 1.03579, 1.08159, 17477406, 7176980, 4.52, 5.13, 141.06],
    ["2026-10-18", 1.03655, 1.083, 17049729, 6001821, 3.86, 7.04, 135.2],
    ["2026-10-25", 1.03755, 1.08427, 4887017, 4941173, 5.18, 6.29, 201.11],
    ["2026-11-01", 1.03853, 1.08532, 4031582, 4160211, 5.05, 5.16, 203.19],
    ["2026-11-08", 1.03942, 1.08652, 3876135, 3236322, 4.56, 5.95, 183.49],
    ["2026-11-15", 1.04031, 1.08768, 3323257, 2798675, 4.58, 5.7, 184.21],
    ["2026-11-22", 1.04114, 1.08899, 3284244, 2221894, 4.21, 6.51, 167.65],
    ["2026-11-29", 1.0419, 1.09018, 3278842, 2223961, 3.9, 5.83, 167.83],
    ["2026-12-06", 1.04279, 1.09174, 1860552, 1244641, 4.53, 7.75, 166.9],
    ["2026-12-13", 1.04362, 1.09305, 1838171, 1237688, 4.25, 6.46, 167.33],
    ["2026-12-17", 1.04399, 1.09363, 1822271, 1237540, 3.3, 4.95, 167.91],
  ];
  const daily = [
    ["2026-11-18", 1.04069, 1.08823, 3317731, 2544710, 4.82, 5.41, 176.7],
    ["2026-11-19", 1.04081, 1.08848, 3317005, 2222521, 4.41, 8.84, 167],
    ["2026-11-20", 1.04092, 1.08865, 3291616, 2222867, 3.91, 5.85, 167.53],
    ["2026-11-21", 1.04103, 1.08882, 3286708, 2223080, 3.86, 5.79, 167.64],
    ["2026-11-22", 1.04114, 1.08899, 3284244, 2221894, 3.88, 5.84, 167.65],
    ["2026-11-23", 1.04124, 1.08916, 3282459, 2222203, 3.89, 5.86, 167.7],
    ["2026-11-24", 1.04135, 1.08933, 3280397, 2222251, 3.9, 5.86, 167.74],
    ["2026-11-25", 1.04146, 1.0895, 3280689, 2222598, 3.9, 5.88, 167.75],
    ["2026-11-26", 1.04157, 1.08967, 3279942, 2222947, 3.92, 5.9, 167.77],
    ["2026-11-27", 1.04168, 1.08984, 3280289, 2223281, 3.94, 5.62, 167.78],
    ["2026-11-28", 1.04179, 1.09001, 3280540, 2223615, 3.87, 5.84, 167.78],
    ["2026-11-29", 1.0419, 1.09018, 3278842, 2223961, 3.9, 5.86, 167.83],
    ["2026-11-30", 1.04201, 1.09035, 3267609, 2224311, 3.94, 5.92, 168.07],
    ["2026-12-01", 1.04214, 1.09052, 2843799, 2221810, 4.79, 5.92, 178.13],
    ["2026-12-02", 1.04231, 1.09069, 2063802, 2221855, 5.9, 5.8, 207.66],
    ["2026-12-03", 1.04243, 1.09089, 2056576, 2100262, 4.19, 6.89, 202.12],
    ["2026-12-04", 1.04254, 1.09112, 2045560, 1871209, 4.12, 8.06, 191.48],
    ["2026-12-05", 1.04267, 1.09129, 1920342, 1871098, 4.45, 5.83, 197.44],
    ["2026-12-06", 1.04279, 1.09174, 1860552, 1244641, 4.35, 16.19, 166.9],
    ["2026-12-07", 1.0429, 1.09192, 1852971, 1248112, 4.2, 6.35, 167.36],
    ["2026-12-08", 1.04302, 1.0921, 1852918, 1248322, 4.16, 6.31, 167.37],
    ["2026-12-09", 1.04314, 1.09229, 1852976, 1248533, 4.22, 6.38, 167.38],
    ["2026-12-10", 1.04326, 1.09248, 1852792, 1248642, 4.32, 6.58, 167.39],
    ["2026-12-11", 1.04338, 1.09266, 1850814, 1248692, 4.21, 6.21, 167.47],
    ["2026-12-12", 1.0435, 1.09285, 1845494, 1244643, 4.25, 6.56, 167.44],
    ["2026-12-13", 1.04362, 1.09305, 1838171, 1237688, 4.41, 6.81, 167.33],
    ["2026-12-14", 1.04374, 1.09324, 1838156, 1237906, 4.39, 6.62, 167.34],
    ["2026-12-15", 1.04387, 1.09343, 1838373, 1237438, 4.39, 6.64, 167.31],
    ["2026-12-16", 1.04399, 1.09363, 1822271, 1237540, 4.48, 6.7, 167.91],
    ["2026-12-17", 1.04399, 1.09363, 1822271, 1237540, 0, 0, 167.91],
  ];

  const angles = [-122.98, 63.32, 39.55];
  const tvl = '3.06M';
  const tranches = [
    ['srUSDe','Senior USDe',1.04399,'1.82M','4.35%'],
    ['jrUSDe','Junior USDe',1.09363,'1.24M','6.59%']
  ];
  const metrics = ['Price','Market Cap','APY','Coverage'];
  const ranges = ['7D','30D','1Y','All'];
  const chips = (labels, key, selected) => labels.map((label,i)=>
    `<button data-${key}="${i}" aria-pressed="${selected===i}">${label}</button>`).join('');

  function detail() {
    return `<div class="st-panel st-hero st-open">
      ${orbits()}
      <button class="st-button" data-go="markets">${img('back',20)}MARKETS</button>
      <div class="st-hero-text st-open">${img('usde',40)}<strong>Ethena USDe</strong><p>${description}</p>
        <div class="st-row">
          <div><small>TOTAL TVL</small><b>$${tvl}</b></div>
          <div><small>NETWORK</small><b>${img('ethereum',24)}Ethereum</b></div>
          <div><small>BUILT ON</small><b>${img('ethena',24)}Ethena${img('open',20)}</b></div>
        </div>
      </div>
    </div>
    <div class="st-columns">
      <div>
        <div class="st-vaults st-open">${tranches.map(([name,label],i)=>`
          <button data-token="${i}" aria-pressed="${i===0}">${img(i?'jr':'sr',24)}${name}<small class="st-push">${label}</small></button>`).join('')}</div>
        <div class="st-panel st-details st-open">
          <div class="st-tabs">${chips(['About','Charts','Reserves'],'tab',0)}</div>
          <div class="st-about st-open"></div>
          <div class="st-chart st-open" hidden>
            <div class="st-row">${chips(metrics,'metric',0)}<div class="st-push st-row">${chips(ranges,'range',3)}</div></div>
            <b class="st-readout"></b>
            <div class="st-graph" role="slider" aria-label="Historical price" tabindex="0" aria-valuemin="0">
              <svg width="746" height="232" viewBox="0 0 746 232" aria-hidden="true">
                <defs><linearGradient id="st-fill" x2="0" y2="1"><stop stop-color="#2166ff" stop-opacity=".2"/><stop offset="1" stop-color="#2166ff" stop-opacity=".08"/></linearGradient></defs>
                <g class="st-axes"></g><g class="st-series"></g>
              </svg>
              <div class="st-point" hidden><div class="st-tooltip"></div></div>
            </div>
          </div>
          <div class="st-reserves st-open" hidden><strong>Ethena USDe</strong>
            <div class="st-line">Total reserves<span>$3,059,811</span></div>
            <div class="st-line">Senior USDe<span>$1,822,271</span></div>
            <div class="st-line">Junior USDe<span>$1,237,540</span></div>
            <div class="st-line">Reserve APY<span>5.50%</span></div>
          </div>
        </div>
      </div>
      ${trade()}
    </div>`;
  }

  function points() {
    const stat = (title,number,coin=true)=>`<div><small>${title}</small><b>${coin?img('pointsCoin',24):''}${number}</b></div>`;
    const activities = [
      ['pool','srUSDe','Senior USDe','23.22','1,001','37','4.35%','50x','30x'],
      ['pool','Pendle LP','LP-srUSDe','42.51','1,657','48','5.12%','40x','20x'],
      ['pendle','Pendle YT','YT-srUSDe','12.07','847','28','6.25%','60x','30x'],
      ['pendle','Pendle LP','LP-jrUSDe','75.80','3,216','97','7.10%','40x','20x'],
      ['morpho','Morpho Apostro','Lend srUSDe','39.14','1,240','34','4.80%','30x','15x']
    ];
    return `<div class="st-panel st-seasons st-open">
      <div>Season 2<small>${img('live',10)}LIVE</small></div>
      <div>Season 1<small>1 WEEK AGO</small></div><div>Season 0<small>1 MONTH AGO</small></div>
    </div>
    <div class="st-stats">
      <div class="st-panel st-open">${img('star',240)}<strong>My Points</strong>
        <div class="st-values">${stat('TOTAL POINTS','10,872')}${stat('24H POINTS','1,981')}${stat('RANK','9',false)}</div></div>
      <div class="st-panel st-open">${img('stats',240)}<strong>Season 2 Stats</strong><span class="st-button">VIEW LEADERBOARD</span>
        <div class="st-values">${stat('TOTAL USERS','27,835',false)}${stat('TOTAL POINTS','271.05B')}</div></div>
      <div class="st-panel st-open">${img('refer',240)}<strong>Refer to Friends</strong><p>Earn +10% of invitee’s total points</p>
        <div class="st-row"><span class="st-primary">INVITE FRIENDS ${img('invite',20)}</span><span class="st-button">VIEW REFEREES</span></div></div>
    </div>
    <div class="st-panel st-activities st-open">
      <strong>Earning Activities</strong>
      <div class="st-tools st-row">
        ${['ALL','LENDING','PENDLE','DEXs','HIGH APY'].map((s,i)=>`<span class="st-button ${i ? '' : 'st-selected'}">${s}</span>`).join('')}
        <span class="st-button st-net-filter st-selected">NETWORKS ${img('down',20)}</span>
        <span class="st-button">ASSETS ${img('dropdown',20)}</span>
        <div class="st-push">${icons('grid list',20)}</div><span class="st-button">${img('filters',20)}</span>
      </div>
      <div class="st-grid st-labels">${['POOL','AVAILABLE NETWORKS','BALANCE '+img('info',16,'st-info'),'TOTAL POINTS','24H POINTS','APY & REWARDS','ACTION'].map(t=>`<span>${t}</span>`).join('')}</div>
      ${activities.map(([icon,name,copy,bal,total,day,apy,mult,bonus],i)=>`
        <div class="st-grid st-activity" style="--row:${i}">
          <div>${img(icon,40)}<div>${name}<p>${copy}</p></div></div>
          <div><button class="st-stack" aria-label="Networks for ${name}" data-net="${i}">${nets.map(key=>img(key,20)).join('')}</button></div>
          <div>${bal} USDe</div><div>${img('coin',20)}${total}</div><div>${img('coin',20)}${day}</div>
          <div>${apy} + ${mult}${img('coin',20)}<em>+ ${bonus}</em>${img('enaReward',20)}</div><span class="st-button">DEPOSIT</span>
        </div>`).join('')}
      <div class="st-net-tip" hidden>${networks.map((name,i)=>`<div>${img(nets[i],20)}${name}</div>`).join('')}</div>
    </div>`;
  }

  root.innerHTML = `<div class="st-app" data-page="markets">
    <svg aria-hidden="true" width="0" height="0" style="position:absolute"><defs>
      <filter id="st-alpha40" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncA type="linear" slope="2.5"/></feComponentTransfer></filter>
      <filter id="st-alpha60" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncA type="linear" slope="1.666667"/></feComponentTransfer></filter>
    </defs></svg>
    <div class="st-header">
      <button data-go="markets" aria-label="Strata home">${img('symbol',17.08)}${img('wordmark',87.76)}</button>
      <button data-go="markets">${img('markets',16)}MARKETS</button>
      <button data-go="points">${img('points',16)}POINTS</button>
      <span>${img('portfolio',16)}PORTFOLIO</span>
      <div class="st-tvl st-push">TVL: $7.29M <span>−1.45% 24H</span></div>
      <div class="st-wallet">${img('wallet',20)}${img('walletEth',12)}0X0F...7AA4 ${img('dropdown',20)}</div>
      <div class="st-menu">${img('menu',20)}</div>
    </div>
    <div class="st-screen" data-screen="markets">${markets()}</div>
    <div class="st-screen" data-screen="ethena" hidden>${detail()}</div>
    <div class="st-screen" data-screen="points" hidden>${points()}</div>
    <div class="st-footer">© 2025 Strata <em>Terms of Service</em><em>Privacy Policy</em><div class="st-row st-push">${icons('gitbook twitter discord github mirror',20)}</div></div>
  </div>`;

  const app = $('.st-app'), graph = $('.st-graph'), point = $('.st-point');
  const pointer = makeStrataCursor(app), tip = $('.st-net-tip');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let token = 0, metric = 0, range = 3, tab = 0, series = [], selected = 0;
  let path;
  let simulatedTarget = null;

  // Use the same component states for the walkthrough and a physical pointer.
  const hoverTargets = [
    'button', '.st-asset', '.st-primary', '.st-button', '.st-wallet', '.st-menu',
    '.st-header>span', '.st-footer em', '.st-switch span', '.st-swap',
    '.st-amount>div', '.st-info', '.st-reward'
  ].join(',');
  function simulateHover(target) {
    if (simulatedTarget === target) return;
    if (simulatedTarget) {
      simulatedTarget.classList.remove('st-hover');
      simulatedTarget.closest('.st-asset')?.classList.remove('st-hover');
    }
    simulatedTarget = target;
    target?.classList.add('st-hover');
    target?.closest('.st-asset')?.classList.add('st-hover');
    pointer.classList.toggle('is-hand', !!target && getComputedStyle(target).cursor==='pointer');
  }
  const setPressed = (name, value) => all('[data-'+name+']').forEach(el=>{
    el.setAttribute('aria-pressed', Number(el.dataset[name]) === value);
  });

  // Preserve the Figma coordinate system in both the cropped portfolio and full-size demo.
  function resize() {
    const scale = root.clientWidth / 1440;
    if (!scale) return;
    app.style.transform = 'scale('+scale+')';
    const crop = Math.max(0, 1024 - root.clientHeight / scale);
    const pan = Math.min(168,crop);
    const pointsPan = Math.min(88,crop);
    const lift = Math.min(164,crop);
    app.style.setProperty('--points-pan', -pointsPan+'px');
    app.style.setProperty('--pan', -pan+'px');
    app.style.setProperty('--lift', -lift+'px');
    path = strataPath(884, 491, [
      // Approach Ethena, skim the card, then settle on View Market.
      [350,1270, 756,484, 412,487-pan, 266,580-pan],
      [1480,1930, 248,598-pan, 257,671-pan, 283,703-pan],
      [2100,2670, 305,732-pan, 353,813-pan, 355,878-pan],
      [2680,2830, 355,883-pan, 361,887-pan, 364,889-pan],
      [3570,4340, 370,782-pan, 339,645, 253,610],
      [4750,5290, 230,592, 168,552, 127,551],
      [5340,5480, 125,552, 125,555, 126,557],
      // The cursor follows a loose arc while the price marker stays on the series.
      [6300,7040, 116,651-lift*.45, 114,838-lift, 166,893-lift],
      [7260,8060, 217,893-lift, 310,861-lift, 356,856-lift],
      [8180,8740, 385,853-lift, 479,803-lift, 517,807-lift],
      [8940,9380, 496,804-lift, 465,826-lift, 444,829-lift],
      [9730,10500, 501,824-lift, 591,776-lift, 659,768-lift],
      [10860,11790, 698,552-lift, 493,102, 382,44],
      [11800,11985, 378,40, 371,36, 366,35],
      // Wait for Points to unfold, then inspect the network stack.
      [13000,13800, 347,122, 423,301, 367,423-pointsPan],
      [14000,14620, 346,486-pointsPan, 280,595-pointsPan, 284,645-pointsPan],
      [14630,14760, 286,648-pointsPan, 289,649-pointsPan, 291,652-pointsPan],
      [16300,17040, 347,643-pointsPan, 483,585-pointsPan, 594,610-pointsPan]
    ]);
  }
  new ResizeObserver(resize).observe(root);
  resize();

  function selectToken(index) {
    token = index;
    const [name,,price,,apy] = tranches[index];
    const delta = ((price/daily.at(-3)[1+index]-1)*100).toFixed(2);
    setPressed('token',index);
    const label = all('.st-amount strong')[1];
    label.innerHTML = '<span>'+name+'</span>'+img(index?'jr':'srSwap',24);
    $('.st-summary span').textContent = (1/price).toFixed(3)+' '+name;
    const rows = [
      ['Price '+img('info',16,'st-info'),'$'+price.toFixed(5)+' <i>+'+delta+'% 24h</i>'],
      ['Market Cap','$'+format(weekly.at(-1)[3+index])],
      ['Current APY',apy], ['Coverage '+img('info',16,'st-info'),'167.91%'],
      ['Contract Address',(index?'0xC58D04...3d8F':'0x3d7d6f...c003')+' '+img('link',16)],
      ['Benchmark','Aave USDC/USDT Lending Rates '+img('info',16,'st-info')]
    ];
    $('.st-about').innerHTML = `<div class="st-row"><p>${description}</p>
      <span class="st-push">${index?'HIGH':'LOW'} RISK</span><span>${index?'HIGH':'MODERATE'} RETURN</span></div>
      ${rows.map(([key,value])=>`<div class="st-line"><div>${key}</div><span>${value}</span></div>`).join('')}`;
    drawGraph();
  }

  function valueText(v,axis=false) {
    if (!metric) return '$'+v.toFixed(axis && range>1 ? 3 : 5);
    if (metric===1) return v>=1e6 ? '$'+(v/1e6).toFixed(2)+'M' : '$'+format(Math.round(v));
    return v.toFixed(2)+'%';
  }
  const dateText = (date,axis) => new Date(date).toLocaleDateString('en-US',{
    timeZone:'UTC', month:'short', day:axis && range>1 ? undefined : 'numeric',
    year:!axis && range>1 ? '2-digit' : undefined
  });
  function inspect(index) {
    selected = Math.max(0, Math.min(series.length-1, Math.round(index)));
    const {x,y,v,date} = series[selected];
    const value = valueText(v);
    graph.setAttribute('aria-valuenow',selected);
    graph.setAttribute('aria-valuetext',dateText(date)+' '+value);
    $('.st-readout').textContent = value;
    point.hidden = false;
    point.style.transform = `translate(${x}px,${y}px)`;
    const box = $('.st-tooltip');
    const offset = Math.max(-x,Math.min(746-x-164, -82));
    box.style.left = offset+'px';
    box.style.setProperty('--tip-x', -offset+'px');
    box.innerHTML = `${metrics[metric]}<div>${dateText(date)}<span>${value}</span></div>`;
  }
  function clearPoint() {
    inspect(series.length-1);
    point.hidden = true;
  }
  function drawGraph() {
    const data = [daily.slice(-7),daily,weekly.slice(-54),weekly][range];
    const column = metric===3 ? 7 : 1+metric*2+token;
    const nums = data.map(rec=>rec[column]);
    const lo = Math.min(...nums), hi = Math.max(...nums);
    const step = (hi-lo || .01) / 3.4;
    const min = Math.max(0,lo-step*.3);
    const x = n=>41+n*704/(data.length-1);
    series = data.map(([date],i)=>({date,v:nums[i],x:x(i),y:209-49.5*(nums[i]-min)/step}));
    const path = series.map(({x,y},i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join(' ');
    $('.st-axes').innerHTML = Array.from({length:5},(_,i)=>{
      const y = 209-49.5*i;
      return `<path d="M41 ${y}H746"/><text y="${y+3}">${valueText(min+step*i,true)}</text>`;
    }).join('')+Array.from({length:7},(_,i)=>{
      const n = Math.round((i+.5)*(data.length-1)/7);
      return `<text x="${91+i*100.7}" y="228" text-anchor="middle">${dateText(data[n][0],true).toUpperCase()}</text>`;
    }).join('');
    $('.st-series').innerHTML = `<path d="${path}V209H41Z" fill="url(#st-fill)"/><path d="${path}" fill="none" stroke="#2166ff" stroke-width="1.5" stroke-linejoin="round"/>`;
    graph.setAttribute('aria-label',tranches[token][0]+' '+metrics[metric]);
    graph.setAttribute('aria-valuemax',data.length-1);
    setPressed('metric',metric);
    setPressed('range',range);
    clearPoint();
  }

  function showTab(index) {
    tab = index;
    setPressed('tab',index);
    app.classList.toggle('st-charting',index===1);
    ['about','chart','reserves'].forEach((key,i)=>$('.st-'+key).hidden = i!==index);
    $('.st-hero button img').src = index ? art.backDim : art.back;
    clearPoint();
  }
  function navigate(page) {
    app.classList.toggle('st-returning',page==='markets' && app.dataset.page!=='markets');
    all('[data-screen]').forEach(screen=>screen.hidden = screen.dataset.screen!==page);
    app.dataset.page = page;
    app.classList.remove('st-pan');
    simulateHover(null);
    $('.st-header button:nth-child(2) img').src = page==='points' ? art.marketsDim : art.markets;
    $('.st-header button:nth-child(3) img').src = page==='points' ? art.pointsActive : art.points;
    tip.hidden = true;
    if (page==='ethena') {
      metric = 0;
      range = 3;
      selectToken(0);
    }
    showTab(0);
    if (page!=='ethena') app.classList.add('st-pan');
  }
  selectToken(0);
  navigate('markets');

  // Run only while visible. A real click, keyboard navigation or chart hover takes over.
  let visible = false, manual = false, frame = 0;
  function stop() {
    cancelAnimationFrame(frame);
    pointer.hidden = true;
    simulateHover(null);
    app.classList.remove('st-playing');
    tip.hidden = true;
  }
  function takeOver() {
    if (!manual) { manual = true; stop(); }
  }
  function showNetworks(button) {
    tip.style.top = Math.min(392,209+Number(button.dataset.net)*72)+'px';
    tip.hidden = false;
  }
  root.addEventListener('pointerdown',event=>{
    if (event.target.closest('button,[data-open-token]')) takeOver();
  });
  root.addEventListener('keydown',event=>{
    if (event.target.matches('[data-open-token]') && ['Enter',' '].includes(event.key)) {
      event.preventDefault();
      event.target.click();
    }
  });
  root.addEventListener('click',event=>{
    const button = event.target.closest('button,[data-open-token]');
    if (!button) return;
    takeOver();
    const d = button.dataset;
    if (d.openToken!=null) {
      navigate('ethena');
      selectToken(+d.openToken);
    }
    if (d.go) navigate(d.go);
    if (d.tab!=null) showTab(+d.tab);
    if (d.token!=null) selectToken(+d.token);
    if (d.metric!=null) {metric=+d.metric;drawGraph();}
    if (d.range!=null) {range=+d.range;drawGraph();}
    if (d.net!=null) showNetworks(button);
  });
  root.addEventListener('focusin',event=>{
    if (event.target.matches(':focus-visible')) takeOver();
  });
  all('[data-net]').forEach(button=>{
    button.onpointermove = button.onfocus = ()=>{takeOver();showNetworks(button);};
    button.onpointerleave = button.onblur = ()=>tip.hidden=true;
  });
  graph.onpointerdown = graph.onpointermove = event=>{
    takeOver();
    const box = graph.getBoundingClientRect();
    inspect(((event.clientX-box.left)*746/box.width-41)/704*(series.length-1));
  };
  graph.onpointerleave = graph.onblur = ()=>{if (manual) clearPoint();};
  graph.onkeydown = event=>{
    const keys = {ArrowLeft:selected-1,ArrowRight:selected+1,Home:0,End:series.length-1};
    if (event.key in keys) {event.preventDefault();takeOver();inspect(keys[event.key]);}
  };

  function play() {
    stop();
    if (manual || !visible || document.hidden || reduced.matches) return;
    app.classList.add('st-playing');
    navigate('markets');
    let start, action=0;
    const cues = [
      [2980,()=>navigate('ethena')],
      [5680,()=>showTab(1)],
      [12140,()=>navigate('points')]
    ];
    const clicks = cues.map(([time])=>time);
    function tick(now) {
      start ??= now;
      const t = now-start;
      if (t>17900) {play();return;}
      while (action<cues.length && t>=cues[action][0]) cues[action++][1]();
      const [px,py] = path(t);
      const bounds=root.getBoundingClientRect();
      const scale=bounds.width/1440;
      const x=bounds.left+px*scale, y=bounds.top+py*scale;
      const hit=document.elementFromPoint(x,y);
      const target=app.contains(hit) ? hit.closest(hoverTargets) : null;
      simulateHover(target);
      if (target?.hasAttribute('data-net')) showNetworks(target);
      else tip.hidden=true;

      if (tab===1) {
        const box=graph.getBoundingClientRect();
        if (x>=box.left && x<box.right && y>=box.top && y<box.bottom) {
          const index=Math.max(0,Math.min(1,((x-box.left)*746/box.width-41)/704))*(series.length-1);
          const a=series[Math.floor(index)], b=series[Math.ceil(index)], mix=index%1;
          if (point.hidden || selected!==Math.round(index)) inspect(index);
          point.style.transform=`translate(${a.x+(b.x-a.x)*mix}px,${a.y+(b.y-a.y)*mix}px)`;
        } else if (!point.hidden) clearPoint();
      }
      pointer.style.opacity=Math.max(0,Math.min(1,(t-140)/300,(17040-t)/440));
      moveStrataCursor(pointer,px,py,t,clicks);
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  }
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting && entry.intersectionRatio>=.3;
    root.classList.toggle('st-visible',visible);
    if (!visible && !entry.isIntersecting && !reduced.matches) manual=false;
    play();
  },{threshold:[0,.3]}).observe(root);
  document.addEventListener('visibilitychange',play);
  reduced.addEventListener('change',()=>{manual=false;navigate('markets');play();});
}
const strataObserver = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  strataObserver.disconnect();
  initStrata(entry.target);
}, {rootMargin:'150px'});
strataObserver.observe(document.querySelector('.st-demo'));
