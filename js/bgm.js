/* ============================================
   KickFlip 解密手账 — BGM 音乐播放器
   使用方式：
     在页面中引入本脚本，然后调用：
     initBGM({ song: 'Mama Said', artist: 'KickFlip' })
   音频文件放在 /assets/audio/ 目录下，
   命名规则：歌曲名小写用连字符连接，如 mama-said.mp3
   如果音频文件不存在，播放器按钮会显示为禁用状态。
   ============================================ */

const BGM_CONFIG = {
  // 是否自动播放（需要用户先与页面交互一次）
  autoplay: false,
  // 默认音量 0.0 ~ 1.0
  volume: 0.35,
  // 音频文件基础路径
  audioBasePath: '../../assets/audio/',
};

// 全局音频实例
let bgmAudio = null;
let bgmPlayerEl = null;

/**
 * 初始化 BGM 播放器
 * @param {Object} options
 * @param {string} options.song - 歌曲名
 * @param {string} options.artist - 艺术家
 * @param {string} [options.audioSrc] - 自定义音频路径（可选）
 * @param {number} [options.volume] - 音量 0-1（可选，默认 0.35）
 */
function initBGM(options = {}) {
  const { song = '', artist = 'KickFlip', audioSrc, volume } = options;

  // 构建音频文件路径
  const src = audioSrc || buildAudioPath(song);

  // 创建播放器 DOM
  bgmPlayerEl = createPlayerDOM(song, artist);

  // 创建音频实例
  bgmAudio = new Audio();
  bgmAudio.src = src;
  bgmAudio.volume = volume ?? BGM_CONFIG.volume;
  bgmAudio.loop = true;
  bgmAudio.preload = 'metadata';

  // 监听音频错误（文件不存在等）
  bgmAudio.addEventListener('error', () => {
    console.warn(`BGM: 音频文件未找到 (${src})，播放器已禁用。请在 assets/audio/ 目录放置对应音频文件。`);
    if (bgmPlayerEl) {
      bgmPlayerEl.classList.add('bgm-disabled');
      const toggle = bgmPlayerEl.querySelector('.bgm-toggle');
      if (toggle) {
        toggle.title = '音频文件未找到';
        toggle.style.opacity = '0.4';
        toggle.style.cursor = 'not-allowed';
        toggle.onclick = null;
      }
      const tooltip = bgmPlayerEl.querySelector('.bgm-tooltip-song');
      if (tooltip) {
        tooltip.textContent = '🎵 未找到音频';
      }
    }
  });

  // 音频可以播放时
  bgmAudio.addEventListener('canplay', () => {
    if (bgmPlayerEl) {
      const toggle = bgmPlayerEl.querySelector('.bgm-toggle');
      if (toggle) {
        toggle.title = `播放 ${song} - ${artist}`;
      }
    }
  });

  // 绑定事件
  bindPlayerEvents();
}

/**
 * 根据歌曲名构建音频文件路径
 */
function buildAudioPath(songName) {
  const slug = songName
    .toLowerCase()
    .replace(/['']/g, '')
    .replace(/[^a-z0-9가-힯]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${BGM_CONFIG.audioBasePath}${slug}.mp3`;
}

/**
 * 创建播放器 DOM
 */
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

/**
 * 绑定播放器交互
 */
function bindPlayerEvents() {
  if (!bgmPlayerEl || !bgmAudio) return;

  const toggle = bgmPlayerEl.querySelector('.bgm-toggle');
  const icon = bgmPlayerEl.querySelector('.bgm-icon');
  if (!toggle || !icon) return;

  // 首次用户交互后允许播放
  let userInteracted = false;

  const playBGM = () => {
    if (!bgmAudio || bgmAudio.readyState === 0) return;

    bgmAudio.play().then(() => {
      toggle.classList.add('playing');
      icon.textContent = '🎶';
      toggle.title = '暂停音乐';
    }).catch(err => {
      console.log('BGM: 播放被浏览器阻止，等待用户交互。', err.message);
    });
  };

  const pauseBGM = () => {
    if (!bgmAudio) return;
    bgmAudio.pause();
    toggle.classList.remove('playing');
    icon.textContent = '🎵';
    toggle.title = '播放音乐';
  };

  // 点击切换
  toggle.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!bgmAudio || bgmAudio.error || bgmAudio.readyState === 0) return;

    if (bgmAudio.paused) {
      playBGM();
    } else {
      pauseBGM();
    }
  });

  // 全局首次交互后自动播放（如果设置了 autoplay）
  if (BGM_CONFIG.autoplay) {
    const autoPlayHandler = () => {
      if (!userInteracted && bgmAudio && bgmAudio.paused && bgmAudio.readyState > 0) {
        userInteracted = true;
        playBGM();
        document.removeEventListener('click', autoPlayHandler);
        document.removeEventListener('touchstart', autoPlayHandler);
        document.removeEventListener('keydown', autoPlayHandler);
      }
    };
    document.addEventListener('click', autoPlayHandler);
    document.addEventListener('touchstart', autoPlayHandler);
    document.addEventListener('keydown', autoPlayHandler);
  }
}

/**
 * 设置音量
 */
function setBGMVolume(vol) {
  if (bgmAudio) {
    bgmAudio.volume = Math.max(0, Math.min(1, vol));
  }
}

/**
 * 销毁播放器
 */
function destroyBGM() {
  if (bgmAudio) {
    bgmAudio.pause();
    bgmAudio.src = '';
    bgmAudio = null;
  }
  if (bgmPlayerEl) {
    bgmPlayerEl.remove();
    bgmPlayerEl = null;
  }
}

// 暴露 API
window.initBGM = initBGM;
window.setBGMVolume = setBGMVolume;
window.destroyBGM = destroyBGM;
