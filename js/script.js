const $ = s => document.querySelector(s);

const tracks = [
  { title: 'أنا لما صاحبت اخترت اللي يكبرني', artist: 'الأغنية 1 من 4', src: 'assets/music/track-01.mp3' },
  { title: 'بين بلاد وبلاد ومشينا في الصح', artist: 'الأغنية 2 من 4', src: 'assets/music/track-02.mp3' },
  { title: 'احنا اخوات وعزوة', artist: 'الأغنية 3 من 4', src: 'assets/music/track-03.mp3' },
  { title: 'ماعرفش مين كداب قالك مفيش صحاب', artist: 'الأغنية 4 من 4', src: 'assets/music/track-04.mp3' }
];

const photos = [
  ['room-together.webp', 'قعدة هادية وضحكة من القلب'],
  ['football-night.webp', 'فرحة الماتش لما نكون سوا'],
  ['city-walk.webp', 'مشوار طويل وصحبة أحلى'],
  ['tea-cafe.webp', 'كوباية شاي وحكاوي ملهاش آخر'],
  ['beach-sunset.webp', 'قدام البحر والدنيا رايقة'],
  ['rooftop-lights.webp', 'السند وقت ما الدنيا تسكت'],
  ['campfire.webp', 'لمة ليل وذكريات'],
  ['gaming-room.webp', 'منافسة وضحك من القلب'],
  ['sunset-overlook.webp', 'مع بعض مهما الطريق يطول']
];

const messages = {
  brother: 'يا أخويا، أنت مش مجرد شخص من عيلتي، أنت السند والضهر والنعمة اللي بحمد ربنا عليها. مهما الأيام اتغيرت، هتفضل أخويا وحبيبي وأقرب الناس لقلبي. ربنا يحفظك ليا ويديم الأخوة بينا. ❤️',
  friend: 'يا صاحبي، الجدعنة مش كلام بيتقال؛ الجدعنة مواقف بتبان وقت الشدة. أنت من الناس اللي وجودها في الحياة أمان، والعِشرة معاها مكسب كبير. ربنا يديمك أخ وصاحب وسند، وما يحرمنيش من ضحكتك. ❤️'
};

/* =========================================================
   إدارة المظهر (فاتح أبيض وأزرق / داكن أسود وأحمر)
   ========================================================= */
const htmlEl = document.documentElement;
const themeToggle = $('#themeToggle');
const themeIcon = $('#themeIcon');
const themeLabel = $('#themeLabel');
const metaTheme = $('#metaThemeColor');

function applyTheme(theme) {
  htmlEl.setAttribute('data-theme', theme);
  localStorage.setItem('brothers_theme', theme);
  if (theme === 'dark') {
    themeIcon.textContent = '☀️';
    themeLabel.textContent = 'فاتح';
    if (metaTheme) metaTheme.setAttribute('content', '#070709');
  } else {
    themeIcon.textContent = '🌙';
    themeLabel.textContent = 'داكن';
    if (metaTheme) metaTheme.setAttribute('content', '#F4F9FF');
  }
}

const savedTheme = localStorage.getItem('brothers_theme') || 'light';
applyTheme(savedTheme);

