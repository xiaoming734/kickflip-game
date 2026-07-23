/* ============================================
   KickFlip 解密手账 — BGM 八音盒播放器
   使用 Web Audio API 生成简单旋律，无需音频文件
   每首歌有不同的音符序列，像八音盒一样循环播放
   ============================================ */

// 音符频率表 (Hz) — C4 到 C6
const NOTES = {
  'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23,
  'G4': 392.00, 'A4': 440.00, 'B4': 493.88,
  'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'F5': 698.46,
  'G5': 783.99, 'A5': 880.00,
};

// 每首歌的旋律（音符名 + 持续时间秒）
const MELODIES = {
  'Mama Said': {
    notes: ['C4','E4','G4','C5','G4','E4','C4','D4','E4','G4','E4','D4','C4'],
    tempo: 0.35,
    mood: 'warm',
  },
  'Warriors': {
    notes: ['E4','G4','A4','C5','A4','G4','E4','D4','E4','G4','E4','D4'],
    tempo: 0.28,
    mood: 'strong',
  },
  'FREEZE': {
    notes: ['E5','D5','E5','F5','E5','D5','C5','D5','E5','D5','C5','A4'],
    tempo: 0.40,
    mood: 'cool',
  },
  'My First Love Song': {
    notes: ['C4','E4','G4','C5','E5','C5','G4','E4','G4','C5','G4','E4','C4'],
    tempo: 0.38,
    mood: 'romantic',
  },
  "Eye-Poppin'": {
    notes: ['A4','C5','E5','G5','E5','C5','A4','G4','A4','C5','A4','G4'],
    tempo: 0.25,
    mood: 'edgy',
  },
  'See You on Tomorrow': {
    notes: ['G4','C5','E5','D5','C5','G4','A4','C5','G4','E4','G4','C5'],
    tempo: 0.42,
    mood: 'hopeful',
  },
  'Secret Nightmare': {
    notes: ['A4','E4','C5','D5','E5','C5','A4','E4','D5','C5','A4','G4'],
    tempo: 0.45,
    mood: 'mysterious',
  },
};

// 默认旋律（未知歌曲时使用）
const DEFAULT_MELODY = MELODIES['Mama Said'];

let audioCtx = null;
let isPlaying = false;
let currentTimeout = null;
let currentNoteIndex = 0;
let currentMelody = null;
let bgmPlayerEl = null;
let gainNode = null;
let userInteracted = false;

/**
 * 初始化 BGM 播放器
 */
function initBGM(options = {}) {
  const { song = 'Mama Said', artist = 'KickFlip' } = options;

  currentMelody = MELODIES[song] || DEFAULT_MELODY;
  if (!currentMelody) currentMelody = DEFAULT_MELODY;

  bgmPlayerEl = createPlayerDOM(song, artist);
  bindPlayerEvents();
}

function createPlayerDOM(song, artist) {
  const player = document.createElement('div');
  player.className = 'bgm-player';
  player.innerHTML = `
    <button class="bgm-toggle" title="点击播放 ${song}" aria-label="播放背景音乐">
      <span class="bgm-icon">🎵</span>
    </button>
    <div class="bgm-tooltip">
      <span class="bgm-tooltip-song">${song}</span>
      <span class="bgm-tooltip-artist"> — ${artist}</span>
    </div>
  `;
  document.body.appendChild(player);
  return player;
}

function bindPlayerEvents() {
  if (!bgmPlayerEl) return;

  const toggle = bgmPlayerEl.querySelector('.bgm-toggle');
  const icon = bgmPlayerEl.querySelector('.bgm-icon');
  if (!toggle || !icon) return;

  toggle.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    userInteracted = true;

    if (isPlaying) {
      stopMelody();
    } else {
      startMelody();
    }
  });

  // 任何页面点击都标记为用户已交互（解除音频限制）
  document.addEventListener('click', () => { userInteracted = true; }, { once: true });
  document.addEventListener('touchstart', () => { userInteracted = true; }, { once: true });
}

// --- 启动音频上下文 ---
function ensureAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    gainNode = audioCtx.createGain();
    gainNode.connect(audioCtx.destination);
    gainNode.gain.value = 0.15; // 轻柔音量
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

// --- 播放旋律 ---
function startMelody() {
  if (!userInteracted) {
    // 还没交互，尝试播放但可能被阻止
    console.log('BGM: 等待用户交互...');
  }

  ensureAudioContext();
  if (!audioCtx || !gainNode) return;

  isPlaying = true;
  currentNoteIndex = 0;

  updateUI(true);
  playNextNote();
}

function playNextNote() {
  if (!isPlaying || !currentMelody) return;

  const notes = currentMelody.notes;
  if (currentNoteIndex >= notes.length) {
    currentNoteIndex = 0;
  }

  const noteName = notes[currentNoteIndex];
  const freq = NOTES[noteName];
  const duration = currentMelody.tempo;

  if (freq && audioCtx && gainNode) {
    // 创建振荡器
    const osc = audioCtx.createOscillator();
    const noteGain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.value = freq;

    // 柔和的音量包络（ADSR 简化版）
    const now = audioCtx.currentTime;
    noteGain.gain.setValueAtTime(0, now);
    noteGain.gain.linearRampToValueAtTime(0.7, now + 0.05);  // attack
    noteGain.gain.linearRampToValueAtTime(0.4, now + duration * 0.7); // sustain
    noteGain.gain.linearRampToValueAtTime(0, now + duration * 0.95); // release

    osc.connect(noteGain);
    noteGain.connect(gainNode);

    osc.start(now);
    osc.stop(now + duration);

    // 添加泛音（让声音更丰富）
    const harmonic = audioCtx.createOscillator();
    const harmonicGain = audioCtx.createGain();
    harmonic.type = 'sine';
    harmonic.frequency.value = freq * 2; // 高八度泛音
    harmonicGain.gain.setValueAtTime(0, now);
    harmonicGain.gain.linearRampToValueAtTime(0.15, now + 0.03);
    harmonicGain.gain.linearRampToValueAtTime(0, now + duration * 0.9);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(gainNode);
    harmonic.start(now);
    harmonic.stop(now + duration);
  }

  currentNoteIndex++;

  // 下一音符
  const gap = currentMelody.tempo * 1000;
  currentTimeout = setTimeout(playNextNote, gap);
}

function stopMelody() {
  isPlaying = false;
  if (currentTimeout) {
    clearTimeout(currentTimeout);
    currentTimeout = null;
  }
  updateUI(false);
}

function updateUI(playing) {
  if (!bgmPlayerEl) return;
  const toggle = bgmPlayerEl.querySelector('.bgm-toggle');
  const icon = bgmPlayerEl.querySelector('.bgm-icon');
  if (!toggle || !icon) return;

  if (playing) {
    toggle.classList.add('playing');
    icon.textContent = '🎶';
    toggle.title = '暂停音乐';
  } else {
    toggle.classList.remove('playing');
    icon.textContent = '🎵';
    toggle.title = '播放音乐';
  }
}

/**
 * 销毁播放器
 */
function destroyBGM() {
  stopMelody();
  if (audioCtx) {
    audioCtx.close().catch(() => {});
    audioCtx = null;
    gainNode = null;
  }
  if (bgmPlayerEl) {
    bgmPlayerEl.remove();
    bgmPlayerEl = null;
  }
}

// 暴露 API
window.initBGM = initBGM;
window.destroyBGM = destroyBGM;
