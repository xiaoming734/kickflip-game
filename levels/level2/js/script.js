/* ============================================
   第2关 · Warriors — 舞蹈序列谜题
   密码: WARRIO
   舞步顺序 (手机显示):
     1. Wave      → W
     2. Arm-Swing → A
     3. Roll      → R
     4. Roll      → R
     5. Impact    → I
     6. Over      → O
   玩家需要在打乱的地板标记中按正确顺序点击
   ============================================ */

const CORRECT_CODE = 'WARRIO';

// 舞步定义（正确顺序）
const DANCE_SEQUENCE = [
  { name: 'Wave',      icon: '🌊', letter: 'W' },
  { name: 'Arm-Swing', icon: '💪', letter: 'A' },
  { name: 'Roll',      icon: '🔄', letter: 'R' },
  { name: 'Roll',      icon: '🔄', letter: 'R' },
  { name: 'Impact',    icon: '💥', letter: 'I' },
  { name: 'Over',      icon: '🌈', letter: 'O' },
];

// 字母映射表（舞蹈字母）
const DANCE_ALPHABET = {
  'Wave': 'W', 'Arm-Swing': 'A', 'Roll': 'R',
  'Impact': 'I', 'Over': 'O', 'Punch': 'P',
  'Kick': 'K', 'Spin': 'S', 'Jump': 'J',
  'Bounce': 'B', 'Glide': 'G', 'X-Step': 'X',
};

let currentStep = 0;        // 当前期望的舞步索引 (0-5)
let revealedLetters = [];   // 已揭示的字母
let attempts = 0;

// --- 初始化 ---
document.addEventListener('DOMContentLoaded', () => {
  initMarkers();
  initCodeInput();
  initClueInteractions();
  checkIfAlreadySolved();
});

function checkIfAlreadySolved() {
  if (typeof isLevelSolved === 'function' && isLevelSolved(2)) {
    showSolvedBadge();
    const inputs = document.querySelectorAll('.code-digit');
    const answer = CORRECT_CODE.split('');
    inputs.forEach((inp, i) => {
      if (answer[i]) inp.value = answer[i];
    });
    updateInputStyles();
    // 也展示翻译结果
    DANCE_SEQUENCE.forEach((move, i) => {
      revealLetter(i, move.letter);
    });
    document.querySelectorAll('.marker-card').forEach(c => c.classList.add('used'));
  }
}

function showSolvedBadge() {
  const nav = document.querySelector('.level-nav');
  if (!nav) return;
  const badge = document.createElement('span');
  badge.className = 'solved-badge';
  badge.innerHTML = '✅ 已通关';
  badge.style.cssText = `
    background: var(--mint); color: white; font-size: 0.75rem;
    padding: 2px 10px; border-radius: 10px; font-weight: 600;
    animation: fadeInUp 0.4s var(--ease-out);
  `;
  nav.appendChild(badge);
}

// --- 随机排列地板标记 ---
function initMarkers() {
  const grid = document.getElementById('markersGrid');
  if (!grid) return;

  // Fisher-Yates 洗牌
  const shuffled = [...DANCE_SEQUENCE].sort(() => Math.random() - 0.5);

  grid.innerHTML = shuffled.map((move, idx) => `
    <div class="marker-card" data-move="${move.name}" data-letter="${move.letter}" tabindex="0">
      <span class="marker-icon">${move.icon}</span>
      <span class="marker-name">${move.name}</span>
    </div>
  `).join('');

  // 绑定点击
  grid.querySelectorAll('.marker-card').forEach(card => {
    card.addEventListener('click', () => handleMarkerClick(card));
  });
}

// --- 处理地板标记点击 ---
function handleMarkerClick(card) {
  if (card.classList.contains('used')) return;

  const moveName = card.dataset.move;
  const letter = card.dataset.letter;
  const expected = DANCE_SEQUENCE[currentStep];

  if (moveName === expected.name) {
    // 正确！
    card.classList.add('used');
    revealedLetters.push(letter);
    revealLetter(currentStep, letter);
    currentStep++;

    // 检查是否全部完成
    if (currentStep >= DANCE_SEQUENCE.length) {
      setTimeout(() => {
        document.getElementById('codeHintArea').innerHTML =
          '<p class="code-hint-text" style="color:var(--mint);">✅ 翻译完成！六位字母已显示，输入密码锁吧</p>';
        // 聚焦密码输入
        document.querySelector('.code-digit')?.focus();
      }, 400);
    }
  } else {
    // 错误！
    card.classList.add('wrong-flash');
    attempts++;

    const hintArea = document.getElementById('codeHintArea');
    const expectedMove = expected.name;
    hintArea.innerHTML = `<p class="code-hint-text" style="color:#e74c3c;">
      ❌ 不对！现在应该点击第 <strong>${currentStep + 1}</strong> 个动作：<strong>${expectedMove}</strong>（去看手机里的顺序！）
    </p>`;

    setTimeout(() => {
      card.classList.remove('wrong-flash');
    }, 600);
  }
}

// --- 揭示字母 ---
function revealLetter(pos, letter) {
  const tLetters = document.querySelectorAll('.t-letter');
  if (tLetters[pos]) {
    tLetters[pos].textContent = letter;
    tLetters[pos].classList.add('revealed');
  }
}