themeToggle.addEventListener('click', () => {
  const current = htmlEl.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

/* =========================================================
   قفل الموقع حتى الضغط على «ابدأ الحكاية»
   ========================================================= */
let storyStarted = false;
window.scrollTo(0, 0);

function unlockStory() {
  if (!storyStarted) {
    storyStarted = true;
    document.body.classList.remove('locked');
    const storyContent = $('#storyContent');
    const footer = $('#siteFooter');
    const player = $('#floatingPlayer');
    const hint = $('#scrollHint');

    storyContent.hidden = false;
    storyContent.classList.add('revealed');
    footer.hidden = false;
    player.hidden = false;
    if (hint) hint.innerHTML = 'انزل واكتشف الحكاية <b>↓</b>';
  }
  setTimeout(() => {
    document.querySelector('#story').scrollIntoView({ behavior: 'smooth' });
  }, 60);
  playTrack(0);
}

$('#start').addEventListener('click', unlockStory);

/* =========================================================
   مشغل الصوت العائم
   ========================================================= */
const audio = $('#audioPlayer');
let index = 0, shuffle = false, repeat = false, seeking = false;

function renderFloatChips() {
  const wrap = $('#floatTrackChips');
  if (!wrap) return;
  wrap.innerHTML = '';
  tracks.forEach((_, i) => {
    const btn = document.createElement('button');
    btn.className = 'float-chip' + (i === index ? ' active' : '');
    btn.textContent = `0${i + 1}`;
    btn.title = tracks[i].title;
    btn.onclick = () => playTrack(i);
    wrap.append(btn);
  });
}

function updateTrackUI() {
  $('#floatTrackTitle').textContent = tracks[index].title;
  $('#floatTrackArtist').textContent = tracks[index].artist;
  renderFloatChips();
}

function fmt(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function syncProgress() {
  const d = audio.duration || 0;
  const pos = d ? Math.round((audio.currentTime / d) * 1000) : 0;
  if (!seeking) {
    $('#floatSeek').value = pos;
  }
  $('#floatCurrent').textContent = fmt(audio.currentTime);
  $('#floatDuration').textContent = fmt(d);
}

function playTrack(i) {
  index = (i + tracks.length) % tracks.length;
  updateTrackUI();
  audio.src = tracks[index].src;
  audio.load();
  syncProgress();
  audio.play().catch(() => {});
}

function advance() {
  if (repeat) {
    audio.currentTime = 0;
    audio.play().catch(() => {});
    return;
  }
  let n;
  if (shuffle) {
    do {
      n = Math.floor(Math.random() * tracks.length);
    } while (tracks.length > 1 && n === index);
  } else {
    n = (index + 1) % tracks.length;
  }
  playTrack(n);
}

audio.addEventListener('loadedmetadata', syncProgress);
audio.addEventListener('timeupdate', syncProgress);
audio.addEventListener('ended', advance);

audio.addEventListener('play', () => {
  $('#floatPlay').textContent = 'Ⅱ';
  $('#floatEqualizer').classList.add('playing');
});

audio.addEventListener('pause', () => {
  if (!audio.ended) {
    $('#floatPlay').textContent = '▶';
    $('#floatEqualizer').classList.remove('playing');
  }
});

$('#floatPlay').onclick = () => {
  if (!audio.src) {
    playTrack(index);
    return;
  }
  if (audio.paused) audio.play().catch(() => {});
  else audio.pause();
};

$('#floatNext').onclick = () => {
  repeat = false;
  $('#floatRepeat').classList.remove('active');
  advance();
};

$('#floatPrev').onclick = () => {
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }
  repeat = false;
  $('#floatRepeat').classList.remove('active');
  playTrack((index - 1 + tracks.length) % tracks.length);
};

$('#floatShuffle').onclick = () => {
  shuffle = !shuffle;
  $('#floatShuffle').classList.toggle('active', shuffle);
};

$('#floatRepeat').onclick = () => {
  repeat = !repeat;
  $('#floatRepeat').classList.toggle('active', repeat);
};

$('#floatSeek').addEventListener('input', () => {
  const d = audio.duration || 0;
  const val = Number($('#floatSeek').value);
  if (d) {
    seeking = true;
    $('#floatCurrent').textContent = fmt(d * val / 1000);
  }
});

$('#floatSeek').addEventListener('change', () => {
  const d = audio.duration || 0;
  if (d) audio.currentTime = d * (Number($('#floatSeek').value) / 1000);
  seeking = false;
  syncProgress();
});

$('#floatCollapse').onclick = () => {
  const w = $('#floatingPlayer');
  w.classList.toggle('collapsed');
  $('#floatCollapse').textContent = w.classList.contains('collapsed') ? '+' : '−';
};

updateTrackUI();

/* =========================================================
   معرض الصور والـ Lightbox
   ========================================================= */
const grid = $('#galleryGrid');
photos.forEach(([file, caption], i) => {
  const f = document.createElement('figure');
  f.className = 'photo';
  const im = document.createElement('img');
  im.src = 'assets/images/' + file;
  im.alt = caption;
  im.loading = 'lazy';
  const cap = document.createElement('figcaption');
  cap.textContent = caption;
  f.append(im, cap);
  f.onclick = () => openLightbox(i);
  grid.append(f);
});

let lightIndex = 0;
function openLightbox(i) {
  lightIndex = i;
  $('#lightImage').src = 'assets/images/' + photos[i][0];
  $('#lightCaption').textContent = photos[i][1];
  $('#lightbox').hidden = false;
}
function moveLight(d) {
  lightIndex = (lightIndex + d + photos.length) % photos.length;
  $('#lightImage').src = 'assets/images/' + photos[lightIndex][0];
  $('#lightCaption').textContent = photos[lightIndex][1];
}
$('#lightClose').onclick = () => $('#lightbox').hidden = true;
$('#lightPrev').onclick = () => moveLight(-1);
$('#lightNext').onclick = () => moveLight(1);
$('#lightbox').onclick = e => {
  if (e.target.id === 'lightbox') $('#lightbox').hidden = true;
};

/* =========================================================
   نوافذ الرسائل وصندوق الهدية
   ========================================================= */
$('[data-message="brother"]').onclick = () => showMessage('brother');
$('[data-message="friend"]').onclick = () => showMessage('friend');
function showMessage(k) {
  $('#modalText').textContent = messages[k];
  $('#modal').hidden = false;
}
$('#closeModal').onclick = () => $('#modal').hidden = true;
$('#modal').onclick = e => {
  if (e.target.id === 'modal') $('#modal').hidden = true;
};

$('#giftBox').onclick = () => {
  const box = $('#giftBox');
  const msg = $('#finalMessage');
  if (!box.classList.contains('open')) {
    box.classList.add('open');
    $('#giftHint').textContent = 'كل سنة وإحنا أخوات وصحاب وسند لبعض ❤️';
    msg.hidden = false;
    setTimeout(() => {
      msg.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 200);
  }
};
