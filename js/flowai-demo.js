/**
 * FlowAI phone demo — plays a scripted SMS conversation like a looping video.
 * Edit SCRIPT to change the conversation. Timings are in milliseconds.
 */
(function () {
  "use strict";

  const SCRIPT = [
    { type: "lead", title: "New lead · Facebook Ad", text: "Mike Reynolds · Roof replacement · Oak Ridge Dr", pause: 900 },
    { type: "chip", id: "reply" },
    { type: "out", text: "Hey Mike! 👋 This is Ava with Summit Roofing. Saw you asked for a roof quote on Facebook. Is this for your home on Oak Ridge Dr?", meta: "Replied 8s after lead", typing: 1400, pause: 1600 },
    { type: "in", text: "Yes that's the one. Had a leak after the storm last week", typing: 1700, pause: 1000 },
    { type: "out", text: "Sorry to hear that! Storm damage is exactly what we handle. Quick question: is the roof shingle or metal, and about how old?", typing: 1500, pause: 1500 },
    { type: "in", text: "Shingle, maybe 15 years", typing: 1200, pause: 900 },
    { type: "chip", id: "qualify" },
    { type: "out", text: "Perfect, thanks! Our inspector can do a free inspection + estimate. I have Thursday at 10:00 AM or 2:30 PM. Which works better?", typing: 1500, pause: 1500 },
    { type: "in", text: "2:30 works", typing: 900, pause: 700 },
    { type: "chip", id: "booked" },
    { type: "appt", pause: 500 },
    { type: "toast", pause: 600 },
    { type: "out", text: "You're all set ✅ Jake will text you when he's on the way. Anything else we should know?", typing: 1200, pause: 1300 },
    { type: "in", text: "Nope, thanks! That was fast 🙌", typing: 1100, pause: 3800 },
  ];

  const chat = document.getElementById("flowai-chat");
  const toast = document.getElementById("flowai-toast");
  if (!chat) return;

  const progress = document.querySelector(".chat-progress span");
  const chips = document.querySelectorAll("[data-chip]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const totalDuration = SCRIPT.reduce((sum, s) => sum + (s.typing || 0) + (s.pause || 0), 0);
  let isVisible = true;
  let elapsed = 0;

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  async function wait(ms) {
    // Advance the timeline in small ticks, pausing while the phone is offscreen.
    const tick = 50;
    let left = ms;
    while (left > 0) {
      while (!isVisible) await sleep(200);
      const step = Math.min(tick, left);
      await sleep(step);
      left -= step;
      elapsed += step;
      if (progress) progress.style.width = Math.min(100, (elapsed / totalDuration) * 100) + "%";
    }
  }

  function el(tag, className, html) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (html !== undefined) node.innerHTML = html;
    return node;
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function scrollToEnd() {
    chat.scrollTo({ top: chat.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" });
  }

  function append(node) {
    chat.appendChild(node);
    scrollToEnd();
  }

  function setChip(id) {
    chips.forEach((c) => c.classList.toggle("is-active", c.dataset.chip === id));
  }

  function leadCard(step) {
    const wrap = document.createDocumentFragment();
    wrap.appendChild(el("div", "sys", "<b>Today 9:41 PM</b>"));
    wrap.appendChild(
      el("div", "lead-card",
        '<div class="lead-card__ico">f</div><div><b>' + escapeHtml(step.title) + "</b><small>" + escapeHtml(step.text) + "</small></div>")
    );
    return wrap;
  }

  function bubble(step) {
    const frag = document.createDocumentFragment();
    frag.appendChild(el("div", "msg msg--" + step.type, escapeHtml(step.text)));
    if (step.type === "out") {
      const meta = step.meta ? " · " + escapeHtml(step.meta) : " · Delivered";
      frag.appendChild(el("div", "msg-meta msg-meta--out", '<span class="msg-meta__ai">FlowAI</span>' + meta));
    }
    return frag;
  }

  function apptCard() {
    return el("div", "appt",
      '<div class="appt__top"><span>APPOINTMENT</span><span>CONFIRMED</span></div>' +
      '<div class="appt__body"><div class="appt__date"><span>THU</span><b>18</b></div>' +
      "<div><strong>Free roof inspection</strong><small>2:30 PM – 3:30 PM · Oak Ridge Dr</small>" +
      '<small class="appt__ok">✓ Added to Summit Roofing calendar</small></div></div>');
  }

  function renderStatic(step) {
    switch (step.type) {
      case "lead": return leadCard(step);
      case "out":
      case "in": return bubble(step);
      case "appt": return apptCard();
      default: return null;
    }
  }

  async function play(step) {
    if (step.type === "chip") { setChip(step.id); return; }
    if (step.type === "toast") {
      if (toast) toast.classList.add("is-show");
      await wait(step.pause || 0);
      // Let the notification linger, then slide it away while the chat continues.
      setTimeout(() => { if (toast) toast.classList.remove("is-show"); }, step.hold || 3500);
      return;
    }
    if (step.typing) {
      const typing = el("div", "typing typing--" + step.type, "<i></i><i></i><i></i>");
      append(typing);
      await wait(step.typing);
      typing.remove();
    }
    const node = renderStatic(step);
    if (node) append(node);
    await wait(step.pause || 0);
  }

  function reset() {
    chat.innerHTML = "";
    elapsed = 0;
    if (progress) progress.style.width = "0%";
    if (toast) toast.classList.remove("is-show");
    setChip(null);
  }

  async function loop() {
    for (;;) {
      reset();
      for (const step of SCRIPT) await play(step);
      chat.style.transition = "opacity .5s";
      chat.style.opacity = "0";
      await sleep(550);
      chat.style.opacity = "1";
    }
  }

  function showAll() {
    SCRIPT.forEach((s) => { const n = renderStatic(s); if (n) chat.appendChild(n); });
    if (progress) progress.style.width = "100%";
    setChip("booked");
    chat.scrollTop = chat.scrollHeight;
  }

  if (reduceMotion) { showAll(); return; }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      entries.forEach((e) => { isVisible = e.isIntersecting; });
    }, { threshold: 0.15 }).observe(chat);
  }
  document.addEventListener("visibilitychange", () => { isVisible = !document.hidden; });

  loop();
})();
