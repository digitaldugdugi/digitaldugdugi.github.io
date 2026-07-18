(() => {
  const FRAME_COUNT = 150;
  const framePath = (i) => `frames/frame_${String(i + 1).padStart(3, "0")}.webp`;

  const canvas = document.getElementById("seq");
  const ctx = canvas.getContext("2d");
  const scrub = document.getElementById("scrub");
  const loader = document.getElementById("loader");
  const loaderFill = document.getElementById("loaderFill");
  const loaderPct = document.getElementById("loaderPct");
  const overlays = [...document.querySelectorAll(".overlay")];

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.matchMedia("(max-width: 860px)");

  /* ================= Fixed corner elements ================= */

  function scrollToP(p) {
    const total = scrub.offsetHeight - window.innerHeight;
    window.scrollTo({ top: p * total, behavior: reduceMotion ? "auto" : "smooth" });
  }

  const logoBtn = document.getElementById("logoBtn");
  const grabCta = document.getElementById("grabCta");
  const customizeCta = document.getElementById("customizeCta");
  const clanDock = document.getElementById("clanDock");
  const clanClose = document.getElementById("clanClose");
  let clanClosed = false;

  logoBtn.addEventListener("click", (e) => { e.preventDefault(); scrollToP(0); });
  grabCta.addEventListener("click", () => scrollToP(0.96));
  customizeCta.addEventListener("click", () => scrollToP(0.34));
  document.getElementById("clanThumb").addEventListener("click", () => scrollToP(0.66));
  document.getElementById("clanJoin").addEventListener("click", () => scrollToP(0.66));
  clanClose.addEventListener("click", () => {
    clanClosed = true;
    clanDock.classList.add("fx-hidden");
  });

  /* Hide each corner CTA while its own section is on screen
     (and bottom corners on mobile whenever a section panel needs the space) */
  function updateCorners(p) {
    const inFeatures = p >= 0.18 && p <= 0.48;
    const inCommunity = p >= 0.55 && p <= 0.78;
    const inGrab = p >= 0.86;
    const mobileBusy = isMobile.matches && p > 0.15;

    grabCta.classList.toggle("fx-hidden", inGrab);
    customizeCta.classList.toggle("fx-hidden", inFeatures || mobileBusy);
    clanDock.classList.toggle("fx-hidden", clanClosed || inCommunity || mobileBusy);
  }

  /* ================= Feature markers ================= */
  const markers = [...document.querySelectorAll(".marker")];
  markers.forEach((m) => {
    m.querySelector(".dot").addEventListener("click", (e) => {
      e.stopPropagation();
      const wasOpen = m.classList.contains("open");
      markers.forEach((x) => x.classList.remove("open"));
      if (!wasOpen) m.classList.add("open");
    });
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".marker")) markers.forEach((x) => x.classList.remove("open"));
  });

  /* ================= Themes — watch mood + whole-site skin ================= */
  const themeTrack = document.getElementById("themeTrack");
  const themeTabs = [...document.getElementById("themeTabs").querySelectorAll("button")];
  const THEMES = [
    { id: "arctic", filter: "none" },
    { id: "forest", filter: "hue-rotate(48deg) saturate(0.72)" },
    { id: "ocean", filter: "hue-rotate(-150deg) saturate(0.85) brightness(0.95)" },
  ];
  let activeTheme = 0;
  let themeTimer = null;
  let themePausedUntil = 0;
  let featuresVisible = false;

  function setTheme(i, fromUser) {
    activeTheme = (i + THEMES.length) % THEMES.length;
    themeTrack.style.transform = `translateX(-${activeTheme * 100}%)`;
    themeTabs.forEach((t, j) => t.setAttribute("aria-selected", String(j === activeTheme)));
    canvas.style.filter = THEMES[activeTheme].filter;
    document.documentElement.dataset.theme = THEMES[activeTheme].id;
    if (fromUser) themePausedUntil = Date.now() + 9000;
  }
  themeTabs.forEach((t, i) => t.addEventListener("click", () => setTheme(i, true)));

  if (!reduceMotion) {
    themeTimer = setInterval(() => {
      if (!featuresVisible || Date.now() < themePausedUntil) return;
      setTheme(activeTheme + 1, false);
    }, 4200);
  }

  /* ================= Accordion (one open at a time) ================= */
  const accItems = [...document.querySelectorAll(".acc-item")];
  function openAcc(item) {
    accItems.forEach((it) => {
      const body = it.querySelector(".acc-body");
      const head = it.querySelector(".acc-head");
      const open = it === item;
      it.classList.toggle("is-open", open);
      head.setAttribute("aria-expanded", String(open));
      body.style.maxHeight = open ? body.scrollHeight + "px" : "0px";
    });
  }
  accItems.forEach((it) => {
    it.querySelector(".acc-head").addEventListener("click", () => {
      openAcc(it.classList.contains("is-open") ? null : it);
    });
  });
  openAcc(accItems[0]);

  /* ================= Community video ================= */
  const clanVideo = document.getElementById("clanVideo");
  const clanPlay = document.getElementById("clanPlay");
  const videoFrame = clanVideo.closest(".video-frame");
  function toggleClan() {
    if (clanVideo.paused) {
      clanVideo.play().catch(() => {});
      videoFrame.classList.add("playing");
    } else {
      clanVideo.pause();
      videoFrame.classList.remove("playing");
    }
  }
  clanPlay.addEventListener("click", toggleClan);
  clanVideo.addEventListener("click", toggleClan);

  /* ================= Booking (demo) ================= */
  function optRow(id) {
    const row = document.getElementById(id);
    row.querySelectorAll(".opt").forEach((o) => {
      o.addEventListener("click", () => {
        row.querySelectorAll(".opt").forEach((x) => x.classList.remove("is-active"));
        o.classList.add("is-active");
      });
    });
  }
  optRow("colorOpts");
  optRow("sizeOpts");

  const booking = document.getElementById("booking");
  const bookingNote = document.getElementById("bookingNote");
  booking.addEventListener("submit", (e) => {
    e.preventDefault();
    const color = document.querySelector("#colorOpts .is-active").textContent.trim();
    const size = document.querySelector("#sizeOpts .is-active").textContent.trim();
    booking.classList.add("booked");
    bookingNote.textContent = `Request noted (demo) — ${color} / ${size}. We'd call you within 24 h.`;
  });

  /* ================= Scroll-scrub engine ================= */

  /* --- Reduced motion: play the video, show everything --- */
  if (reduceMotion) {
    const video = document.getElementById("fallbackVideo");
    video.hidden = false;
    canvas.remove();
    video.play().catch(() => {});
    loader.classList.add("done");
    overlays.forEach((o) => {
      o.style.opacity = 1;
      o.style.visibility = "visible";
      o.style.position = "relative";
    });
    return;
  }

  /* --- Preload frames --- */
  const frames = new Array(FRAME_COUNT);
  let loaded = 0;

  document.body.style.overflow = "hidden";

  const onFrameLoaded = () => {
    loaded++;
    const pct = Math.round((loaded / FRAME_COUNT) * 100);
    loaderFill.style.width = pct + "%";
    loaderPct.textContent = pct + "%";
    if (loaded === FRAME_COUNT) start();
  };

  for (let i = 0; i < FRAME_COUNT; i++) {
    const img = new Image();
    img.src = framePath(i);
    img.onload = onFrameLoaded;
    img.onerror = onFrameLoaded;
    frames[i] = img;
  }

  /* --- Canvas sizing (device-pixel aware) --- */
  let cw = 0, ch = 0, dpr = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = canvas.clientWidth;
    ch = canvas.clientHeight;
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    rendered = -1;
    kick();
  }
  window.addEventListener("resize", resize);

  /* --- Draw with cover-fit --- */
  function drawFrame(index) {
    const img = frames[Math.max(0, Math.min(FRAME_COUNT - 1, index))];
    if (!img || !img.complete || !img.naturalWidth) return;
    const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    const w = img.naturalWidth * scale;
    const h = img.naturalHeight * scale;
    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
  }

  /* --- Scroll progress → frame, with lerp smoothing --- */
  let current = 0;
  let target = 0;
  let rendered = -1;

  // debug: freeze the experience at a fixed progress with ?p=0.32
  const forcedP = parseFloat(new URLSearchParams(location.search).get("p"));

  function progress() {
    if (!Number.isNaN(forcedP)) return Math.max(0, Math.min(1, forcedP));
    const rect = scrub.getBoundingClientRect();
    const total = rect.height - window.innerHeight;
    return Math.max(0, Math.min(1, -rect.top / total));
  }

  let lastOverlayP = -1;
  function updateOverlays(p) {
    if (Math.abs(p - lastOverlayP) < 0.0004) return;
    lastOverlayP = p;
    for (const o of overlays) {
      const from = parseFloat(o.dataset.from);
      const to = parseFloat(o.dataset.to);
      const span = to - from;
      const fade = Math.min(span * 0.3, 0.05);
      let opacity = 0;
      if (p >= from && p <= to) {
        const inO = from <= 0 ? 1 : Math.min(1, (p - from) / fade);
        const outO = to >= 1 ? 1 : Math.min(1, (to - p) / fade);
        opacity = Math.min(inO, outO);
      }
      o.style.opacity = opacity.toFixed(3);
      o.style.visibility = opacity > 0.02 ? "visible" : "hidden";
    }

    updateCorners(p);

    featuresVisible = p >= 0.18 && p <= 0.48;
    if ((p < 0.55 || p > 0.78) && !clanVideo.paused) {
      clanVideo.pause();
      videoFrame.classList.remove("playing");
    }
  }

  let rafActive = false;

  function tick() {
    const p = progress();
    target = p * (FRAME_COUNT - 1);
    current += (target - current) * 0.16;
    if (Math.abs(target - current) < 0.02) current = target;
    const frame = Math.round(current);
    if (frame !== rendered) {
      drawFrame(frame);
      rendered = frame;
    }
    updateOverlays(p);
    // keep animating only until the lerp settles, then go idle
    if (current !== target) {
      requestAnimationFrame(tick);
    } else {
      rafActive = false;
    }
  }

  function kick() {
    if (!rafActive) {
      rafActive = true;
      requestAnimationFrame(tick);
    }
  }

  function start() {
    loader.classList.add("done");
    document.body.style.overflow = "";
    window.addEventListener("scroll", kick, { passive: true });
    resize();
  }
})();
