/* ============================================
   隐藏关卡 · Secret Nightmare — 梦境碎片
   密码: HOLDON
   机制: 在星空梦境中点击6个漂浮的发光碎片
   每个碎片揭示一个字母，拼成 Amaru 的讯息
   ============================================ */

const CORRECT_CODE = 'HOLDON';
const FRAGMENT_LETTERS = ['H', 'O', 'L', 'D', 'O', 'N'];
let caughtCount = 0;

// --- 初始化 ---
document.addEventListener('DOMContentLoaded', () => {
  initStars();
  initFragments();
  initCodeInput();
  checkIfAlreadySolved();
});

function checkIfAlreadySolved() {
  if (typeof isLevelSolved === 'function' && isLevelSolved('hidden')) {
    showSolvedBadge();
    document.querySelectorAll('.dream-fragment').forEach(f => f.classList.add('caught'));
    FRAGMENT_LETTERS.forEach((l, i) => revealJournalLetter(i, l));
    caughtCount = 6;
    updateJournalCount();
    document.getElementById('dreamHint').style.opacity = '0';
    document.getElementById('codeHintArea').innerHTML =
      '<p class="code-hint-text" style="color:#b8a8e8;">✅ 已通关 — 密码为 HOLDON</p>';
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

// --- 星星背景 ---
function initStars() {
  const container = document.getElementById('starsContainer');
  if (!container) return;
  for (let i = 0; i < 80; i++) {
    const star = document.createElement('div');
    star.className = 'star-dot';
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 100}%`;
    star.style.animationDelay = `${Math.random() * 3}s`;
    star.style.animationDuration = `${2 + Math.random() * 4}s`;
    star.style.width = `${1 + Math.random() * 2}px`;
    star.style.height = star.style.width;
    container.appendChild(star);
  }
}

// --- 梦境碎片 ---
function initFragments() {
  document.querySelectorAll('.dream-fragment').forEach(frag => {
    frag.addEventListener('click', () => {
      if (frag.classList.contains('caught')) return;

      const letter = frag.dataset.letter;
      const order = parseInt(frag.dataset.order);

      // 收集动画
      frag.classList.add('caught');

      // 字母弹出特效
      spawnLetterPop(frag, letter);

      // 揭示字母
      revealJournalLetter(order, letter);
      caughtCount++;
      updateJournalCount();

      // 震动反馈
      if (navigator.vibrate) navigator.vibrate(10);

      // 全部收集
      if (caughtCount >= 6) {
        document.getElementById('dreamHint').style.opacity = '0';
        document.getElementById('codeHintArea').innerHTML =
          '<p class="code-hint-text" style="color:#b8a8e8;">🌙 所有碎片都收集到了！梦境日记里拼出了 Amaru 的讯息</p>';
        setTimeout(() => document.querySelector('.code-digit')?.focus(), 500);
      }
    });
  });
}

function spawnLetterPop(frag, letter) {
  const pop = document.createElement('span');
  pop.className = 'fragment-letter-pop';
  pop.textContent = letter;
  frag.appendChild(pop);
  setTimeout(() => pop.remove(), 1300);
}

function revealJournalLetter(pos, letter) {
  const slot = document.querySelector(`.j-letter[data-pos="${pos}"]`);
  if (slot) {
    slot.textContent = letter;
    slot.classList.add('revealed');
  }
}

function updateJournalCount() {
  const el = document.getElementById('journalCount');
  if (el) el.textContent = `${caughtCount}/6 碎片收集`;
  if (caughtCount >= 6) {
    el.textContent = '✨ 全部收集完毕';
    el.style.color = '#b8a8e8';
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
    feedback.textContent = '🌙 Amaru 收到了你的讯息……';
    feedback.className = 'code-feedback success';
    if (typeof markLevelSolved === 'function') markLevelSolved('hidden');
    if (typeof spawnConfetti === 'function') spawnConfetti();
    setTimeout(showSuccess, 1200);
  } else {
    inputs.forEach(i => i.classList.add('error'));
    feedback.textContent = '密码错误，确认梦境日记里的字母~';
    if (caughtCount < 6) {
      document.getElementById('codeHintArea').innerHTML = '<p class="code-hint-text">💫 还有梦境碎片没收集！点击所有漂浮的星光</p>';
    } else {
      document.getElementById('codeHintArea').innerHTML = '<p class="code-hint-text">💡 日记里的六个字母已经显示了——按从左到右的顺序输入</p>';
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
