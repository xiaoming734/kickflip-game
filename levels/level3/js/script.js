/* ============================================
   第3关 · FREEZE — 冰冻解谜
   密码: THAWED
   机制: 点击6个暖源融化冰层，每个暖源揭示一个字母
   暖源对应: T-H-A-W-E-D (data-letter on each spot)
   所有冰层融化后，输入密码 THAWED
   ============================================ */

const CORRECT_CODE = 'THAWED';
let meltedCount = 0;
let totalSpots = 6;

// --- 初始化 ---
document.addEventListener('DOMContentLoaded', () => {
  initIceParticles();
  initWarmSpots();
  initCodeInput();
  checkIfAlreadySolved();
});

// --- 检查是否已通关 ---
function checkIfAlreadySolved() {
  if (typeof isLevelSolved === 'function' && isLevelSolved(3)) {
    showSolvedBadge();
    // 全部融化
    document.querySelectorAll('.warm-spot').forEach(spot => meltSpot(spot, true));
    document.querySelector('.frost-overlay')?.classList.add('thawed');
    document.getElementById('freezeMsg').innerHTML = '🔥 冰层已全部融化！密码是 <strong>THAWED</strong>';
    meltedCount = totalSpots;
    updateThermometer();
    // 预填密码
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
  badge.style.cssText = 'background:var(--mint);color:white;font-size:0.75rem;padding:2px 10px;border-radius:10px;font-weight:600;animation:fadeInUp 0.4s var(--ease-out);';
  nav.appendChild(badge);
}

// --- 冰晶粒子 ---
function initIceParticles() {
  const container = document.getElementById('iceParticles');
  if (!container) return;
  const icons = ['❄️', '❅', '❆', '✧', '•'];
  for (let i = 0; i < 15; i++) {
    const p = document.createElement('span');
    p.className = 'ice-particle';
    p.textContent = icons[Math.floor(Math.random() * icons.length)];
    p.style.left = `${Math.random() * 100}%`;
    p.style.top = `${Math.random() * 100}%`;
    p.style.animationDelay = `${Math.random() * 5}s`;
    p.style.animationDuration = `${6 + Math.random() * 8}s`;
    p.style.fontSize = `${0.5 + Math.random() * 1}rem`;
    container.appendChild(p);
  }
}

// --- 暖源交互 ---
function initWarmSpots() {
  const spots = document.querySelectorAll('.warm-spot');
  spots.forEach(spot => {
    spot.addEventListener('click', () => {
      if (spot.classList.contains('melted')) return;

      // 融化动画
      spot.classList.add('thawing');
      meltSpot(spot, false);

      setTimeout(() => {
        spot.classList.remove('thawing');
        spot.classList.add('melted');
      }, 800);
    });
  });
}

function meltSpot(spot, instant = false) {
  if (spot.classList.contains('melted') && !instant) return;

  const letter = spot.dataset.letter;
  const order = parseInt(spot.dataset.order);

  if (instant) {
    spot.classList.add('melted');
  }

  // 揭示字母（放到对应位置）
  revealMeltedLetter(order, letter);

  // 温度上升
  meltedCount = Math.min(meltedCount + 1, totalSpots);
  updateThermometer();

  // 字母飞溅特效
  if (!instant) {
    spawnLetterEffect(spot, letter);
  }

  // 检查是否全部融化
  if (meltedCount >= totalSpots) {
    setTimeout(() => {
      document.querySelector('.frost-overlay')?.classList.add('thawed');
      document.getElementById('freezeMsg').innerHTML = '🔥 所有冰层都融化了！密码完整显现——';
      document.getElementById('codeHintArea').innerHTML =
        '<p class="code-hint-text" style="color:var(--accent);">✅ 全部暖源已找到！输入上面融化出的六位字母</p>';
      document.querySelector('.code-digit')?.focus();
    }, 1000);
  }
}

// --- 字母揭示 ---
function revealMeltedLetter(pos, letter) {
  const slot = document.querySelector(`.melt-slot[data-pos="${pos}"]`);
  if (slot) {
    slot.textContent = letter;
    slot.classList.add('revealed');
  }
}

// --- 字母飞溅特效 ---
function spawnLetterEffect(spot, letter) {
  const el = document.createElement('span');
  el.className = 'letter-reveal';
  el.textContent = letter;
  spot.appendChild(el);
  setTimeout(() => el.remove(), 900);
}

// --- 温度计更新 ---
function updateThermometer() {
  const pct = Math.round((meltedCount / totalSpots) * 100);
  const fill = document.getElementById('thermoFill');
  const label = document.getElementById('thermoLabel');

  if (fill) {
    const isMobile = window.innerWidth <= 640;
    if (isMobile) {
      fill.style.width = `${pct}%`;
    } else {
      fill.style.height = `${pct}%`;
    }
  }
  if (label) label.textContent = `${pct}%`;

  // 更新状态消息
  const msgs = [
    '❄️ 还是很冷……第一个暖源找到了！',
    '🌤️ 温度在慢慢上升……',
    '🌥️ 冰层开始出现裂纹了！',
    '🌤️ 已经融化了一半！继续加油！',
    '☀️ 快到了！只剩最后一层冰了！',
    '🔥 所有冰层都融化了！密码完整显现——',
  ];
  const msgEl = document.getElementById('freezeMsg');
  if (msgEl && meltedCount > 0 && meltedCount <= msgs.length) {
    msgEl.innerHTML = msgs[meltedCount - 1];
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
      updateInputStyles();
      clearFeedback();
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !input.value && index > 0) {
        inputs[index - 1].focus(); inputs[index - 1].select();
      }
      if (e.key === 'ArrowLeft' && index > 0) { inputs[index - 1].focus(); e.preventDefault(); }
      if (e.key === 'ArrowRight' && index < inputs.length - 1) { inputs[index + 1].focus(); e.preventDefault(); }
      if (e.key === 'Enter') submitCode();
    });

    input.addEventListener('paste', (e) => {
      e.preventDefault();
      const paste = (e.clipboardData.getData('text') || '').replace(/[^a-zA-Z]/g, '').toUpperCase();
      paste.split('').slice(0, 6).forEach((char, i) => { if (inputs[i]) inputs[i].value = char; });
      const last = Math.min(paste.length, 6) - 1;
      if (inputs[last]) inputs[last].focus();
      updateInputStyles(); clearFeedback();
    });
  });

  submitBtn.addEventListener('click', submitCode);
}

