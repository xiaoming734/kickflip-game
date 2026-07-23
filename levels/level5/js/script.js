/* ============================================
   第5关 · Eye-Poppin' — 聚光灯探秘
   密码: POPPIN
   机制: 在黑暗房间中移动聚光灯，找到6个隐藏字母
   字母顺序: P-O-P-P-I-N (散落各处，按任意顺序发现)
   每个字母需要被照射约0.8秒才能收集
   ============================================ */

const CORRECT_CODE = 'POPPIN';
const SPOTLIGHT_RADIUS = 80;   // 桌面端聚光灯半径 (px)
const MOBILE_RADIUS = 65;       // 移动端半径
const HOVER_TIME = 700;         // 需要照射的毫秒数

let foundCount = 0;
let spotlightX = -100, spotlightY = -100;
let hoverTimers = {};           // 每个字母的悬停计时器
let hoverProgress = {};         // 每个字母的照射进度
let isMobile = false;
let roomRect = null;

// --- 初始化 ---
document.addEventListener('DOMContentLoaded', () => {
  isMobile = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  initSpotlight();
  initCodeInput();
  updateSpotlightHint();
  checkIfAlreadySolved();
  // 持续更新房间边界
  window.addEventListener('resize', updateRoomRect);
});

function checkIfAlreadySolved() {
  if (typeof isLevelSolved === 'function' && isLevelSolved(5)) {
    showSolvedBadge();
    document.querySelectorAll('.hidden-letter').forEach(el => {
      const pos = parseInt(el.id.replace('hl', ''));
      el.classList.add('collected');
      revealFoundLetter(pos, el.dataset.letter);
    });
    foundCount = 6;
    updateFoundCount();
    document.getElementById('spotlightHint').style.opacity = '0';
    document.getElementById('codeHintArea').innerHTML =
      '<p class="code-hint-text" style="color:#c4a1e0;">✅ 已通关 — 密码为 POPPIN</p>';
    const inputs = document.querySelectorAll('.code-digit');
    CORRECT_CODE.split('').forEach((c, i) => { if (inputs[i]) inputs[i].value = c; });
    updateInputStyles();
  }
}

function showSolvedBadge() {
  const nav = document.querySelector('.level-nav');
  if (!nav) return;
  const badge = document.createElement('span');
  badge.innerHTML = '✅ 已通关';
  badge.style.cssText = 'background:var(--mint);color:white;font-size:0.75rem;padding:2px 10px;border-radius:10px;font-weight:600;';
  nav.appendChild(badge);
}

// --- 聚光灯系统 ---
function initSpotlight() {
  const room = document.getElementById('darkRoom');
  if (!room) return;

  updateRoomRect();

  if (isMobile) {
    room.addEventListener('touchmove', handleTouchMove, { passive: false });
    room.addEventListener('touchstart', handleTouchMove, { passive: false });
  } else {
    room.addEventListener('mousemove', handleMouseMove);
    room.addEventListener('mouseleave', () => {
      spotlightX = -200; spotlightY = -200;
      updateMask();
    });
  }

  // 动画循环 — 检测字母照射
  requestAnimationFrame(checkLetterExposure);
}

function updateRoomRect() {
  const room = document.getElementById('darkRoom');
  if (room) roomRect = room.getBoundingClientRect();
}

function handleMouseMove(e) {
  if (!roomRect) updateRoomRect();
  spotlightX = e.clientX - roomRect.left;
  spotlightY = e.clientY - roomRect.top;
  updateMask();
}

function handleTouchMove(e) {
  e.preventDefault();
  if (!roomRect) updateRoomRect();
  const touch = e.touches[0];
  spotlightX = touch.clientX - roomRect.left;
  spotlightY = touch.clientY - roomRect.top;
  updateMask();
}

function updateMask() {
  const mask = document.getElementById('spotlightMask');
  if (!mask) return;

  const r = isMobile ? MOBILE_RADIUS : SPOTLIGHT_RADIUS;
  const gradient = `radial-gradient(circle ${r}px at ${spotlightX}px ${spotlightY}px, transparent ${r * 0.7}px, black ${r}px)`;
  mask.style.maskImage = gradient;
  mask.style.webkitMaskImage = gradient;
}

