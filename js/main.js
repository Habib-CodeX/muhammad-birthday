(() => {
  const cfg = window.BIRTHDAY_CONFIG || {};
  const gate = document.getElementById("gate");
  const giftBox = document.getElementById("gift-box");
  const openBtn = document.getElementById("open-btn");
  const app = document.getElementById("app");
  const audioBtn = document.getElementById("audio-btn");
  const bgm = document.getElementById("bgm");

  // Populate text
  document.title = cfg.headline || "Happy Birthday, Muhammad";
  document.getElementById("hero-name").textContent = cfg.husbandName || "Muhammad";
  document.getElementById("hero-tagline").textContent = cfg.tagline || "";
  document.getElementById("hero-sub").textContent = cfg.subheadline || "";
  document.getElementById("hero-img").src = cfg.heroImage || "assets/images/hero.jpg";
  document.getElementById("letter-title").textContent = cfg.letterTitle || "To My Husband";
  document.getElementById("letter-sign").textContent = cfg.fromName || "";
  document.getElementById("wish-text").textContent = cfg.wishText || "";
  if (cfg.audioSrc) bgm.src = cfg.audioSrc;

  const pillRow = document.getElementById("love-pills");
  (cfg.lovePills || []).forEach((label) => {
    const span = document.createElement("span");
    span.className = "pill";
    span.textContent = label;
    pillRow.appendChild(span);
  });

  const letterBody = document.getElementById("letter-body");
  (cfg.letterParagraphs || []).forEach((text) => {
    const p = document.createElement("p");
    p.textContent = text;
    letterBody.appendChild(p);
  });

  // Confetti BOOM engine
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");
  let particles = [];
  let rafId = null;

  const resizeCanvas = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  const burstConfetti = (count = 130) => {
    const palette = ["#d4af37", "#f5e6b3", "#ffffff", "#e3a7a1", "#b88a1e"];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 9 + 3;
      particles.push({
        x: canvas.width * 0.5,
        y: canvas.height * 0.45,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.5,
        size: Math.random() * 7 + 3,
        color: palette[Math.floor(Math.random() * palette.length)],
        life: 1,
        decay: Math.random() * 0.012 + 0.009
      });
    }
    if (!rafId) tickConfetti();
  };

  const tickConfetti = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter((p) => p.life > 0);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.18;
      p.life -= p.decay;
      ctx.globalAlpha = Math.max(p.life, 0);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size * 0.65);
    }
    ctx.globalAlpha = 1;
    if (particles.length) {
      rafId = requestAnimationFrame(tickConfetti);
    } else {
      rafId = null;
    }
  };

  // Gift Box Open -> BOOM -> Reveal App
  let opened = false;
  const openGift = async () => {
    if (opened) return;
    opened = true;
    gate.classList.add("is-boom");
    burstConfetti(140);
    if (cfg.audioSrc) {
      try { await bgm.play(); } catch (_) {}
    }
    syncAudioUI();
    setTimeout(() => {
      gate.classList.add("is-hidden");
      app.classList.remove("is-locked");
      document.querySelectorAll(".hero .reveal").forEach((el) => el.classList.add("is-visible"));
    }, 650);
  };

  openBtn.addEventListener("click", openGift);
  giftBox.addEventListener("click", openGift);
  giftBox.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") openGift();
  });

  // Audio toggle
  const syncAudioUI = () => {
    const playing = !bgm.paused;
    audioBtn.textContent = playing ? "Sound: On" : "Sound: Off";
    audioBtn.setAttribute("aria-pressed", String(playing));
  };
  audioBtn.addEventListener("click", async () => {
    if (bgm.paused) {
      try { await bgm.play(); } catch (_) {}
    } else {
      bgm.pause();
    }
    syncAudioUI();
  });

  // Scroll reveals
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("is-visible")),
    { threshold: 0.14 }
  );
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  // 3D Orbit Illusion Gallery
  const ring = document.getElementById("orbit-ring");
  const stage = document.getElementById("orbit-stage");
  const capDate = document.getElementById("cap-date");
  const capText = document.getElementById("cap-text");
  const memories = cfg.memories || [];
  const count = memories.length;
  const radius = Math.max(210, count * 38);
  const step = count ? 360 / count : 0;
  let angle = 0;
  let dragging = false;
  let lastX = 0;

  memories.forEach((item, i) => {
    const card = document.createElement("div");
    card.className = "orbit-card";
    card.style.transform = `rotateY(${i * step}deg) translateZ(${radius}px)`;
    card.innerHTML = `<img src="${item.src}" alt="${item.caption || "Memory"}" loading="lazy" />`;
    ring.appendChild(card);
  });

  const updateOrbitUI = () => {
    ring.style.transform = `rotateY(${angle}deg)`;
    if (!count) return;
    const norm = ((-angle % 360) + 360) % 360;
    const activeIndex = Math.round(norm / step) % count;
    const current = memories[activeIndex];
    capDate.textContent = current.date || "";
    capText.textContent = current.caption || "";
  };

  const animateOrbit = () => {
    if (!dragging && opened) {
      angle -= 0.16;
      updateOrbitUI();
    }
    requestAnimationFrame(animateOrbit);
  };
  if (count) {
    updateOrbitUI();
    requestAnimationFrame(animateOrbit);
  }

  stage.addEventListener("pointerdown", (e) => {
    dragging = true;
    lastX = e.clientX;
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    angle += dx * 0.45;
    updateOrbitUI();
  });
  stage.addEventListener("pointerup", () => { dragging = false; });
  stage.addEventListener("pointercancel", () => { dragging = false; });

  // Candle wish
  const flame = document.getElementById("flame");
  const wishBtn = document.getElementById("wish-btn");
  const wishStatus = document.getElementById("wish-status");
  wishBtn.addEventListener("click", () => {
    flame.classList.add("is-out");
    wishBtn.disabled = true;
    wishStatus.textContent = cfg.afterWishText || "Ameen.";
    burstConfetti(140);
  });
})();