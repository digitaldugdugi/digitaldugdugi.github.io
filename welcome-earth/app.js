/* Scroll-led video and content choreography for welearthcome. */
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const chapters = [
  {
    at: 0,
    year: '1924', count: '01', kicker: 'ONE SMALL, BLUE WORLD',
    title: 'Before the<br><em>great acceleration.</em>',
    body: 'The planet held just under two billion people. Its systems looked inexhaustible. They never were.',
    source: 'UN Population Prospects',
    url: 'https://www.un.org/sustainabledevelopment/blog/2024/07/press-release-wpp2024/',
    media: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=1200&q=85',
    alt: 'Earth seen from the edge of space', mediaType: 'ARCHIVE / 1924',
    statLabel: 'PEOPLE, C. 1924', statValue: '~2B',
    note: 'The scale of our choices was beginning to change.', read: 'EXPLORE THE DATA'
  },
  {
    at: .17,
    year: '1958', count: '02', kicker: 'A SIGNAL IN THE AIR',
    title: 'The curve<br><em>begins to rise.</em>',
    body: 'The Keeling Curve begins its continuous watch of atmospheric CO₂ at Mauna Loa: 315 parts per million.',
    source: 'NOAA: the Keeling Curve',
    url: 'https://prod-01-asg-www-climate.woc.noaa.gov/news-features/understanding-climate/climate-change-atmospheric-carbon-dioxide',
    mediaType: 'OBSERVATION / LIVE FRAME', mediaVideo: true,
    statLabel: 'CO₂ AT MAUNA LOA', statValue: '315 ppm',
    note: 'One measurement made the invisible trend impossible to ignore.', read: 'VIEW THE KEELING CURVE'
  },
  {
    at: .34,
    year: '1972', count: '03', kicker: 'A NEW PERSPECTIVE',
    title: 'We saw our home<br><em>from far away.</em>',
    body: 'The first UN environment conference named a shared truth: one atmosphere, one ocean, deeply connected futures.',
    source: 'UN Stockholm Conference',
    url: 'https://www.un.org/en/conferences/environment/stockholm1972',
    media: 'https://images.unsplash.com/photo-1444703686981-a3abbc4d4fe3?auto=format&fit=crop&w=1200&q=85',
    alt: 'A star field in deep space', mediaType: 'PERSPECTIVE / 1972',
    statLabel: 'COUNTRIES PRESENT', statValue: '113',
    note: 'For the first time, environmental action was named a shared global concern.', read: 'READ THE STOCKHOLM STORY'
  },
  {
    at: .51,
    year: '1987', count: '04', kicker: 'ACTION CAN WORK',
    title: 'The world made<br><em>a promise.</em>',
    body: 'The Montreal Protocol set a global phase-out of ozone-depleting substances — a reminder that cooperation delivers.',
    source: 'UNEP: Montreal Protocol',
    url: 'https://www.unep.org/ozonaction/who-we-are/about-montreal-protocol',
    media: 'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1200&q=85',
    alt: 'Sunlight passing through green leaves', mediaType: 'REPAIR / 1987',
    statLabel: 'PARTIES TODAY', statValue: '198',
    note: 'A global agreement became proof that a damaged system can recover.', read: 'SEE THE MONTREAL PROTOCOL'
  },
  {
    at: .68,
    year: '2000', count: '05', kicker: 'THE PACE QUICKENS',
    title: 'Six billion lives.<br><em>One biosphere.</em>',
    body: 'At the turn of the millennium, our population reached six billion. The scale of our choices became planetary.',
    source: 'UN Population Prospects',
    url: 'https://www.un.org/sustainabledevelopment/blog/2024/07/press-release-wpp2024/',
    media: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1200&q=85',
    alt: 'City skyline at dusk', mediaType: 'THE GREAT ACCELERATION / 2000',
    statLabel: 'GLOBAL POPULATION', statValue: '6.1B',
    note: 'Human activity was now visible at a planetary scale.', read: 'EXPLORE POPULATION DATA'
  },
  {
    at: .85,
    year: '2024', count: '06', kicker: 'THE MOMENT IS NOW',
    title: 'A future worth<br><em>showing up for.</em>',
    body: 'Global average CO₂ reached a record 422.8 ppm. Yet every action, alliance and small repair shifts what comes next.',
    source: 'NOAA Global Monitoring',
    url: 'https://prod-01-asg-www-climate.woc.noaa.gov/news-features/understanding-climate/climate-change-atmospheric-carbon-dioxide',
    mediaType: 'OUR SHARED FRAME / 2024', mediaVideo: true,
    statLabel: 'GLOBAL CO₂', statValue: '422.8 ppm',
    note: 'The direction is not fixed. The next chapter is still being written.', read: 'EXPLORE NOAA MONITORING'
  }
];

const story = $('#story');
const worldFilm = $('#world-film');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let duration = 0;
let targetTime = 0;
let activeChapter = -1;
let scrubStarted = false;