// --- 字母照射检测 ---
function checkLetterExposure() {
  if (!roomRect) { updateRoomRect(); requestAnimationFrame(checkLetterExposure); return; }

  const letters = document.querySelectorAll('.hidden-letter');
  const r = isMobile ? MOBILE_RADIUS : SPOTLIGHT_RADIUS;
  const effectiveRadius = r * 0.8; // 稍微缩小有效范围提高难度

  letters.forEach(el => {
    if (el.dataset.found === 'true') return;

    const elRect = el.getBoundingClientRect();
    const elCX = elRect.left + elRect.width / 2 - roomRect.left;
    const elCY = elRect.top + elRect.height / 2 - roomRect.top;

    const dx = spotlightX - elCX;
    const dy = spotlightY - elCY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < effectiveRadius) {
      // 在聚光灯范围内
      el.classList.add('revealed');

      if (!hoverTimers[el.id]) {
        // 开始计时
        hoverTimers[el.id] = Date.now();
        hoverProgress[el.id] = 0;
      } else {
        // 计算进度
        const elapsed = Date.now() - hoverTimers[el.id];
        hoverProgress[el.id] = Math.min(elapsed / HOVER_TIME, 1);

        // 达到阈值 — 收集字母
        if (elapsed >= HOVER_TIME) {
          collectLetter(el);
        }

        // 视觉反馈 — 字母逐渐变亮
        const progress = hoverProgress[el.id];
        el.style.textShadow = `
          0 0 ${20 + progress * 30}px rgba(196,161,224,${0.4 + progress * 0.6}),
          0 0 ${40 + progress * 40}px rgba(196,161,224,${0.2 + progress * 0.6})
        `;
        el.style.transform = `translate(-50%, -50%) scale(${1 + progress * 0.3})`;
      }
    } else {
      // 不在范围内 — 重置
      el.classList.remove('revealed');
      if (hoverTimers[el.id]) {
        delete hoverTimers[el.id];
        delete hoverProgress[el.id];
        el.style.textShadow = '0 0 20px rgba(196,161,224,0.6), 0 0 40px rgba(196,161,224,0.3)';
        el.style.transform = 'translate(-50%, -50%) scale(1)';
      }
    }
  });

  requestAnimationFrame(checkLetterExposure);
}

// --- 收集字母 ---
function collectLetter(el) {
  if (el.dataset.found === 'true') return;

  el.dataset.found = 'true';
  el.classList.add('collected');
  delete hoverTimers[el.id];
  delete hoverProgress[el.id];

  // 揭示字母到对应位置
  const pos = parseInt(el.id.replace('hl', ''));
  revealFoundLetter(pos, el.dataset.letter);

  foundCount++;
  updateFoundCount();

  // 短暂震动反馈（如果支持）
  if (navigator.vibrate) {
    navigator.vibrate(15);
  }

  // 检查是否全部找到
  if (foundCount >= 6) {
    document.getElementById('spotlightHint').style.opacity = '0';
    document.getElementById('codeHintArea').innerHTML =
      '<p class="code-hint-text" style="color:#c4a1e0;">✨ 全部找到！密码已拼出 — 输入上面的六位字母吧</p>';
    setTimeout(() => document.querySelector('.code-digit')?.focus(), 500);
  }
}

function revealFoundLetter(pos, letter) {
  const slot = document.querySelector(`.found-slot[data-pos="${pos}"]`);
  if (slot) {
    slot.textContent = letter;
    slot.classList.add('revealed');
  }
}

function updateFoundCount() {
  const countEl = document.getElementById('foundCount');
  if (countEl) countEl.textContent = `${foundCount}/6`;

  if (foundCount >= 6) {
    document.querySelectorAll('.hidden-letter').forEach(el => {
      el.classList.add('collected');
    });
  }
}

