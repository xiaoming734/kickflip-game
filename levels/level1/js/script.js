/* ============================================
   第1关 · Mama Said — 谜题逻辑 (Hard Mode)
   密码: MAMA25
   线索:
     1. 歌词卡 — 标题 "MAMA SAID" 的前四个字母有细微标记
     2. 日记残页 — 提到 2025 是出道年份
     3. Mama的便签 — 提示 "노래 + 연도" (歌名 + 年份)
     4. 隐藏涂鸦 — 点击可看到 "앨범 타이틀의 첫 네 글자"
   合成: MAMA + 25 = MAMA25
   ============================================ */

const CORRECT_CODE = 'MAMA25';
let viewedClues = new Set();
let attempts = 0;

// --- 初始化 ---
document.addEventListener('DOMContentLoaded', () => {
  initClueInteractions();
  initCodeInput();
  checkIfAlreadySolved();
});

// --- 检查是否已通关（仅显示徽章，不弹成功遮罩） ---
function checkIfAlreadySolved() {
  if (typeof isLevelSolved === 'function' && isLevelSolved(1)) {
    showSolvedBadge();
    // 自动填充密码
    const inputs = document.querySelectorAll('.code-digit');
    const answer = CORRECT_CODE.split('');
    inputs.forEach((inp, i) => {
      if (answer[i]) inp.value = answer[i];
    });
    updateInputStyles();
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

// --- 线索交互 ---
function initClueInteractions() {
  // 线索1：歌词卡 — 点击放大，强调标记字母
  const lyricCard = document.getElementById('clueLyric');
  if (lyricCard) {
    lyricCard.addEventListener('click', () => {
      viewedClues.add('lyric');
      showClueOverlay({
        emoji: '🎵',
        title: '歌词卡 · Mama Said',
        text: `
          <p style="text-align:center;margin-bottom:12px;">
            <strong style="font-size:1.3rem;letter-spacing:0.1em;">
              <span style="color:var(--accent);border-bottom:2px dotted var(--accent);">M</span>
              <span style="color:var(--accent);border-bottom:2px dotted var(--accent);">A</span>
              <span style="color:var(--accent);border-bottom:2px dotted var(--accent);">M</span>
              <span style="color:var(--accent);border-bottom:2px dotted var(--accent);">A</span>
              SAID
            </strong>
          </p>
          <p style="color:var(--ink-lighter);font-size:0.85rem;">
            仔细观察标题——<br>前四个字母下面，是不是有什么<strong>不一样</strong>？
          </p>
        `,
        highlight: 'M · A · M · A',
      });
    });

    // 悬停高亮标记字母
    lyricCard.addEventListener('mouseenter', () => {
      lyricCard.querySelectorAll('.lyric-char[data-mark="true"]').forEach(el => {
        el.style.color = 'var(--accent)';
      });
    });
    lyricCard.addEventListener('mouseleave', () => {
      lyricCard.querySelectorAll('.lyric-char[data-mark="true"]').forEach(el => {
        el.style.color = '';
      });
    });
  }

  // 线索2：日记残页 — 点击放大，强调 2025
  const journal = document.getElementById('clueJournal');
  if (journal) {
    journal.addEventListener('click', () => {
      viewedClues.add('journal');
      showClueOverlay({
        emoji: '📓',
        title: '启训的练习生日记',
        text: `
          <p>2024年12月28日</p>
          <p>终于确定了——<strong>明年</strong>的一月，我们要出道了。</p>
          <p style="margin-top:8px;">最后一句话里，那个被反复提到的年份是……</p>
        `,
        highlight: '2025',
      });
    });
  }

  // 线索3：Mama的便签 — 点击放大
  const sticky = document.getElementById('clueSticky');
  if (sticky) {
    sticky.addEventListener('click', () => {
      viewedClues.add('sticky');
      showClueOverlay({
        emoji: '💛',
        title: 'Mama 的便签',
        text: `
          <p style="text-align:center;font-size:1.1rem;">
            비밀번호는<br>
            <strong style="color:var(--accent);">노래</strong> + <strong style="color:var(--accent);">연도</strong>
          </p>
          <p style="color:var(--ink-lighter);font-size:0.85rem;margin-top:8px;">
            「歌名」+「年份」<br>
            密码是这两个东西拼在一起。
          </p>
          <p style="color:var(--ink-lighter);font-size:0.8rem;margin-top:4px;">
            但歌名要取几个字母？年份要取几位？<br>再看看别的线索吧。
          </p>
        `,
        highlight: '歌名 + 年份',
      });
    });
  }

  // 线索4：隐藏涂鸦 — 点击揭示
  const hidden = document.getElementById('clueHidden');
  if (hidden) {
    hidden.addEventListener('click', () => {
      hidden.classList.add('revealed');
      viewedClues.add('hidden');
    });
  }
}

// --- 线索弹窗 ---
function showClueOverlay({ emoji, title, text, highlight }) {
  const overlay = document.getElementById('clueOverlay');
  const content = document.getElementById('clueOverlayContent');

  content.innerHTML = `
    <span class="clue-detail-emoji">${emoji}</span>
    <h3 class="clue-detail-title">${title}</h3>
    <div class="clue-detail-text">${text}</div>
    ${highlight ? `<span class="clue-detail-highlight">${highlight}</span>` : ''}
  `;

  overlay.classList.add('active');

  const closeBtn = document.getElementById('clueOverlayClose');
  const closeHandler = () => overlay.classList.remove('active');
  closeBtn.onclick = closeHandler;
  overlay.onclick = (e) => {
    if (e.target === overlay) closeHandler();
  };
  document.addEventListener('keydown', function escHandler(e) {
    if (e.key === 'Escape') {
      closeHandler();
      document.removeEventListener('keydown', escHandler);
    }
  });
}

// --- 密码输入 ---
function initCodeInput() {
  const inputs = document.querySelectorAll('.code-digit');
  const submitBtn = document.getElementById('codeSubmit');

  inputs.forEach((input, index) => {
    // 接受字母和数字，自动转大写
    input.addEventListener('input', (e) => {
      const val = e.target.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
      e.target.value = val.slice(0, 1);

      if (val && index < inputs.length - 1) {
        inputs[index + 1].focus();
      }

      updateInputStyles();
      clearFeedback();
    });

    // 键盘导航
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !input.value && index > 0) {
        inputs[index - 1].focus();
        inputs[index - 1].select();
      }
      if (e.key === 'ArrowLeft' && index > 0) {
        inputs[index - 1].focus();
        inputs[index - 1].select();
        e.preventDefault();
      }
      if (e.key === 'ArrowRight' && index < inputs.length - 1) {
        inputs[index + 1].focus();
        inputs[index + 1].select();
        e.preventDefault();
      }
      if (e.key === 'Enter') {
        submitCode();
      }
    });

    // 粘贴支持
    input.addEventListener('paste', (e) => {
      e.preventDefault();
      const paste = (e.clipboardData.getData('text') || '')
        .replace(/[^a-zA-Z0-9]/g, '')
        .toUpperCase();
      if (paste.length >= 1) {
        paste.split('').slice(0, 6).forEach((char, i) => {
          if (inputs[i]) inputs[i].value = char;
        });
        const lastFilled = Math.min(paste.length, 6) - 1;
        if (inputs[lastFilled]) inputs[lastFilled].focus();
        updateInputStyles();
        clearFeedback();
      }
    });
  });

  // 提交
  submitBtn.addEventListener('click', submitCode);

  // 自动聚焦
  setTimeout(() => inputs[0]?.focus(), 600);
}

