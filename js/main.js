/**
 * ContractorFlow — page interactions
 */
(function () {
  "use strict";

  /* ---------- Ad creatives (edit to add/remove carousel videos) ---------- */
  const CREATIVES = [
    { src: "assets/videos/ad-1.mp4", poster: "assets/videos/ad-1.jpg", title: "Storm damage? Free roof inspection this week" },
    { src: "assets/videos/ad-2.mp4", poster: "assets/videos/ad-2.jpg", title: "Metal roofs built to outlast your mortgage" },
    { src: "assets/videos/ad-3.mp4", poster: "assets/videos/ad-3.jpg", title: "See every angle before we start" },
    { src: "assets/videos/ad-4.mp4", poster: "assets/videos/ad-4.jpg", title: "Your neighbors just got a new roof" },
    { src: "assets/videos/ad-5.mp4", poster: "assets/videos/ad-5.jpg", title: "Full replacement, start to finish" },
  ];

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- nav ---------- */
  const nav = document.querySelector(".nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 20);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const toggle = document.querySelector(".nav__toggle");
  const menu = document.getElementById("mobile-menu");
  if (toggle && menu) {
    const setMenu = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      menu.hidden = !open;
      nav.classList.toggle("is-scrolled", open || window.scrollY > 20);
    };
    toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
    menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  }

  /* ---------- creatives marquee ---------- */
  function buildCreative(item, isClone) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "creative";
    card.dataset.src = item.src;
    card.setAttribute("aria-label", "Play ad: " + item.title);
    if (isClone) { card.setAttribute("aria-hidden", "true"); card.tabIndex = -1; }

    const video = document.createElement("video");
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = "none";
    video.poster = item.poster;
    video.src = item.src;
    video.setAttribute("muted", "");
    card.appendChild(video);

    const top = document.createElement("div");
    top.className = "creative__top";
    top.innerHTML = '<span class="creative__brand"><i></i>ContractorFlow</span><span class="creative__sp">Sponsored</span>';
    card.appendChild(top);

    const bottom = document.createElement("div");
    bottom.className = "creative__bottom";
    const title = document.createElement("b");
    title.textContent = item.title;
    bottom.appendChild(title);
    const play = document.createElement("span");
    play.className = "creative__play";
    play.textContent = "▶ Watch with sound";
    bottom.appendChild(play);
    card.appendChild(bottom);
    return card;
  }

  const track = document.getElementById("creative-track");
  if (track) {
    // Two copies so the CSS marquee can loop seamlessly.
    CREATIVES.forEach((c) => track.appendChild(buildCreative(c, false)));
    CREATIVES.forEach((c) => track.appendChild(buildCreative(c, true)));
    track.style.setProperty("--marquee-duration", CREATIVES.length * 9 + "s");
  }

  /* ---------- autoplay videos only while visible ---------- */
  const autoVideos = document.querySelectorAll(".creative video, video[data-autoplay]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const vio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        const v = e.target;
        if (e.isIntersecting) {
          const p = v.play();
          if (p && p.catch) p.catch(() => { /* autoplay blocked: poster stays visible */ });
        } else {
          v.pause();
        }
      });
    }, { threshold: 0.25 });
    autoVideos.forEach((v) => vio.observe(v));
  }

  /* ---------- lightbox ---------- */
  const lightbox = document.getElementById("lightbox");
  const lbVideo = lightbox && lightbox.querySelector("video");
  let lastFocus = null;

  function openLightbox(src) {
    if (!lightbox || !lbVideo) return;
    lastFocus = document.activeElement;
    lbVideo.src = src;
    lbVideo.muted = false;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lightbox.querySelector(".lightbox__close").focus();
    const p = lbVideo.play();
    if (p && p.catch) p.catch(() => {});
  }
  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lbVideo.pause();
    lbVideo.removeAttribute("src");
    lbVideo.load();
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  if (track) {
    track.addEventListener("click", (e) => {
      const card = e.target.closest(".creative");
      if (card) openLightbox(card.dataset.src);
    });
  }
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox || e.target.closest(".lightbox__close")) closeLightbox();
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });
  }

  /* ---------- tabs (results + compare) ---------- */
  function setupTabs(tablist) {
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const select = (tab) => {
      tabs.forEach((t) => {
        const isSel = t === tab;
        t.setAttribute("aria-selected", String(isSel));
        t.tabIndex = isSel ? 0 : -1;
        const panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) {
          panel.hidden = !isSel;
          if (isSel) panel.querySelectorAll(".reveal").forEach((r) => r.classList.add("is-in"));
        }
      });
    };
    tabs.forEach((tab, i) => {
      tab.tabIndex = tab.getAttribute("aria-selected") === "true" ? 0 : -1;
      tab.addEventListener("click", () => select(tab));
      tab.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const next = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
        next.focus();
        select(next);
      });
    });
  }
  document.querySelectorAll('[role="tablist"]').forEach(setupTabs);

  /* ---------- reveal on scroll ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const rio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const siblings = Array.from(e.target.parentElement.children).filter((c) => c.classList.contains("reveal"));
        const idx = Math.max(0, siblings.indexOf(e.target));
        e.target.style.transitionDelay = Math.min(idx * 70, 350) + "ms";
        e.target.classList.add("is-in");
        rio.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach((r) => rio.observe(r));
  } else {
    reveals.forEach((r) => r.classList.add("is-in"));
  }

  /* ---------- count-up numbers ---------- */
  const counters = document.querySelectorAll("[data-count]");
  function countUp(node) {
    const target = Number(node.dataset.count);
    const suffix = node.dataset.suffix || "";
    if (!Number.isFinite(target)) return;
    const duration = 1600;
    const start = performance.now();
    const frame = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      node.textContent = Math.round(target * eased) + suffix;
      if (t < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  if ("IntersectionObserver" in window && !reduceMotion) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        countUp(e.target);
        cio.unobserve(e.target);
      });
    }, { threshold: 0.6 });
    counters.forEach((c) => cio.observe(c));
  }

  /* ---------- footer year ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
