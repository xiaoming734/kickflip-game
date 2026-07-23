/* ============================================
   第4关 · My First Love Song — 音符情书
   密码: LOVE25
   乐谱顺序: 도 → 레 → 미 → 파 → 솔 → 라 (上行音阶)
   解码表: 도=L, 레=O, 미=V, 파=E, 솔=2, 라=5
   玩家需按乐谱顺序点击音符卡，解码为 LOVE25
   ============================================ */

const CORRECT_CODE = 'LOVE25';

// 音符定义（正确顺序 = 上行音阶）
const NOTE_SEQUENCE = [
  { note: '도', name: 'Do',  icon: '🎵', letter: 'L' },
  { note: '레', name: 'Re',  icon: '🎶', letter: 'O' },
  { note: '미', name: 'Mi',  icon: '🎼', letter: 'V' },
  { note: '파', name: 'Fa',  icon: '🎵', letter: 'E' },
  { note: '솔', name: 'Sol', icon: '🎶', letter: '2' },
  { note: '라', name: 'La',  icon: '🎼', letter: '5' },
];

let currentStep = 0;
let revealedLetters = [];

// --- 初始化 ---
document.addEventListener('DOMContentLoaded', () => {
  initNoteCards();
  initCodeInput();
  initClueInteractions();
  checkIfAlreadySolved();
});

