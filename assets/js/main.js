const track = document.getElementById('galleryTrack');
const dotTrack = document.getElementById('dotTrack');
const cards = track.querySelectorAll('.photo-card');
const PER_VIEW = 3;

// ========== 生成 4 个圆点 ==========
const dots = [];
for (let i = 0; i < cards.length; i++) {
  const pos = document.createElement('span');
  pos.className = 'dot-pos';
  pos.addEventListener('click', () => {
    const cw = track.clientWidth / PER_VIEW;
    track.scrollTo({ left: i * cw, behavior: 'smooth' });
  });
  dotTrack.appendChild(pos);
  dots.push(pos);
}

function cardWidth() { return track.clientWidth / PER_VIEW; }

// ========== 亮起当前可见的 3 个圆点 ==========
function updateDots() {
  const cw = cardWidth();
  if (cw <= 0) return;
  // 当前滚动位置对应的起始照片索引（小数）
  const fracStart = track.scrollLeft / cw;
  const start = Math.floor(fracStart);
  dots.forEach((d, i) => {
    d.classList.toggle('active', i >= start && i < start + PER_VIEW);
  });
}

let scrollTimer;
track.addEventListener('scroll', () => {
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(updateDots, 30);
});
window.addEventListener('resize', updateDots);

// ========== 鼠标滚轮控制水平滑动 ==========
track.addEventListener('wheel', (e) => {
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  e.preventDefault();
  track.scrollBy({ left: e.deltaY, behavior: 'auto' });
  updateDots();
}, { passive: false });

// ========== 提取照片主色调，应用为左侧背景 ==========
(function extractDominantColor() {
  const imgs = track.querySelectorAll('img');
  if (imgs.length === 0) return;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const sampleSize = 20;
  canvas.width = sampleSize;
  canvas.height = sampleSize;

  let done = 0;
  const allColors = [];

  imgs.forEach(img => {
    if (img.complete) processImg(img);
    else img.addEventListener('load', () => processImg(img), { once: true });
  });

  function processImg(img) {
    done++;
    ctx.clearRect(0, 0, sampleSize, sampleSize);
    ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
    const data = ctx.getImageData(0, 0, sampleSize, sampleSize).data;
    for (let i = 0; i < data.length; i += 4) {
      const r = Math.round(data[i] / 16) * 16;
      const g = Math.round(data[i + 1] / 16) * 16;
      const b = Math.round(data[i + 2] / 16) * 16;
      allColors.push({ r, g, b });
    }
    if (done >= imgs.length) finalize();
  }

  function finalize() {
    const map = new Map();
    allColors.forEach(c => {
      const key = `${c.r},${c.g},${c.b}`;
      map.set(key, (map.get(key) || 0) + 1);
    });

    let maxCount = 0;
    let dominant = '15,25,30';

    map.forEach((count, key) => {
      const [r, g, b] = key.split(',').map(Number);
      const brightness = r + g + b;
      if (brightness < 30 || brightness > 700) return;
      if (count > maxCount) {
        maxCount = count;
        dominant = key;
      }
    });

    const [R, G, B] = dominant.split(',').map(Number);
    const darkR = Math.round(R * 0.35);
    const darkG = Math.round(G * 0.35);
    const darkB = Math.round(B * 0.35);

    document.querySelector('.info-panel').style.background =
      `#${darkR.toString(16).padStart(2,'0')}${darkG.toString(16).padStart(2,'0')}${darkB.toString(16).padStart(2,'0')}`;

    const glowR = Math.round(R * 0.6);
    const glowG = Math.round(G * 0.6);
    const glowB = Math.round(B * 0.6);
    const style = document.createElement('style');
    style.textContent = `
      .info-panel::before {
        background:
          radial-gradient(ellipse at 30% 20%, rgba(${glowR},${glowG},${glowB},0.25) 0%, transparent 60%),
          radial-gradient(ellipse at 70% 80%, rgba(${glowR},${glowG},${glowB},0.15) 0%, transparent 60%) !important;
      }
    `;
    document.head.appendChild(style);
  }
})();

// ========== 点击照片：从原位向四周展开铺满 ==========
const backdrop = document.getElementById('backdrop');
let expandedCard = null;

document.querySelectorAll('.photo-card').forEach(card => {
  card.addEventListener('click', () => {
    // 如果点击的是已展开的卡片 → 关闭
    if (expandedCard === card) {
      collapseCard(card);
      return;
    }
    if (expandedCard) collapseCard(expandedCard);
    expandCard(card);
  });
});

function expandCard(card) {
  // 保存展开前的滚动位置，缩小后恢复
  track._savedScroll = track.scrollLeft;

  // FLIP First: 捕获当前位置
  const first = card.getBoundingClientRect();
  card._origRect = { top: first.top, left: first.left, width: first.width, height: first.height };

  // FLIP Last: 设为目标状态（fullscreen）
  card.classList.add('expanded');
  const last = card.getBoundingClientRect();

  // FLIP Invert: transform 回退到原始位置
  const dx = first.left - last.left;
  const dy = first.top - last.top;
  const sx = first.width / last.width;
  const sy = first.height / last.height;

  card.classList.add('expanding');
  card.style.transform = `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`;
  card.style.transformOrigin = 'top left';

  // FLIP Play: 去掉 transform，过渡到目标
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      card.style.transform = 'none';
      backdrop.style.transitionDuration = '';
      backdrop.classList.add('active');
    });
  });

  expandedCard = card;
}

function collapseCard(card) {
  const targetRect = card._origRect || { top: 0, left: 0, width: 0, height: 0 };

  // 缩小加速：覆盖 transition 时长
  card.style.setProperty('transition-duration', '0.5s', 'important');

  // 当前展开时覆盖全屏的位置
  const cur = card.getBoundingClientRect();

  // 去掉 expanded，锁住当前位置
  card.classList.remove('expanded');
  card.classList.add('expanding');
  card.style.position = 'fixed';
  card.style.top = cur.top + 'px';
  card.style.left = cur.left + 'px';
  card.style.width = cur.width + 'px';
  card.style.height = cur.height + 'px';
  card.style.margin = '0';
  card.style.transform = 'none';
  card.style.transformOrigin = 'top left';

  // 下一帧回缩到目标位置
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      card.style.top = targetRect.top + 'px';
      card.style.left = targetRect.left + 'px';
      card.style.width = targetRect.width + 'px';
      card.style.height = targetRect.height + 'px';
    });
  });

  // 动画结束后：归位 → 恢复滚动 → 再淡出遮罩
  card.addEventListener('transitionend', function handler() {
    card.removeEventListener('transitionend', handler);
    // 1. 卡片回到文档流（position: fixed 被移除）
    card.removeAttribute('style');
    card.classList.remove('expanding', 'expanded');
    // 2. 恢复滚动位置（此时卡片已在流中，totalWidth 正确）
    if (track._savedScroll !== undefined) {
      track.scrollTo({ left: track._savedScroll, behavior: 'auto' });
    }
    // 3. 淡出遮罩（加速）
    backdrop.style.transitionDuration = '0.5s';
    backdrop.classList.remove('active');
    expandedCard = null;
    updateDots();
  });
}

// ESC 关闭 + 点击遮罩关闭
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && expandedCard) {
    collapseCard(expandedCard);
  }
});
backdrop.addEventListener('click', () => {
  if (expandedCard) collapseCard(expandedCard);
});

updateDots();