function updateInputStyles() {
  document.querySelectorAll('.code-digit').forEach(input => {
    if (input.value) {
      input.classList.add('filled');
    } else {
      input.classList.remove('filled');
    }
  });
}

function getCode() {
  return Array.from(document.querySelectorAll('.code-digit'))
    .map(i => i.value)
    .join('')
    .toUpperCase();
}

function clearFeedback() {
  const fb = document.getElementById('codeFeedback');
  fb.textContent = '';
  fb.className = 'code-feedback';
  document.querySelectorAll('.code-digit').forEach(i => {
    i.classList.remove('error', 'success');
  });
}

// --- 提交验证 ---
function submitCode() {
  const inputs = document.querySelectorAll('.code-digit');
  const code = getCode();
  const feedback = document.getElementById('codeFeedback');
  const hintArea = document.getElementById('codeHintArea');
  attempts++;

  // 检查是否填满
  if (code.length < 6) {
    feedback.textContent = '请填满六位密码（字母 + 数字）';
    feedback.className = 'code-feedback';
    for (let i = 0; i < inputs.length; i++) {
      if (!inputs[i].value) { inputs[i].focus(); break; }
    }
    return;
  }

  // 验证
  if (code === CORRECT_CODE) {
    // 成功
    inputs.forEach(i => i.classList.add('success'));
    feedback.textContent = '✨ 密码正确！日记本打开了！';
    feedback.className = 'code-feedback success';

    if (typeof markLevelSolved === 'function') markLevelSolved(1);
    if (typeof spawnConfetti === 'function') spawnConfetti();

    setTimeout(showSuccess, 1000);
  } else {
    // 失败 — 根据查看的线索数量给出渐进式提示
    inputs.forEach(i => i.classList.add('error'));
    feedback.textContent = '密码错误，再仔细想想吧~';

    // 动态提示系统
    let hintText = '';
    if (viewedClues.size === 0) {
      hintText = '💡 先点击桌上的物品看看吧——每样东西都有线索';
    } else if (viewedClues.size === 1) {
      hintText = '💡 还有更多线索没发现呢！点击所有可以点的东西';
    } else if (viewedClues.size >= 2 && !viewedClues.has('hidden')) {
      hintText = '💡 桌面下方好像还有东西……凑近看看？';
    } else if (viewedClues.size >= 3) {
      if (!code.match(/^[A-Z]/)) {
        hintText = '💡 密码开头是字母，不是数字哦。想想「歌名」的前几个字母';
      } else if (code.includes('MAMA')) {
        hintText = '💡 前面方向对了！但后面的数字不太对，出道是哪一年？';
      } else if (code === 'MAMA20' || code === 'MAMA24') {
        hintText = '💡 非常接近了！再确认一下日记里提到的年份';
      } else if (/MAMA/.test(code)) {
        hintText = '💡 MAMA 对了！后面的数字是出道年份的后两位';
      } else {
        hintText = '💡 Mama的便签说了：「歌名 + 年份」。歌名是 Mama Said，但该取几个字母呢？看看歌词卡上的标记和隐藏线索';
      }
    }

    if (hintText && hintArea) {
      hintArea.innerHTML = `<p class="code-hint-text">${hintText}</p>`;
    }

    // 清除错误样式
    setTimeout(() => {
      inputs.forEach(i => i.classList.remove('error'));
    }, 600);

    // 重新聚焦
    setTimeout(() => {
      inputs[0].focus();
      inputs[0].select();
    }, 300);
  }
}

// --- 成功展示 ---
function showSuccess() {
  const overlay = document.getElementById('successOverlay');
  if (overlay) {
    overlay.classList.add('active');
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 暴露到全局
window.submitCode = submitCode;