// --- 重置翻译 ---
function resetTranslation() {
  currentStep = 0;
  revealedLetters = [];
  document.querySelectorAll('.t-letter').forEach(el => {
    el.textContent = '_';
    el.classList.remove('revealed');
  });
  document.querySelectorAll('.marker-card').forEach(card => {
    card.classList.remove('used', 'wrong-flash');
  });
  // 重新洗牌
  initMarkers();
  document.getElementById('codeHintArea').innerHTML =
    '<p class="code-hint-text">💡 用「舞蹈字母表」把东花手机里的舞步翻译成字母，再在地板上按顺序点一遍</p>';
}

// --- 线索弹窗交互 ---
function initClueInteractions() {
  // 海报
  const poster = document.getElementById('cluePoster');
  if (poster) {
    poster.addEventListener('click', () => {
      showClueOverlay({
        emoji: '📋',
        title: '舞蹈字母表',
        html: `
          <p style="margin-bottom:12px;color:var(--ink-light);">每个舞步动作对应一个英文字母：</p>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;text-align:center;">
            <div><strong style="color:var(--accent);">W</strong><br><small>Wave</small></div>
            <div><strong style="color:var(--accent);">A</strong><br><small>Arm-Swing</small></div>
            <div><strong style="color:var(--accent);">R</strong><br><small>Roll</small></div>
            <div><strong style="color:var(--accent);">I</strong><br><small>Impact</small></div>
            <div><strong style="color:var(--accent);">O</strong><br><small>Over</small></div>
            <div><strong style="color:var(--accent);">P</strong><br><small>Punch</small></div>
            <div><strong style="color:var(--accent);">K</strong><br><small>Kick</small></div>
            <div><strong style="color:var(--accent);">S</strong><br><small>Spin</small></div>
          </div>
          <p style="margin-top:12px;font-size:0.8rem;color:var(--ink-lighter);">
            东花手机里的舞步顺序是：<br>
            <strong>Wave → Arm-Swing → Roll → Roll → Impact → Over</strong>
          </p>
        `,
      });
    });
  }

  // 手机
  const phone = document.getElementById('cluePhone');
  if (phone) {
    phone.addEventListener('click', () => {
      showClueOverlay({
        emoji: '📱',
        title: '东花的练习笔记',
        html: `
          <p style="color:var(--ink-light);margin-bottom:8px;">📝 <strong>Warriors 副歌段编舞顺序 (1→6)：</strong></p>
          <ol style="text-align:left;padding-left:24px;line-height:2.2;font-size:1rem;">
            <li><strong>🌊 Wave</strong></li>
            <li><strong>💪 Arm-Swing</strong></li>
            <li><strong>🔄 Roll</strong></li>
            <li><strong>🔄 Roll</strong></li>
            <li><strong>💥 Impact</strong></li>
            <li><strong>🌈 Over</strong></li>
          </ol>
          <p style="margin-top:10px;font-size:0.8rem;color:var(--ink-lighter);">
            💡 把每个动作的首字母拼起来——但别忘了用「舞蹈字母表」翻译！
          </p>
        `,
      });
    });
  }

  // 翻译重置按钮
  const resetBtn = document.getElementById('translationReset');
  if (resetBtn) {
    resetBtn.addEventListener('click', resetTranslation);
  }
}

// --- 线索弹窗 ---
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
  const closeHandler = () => overlay.classList.remove('active');
  closeBtn.onclick = closeHandler;
  overlay.onclick = (e) => { if (e.target === overlay) closeHandler(); };
  document.addEventListener('keydown', function escH(e) {
    if (e.key === 'Escape') { closeHandler(); document.removeEventListener('keydown', escH); }
  });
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
  setTimeout(() => inputs[0]?.focus(), 600);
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
    feedback.textContent = '请填满六位字母';
    feedback.className = 'code-feedback';
    for (let i = 0; i < inputs.length; i++) {
      if (!inputs[i].value) { inputs[i].focus(); break; }
    }
    return;
  }

  if (code === CORRECT_CODE) {
    inputs.forEach(i => i.classList.add('success'));
    feedback.textContent = '✨ 密码正确！储物柜打开了！';
    feedback.className = 'code-feedback success';
    if (typeof markLevelSolved === 'function') markLevelSolved(2);
    if (typeof spawnConfetti === 'function') spawnConfetti();
    setTimeout(showSuccess, 1000);
  } else {
    inputs.forEach(i => i.classList.add('error'));
    feedback.textContent = '密码错误，再检查一下翻译结果~';

    const hintArea = document.getElementById('codeHintArea');
    if (code === 'WARRIO') {
      // 怎么会，已经匹配了
    } else if (code.startsWith('W')) {
      hintArea.innerHTML = '<p class="code-hint-text">💡 第一个字母对了（W），但后面的不太对。地板上每个动作都点对了吗？</p>';
    } else {
      hintArea.innerHTML = '<p class="code-hint-text">💡 先在地板上按顺序点击六个动作完成翻译，然后把得到的六个字母输入进来</p>';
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