function updateInputStyles() {
  document.querySelectorAll('.code-digit').forEach(i => {
    i.classList.toggle('filled', !!i.value);
  });
}

function getCode() {
  return Array.from(document.querySelectorAll('.code-digit')).map(i => i.value).join('').toUpperCase();
}

function clearFeedback() {
  const fb = document.getElementById('codeFeedback');
  if (fb) { fb.textContent = ''; fb.className = 'code-feedback'; }
  document.querySelectorAll('.code-digit').forEach(i => i.classList.remove('error', 'success'));
}

// --- 提交验证 ---
function submitCode() {
  const inputs = document.querySelectorAll('.code-digit');
  const code = getCode();
  const feedback = document.getElementById('codeFeedback');

  if (code.length < 6) {
    feedback.textContent = '请输入完整的六位字母';
    feedback.className = 'code-feedback';
    for (let i = 0; i < inputs.length; i++) {
      if (!inputs[i].value) { inputs[i].focus(); break; }
    }
    return;
  }

  if (code === CORRECT_CODE) {
    inputs.forEach(i => i.classList.add('success'));
    feedback.textContent = '🔥 密码正确！冰层全部融化！';
    feedback.className = 'code-feedback success';
    if (typeof markLevelSolved === 'function') markLevelSolved(3);
    if (typeof spawnConfetti === 'function') spawnConfetti();
    setTimeout(showSuccess, 1000);
  } else {
    inputs.forEach(i => i.classList.add('error'));
    feedback.textContent = '密码错误，对照一下融化出的字母顺序~';
    const hint = document.getElementById('codeHintArea');
    if (meltedCount < totalSpots) {
      hint.innerHTML = '<p class="code-hint-text">💡 还有冰层没融化！先找到所有暖源（共6个），注意角落里的隐藏暖源</p>';
    } else if (code.startsWith('T')) {
      hint.innerHTML = '<p class="code-hint-text">💡 第一个字母对了！检查融化槽里从左到右的字母顺序</p>';
    } else {
      hint.innerHTML = '<p class="code-hint-text">💡 按照融化槽里从左到右的字母顺序输入</p>';
    }
    setTimeout(() => inputs.forEach(i => i.classList.remove('error')), 600);
    setTimeout(() => { inputs[0].focus(); inputs[0].select(); }, 300);
  }
}

// --- 成功 ---
function showSuccess() {
  const overlay = document.getElementById('successOverlay');
  if (overlay) overlay.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.submitCode = submitCode;
