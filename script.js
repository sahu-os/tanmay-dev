// =========================================================
// 1. ANTI-EXIT SMART BACK BUTTON & HOME NAVIGATION HANDLER
// =========================================================
const projModal = document.getElementById("project-modal");
const trophyModal = document.getElementById("trophy-modal");
const contactModal = document.getElementById("contact-modal");
const termModal = document.getElementById("terminal-modal");
const jarvisWin = document.getElementById("jarvis-window");

function isAnyOverlayOpen() {
  return (
    projModal.classList.contains("active") ||
    trophyModal.classList.contains("active") ||
    contactModal.classList.contains("active") ||
    termModal.classList.contains("active") ||
    jarvisWin.classList.contains("active") ||
    gameRunning
  );
}

function pushAppState() {
  try {
    history.pushState({ cyberOS: true }, "", "#active");
  } catch (e) {}
}

function closeAllModalsAndGoHome() {
  stopGames();
  overlay.classList.remove("hidden");
  projModal.classList.remove("active");
  trophyModal.classList.remove("active");
  contactModal.classList.remove("active");
  termModal.classList.remove("active");
  jarvisWin.classList.remove("active");
  document.getElementById("home").scrollIntoView({ behavior: "smooth" });
  updateMobileNav("home");
}

// Intercept Mobile Hardware Back Button so it returns to Home instead of exiting!
window.addEventListener("popstate", () => {
  if (isAnyOverlayOpen()) {
    closeAllModalsAndGoHome();
  }
});

document.getElementById("arcade-exit-home").addEventListener("click", () => { sfx.click(); closeAllModalsAndGoHome(); });
document.getElementById("overlay-home-btn").addEventListener("click", () => { sfx.click(); closeAllModalsAndGoHome(); });
document.getElementById("term-home-btn").addEventListener("click", () => { sfx.click(); closeAllModalsAndGoHome(); });