function checkIfAlreadySolved() {
  if (typeof isLevelSolved === 'function' && isLevelSolved(4)) {
    showSolvedBadge();
    // 预填所有状态
    NOTE_SEQUENCE.forEach((n, i) => revealLetter(i, n.letter));
    document.querySelectorAll('.note-card').forEach(c => c.classList.add('used'));
    document.getElementById('codeHintArea').innerHTML =
      '<p class="code-hint-text" style="color:var(--mint);">✅ 已通关 — 密码为 LOVE25</p>';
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

// --- 随机排列音符卡 ---
function initNoteCards() {
  const grid = document.getElementById('noteCardsGrid');
  if (!grid) return;

  const shuffled = [...NOTE_SEQUENCE].sort(() => Math.random() - 0.5);

  grid.innerHTML = shuffled.map(n => `
    <div class="note-card" data-note="${n.note}" data-letter="${n.letter}" tabindex="0">
      <span class="note-card-icon">${n.icon}</span>
      <span class="note-card-name">${n.note} (${n.name})</span>
    </div>
  `).join('');

  grid.querySelectorAll('.note-card').forEach(card => {
    card.addEventListener('click', () => handleNoteClick(card));
  });
}

// --- 处理音符卡点击 ---
function handleNoteClick(card) {
  if (card.classList.contains('used')) return;

  const noteName = card.dataset.note;
  const letter = card.dataset.letter;
  const expected = NOTE_SEQUENCE[currentStep];

  if (noteName === expected.note) {
    card.classList.add('used');
    revealedLetters.push(letter);
    revealLetter(currentStep, letter);
    currentStep++;

    if (currentStep >= NOTE_SEQUENCE.length) {
      document.getElementById('codeHintArea').innerHTML =
        '<p class="code-hint-text" style="color:#e8919e;">💘 音符排列完成！解码后的密码已显示——输入它，打开旻帝的情书</p>';
      setTimeout(() => document.querySelector('.code-digit')?.focus(), 400);
    }
  } else {
    card.classList.add('wrong-flash');
    const hintArea = document.getElementById('codeHintArea');
    hintArea.innerHTML = `<p class="code-hint-text" style="color:#e74c3c;">
      ❌ 不对！乐谱上第 <strong>${currentStep + 1}</strong> 个音符是 <strong>${expected.note} (${expected.name})</strong> — 音阶从低到高！
    </p>`;
    setTimeout(() => card.classList.remove('wrong-flash'), 600);
  }
}

function revealLetter(pos, letter) {
  const slot = document.querySelector(`.t-letter[data-pos="${pos}"]`);
  if (slot) {
    slot.textContent = letter;
    slot.classList.add('revealed');
  }
}

// --- 重置 ---
function resetTranslation() {
  currentStep = 0;
  revealedLetters = [];
  document.querySelectorAll('.t-letter').forEach(el => {
    el.textContent = '_';
    el.classList.remove('revealed');
  });
  document.querySelectorAll('.note-card').forEach(c => {
    c.classList.remove('used', 'wrong-flash');
  });
  initNoteCards();
  document.getElementById('codeHintArea').innerHTML =
    '<p class="code-hint-text">🎵 用「音符密码表」把乐谱上的旋律翻译成字母，再依次点击音符卡</p>';
}

// --- 线索弹窗 ---
function initClueInteractions() {
  const sheet = document.getElementById('clueSheet');
  if (sheet) {
    sheet.addEventListener('click', () => {
      showClueOverlay({
        emoji: '🎼',
        title: 'My First Love Song · 乐谱',
        html: `
          <p style="color:var(--ink-light);margin-bottom:10px;">旻帝写下的旋律——一条简单而美丽的<strong>上行音阶</strong>：</p>
          <div style="font-size:1.3rem;text-align:center;letter-spacing:6px;color:#c97a8b;font-weight:700;">
            도 → 레 → 미 → 파 → 솔 → 라
          </div>
          <p style="margin-top:10px;font-size:0.8rem;color:var(--ink-lighter);">
            💡 从最低音一路唱到最高音——这是旻帝心中渐浓的爱意。
          </p>
        `,
      });
    });
  }

  const decoder = document.getElementById('clueDecoder');
  if (decoder) {
    decoder.addEventListener('click', () => {
      showClueOverlay({
        emoji: '💌',
        title: 'Minje 的音符密码表',
        html: `
          <p style="color:var(--ink-light);margin-bottom:10px;">每个音符对应一个字母或数字：</p>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;">
            <div style="padding:8px;background:#fff0f2;border-radius:6px;"><strong>도</strong> → <span style="color:#e8919e;font-size:1.2rem;font-weight:700;">L</span></div>
            <div style="padding:8px;background:#fff0f2;border-radius:6px;"><strong>레</strong> → <span style="color:#e8919e;font-size:1.2rem;font-weight:700;">O</span></div>
            <div style="padding:8px;background:#fff0f2;border-radius:6px;"><strong>미</strong> → <span style="color:#e8919e;font-size:1.2rem;font-weight:700;">V</span></div>
            <div style="padding:8px;background:#fff0f2;border-radius:6px;"><strong>파</strong> → <span style="color:#e8919e;font-size:1.2rem;font-weight:700;">E</span></div>
            <div style="padding:8px;background:#fff0f2;border-radius:6px;"><strong>솔</strong> → <span style="color:#e8919e;font-size:1.2rem;font-weight:700;">2</span></div>
            <div style="padding:8px;background:#fff0f2;border-radius:6px;"><strong>라</strong> → <span style="color:#e8919e;font-size:1.2rem;font-weight:700;">5</span></div>
          </div>
          <p style="margin-top:10px;font-size:0.8rem;color:var(--ink-lighter);">
            도레미파솔라 → L O V E 2 5 = <strong style="color:#e8919e;">LOVE25</strong>
          </p>
        `,
      });
    });
  }

  const resetBtn = document.getElementById('translationReset');
  if (resetBtn) resetBtn.addEventListener('click', resetTranslation);
}

function showClueOverlay({ emoji, title, html }) {
  const overlay = document.getElementById('clueOverlay');
  const content = document.getElementById('clueOverlayContent');
  content.innerHTML = `
    <span class="clue-detail-emoji">${emoji}</span>
    <h3 class="clue-detail-title">${title}</h3>
    <div class="clue-detail-text">${html}</div>
  `;
  overlay.classList.add('active');
  const closeBtn = document.getElementById('clueOverlayClose');
  const closeH = () => overlay.classList.remove('active');
  closeBtn.onclick = closeH;
  overlay.onclick = e => { if (e.target === overlay) closeH(); };
  document.addEventListener('keydown', function esc(e) {
    if (e.key === 'Escape') { closeH(); document.removeEventListener('keydown', esc); }
  });
}

// --- 密码输入 ---
function initCodeInput() {
  const inputs = document.querySelectorAll('.code-digit');
  const submitBtn = document.getElementById('codeSubmit');

  inputs.forEach((input, index) => {
    input.addEventListener('input', (e) => {
      const val = e.target.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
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
      const paste = (e.clipboardData.getData('text') || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
      paste.split('').slice(0, 6).forEach((c, i) => { if (inputs[i]) inputs[i].value = c; });
      const last = Math.min(paste.length, 6) - 1;
      if (inputs[last]) inputs[last].focus();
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
    feedback.textContent = '请填满六位密码（字母 + 数字）';
    feedback.className = 'code-feedback';
    for (let i = 0; i < inputs.length; i++) {
      if (!inputs[i].value) { inputs[i].focus(); break; }
    }
    return;
  }

  if (code === CORRECT_CODE) {
    inputs.forEach(i => i.classList.add('success'));
    feedback.textContent = '💘 密码正确！旻帝的情书打开了！';
    feedback.className = 'code-feedback success';
    if (typeof markLevelSolved === 'function') markLevelSolved(4);
    if (typeof spawnConfetti === 'function') spawnConfetti();
    setTimeout(showSuccess, 1000);
  } else {
    inputs.forEach(i => i.classList.add('error'));
    const hint = document.getElementById('codeHintArea');
    if (currentStep < NOTE_SEQUENCE.length) {
      hint.innerHTML = '<p class="code-hint-text">💡 先按乐谱顺序点击所有音符卡完成解码，再输入密码</p>';
    } else if (code.startsWith('L')) {
      hint.innerHTML = '<p class="code-hint-text">💡 第一个字母对了！按照解码栏从左到右的顺序输入</p>';
    } else {
      hint.innerHTML = '<p class="code-hint-text">💡 对照音符密码表：도=L, 레=O, 미=V, 파=E, 솔=2, 라=5，按乐谱顺序排列</p>';
    }
    feedback.textContent = '密码错误，对照解码栏的字母~';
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
