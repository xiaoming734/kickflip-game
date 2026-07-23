/* ============================================
   KickFlip 解密手账 — 游戏状态 & 主逻辑
   ============================================ */

// --- 关卡数据 ---
const LEVELS = [
  {
    id: 1,
    member: 'Kyehoon',
    memberKo: '계훈',
    memberCn: '李启训',
    song: 'Mama Said',
    album: 'Flip it, Kick it!',
    emoji: '🦊',
    color: '#ff6b35',
    stickerColor: 'var(--sticker-yellow)',
    desc: '启训的练习生日记被密码锁锁住了——桌上的歌词卡、日记残页和便签里藏着线索，但需要你动脑把它们拼起来。',
    path: 'levels/level1/index.html',
  },
  {
    id: 2,
    member: 'Donghwa',
    memberKo: '동화',
    memberCn: '李东花',
    song: 'Warriors',
    album: 'Flip it, Kick it!',
    emoji: '🐸',
    color: '#5cb8a5',
    stickerColor: 'var(--sticker-green)',
    desc: '东花留下的舞蹈路径图被打乱了——只有按照正确的顺序重新编排，才能找到勇士的密码。',
    path: 'levels/level2/index.html',
  },
  {
    id: 3,
    member: 'Juwang',
    memberKo: '주왕',
    memberCn: '张主汪',
    song: 'FREEZE',
    album: 'Kick Out, Flip Now!',
    emoji: '🐹',
    color: '#7ec8e3',
    stickerColor: 'var(--sticker-blue)',
    desc: '屏幕上的一切都被冻住了——需要用主汪的温度融化冰层，找到隐藏在冰面下的字母密码。',
    path: 'levels/level3/index.html',
  },
  {
    id: 4,
    member: 'Minje',
    memberKo: '민제',
    memberCn: '崔旻帝',
    song: 'My First Love Song',
    album: 'My First Flip',
    emoji: '🐺',
    color: '#e8919e',
    stickerColor: 'var(--sticker-pink)',
    desc: '旻帝写了一首情歌，但音符的顺序被弄乱了。只有还原正确的旋律，才能听到他想说的话。',
    path: 'levels/level4/index.html',
  },
  {
    id: 5,
    member: 'Keiju',
    memberKo: '케이주',
    memberCn: '冈本佳树',
    song: 'Eye-Poppin\'',
    album: 'My First Kick',
    emoji: '🐱',
    color: '#c4a1e0',
    stickerColor: 'var(--sticker-blue)',
    desc: 'Keiju 把密码藏在了黑暗的房间里——移动鼠标当作手电筒，在聚光灯下找出 6 个隐藏的字母。',
    path: 'levels/level5/index.html',
  },
  {
    id: 6,
    member: 'Donghyeon',
    memberKo: '동현',
    memberCn: '李东玹',
    song: 'See You on Tomorrow',
    album: 'Flip it, Kick it!',
    emoji: '🐰',
    color: '#ffb347',
    stickerColor: 'var(--sticker-yellow)',
    desc: '忙内东玹留下了一个关于"明天"的时间谜题——时钟的指针指向了不同的方向，哪个才是正确的"明天"？',
    path: 'levels/level6/index.html',
  },
];

const HIDDEN_LEVEL = {
  id: 'hidden',
  member: 'Amaru',
  memberKo: '아마루',
  memberCn: '満行亜丸',
  song: 'Secret Nightmare',
  album: 'My First Flip',
  emoji: '🐻',
  desc: 'Amaru 留给 Keesung 的秘密信息。',
  path: 'levels/hidden/index.html',
};

const TOTAL_LEVELS = LEVELS.length;
const STORAGE_KEY = 'kickflip_game_progress';

// --- 游戏状态 ---
function getProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { solved: [] };
    return JSON.parse(raw);
  } catch {
    return { solved: [] };
  }
}

