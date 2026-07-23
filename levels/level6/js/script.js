/* ============================================
   第6关 · See You on Tomorrow — 时钟墙
   密码: 060313 (东玹生日 2006-03-13)
   6面钟时针指向: 12, 6, 12, 3, 1, 3
   规则: 12=0, 其余读数字 → 0-6-0-3-1-3
   ============================================ */

const CORRECT_CODE = '060313';
const CLOCK_DIGITS = [0, 6, 0, 3, 1, 3]; // 每面钟对应的数字
let wipedCount = 0;

// --- 初始化 ---
document.addEventListener('DOMContentLoaded', () => {
  initClocks();
  initCodeInput();
  checkIfAlreadySolved();
});

function checkIfAlreadySolved() {
  if (typeof isLevelSolved === 'function' && isLevelSolved(6)) {
    showSolvedBadge();
    document.querySelectorAll('.clock-frost').forEach(f => f.classList.add('wiped'));
    CLOCK_DIGITS.forEach((d, i) => revealDigit(i, String(d)));
    wipedCount = 6;
    updateFoundCount();
    document.getElementById('codeHintArea').innerHTML =
      '<p class="code-hint-text" style="color:#e89820;">✅ 已通关 — 密码为 060313</p>';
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

// --- 钟面雾气交互 ---
function initClocks() {
  document.querySelectorAll('.clock-frost').forEach(frost => {
    frost.addEventListener('click', () => {
      if (frost.classList.contains('wiped')) return;
      frost.classList.add('wiped');
      const idx = parseInt(frost.dataset.index);
      revealDigit(idx, String(CLOCK_DIGITS[idx]));
      wipedCount++;
      updateFoundCount();

      if (wipedCount >= 6) {
        document.getElementById('codeHintArea').innerHTML =
          '<p class="code-hint-text" style="color:#e89820;">✨ 全部雾气擦掉了！上面六位数字就是密码</p>';
        setTimeout(() => document.querySelector('.code-digit')?.focus(), 400);
      }
    });
  });
}

function revealDigit(pos, digit) {
  const slot = document.querySelector(`.found-slot[data-pos="${pos}"]`);
  if (slot) {
    slot.textContent = digit;
    slot.classList.add('revealed');
  }
}

function updateFoundCount() {
  const el = document.getElementById('foundCount');
  if (el) el.textContent = `${wipedCount}/6`;
}

// --- 密码输入 ---
function initCodeInput() {
  const inputs = document.querySelectorAll('.code-digit');
  const submitBtn = document.getElementById('codeSubmit');

  inputs.forEach((input, index) => {
    input.addEventListener('input', (e) => {
      const val = e.target.value.replace(/[^0-9]/g, '');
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
      const paste = (e.clipboardData.getData('text') || '').replace(/[^0-9]/g, '');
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
  return Array.from(document.querySelectorAll('.code-digit')).map(i => i.value).join('');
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
    feedback.textContent = '请输入完整的六位数字';
    feedback.className = 'code-feedback';
    for (let i = 0; i < inputs.length; i++) {
      if (!inputs[i].value) { inputs[i].focus(); break; }
    }
    return;
  }

  if (code === CORRECT_CODE) {
    inputs.forEach(i => i.classList.add('success'));
    feedback.textContent = '⏰ 密码正确！时间之谜解开了！';
    feedback.className = 'code-feedback success';
    if (typeof markLevelSolved === 'function') markLevelSolved(6);
    if (typeof spawnConfetti === 'function') spawnConfetti();
    setTimeout(showSuccess, 1000);
  } else {
    inputs.forEach(i => i.classList.add('error'));
    feedback.textContent = '密码错误，确认每面钟的时针读数~';
    if (wipedCount < 6) {
      document.getElementById('codeHintArea').innerHTML = '<p class="code-hint-text">💡 还有钟面没擦！点击所有带 💧 的钟面擦掉雾气</p>';
    } else {
      document.getElementById('codeHintArea').innerHTML = '<p class="code-hint-text">💡 仔细看每个钟的时针指向：12=0, 其余读数字。依次是 0-6-0-3-1-3</p>';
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