function setChapter(index) {
  if (index === activeChapter) return;
  activeChapter = index;
  const chapter = chapters[index];
  $('#story-year').textContent = chapter.year;
  $('#story-count').textContent = chapter.count;
  $('#story-kicker').textContent = chapter.kicker;
  $('#story-title').innerHTML = chapter.title;
  $('#story-body').textContent = chapter.body;
  const source = $('#story-source');
  source.href = chapter.url;
  source.innerHTML = `${chapter.source} <span>↗</span>`;
  const image = $('#timeline-image');
  const video = $('#timeline-video');
  $('#timeline-media-label').textContent = chapter.mediaType;
  $('#timeline-stat-label').textContent = chapter.statLabel;
  $('#timeline-stat-value').textContent = chapter.statValue;
  $('#timeline-note').textContent = chapter.note;
  $('#timeline-read-label').textContent = chapter.read;
  $('#timeline-read').href = chapter.url;
  if (chapter.mediaVideo) {
    image.hidden = true;
    video.hidden = false;
    video.play().catch(() => {});
  } else {
    image.src = chapter.media;
    image.alt = chapter.alt;
    image.hidden = false;
    video.hidden = true;
    video.pause();
  }
  const media = $('#timeline-media');
  media.classList.remove('is-changing');
  requestAnimationFrame(() => media.classList.add('is-changing'));
  $$('.timeline li').forEach((item, itemIndex) => item.classList.toggle('is-active', itemIndex === index));
  $$('.nav-item').forEach((item, itemIndex) => item.classList.toggle('is-active', itemIndex === Math.min(index, 3)));
}

function updateScrollState() {
  const rect = story.getBoundingClientRect();
  const scrollable = story.offsetHeight - window.innerHeight;
  const progress = Math.max(0, Math.min(1, -rect.top / scrollable));
  const documentScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const movieProgress = Math.max(0, Math.min(1, window.scrollY / documentScroll));
  targetTime = duration ? duration * (.012 + movieProgress * .975) : 0;
  document.documentElement.style.setProperty('--progress', progress);
  const index = chapters.reduce((current, chapter, chapterIndex) => progress >= chapter.at ? chapterIndex : current, 0);
  setChapter(index);
  $('#scroll-state').textContent = progress > .01 ? `ORBIT POSITION ${String(Math.round(progress * 100)).padStart(2, '0')}°` : 'SCROLL TO EXPLORE';
}

function scrubVideo() {
  if (duration && !reduceMotion) {
    const difference = targetTime - worldFilm.currentTime;
    if (Math.abs(difference) > .012) {
      worldFilm.currentTime += difference * .13;
    }
  }
  requestAnimationFrame(scrubVideo);
}

function startVideoScrub() {
  if (scrubStarted) return;
  scrubStarted = true;
  duration = worldFilm.duration || 0;
  worldFilm.pause();
  updateScrollState();
  requestAnimationFrame(scrubVideo);
}

worldFilm.addEventListener('loadedmetadata', startVideoScrub, { once: true });
if (worldFilm.readyState >= 1) startVideoScrub();
worldFilm.addEventListener('error', () => {
  $('#scroll-state').textContent = 'EARTH VIEW UNAVAILABLE';
});

window.addEventListener('scroll', updateScrollState, { passive: true });
window.addEventListener('resize', updateScrollState);
updateScrollState();
setChapter(0);

function goToStoryPosition(progress) {
  const available = story.offsetHeight - window.innerHeight;
  const destination = story.offsetTop + available * Math.max(0, Math.min(1, Number(progress)));
  window.scrollTo({ top: destination, behavior: reduceMotion ? 'auto' : 'smooth' });
}

$$('[data-jump]').forEach((control) => {
  control.addEventListener('click', () => goToStoryPosition(control.dataset.jump));
});

$$('.timeline li button').forEach((button) => {
  button.addEventListener('click', () => goToStoryPosition(button.closest('li').dataset.jump));
});

const feedRail = $('#community-feed');
$$('[data-carousel]').forEach((button) => {
  button.addEventListener('click', () => {
    const direction = button.dataset.carousel === 'next' ? 1 : -1;
    feedRail.scrollBy({ left: direction * Math.min(feedRail.clientWidth * .74, 390), behavior: reduceMotion ? 'auto' : 'smooth' });
  });
});

const chatForm = $('#community-chat');
chatForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const input = $('#community-message');
  const feedback = $('.chat-feedback');
  if (!input.value.trim()) {
    feedback.textContent = 'Write a thought first.';
    return;
  }
  feedback.textContent = 'Your note is ready to share with the community.';
  input.value = '';
  window.setTimeout(() => { feedback.textContent = ''; }, 3600);
});

// Fallback icon treatment if the CDN is delayed or unavailable.
if (window.lucide) window.lucide.createIcons({ attrs: { 'stroke-width': 1.6 } });

// Keep the cards tactile without making the layout depend on the effect.
$$('[data-tilt]').forEach((card) => {
  card.addEventListener('pointermove', (event) => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const box = card.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - .5;
    const y = (event.clientY - box.top) / box.height - .5;
    card.style.transform = `perspective(600px) rotateX(${y * -3}deg) rotateY(${x * 3}deg) translate(-3px, -3px)`;
  });
  card.addEventListener('pointerleave', () => { card.style.transform = ''; });
});