function saveProgress(progress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

function isLevelSolved(levelId) {
  const progress = getProgress();
  return progress.solved.includes(levelId);
}

function markLevelSolved(levelId) {
  const progress = getProgress();
  if (!progress.solved.includes(levelId)) {
    progress.solved.push(levelId);
    saveProgress(progress);
  }
}

function getSolvedCount() {
  return getProgress().solved.filter(id => id !== 'hidden').length;
}

function isHiddenUnlocked() {
  return getProgress().solved.filter(id => id !== 'hidden').length >= TOTAL_LEVELS;
}

// --- 渲染关卡卡片 ---
function renderLevelCards() {
  const grid = document.getElementById('levelGrid');
  if (!grid) return;

  grid.innerHTML = LEVELS.map((level, index) => {
    const solved = isLevelSolved(level.id);
    const locked = !solved && !isLevelUnlockable(level.id);

    return `
      <div class="level-card ${solved ? 'solved' : ''} ${locked ? 'locked' : ''} fade-in-up"
           style="animation-delay: ${index * 0.08}s"
           data-level="${level.id}"
           onclick="handleLevelClick(${level.id})">
        <div class="card-sticker ${solved ? 'check-icon' : 'lock-icon'}">
          ${solved ? '✓' : '🔒'}
        </div>
        <span class="card-number">第${level.id}关</span>
        <span class="card-emoji">${level.emoji}</span>
        <span class="card-member-name">${level.memberKo}</span>
        <span class="card-member-name-en">${level.member} ${level.memberCn}</span>
      </div>
    `;
  }).join('');

}

// --- 判断关卡是否可解锁 ---
function isLevelUnlockable(levelId) {
  if (levelId === 1) return true; // 第1关始终可玩
  // 需要前一关已通过
  return isLevelSolved(levelId - 1);
}

// --- 点击关卡 ---
function handleLevelClick(levelId) {
  const level = LEVELS.find(l => l.id === levelId);
  if (!level) return;

  const solved = isLevelSolved(levelId);
  const unlockable = isLevelUnlockable(levelId);

  if (solved) {
    // 已完成 → 显示完成弹窗
    showModal({
      emoji: '🎉',
      title: `第 ${levelId} 关 · ${level.song}`,
      message: '你已经解开这个谜题啦！<br>要不要再回味一下？',
      btnText: '再次挑战',
      btnAction: () => {
        hideModal();
        goToLevel(level);
      },
    });
  } else if (unlockable) {
    // 可挑战 → 显示确认弹窗
    showModal({
      emoji: level.emoji,
      title: `第 ${levelId} 关 · ${level.song}`,
      message: level.desc,
      member: `${level.memberKo} (${level.member})`,
      btnText: '开始挑战 ✨',
      btnAction: () => {
        hideModal();
        goToLevel(level);
      },
    });
  } else {
    // 锁定 → 提示
    const prevLevel = LEVELS.find(l => l.id === levelId - 1);
    showModal({
      emoji: '🔒',
      title: '尚未解锁',
      message: `请先通过<strong>第 ${levelId - 1} 关</strong>${prevLevel ? `（${prevLevel.memberKo} · ${prevLevel.song}）` : ''}再来挑战吧！`,
      btnText: '知道了',
      btnAction: hideModal,
      locked: true,
    });
  }
}

// --- 处理隐藏关卡点击 ---
function handleHiddenClick() {
  if (!isHiddenUnlocked()) return;

  showModal({
    emoji: HIDDEN_LEVEL.emoji,
    title: '隐藏关卡',
    message: HIDDEN_LEVEL.desc,
    member: `${HIDDEN_LEVEL.memberKo} (${HIDDEN_LEVEL.member})`,
    btnText: '进入 🌙',
    btnAction: () => {
      hideModal();
      window.location.href = HIDDEN_LEVEL.path;
    },
  });
}

// --- 跳转关卡 ---
function goToLevel(level) {
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.3s ease';
  setTimeout(() => {
    window.location.href = level.path;
  }, 300);
}

// --- 弹窗逻辑 ---
function showModal({ emoji, title, message, member, btnText, btnAction, locked }) {
  const overlay = document.getElementById('modalOverlay');
  const content = document.getElementById('modalContent');
  const closeBtn = document.getElementById('modalClose');

  content.innerHTML = `
    <span class="modal-emoji">${emoji}</span>
    <h2>${title}</h2>
    ${member ? `<p style="color: var(--ink-lighter); font-size: 0.85rem; margin-top: -4px;">${member}</p>` : ''}
    <p>${message}</p>
    <button class="modal-btn ${locked ? 'locked-btn' : ''}" id="modalActionBtn">${btnText}</button>
  `;

  overlay.classList.add('active');

  // 绑定按钮
  const actionBtn = document.getElementById('modalActionBtn');
  actionBtn.addEventListener('click', btnAction);

  // 关闭按钮
  closeBtn.onclick = hideModal;
  overlay.onclick = (e) => {
    if (e.target === overlay) hideModal();
  };

  // ESC 关闭
  document.addEventListener('keydown', handleEsc);
}

function hideModal() {
  const overlay = document.getElementById('modalOverlay');
  overlay.classList.remove('active');
  document.removeEventListener('keydown', handleEsc);
}

function handleEsc(e) {
  if (e.key === 'Escape') hideModal();
}

// --- 更新进度 ---
function updateProgress() {
  const count = getSolvedCount();
  const solvedEl = document.getElementById('solvedCount');
  const fillEl = document.getElementById('progressFill');

  if (solvedEl) solvedEl.textContent = count;
  if (fillEl) fillEl.style.width = `${(count / TOTAL_LEVELS) * 100}%`;

  // 隐藏关卡状态
  const hiddenCard = document.getElementById('hiddenCard');
  if (hiddenCard && isHiddenUnlocked()) {
    hiddenCard.classList.add('unlocked');
    hiddenCard.onclick = handleHiddenClick;
    hiddenCard.querySelector('.hidden-hint').textContent = '点击进入 ✨';
  }
}

// --- 庆祝彩带 ---
function spawnConfetti() {
  const container = document.getElementById('confettiContainer');
  if (!container) return;

  const colors = ['#ff6b35', '#7ec8e3', '#5cb8a5', '#ffb347', '#e8919e', '#c4a1e0', '#ffd700'];
  const pieces = [];

  for (let i = 0; i < 60; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDuration = `${2 + Math.random() * 3}s`;
    piece.style.animationDelay = `${Math.random() * 0.8}s`;
    piece.style.width = `${6 + Math.random() * 10}px`;
    piece.style.height = `${6 + Math.random() * 10}px`;
    piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    container.appendChild(piece);
    pieces.push(piece);
  }

  // 动画结束后清理
  setTimeout(() => {
    pieces.forEach(p => p.remove());
  }, 4000);
}

// --- 初始化 ---
function init() {
  renderLevelCards();
  updateProgress();

  // 隐藏关卡点击
  const hiddenCard = document.getElementById('hiddenCard');
  if (hiddenCard) {
    hiddenCard.addEventListener('click', () => {
      if (isHiddenUnlocked()) {
        handleHiddenClick();
      }
    });
  }

  // 页面入场动画
  document.body.classList.add('page-transition');
}

// 启动
document.addEventListener('DOMContentLoaded', init);
