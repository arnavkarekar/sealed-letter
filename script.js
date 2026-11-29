/* ═══════════════════════════════════════════════════════════
   A Letter For You
   Phone first: Pointer Events throughout, no hover dependency.
   ═══════════════════════════════════════════════════════════ */

(() => {
  "use strict";

  // ── the one date everything reads from ────────────────
  // Offset spelled out, so a phone in another timezone still
  // shows the right hour.
  const TARGET = new Date("2026-12-02T16:00:00-06:00");

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  const $ = (id) => document.getElementById(id);

  const screens = {
    sealed: $("screen-sealed"),
    reading: $("screen-reading"),
    yes: $("screen-yes"),
    count: $("screen-count"),
  };

  const envelope = $("envelope");
  const flap = $("env-flap");
  const seal = $("seal");
  const waxL = $("wax-l");
  const waxR = $("wax-r");
  const peek = $("peek-sheet");
  const letter = $("letter");
  const yesBtn = $("yes-btn");
  const noBtn = $("no-btn");
  const buttonRow = $("button-row");
  const nib = $("nib");

  let state = "sealed";
  let refusals = 0;

  // Four ways of not quite saying no. The tap after the last
  // one gives up and the button leaves altogether.
  const NO_WORDS = ["Probably not", "Ask me later", "Well…", "Must I?"];

  /* ── today's date on the letter ─────────────────────────
     Rendered from the device clock so it is right whenever
     she opens it, not whenever it was written. The literal
     date stays in the HTML as the no-script fallback. */
  try {
    $("letter-date").textContent = new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  } catch (err) {
    /* keep the markup's date */
  }

  /* ── screens ──────────────────────────────────────────── */

  function show(name) {
    Object.entries(screens).forEach(([key, el]) => {
      if (!el) return;
      const on = key === name;
      el.hidden = !on;
      el.classList.toggle("is-active", on);
    });
    state = name;
    window.scrollTo({ top: 0, behavior: reduced.matches ? "auto" : "smooth" });
  }

  /* ── 1 · opening the envelope ─────────────────────────── */

  const PULL = 92; // px of drag that counts as opened
  let dragging = false;
  let startY = 0;
  let pulled = 0;
  let opened = false;

  function paintPull(p) {
    // p: 0 → 1
    const e = p * p * (3 - 2 * p); // smoothstep
    seal.style.transform = `translateY(${p * 46}px) rotate(${p * 9}deg) scale(${1 - p * 0.05})`;
    flap.style.transform = `rotateX(${e * 168}deg)`;
    peek.style.opacity = String(Math.min(1, p * 2.2));
    peek.style.transform = `translateY(${100 - e * 26}%)`;
  }

  function resetPull() {
    seal.style.transform = "";
    flap.style.transform = "";
    peek.style.opacity = "";
    peek.style.transform = "";
  }

  function onDown(ev) {
    if (opened) return;
    dragging = true;
    startY = ev.clientY;
    pulled = 0;
    seal.style.transition = "none";
    flap.style.transition = "none";
    peek.style.transition = "none";
    try {
      seal.setPointerCapture(ev.pointerId);
    } catch (err) {
      /* capture is a nicety, not a requirement */
    }
  }

  function onMove(ev) {
    if (!dragging || opened) return;
    const dy = ev.clientY - startY;
    if (dy <= 0) {
      pulled = 0;
      paintPull(0);
      return;
    }
    pulled = Math.min(1, dy / PULL);
    document.body.classList.add("is-dragging");
    paintPull(pulled);
    if (pulled >= 1) finishDrag(true);
  }

  function onUp() {
    if (!dragging || opened) return;
    dragging = false;
    document.body.classList.remove("is-dragging");
    const keep = pulled >= 0.55;
    seal.style.transition = "";
    flap.style.transition = "";
    peek.style.transition = "transform 420ms var(--ease), opacity 300ms var(--ease)";
    if (keep) {
      finishDrag(true);
    } else {
      resetPull();
    }
  }

  function finishDrag(open) {
    if (opened || !open) return;
    dragging = false;
    openEnvelope();
  }

  function openEnvelope() {
    if (opened) return;
    opened = true;
    seal.setAttribute("aria-disabled", "true");
    seal.tabIndex = -1;
    screens.sealed.classList.add("is-opening");
    document.body.classList.remove("is-dragging");

    if (reduced.matches) {
      toReading();
      return;
    }

    // the seal breaks in two and the halves fall
    seal.style.transition = "opacity 120ms linear";
    seal.style.opacity = "0";
    [waxL, waxR].forEach((half, i) => {
      const dir = i === 0 ? -1 : 1;
      half.style.opacity = "1";
      half.animate(
        [
          { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
          {
            transform: `translate(${dir * 34}px, 96px) rotate(${dir * 118}deg)`,
            opacity: 0,
          },
        ],
        { duration: 720, easing: "cubic-bezier(.4,.05,.6,1)", fill: "forwards" }
      );
    });

    // the flap swings fully back, the letter rises
    flap.style.transition = "transform 560ms var(--ease-enter)";
    flap.style.transform = "rotateX(172deg)";
    peek.style.transition = "transform 760ms var(--ease-enter), opacity 240ms linear";
    peek.style.opacity = "1";
    peek.style.transform = "translateY(10%)";

    window.setTimeout(toReading, 760);
  }

  function toReading() {
    show("reading");
    if (reduced.matches) return;
    // wet-ink reveal, a line at a time
    const lines = letter.querySelectorAll(
      ".letter-body p, .letter-signoff, .ask-question"
    );
    lines.forEach((el, i) => {
      el.classList.add("ink-wipe");
      el.style.animationDelay = `${260 + i * 150}ms`;
    });
    letter.classList.add("is-writing");
  }

  seal.addEventListener("pointerdown", onDown);
  seal.addEventListener("pointermove", onMove);
  seal.addEventListener("pointerup", onUp);
  seal.addEventListener("pointercancel", onUp);

  // a plain tap or press opens it too, so nobody gets stuck
  seal.addEventListener("click", (ev) => {
    ev.preventDefault();
    if (pulled < 0.2) openEnvelope();
  });
  seal.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") {
      ev.preventDefault();
      openEnvelope();
    }
  });

  /* ── 2 · the No button ────────────────────────────────
     flinch (jumps) + shrinker (shrinks, floored at 44px)
     + understudy (changes its word) + feeder (Yes grows).
     All on tap. Nothing here needs a pointer.            */

  function looseNo() {
    if (noBtn.classList.contains("is-loose")) return;
    const row = buttonRow.getBoundingClientRect();
    const btn = noBtn.getBoundingClientRect();
    noBtn.style.left = `${btn.left - row.left}px`;
    noBtn.style.top = `${btn.top - row.top}px`;
    noBtn.classList.add("is-loose");
    buttonRow.classList.add("is-chasing");
    void noBtn.offsetWidth;
  }

  function flinch() {
    looseNo();

    // Yes keeps the top of the row; No is thrown around the band
    // underneath it, so the two can never sit on top of each other.
    const row = buttonRow.getBoundingClientRect();
    const btn = noBtn.getBoundingClientRect();
    const yes = yesBtn.getBoundingClientRect();

    const bandTop = yes.height + 10;
    buttonRow.style.minHeight = `${bandTop + btn.height + 8}px`;

    const maxX = Math.max(0, row.width - btn.width);
    const fromX = parseFloat(noBtn.style.left) || 0;
    let x = Math.random() * maxX;
    // make sure it actually travels somewhere visible
    if (Math.abs(x - fromX) < maxX * 0.4) {
      x = fromX < maxX / 2 ? maxX * 0.72 + Math.random() * (maxX * 0.28) : Math.random() * (maxX * 0.28);
    }

    noBtn.style.left = `${x}px`;
    noBtn.style.top = `${bandTop + Math.random() * 6}px`;
  }

  function vanishNo() {
    noBtn.disabled = true;
    noBtn.classList.add("is-gone");
    noBtn.setAttribute("aria-hidden", "true");

    // once it has gone, let Yes take the middle of the row back
    window.setTimeout(
      () => {
        noBtn.hidden = true;
        buttonRow.classList.remove("is-chasing");
        buttonRow.style.minHeight = "";
      },
      reduced.matches ? 0 : 420
    );
  }

  function refuse(ev) {
    ev.preventDefault();
    ev.stopPropagation();
    refusals += 1;

    // out of excuses: it gives up and leaves
    if (refusals > NO_WORDS.length) {
      vanishNo();
      return;
    }

    noBtn.textContent = NO_WORDS[refusals - 1]; // understudy
    flinch(); // flinch
    noBtn.dataset.shrink = String(Math.min(refusals, 3)); // shrinker
    yesBtn.dataset.fed = String(Math.min(refusals, 3)); // feeder
  }

  noBtn.addEventListener("click", refuse);

  /* ── 3 · yes ──────────────────────────────────────────── */

  const PETAL_GLYPHS = ["✿", "✿", "✿", "❀", "♡"];
  const PETAL_COLOURS = [
    "#d9b8c6",
    "#c9a9b8",
    "#9aab84",
    "#b9cca2",
    "#c07f7f",
    "#d8bd8c",
  ];
  let petalsSown = false;

  function sowPetals() {
    if (petalsSown || reduced.matches) return;
    petalsSown = true;
    const field = $("petals");
    const count = window.innerWidth < 500 ? 22 : 34;
    const frag = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      p.className = "petal";
      p.textContent = PETAL_GLYPHS[(Math.random() * PETAL_GLYPHS.length) | 0];
      p.style.color = PETAL_COLOURS[(Math.random() * PETAL_COLOURS.length) | 0];
      p.style.left = `${Math.random() * 100}%`;
      p.style.fontSize = `${11 + Math.random() * 15}px`;
      p.style.setProperty("--drift", `${(Math.random() - 0.5) * 150}px`);
      p.style.setProperty("--spin", `${(Math.random() - 0.5) * 900}deg`);
      p.style.setProperty("--dur", `${5.5 + Math.random() * 5}s`);
      p.style.setProperty("--delay", `${Math.random() * 2.6}s`);
      frag.appendChild(p);
    }
    field.appendChild(frag);

    // they settle and rest rather than looping
    window.setTimeout(() => {
      field.replaceChildren();
    }, 14000);
  }

  /* ── telling me she said yes ──────────────────────────
     A side effect, never a gate: if the network fails the
     celebration still happens exactly the same.          */

  const NOTIFY = "https://formspree.io/f/meagwrwr";

  // The same link the Yes screen's button points at, read off
  // that button so the date lives in exactly one place.
  // 4:00pm–8:00pm, Wednesday 2 December 2026, US Central (UTC-6).
  const CALENDAR = $("to-calendar") ? $("to-calendar").href : "";

  // the countdown screen carries the same link
  if ($("to-calendar-2") && CALENDAR) $("to-calendar-2").href = CALENDAR;

  let told = false;

  function tellMe(how) {
    if (told) return; // once a visit, and never again after a replay
    told = true;
    try {
      fetch(NOTIFY, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        keepalive: true,
        body: JSON.stringify({
          _subject: "She said yes — Wednesday 2 December, 4:00",
          Answer: "Yes",
          "She got there by": how,
          When: "Wednesday 2 December 2026, 4:00pm",
          Plan: "Escape Room BCS at 4:00, then Tanaka Ramen at 6:00",
          "Add it to your calendar": CALENDAR,
          "Replied at": new Date().toString(),
        }),
      }).catch(() => {});
    } catch (err) {
      /* never let this break the page */
    }
  }

  function toYes() {
    show("yes");
    sowPetals();
  }

  yesBtn.addEventListener("click", (ev) => {
    ev.preventDefault();
    tellMe(
      refusals === 0
        ? "pressing Yes straight away"
        : `pressing Yes, after ${refusals} ${refusals === 1 ? "go" : "goes"} at the No button`
    );
    toYes();
  });

  /* ── 4 · the countdown ────────────────────────────────── */

  const flips = {};
  document.querySelectorAll("[data-flip]").forEach((el) => {
    flips[el.dataset.flip] = el;
  });

  function setDigit(key, char) {
    const el = flips[key];
    if (!el || el.textContent === char) return;
    el.textContent = char;
    if (reduced.matches) return;
    el.classList.remove("is-turning");
    void el.offsetWidth;
    el.classList.add("is-turning");
  }

  function pad(n) {
    return String(Math.max(0, n)).padStart(2, "0");
  }

  let lastMinute = -1;

  function tick() {
    const clock = $("clock");
    const today = $("clock-today");
    const left = TARGET - new Date();

    if (left <= 0) {
      clock.hidden = true;
      today.hidden = false;
      return;
    }

    clock.hidden = false;
    today.hidden = true;

    const secs = Math.floor(left / 1000);
    const d = Math.floor(secs / 86400);
    const h = Math.floor((secs % 86400) / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;

    const dd = pad(d);
    const hh = pad(h);
    const mm = pad(m);
    const ss = pad(s);

    setDigit("d0", dd[0]);
    setDigit("d1", dd[1]);
    setDigit("h0", hh[0]);
    setDigit("h1", hh[1]);
    setDigit("m0", mm[0]);
    setDigit("m1", mm[1]);
    setDigit("s0", ss[0]);
    setDigit("s1", ss[1]);

    // The label would be unbearable read out every second, so it
    // only changes with the minute and is never announced live.
    if (m !== lastMinute) {
      lastMinute = m;
      clock.setAttribute(
        "aria-label",
        `${d} days, ${h} hours and ${m} minutes until Wednesday the second of December`
      );
    }
  }

  tick();
  window.setInterval(tick, 1000);

  // mobile browsers freeze timers in a backgrounded tab, so
  // recompute the moment the page is looked at again
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) tick();
  });
  window.addEventListener("focus", tick);

  $("to-countdown").addEventListener("click", () => {
    tick();
    show("count");
  });

  /* ── replay: the seal mends itself ────────────────────── */

  $("replay").addEventListener("click", () => {
    opened = false;
    dragging = false;
    pulled = 0;
    refusals = 0;

    seal.removeAttribute("aria-disabled");
    seal.tabIndex = 0;
    seal.style.opacity = "";
    seal.style.transition = "";
    resetPull();

    [waxL, waxR].forEach((half) => {
      if (typeof half.getAnimations === "function") {
        half.getAnimations().forEach((a) => a.cancel());
      }
      half.style.opacity = "";
      half.style.transform = "";
    });

    flap.style.transition = "";
    peek.style.transition = "";
    screens.sealed.classList.remove("is-opening");

    letter.classList.remove("is-writing");
    letter.querySelectorAll(".ink-wipe").forEach((el) => {
      el.classList.remove("ink-wipe");
      el.style.animationDelay = "";
    });

    noBtn.textContent = "No";
    noBtn.disabled = false;
    noBtn.hidden = false;
    noBtn.removeAttribute("aria-hidden");
    noBtn.classList.remove("is-loose", "is-gone");
    noBtn.style.left = "";
    noBtn.style.top = "";
    delete noBtn.dataset.shrink;
    delete yesBtn.dataset.fed;
    buttonRow.classList.remove("is-chasing");
    buttonRow.style.minHeight = "";

    petalsSown = false;
    $("petals").replaceChildren();

    show("sealed");
  });

  /* ── the dip-pen cursor, desktop only ─────────────────── */

  if (finePointer.matches && !reduced.matches) {
    document.body.classList.add("nib-on");

    let raf = 0;
    let px = 0;
    let py = 0;

    const paint = () => {
      raf = 0;
      nib.style.transform = `translate3d(${px}px, ${py}px, 0)`;
    };

    window.addEventListener(
      "pointermove",
      (ev) => {
        if (ev.pointerType !== "mouse") return;
        px = ev.clientX;
        py = ev.clientY;
        if (!raf) raf = requestAnimationFrame(paint);

        const over = ev.target instanceof Element && ev.target.closest(".letter, .peek-sheet, .plan-card, .itinerary, .polaroid");
        nib.classList.toggle("is-over-paper", Boolean(over));
      },
      { passive: true }
    );

    window.addEventListener("pointerdown", () => nib.classList.add("is-pressing"));
    window.addEventListener("pointerup", () => nib.classList.remove("is-pressing"));
    window.addEventListener("pointercancel", () => nib.classList.remove("is-pressing"));
  }
})();