function updateSpotlightHint() {
  const hint = document.getElementById('spotlightHint');
  if (!hint) return;
  if (isMobile) {
    hint.querySelector('span').textContent = '👆 在黑暗中滑动手指来寻找字母';
  }
}

// --- 密码输入 ---
function initCodeInput() {
  const inputs = document.querySelectorAll('.code-digit');
  const submitBtn = document.getElementById('codeSubmit');

  inputs.forEach((input, index) => {
    input.addEventListener('input', (e) => {
      const val = e.target.value.replace(/[^a-zA-Z]/g, '').toUpperCase();
      e.target.value = val.slice(0, 1);
      if (val && index < inputs.length - 1) inputs[index + 1].focus();
      updateInputStyles(); clearFeedback();
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !input.value && index > 0) { inputs[index - 1].focus(); inputs[index - 1].select(); }
      if (e.key === 'ArrowLeft' && index > 0) { inputs[index - 1].focus(); e.preventDefault(); }
      if (e.key === 'ArrowRight' && index < inputs.length - 1) { inputs[index + 1].focus(); e.preventDefault(); }
      if (e.key === 'Enter') submitCode();
    });
    input.addEventListener('paste', (e) => {
      e.preventDefault();
      const paste = (e.clipboardData.getData('text') || '').replace(/[^a-zA-Z]/g, '').toUpperCase();
      paste.split('').slice(0, 6).forEach((c, i) => { if (inputs[i]) inputs[i].value = c; });
      if (inputs[Math.min(paste.length, 6) - 1]) inputs[Math.min(paste.length, 6) - 1].focus();
      updateInputStyles(); clearFeedback();
    });
  });

  submitBtn.addEventListener('click', submitCode);
}

function updateInputStyles() {
  document.querySelectorAll('.code-digit').forEach(i => i.classList.toggle('filled', !!i.value));
}

function getCode() {
  return Array.from(document.querySelectorAll('.code-digit')).map(i => i.value).join('').toUpperCase();
}

function clearFeedback() {
  const fb = document.getElementById('codeFeedback');
  if (fb) { fb.textContent = ''; fb.className = 'code-feedback'; }
  document.querySelectorAll('.code-digit').forEach(i => i.classList.remove('error', 'success'));
}

function submitCode() {
  const inputs = document.querySelectorAll('.code-digit');
  const code = getCode();
  const feedback = document.getElementById('codeFeedback');

  if (code.length < 6) {
    feedback.textContent = '请填满六位字母';
    feedback.className = 'code-feedback';
    for (let i = 0; i < inputs.length; i++) {
      if (!inputs[i].value) { inputs[i].focus(); break; }
    }
    return;
  }

  if (code === CORRECT_CODE) {
    inputs.forEach(i => i.classList.add('success'));
    feedback.textContent = '👁️ 密码正确！你成功引起了 Keiju 的注意！';
    feedback.className = 'code-feedback success';
    if (typeof markLevelSolved === 'function') markLevelSolved(5);
    if (typeof spawnConfetti === 'function') spawnConfetti();
    setTimeout(showSuccess, 1000);
  } else {
    inputs.forEach(i => i.classList.add('error'));
    feedback.textContent = '密码错误，确认已找到全部6个字母~';
    const hint = document.getElementById('codeHintArea');
    if (foundCount < 6) {
      hint.innerHTML = '<p class="code-hint-text">💡 还有字母没找到！在黑暗里多逛逛，每个角落都可能藏着字母</p>';
    } else {
      hint.innerHTML = '<p class="code-hint-text">💡 字母已全部找到！按发现栏从左到右的顺序输入</p>';
    }
    feedback.className = 'code-feedback';
    setTimeout(() => inputs.forEach(i => i.classList.remove('error')), 600);
    setTimeout(() => { inputs[0].focus(); inputs[0].select(); }, 300);
  }
}

function showSuccess() {
  const overlay = document.getElementById('successOverlay');
  if (overlay) overlay.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.submitCode = submitCode;