// =========================================================
// 2. WEB AUDIO SYNTH SOUND ENGINE
// =========================================================
let soundEnabled = true;
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playTone(freq, type = "sine", duration = 0.08, vol = 0.06) {
  if (!soundEnabled) return;
  if (audioCtx.state === "suspended") audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(vol, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

const sfx = {
  click: () => playTone(620, "sine", 0.06, 0.05),
  laser: () => playTone(880, "sawtooth", 0.06, 0.025),
  jump: () => playTone(460, "triangle", 0.09, 0.05),
  hit: () => playTone(180, "square", 0.12, 0.06),
  eat: () => { playTone(520, "sine", 0.06, 0.06); setTimeout(() => playTone(780, "sine", 0.08, 0.06), 60); },
  achievement: () => {
    playTone(523, "triangle", 0.1, 0.08);
    setTimeout(() => playTone(659, "triangle", 0.1, 0.08), 100);
    setTimeout(() => playTone(784, "triangle", 0.18, 0.08), 200);
  }
};

document.getElementById("sound-toggle").addEventListener("click", (e) => {
  soundEnabled = !soundEnabled;
  e.target.textContent = soundEnabled ? "🔊" : "🔇";
  if (soundEnabled) sfx.click();
});

// =========================================================
// 3. PERSISTENT ACHIEVEMENT SYSTEM (SAVED IN LOCALSTORAGE)
// =========================================================
const defaultAchievements = {
  explorer: { title: "System Inspector", desc: "Inspected a project blueprint", unlocked: false },
  hacker: { title: "Terminal Hacker", desc: "Opened TanmayOS Terminal", unlocked: false },
  gamer: { title: "Arcade Champion", desc: "Scored 30+ points in any game", unlocked: false },
  jarvis: { title: "AI Conversationalist", desc: "Chatted with Mini-JARVIS AI", unlocked: false }
};

let achievements = JSON.parse(localStorage.getItem("tanmay_os_trophies")) || defaultAchievements;

function refreshTrophyBadge() {
  const count = Object.values(achievements).filter(a => a.unlocked).length;
  document.getElementById("trophy-count").textContent = count;
}
refreshTrophyBadge();

function unlockAchievement(key) {
  if (!achievements[key] || achievements[key].unlocked) return;
  achievements[key].unlocked = true;
  localStorage.setItem("tanmay_os_trophies", JSON.stringify(achievements));
  refreshTrophyBadge();
  sfx.achievement();

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<span>🏆 BADGE UNLOCKED!</span>${achievements[key].title} — ${achievements[key].desc}`;
  document.getElementById("toast-container").appendChild(toast);
  setTimeout(() => toast.remove(), 3800);
}

document.getElementById("open-trophies").addEventListener("click", () => {
  sfx.click();
  pushAppState();
  const list = document.getElementById("trophy-list");
  list.innerHTML = Object.values(achievements).map(a => `
    <div class="trophy-item ${a.unlocked ? "unlocked" : ""}">
      <div>
        <strong>${a.unlocked ? "🏆" : "🔒"} ${a.title}</strong>
        <p style="font-size:0.78rem; color:var(--text-muted);">${a.desc}</p>
      </div>
      <span style="font-family:var(--font-mono); font-size:0.75rem; color:var(--primary);">
        ${a.unlocked ? "SAVED" : "LOCKED"}
      </span>
    </div>
  `).join("");
  trophyModal.classList.add("active");
});
document.getElementById("close-trophy-modal").addEventListener("click", () => trophyModal.classList.remove("active"));

// =========================================================
// 4. TYPEWRITER, THEME SWITCHER & MOBILE DOCK
// =========================================================
const roles = [
  "Full-Stack Web Architect.",
  "AI & Automation Engineer.",
  "Digital Creator (@tanmay3.0).",
  "Mobile-First System Builder."
];
let roleIndex = 0, charIndex = 0, isDeleting = false;
const typeTarget = document.getElementById("typewriter");

function typeLoop() {
  const current = roles[roleIndex];
  typeTarget.textContent = isDeleting
    ? current.substring(0, charIndex - 1)
    : current.substring(0, charIndex + 1);
  charIndex += isDeleting ? -1 : 1;

  let speed = isDeleting ? 40 : 80;
  if (!isDeleting && charIndex === current.length) {
    speed = 1800;
    isDeleting = true;
  } else if (isDeleting && charIndex === 0) {
    isDeleting = false;
    roleIndex = (roleIndex + 1) % roles.length;
    speed = 350;
  }
  setTimeout(typeLoop, speed);
}
typeLoop();

const themes = ["", "theme-crimson", "theme-matrix", "theme-gold"];
let themeIdx = 0;
function cycleTheme() {
  sfx.click();
  document.body.classList.remove("theme-crimson", "theme-matrix", "theme-gold");
  themeIdx = (themeIdx + 1) % themes.length;
  if (themes[themeIdx]) document.body.classList.add(themes[themeIdx]);
}
document.getElementById("theme-toggle").addEventListener("click", cycleTheme);

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add("visible");
  });
}, { threshold: 0.1 });
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

function updateMobileNav(targetId) {
  document.querySelectorAll(".mob-nav-item").forEach(el => {
    el.classList.toggle("active", el.getAttribute("data-target") === targetId);
  });
}
document.querySelectorAll(".mob-nav-item[data-target]").forEach(link => {
  link.addEventListener("click", () => {
    sfx.click();
    updateMobileNav(link.getAttribute("data-target"));
  });
});

// Desktop Cursor
const cursorDot = document.getElementById("cursor-dot");
const cursorRing = document.getElementById("cursor-ring");
window.addEventListener("mousemove", (e) => {
  if (window.innerWidth <= 768) return;
  cursorDot.style.left = `${e.clientX}px`;
  cursorDot.style.top = `${e.clientY}px`;
  cursorRing.animate({ left: `${e.clientX}px`, top: `${e.clientY}px` }, { duration: 220, fill: "forwards" });
});

// =========================================================
// 5. PROJECT BLUEPRINT MODALS & CONTACT
// =========================================================
const projectData = {
  jarvis: {
    tag: "SYSTEM 01 // AI ASSISTANT",
    title: "JARVIS AI Study Engine",
    desc: "A custom AI assistant engineered for rapid concept breakdown, structured notes, and automated study workflows.",
    features: [
      "Powered by OpenAI GPT architecture for deep academic reasoning",
      "Python-driven desktop & web task automation",
      "Instant topic summarization and Q&A breakdown",
      "Zero-clutter dark interface built for deep focus"
    ],
    tech: ["Python", "OpenAI GPT API", "Desktop Automation", "Prompt Architecture"]
  },
  clipboard: {
    tag: "SYSTEM 02 // CLOUD UTILITY",
    title: "Universal Cloud Clipboard (copy-sys)",
    desc: "Real-time cross-device clipboard synchronization utility bridging desktop and mobile devices instantly.",
    features: [
      "Sub-second text & code snippet syncing across devices",
      "Firebase Realtime Database cloud storage backend",
      "One-click copy & instant wipe privacy controls",
      "Lightweight web app accessible from any browser"
    ],
    tech: ["JavaScript (ES6+)", "Firebase", "HTML5", "CSS3"]
  },
  store: {
    tag: "SYSTEM 03 // COMMERCIAL PLATFORM",
    title: "Sahu Kirana & Restaurant Digital Store",
    desc: "Modern digital storefront built for a local business in Chhindwara—showcasing hot snacks, sweets, and groceries.",
    features: [
      "Categorized catalog for Samosa, Vada, Sweets & Groceries",
      "Fast mobile-first responsive UI for local customers",
      "Direct location & social integration",
      "Optimized asset loading for low-latency browsing"
    ],
    tech: ["HTML5", "CSS Grid", "Vanilla JS", "Responsive UI"]
  }
};

document.querySelectorAll(".project-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    sfx.click();
    pushAppState();
    unlockAchievement("explorer");
    const data = projectData[btn.getAttribute("data-project")];
    document.getElementById("modal-proj-tag").textContent = data.tag;
    document.getElementById("modal-proj-title").textContent = data.title;
    document.getElementById("modal-proj-desc").textContent = data.desc;
    document.getElementById("modal-proj-features").innerHTML = data.features.map(f => `<li>${f}</li>`).join("");
    document.getElementById("modal-proj-tech").innerHTML = data.tech.map(t => `<span>${t}</span>`).join("");
    projModal.classList.add("active");
  });
});
document.getElementById("close-project-modal").addEventListener("click", () => projModal.classList.remove("active"));

document.getElementById("open-contact").addEventListener("click", () => { sfx.click(); pushAppState(); contactModal.classList.add("active"); });
document.getElementById("close-contact-modal").addEventListener("click", () => contactModal.classList.remove("active"));
document.getElementById("contact-form").addEventListener("submit", (e) => {
  e.preventDefault();
  sfx.achievement();
  const name = document.getElementById("sender-name").value.trim();
  document.getElementById("contact-feedback").textContent = `✅ Signal received from ${name}! DM @tanmay.sahu.45 for instant reply.`;
  e.target.reset();
});

document.getElementById("copy-handle-btn").addEventListener("click", () => {
  sfx.click();
  navigator.clipboard.writeText("@tanmay.sahu.45");
  document.getElementById("copy-status-title").textContent = "Copied! ✅";
  document.getElementById("copy-status-sub").textContent = "@tanmay.sahu.45 copied to clipboard";
  setTimeout(() => {
    document.getElementById("copy-status-title").textContent = "Copy Creator Handle";
    document.getElementById("copy-status-sub").textContent = "Tap to copy @tanmay.sahu.45";
  }, 2500);
});

// =========================================================
// 6. TOUCH-NATIVE 3-GAME ARCADE ENGINE
// =========================================================
const arcadeCanvas = document.getElementById("arcade-canvas");
const actx = arcadeCanvas.getContext("2d");
const overlay = document.getElementById("game-overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlayDesc = document.getElementById("overlay-desc");
const startBtn = document.getElementById("start-game-btn");
const scoreEl = document.getElementById("game-score");
const bestEl = document.getElementById("game-best");

let activeGame = "shooter";
let gameRunning = false;
let score = 0;
let bestScores = JSON.parse(localStorage.getItem("tanmay_os_scores")) || { shooter: 0, drone: 0, snake: 0 };
bestEl.textContent = bestScores[activeGame] || 0;

let animId = null;
let snakeInterval = null;

document.querySelectorAll(".game-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    sfx.click();
    document.querySelectorAll(".game-tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    activeGame = tab.getAttribute("data-game");
    stopGames();
    score = 0;
    scoreEl.textContent = "0";
    bestEl.textContent = bestScores[activeGame] || 0;
    overlay.classList.remove("hidden");

    if (activeGame === "shooter") {
      overlayTitle.textContent = "BUG BLASTER 3000";
      overlayDesc.textContent = "Drag your finger across the screen to move & blast incoming bugs!";
    } else if (activeGame === "drone") {
      overlayTitle.textContent = "CYBER DRONE TAP";
      overlayDesc.textContent = "Tap anywhere on the screen to fly through neon firewall gaps!";
    } else {
      overlayTitle.textContent = "NEON CYBER-SNAKE";
      overlayDesc.textContent = "Swipe on the game screen or tap D-Pad buttons to collect Data Nodes.";
    }
  });
});

function stopGames() { if (typeof arcadeCanvas !== "undefined") arcadeCanvas.style.touchAction = "pan-y";
  gameRunning = false;
  if (animId) cancelAnimationFrame(animId);
  if (snakeInterval) clearInterval(snakeInterval);
}

function updateScore(pts) {
  score += pts;
  scoreEl.textContent = score;
  if (score > (bestScores[activeGame] || 0)) {
    bestScores[activeGame] = score;
    bestEl.textContent = score;
    localStorage.setItem("tanmay_os_scores", JSON.stringify(bestScores));
  }
  if (score >= 30) unlockAchievement("gamer");
}

function gameOver(msg) {
  stopGames();
  sfx.hit();
  overlayTitle.textContent = "MISSION OVER";
  overlayDesc.textContent = `${msg} Score: ${score} (Best: ${bestScores[activeGame] || 0})`;
  startBtn.textContent = "PLAY AGAIN ⚡";
  overlay.classList.remove("hidden");
}

// --- TOUCH & SWIPE GESTURES ON CANVAS ---
let touchStartX = 0, touchStartY = 0;

arcadeCanvas.addEventListener("touchstart", (e) => {
  if (!gameRunning) return;
  e.preventDefault();
  const touch = e.touches[0];
  touchStartX = touch.clientX;
  touchStartY = touch.clientY;

  if (activeGame === "drone") {
    drone.vy = -6.2;
    sfx.jump();
  } else if (activeGame === "shooter") {
    const rect = arcadeCanvas.getBoundingClientRect();
    const scaleX = arcadeCanvas.width / rect.width;
    ship.x = Math.max(26, Math.min(arcadeCanvas.width - 26, (touch.clientX - rect.left) * scaleX));
  }
}, { passive: false });

arcadeCanvas.addEventListener("touchmove", (e) => {
  if (!gameRunning) return;
  e.preventDefault();
  const touch = e.touches[0];

  if (activeGame === "shooter") {
    const rect = arcadeCanvas.getBoundingClientRect();
    const scaleX = arcadeCanvas.width / rect.width;
    ship.x = Math.max(26, Math.min(arcadeCanvas.width - 26, (touch.clientX - rect.left) * scaleX));
  } else if (activeGame === "snake") {
    const dx = touch.clientX - touchStartX;
    const dy = touch.clientY - touchStartY;
    if (Math.abs(dx) > 22 || Math.abs(dy) > 22) {
      if (Math.abs(dx) > Math.abs(dy)) {
        handleDirection(dx > 0 ? "RIGHT" : "LEFT");
      } else {
        handleDirection(dy > 0 ? "DOWN" : "UP");
      }
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
    }
  }
}, { passive: false });

arcadeCanvas.addEventListener("mousedown", () => {
  if (gameRunning && activeGame === "drone") {
    drone.vy = -6.2;
    sfx.jump();
  }
});

// --- GAME 1: BUG BLASTER 3000 ---
let ship = { x: 380, y: 350 };
let bullets = [], bugs = [], shootTimer = 0, spawnTimer = 0;
const bugLabels = ["BUG", "404", "ERR", "LAG", "NaN"];

arcadeCanvas.addEventListener("mousemove", (e) => {
  if (!gameRunning || activeGame !== "shooter") return;
  const rect = arcadeCanvas.getBoundingClientRect();
  const scaleX = arcadeCanvas.width / rect.width;
  ship.x = Math.max(26, Math.min(arcadeCanvas.width - 26, (e.clientX - rect.left) * scaleX));
});

function startShooter() {
  ship.x = arcadeCanvas.width / 2;
  bullets = []; bugs = []; score = 0; scoreEl.textContent = "0";
  gameRunning = true;
  overlay.classList.add("hidden"); arcadeCanvas.style.touchAction = "none";

  function loop() {
    if (!gameRunning || activeGame !== "shooter") return;
    actx.fillStyle = "#060913";
    actx.fillRect(0, 0, arcadeCanvas.width, arcadeCanvas.height);

    shootTimer++;
    if (shootTimer % 14 === 0) {
      bullets.push({ x: ship.x, y: ship.y - 16 });
      sfx.laser();
    }

    spawnTimer++;
    if (spawnTimer % 44 === 0) {
      bugs.push({
        x: Math.random() * (arcadeCanvas.width - 80) + 40,
        y: -20,
        speed: 2.0 + Math.min(2.4, score * 0.015),
        label: bugLabels[Math.floor(Math.random() * bugLabels.length)]
      });
    }

    // Ship
    actx.fillStyle = "#00f5d4";
    actx.beginPath();
    actx.moveTo(ship.x, ship.y - 18);
    actx.lineTo(ship.x - 20, ship.y + 14);
    actx.lineTo(ship.x + 20, ship.y + 14);
    actx.closePath();
    actx.fill();

    // Bullets
    actx.fillStyle = "#3a86ff";
    for (let i = bullets.length - 1; i >= 0; i--) {
      bullets[i].y -= 7.5;
      actx.fillRect(bullets[i].x - 2.5, bullets[i].y, 5, 14);
      if (bullets[i].y < 0) bullets.splice(i, 1);
    }

    // Bugs
    for (let i = bugs.length - 1; i >= 0; i--) {
      const b = bugs[i];
      b.y += b.speed;
      actx.fillStyle = "rgba(255, 42, 109, 0.22)";
      actx.strokeStyle = "#ff2a6d";
      actx.lineWidth = 2;
      actx.fillRect(b.x - 26, b.y - 15, 52, 28);
      actx.strokeRect(b.x - 26, b.y - 15, 52, 28);
      actx.fillStyle = "#fff";
      actx.font = "bold 13px JetBrains Mono";
      actx.textAlign = "center";
      actx.fillText(b.label, b.x, b.y + 4);

      for (let j = bullets.length - 1; j >= 0; j--) {
        if (Math.abs(bullets[j].x - b.x) < 28 && Math.abs(bullets[j].y - b.y) < 18) {
          bullets.splice(j, 1);
          bugs.splice(i, 1);
          sfx.hit();
          updateScore(10);
          break;
        }
      }

      if (b && b.y > arcadeCanvas.height - 20) {
        gameOver("A bug breached the firewall!");
        return;
      }
    }
    animId = requestAnimationFrame(loop);
  }
  loop();
}

// --- GAME 2: CYBER DRONE (ONE-TAP MOBILE SPECIAL) ---
let drone = { x: 140, y: 180, vy: 0, r: 14 };
let pipes = [], pipeTimer = 0;

function startDrone() {
  drone = { x: 140, y: 180, vy: -4, r: 14 };
  pipes = []; pipeTimer = 0; score = 0; scoreEl.textContent = "0";
  gameRunning = true;
  overlay.classList.add("hidden"); arcadeCanvas.style.touchAction = "none";

  function loop() {
    if (!gameRunning || activeGame !== "drone") return;
    actx.fillStyle = "#060913";
    actx.fillRect(0, 0, arcadeCanvas.width, arcadeCanvas.height);

    drone.vy += 0.32;
    drone.y += drone.vy;

    pipeTimer++;
    if (pipeTimer % 95 === 0) {
      const gap = 128;
      const topH = Math.random() * (arcadeCanvas.height - gap - 90) + 45;
      pipes.push({ x: arcadeCanvas.width, topH, gap, passed: false });
    }

    // Draw Drone
    actx.fillStyle = "#00f5d4";
    actx.beginPath();
    actx.arc(drone.x, drone.y, drone.r, 0, Math.PI * 2);
    actx.fill();
    actx.strokeStyle = "#fff";
    actx.lineWidth = 2;
    actx.stroke();

    for (let i = pipes.length - 1; i >= 0; i--) {
      const p = pipes[i];
      p.x -= 3.4;

      actx.fillStyle = "#ff2a6d";
      actx.fillRect(p.x, 0, 44, p.topH);
      actx.fillRect(p.x, p.topH + p.gap, 44, arcadeCanvas.height - (p.topH + p.gap));

      if (!p.passed && p.x + 44 < drone.x) {
        p.passed = true;
        sfx.eat();
        updateScore(10);
      }

      if (
        drone.x + drone.r > p.x && drone.x - drone.r < p.x + 44 &&
        (drone.y - drone.r < p.topH || drone.y + drone.r > p.topH + p.gap)
      ) {
        gameOver("Drone hit a laser firewall!");
        return;
      }

      if (p.x < -50) pipes.splice(i, 1);
    }

    if (drone.y < 10 || drone.y > arcadeCanvas.height - 10) {
      gameOver("Drone lost altitude!");
      return;
    }

    animId = requestAnimationFrame(loop);
  }
  loop();
}

// --- GAME 3: NEON CYBER-SNAKE ---
let snake = [], snakeDir = "RIGHT", food = { x: 200, y: 200 };
const box = 20;

function spawnFood() {
  const cols = Math.floor(arcadeCanvas.width / box);
  const rows = Math.floor(arcadeCanvas.height / box);
  food = { x: Math.floor(Math.random() * cols) * box, y: Math.floor(Math.random() * rows) * box };
}

function startSnake() {
  snake = [{ x: 160, y: 180 }, { x: 140, y: 180 }, { x: 120, y: 180 }];
  snakeDir = "RIGHT"; score = 0; scoreEl.textContent = "0";
  spawnFood();
  gameRunning = true;
  overlay.classList.add("hidden"); arcadeCanvas.style.touchAction = "none";

  snakeInterval = setInterval(() => {
    if (!gameRunning || activeGame !== "snake") return;
    actx.fillStyle = "#060913";
    actx.fillRect(0, 0, arcadeCanvas.width, arcadeCanvas.height);

    actx.fillStyle = "#ff2a6d";
    actx.beginPath();
    actx.arc(food.x + box / 2, food.y + box / 2, 8, 0, Math.PI * 2);
    actx.fill();

    let headX = snake[0].x;
    let headY = snake[0].y;
    if (snakeDir === "LEFT") headX -= box;
    if (snakeDir === "RIGHT") headX += box;
    if (snakeDir === "UP") headY -= box;
    if (snakeDir === "DOWN") headY += box;

    if (
      headX < 0 || headX >= arcadeCanvas.width ||
      headY < 0 || headY >= arcadeCanvas.height ||
      snake.some(seg => seg.x === headX && seg.y === headY)
    ) {
      gameOver("Snake hit the grid wall!");
      return;
    }

    const newHead = { x: headX, y: headY };
    if (headX === food.x && headY === food.y) {
      sfx.eat();
      updateScore(10);
      spawnFood();
    } else {
      snake.pop();
    }
    snake.unshift(newHead);

    snake.forEach((seg, idx) => {
      actx.fillStyle = idx === 0 ? "#00f5d4" : "rgba(0, 245, 212, 0.55)";
      actx.fillRect(seg.x + 1, seg.y + 1, box - 2, box - 2);
    });
  }, 115);
}

startBtn.addEventListener("click", () => {
  sfx.click();
  pushAppState();
  stopGames();
  if (activeGame === "shooter") startShooter();
  else if (activeGame === "drone") startDrone();
  else startSnake();
});

function handleDirection(dir) {
  if (!gameRunning) return;
  if (activeGame === "shooter") {
    if (dir === "LEFT") ship.x = Math.max(26, ship.x - 32);
    if (dir === "RIGHT") ship.x = Math.min(arcadeCanvas.width - 26, ship.x + 32);
  } else if (activeGame === "drone") {
    if (dir === "UP") { drone.vy = -6.2; sfx.jump(); }
  } else if (activeGame === "snake") {
    if (dir === "LEFT" && snakeDir !== "RIGHT") snakeDir = "LEFT";
    if (dir === "RIGHT" && snakeDir !== "LEFT") snakeDir = "RIGHT";
    if (dir === "UP" && snakeDir !== "DOWN") snakeDir = "UP";
    if (dir === "DOWN" && snakeDir !== "UP") snakeDir = "DOWN";
  }
}

window.addEventListener("keydown", (e) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key) && gameRunning) {
    e.preventDefault();
  }
  const k = e.key.toLowerCase();
  if (k === "arrowleft" || k === "a") handleDirection("LEFT");
  if (k === "arrowright" || k === "d") handleDirection("RIGHT");
  if (k === "arrowup" || k === "w" || k === " ") handleDirection("UP");
  if (k === "arrowdown" || k === "s") handleDirection("DOWN");
});

document.querySelectorAll(".dpad-btn").forEach((btn) => {
  btn.addEventListener("click", () => handleDirection(btn.getAttribute("data-dir")));
});

// =========================================================
// 7. FLOATING MINI-JARVIS AI CHATBOT
// =========================================================
const jarvisMsgs = document.getElementById("jarvis-messages");
const jarvisInput = document.getElementById("jarvis-input");

function toggleJarvis(forceOpen = false) {
  sfx.click();
  if (forceOpen) jarvisWin.classList.add("active");
  else jarvisWin.classList.toggle("active");
  if (jarvisWin.classList.contains("active")) {
    pushAppState();
    unlockAchievement("jarvis");
  }
}
document.getElementById("jarvis-launcher").addEventListener("click", () => toggleJarvis());
document.getElementById("mob-jarvis-btn").addEventListener("click", () => toggleJarvis());
document.getElementById("trigger-jarvis-demo").addEventListener("click", () => toggleJarvis(true));
document.getElementById("close-jarvis").addEventListener("click", () => jarvisWin.classList.remove("active"));

function getJarvisReply(q) {
  const text = q.toLowerCase();
  if (text.includes("who") || text.includes("tanmay") || text.includes("about")) {
    return "Tanmay Sahu is a Full-Stack Web & AI Developer from Chhindwara, MP. He builds intelligent study tools, cloud sync apps, and creates content on YouTube (@tanmay3.0).";
  }
  if (text.includes("project") || text.includes("build") || text.includes("work")) {
    return "Tanmay's top builds include: 1) JARVIS AI Study Assistant, 2) Universal Cloud Clipboard (copy-sys), and 3) Sahu Kirana & Restaurant Digital Storefront.";
  }
  if (text.includes("stack") || text.includes("skill") || text.includes("tech")) {
    return "His core arsenal includes HTML5, CSS3, JavaScript (ES6+), Python, Node.js, Express, and Firebase Realtime Cloud.";
  }
  if (text.includes("joke") || text.includes("funny")) {
    return "Why do programmers prefer dark mode? Because light attracts bugs! Try blasting them in Bug Blaster 3000 in the Arcade!";
  }
  return "Ask me about Tanmay's projects, tech stack, socials, or try playing the 3 touch games in the Arcade!";
}

function sendJarvisMessage(text) {
  if (!text.trim()) return;
  sfx.click();
  jarvisMsgs.innerHTML += `<div class="user-msg">${text}</div>`;
  setTimeout(() => {
    const reply = getJarvisReply(text);
    jarvisMsgs.innerHTML += `<div class="bot-msg">${reply}</div>`;
    jarvisMsgs.scrollTop = jarvisMsgs.scrollHeight;
    playTone(720, "sine", 0.06, 0.04);
  }, 260);
  jarvisMsgs.scrollTop = jarvisMsgs.scrollHeight;
}

document.getElementById("jarvis-form").addEventListener("submit", (e) => {
  e.preventDefault();
  sendJarvisMessage(jarvisInput.value);
  jarvisInput.value = "";
});

document.querySelectorAll(".chip-btn").forEach((chip) => {
  chip.addEventListener("click", () => sendJarvisMessage(chip.getAttribute("data-q")));
});

// =========================================================
// 8. PARTICLE CONSTELLATION BACKGROUND
// =========================================================
const bgCanvas = document.getElementById("bg-canvas");
const bgCtx = bgCanvas.getContext("2d");
let particles = [];

function resizeBg() {
  bgCanvas.width = window.innerWidth;
  bgCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeBg);
resizeBg();

class Particle {
  constructor() {
    this.x = Math.random() * bgCanvas.width;
    this.y = Math.random() * bgCanvas.height;
    this.vx = (Math.random() - 0.5) * 0.55;
    this.vy = (Math.random() - 0.5) * 0.55;
    this.radius = Math.random() * 1.6 + 0.5;
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    if (this.x < 0 || this.x > bgCanvas.width) this.vx *= -1;
    if (this.y < 0 || this.y > bgCanvas.height) this.vy *= -1;
  }
  draw() {
    bgCtx.beginPath();
    bgCtx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    bgCtx.fillStyle = "rgba(255, 255, 255, 0.4)";
    bgCtx.fill();
  }
}
const particleCount = window.innerWidth < 768 ? 35 : 65;
for (let i = 0; i < particleCount; i++) particles.push(new Particle());

function animateBg() {
  bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
  for (let i = 0; i < particles.length; i++) {
    particles[i].update();
    particles[i].draw();
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120) {
        bgCtx.beginPath();
        bgCtx.strokeStyle = `rgba(148, 163, 184, ${0.16 * (1 - dist / 120)})`;
        bgCtx.lineWidth = 0.7;
        bgCtx.moveTo(particles[i].x, particles[i].y);
        bgCtx.lineTo(particles[j].x, particles[j].y);
        bgCtx.stroke();
      }
    }
  }
  requestAnimationFrame(animateBg);
}
animateBg();

// =========================================================
// 9. INTERACTIVE TERMINAL (TANMAYOS v4.0)
// =========================================================
const termInput = document.getElementById("terminal-input");
const termOutput = document.getElementById("terminal-output");

function openTerminal() {
  sfx.click();
  pushAppState();
  unlockAchievement("hacker");
  termModal.classList.add("active");
  termInput.focus();
}
document.getElementById("open-terminal").addEventListener("click", openTerminal);
document.getElementById("mob-os-btn").addEventListener("click", openTerminal);
document.getElementById("trigger-terminal-demo").addEventListener("click", openTerminal);
document.getElementById("close-terminal").addEventListener("click", () => termModal.classList.remove("active"));

[projModal, trophyModal, contactModal, termModal].forEach((m) => {
  m.addEventListener("click", (e) => {
    if (e.target === m) m.classList.remove("active");
  });
});

const commands = {
  help: "Commands: <span class='cmd-hint'>whoami</span>, <span class='cmd-hint'>skills</span>, <span class='cmd-hint'>projects</span>, <span class='cmd-hint'>arcade</span>, <span class='cmd-hint'>jarvis</span>, <span class='cmd-hint'>theme</span>, <span class='cmd-hint'>clear</span>, <span class='cmd-hint'>exit</span>",
  whoami: "Tanmay Sahu — Full-Stack Web & AI Architect from Chhindwara, MP.",
  skills: "HTML5, CSS3, JS (ES6+), Python, Node.js, Express, Firebase.",
  projects: "01. JARVIS AI Study Assistant | 02. Universal Cloud Clipboard | 03. Sahu Kirana & Restaurant",
  socials: "YouTube: @tanmay3.0 | Instagram: @tanmay.sahu.45"
};

termInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    const raw = termInput.value.trim().toLowerCase();
    termInput.value = "";
    if (!raw) return;
    sfx.click();

    termOutput.innerHTML += `<p class="term-line"><span class="prompt">guest@tanmay:~$</span> ${raw}</p>`;

    if (raw === "clear") {
      termOutput.innerHTML = "";
    } else if (raw === "exit" || raw === "home") {
      closeAllModalsAndGoHome();
    } else if (raw === "theme") {
      cycleTheme();
      termOutput.innerHTML += `<p class="term-line">🎨 Switched active neon theme.</p>`;
    } else if (raw === "arcade") {
      termModal.classList.remove("active");
      document.getElementById("arcade").scrollIntoView({ behavior: "smooth" });
    } else if (raw === "jarvis") {
      termModal.classList.remove("active");
      toggleJarvis(true);
    } else if (commands[raw]) {
      termOutput.innerHTML += `<p class="term-line">${commands[raw]}</p>`;
    } else {
      termOutput.innerHTML += `<p class="term-line">Unknown command '${raw}'. Type <span class='cmd-hint'>help</span>.</p>`;
    }
    termOutput.scrollTop = termOutput.scrollHeight;
  }
});

