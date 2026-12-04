// =========================================================
// 1. WEB AUDIO SYNTH SOUND ENGINE (ZERO EXTERNAL FILES)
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
  laser: () => playTone(880, "sawtooth", 0.07, 0.03),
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
// 2. GAMIFIED ACHIEVEMENT SYSTEM
// =========================================================
const achievements = {
  explorer: { title: "System Inspector", desc: "Inspected a project blueprint", unlocked: false },
  hacker: { title: "Terminal Hacker", desc: "Executed a command in TanmayOS", unlocked: false },
  gamer: { title: "Arcade Champion", desc: "Scored 30+ points in the Arcade", unlocked: false },
  jarvis: { title: "AI Conversationalist", desc: "Chatted with Mini-JARVIS AI", unlocked: false }
};

function unlockAchievement(key) {
  if (!achievements[key] || achievements[key].unlocked) return;
  achievements[key].unlocked = true;
  sfx.achievement();

  const unlockedCount = Object.values(achievements).filter(a => a.unlocked).length;
  document.getElementById("trophy-count").textContent = unlockedCount;

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<span>🏆 ACHIEVEMENT UNLOCKED!</span>${achievements[key].title} — ${achievements[key].desc}`;
  document.getElementById("toast-container").appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

const trophyModal = document.getElementById("trophy-modal");
document.getElementById("open-trophies").addEventListener("click", () => {
  sfx.click();
  const list = document.getElementById("trophy-list");
  list.innerHTML = Object.values(achievements).map(a => `
    <div class="trophy-item ${a.unlocked ? "unlocked" : ""}">
      <div>
        <strong>${a.unlocked ? "🏆" : "🔒"} ${a.title}</strong>
        <p style="font-size:0.8rem; color:var(--text-muted);">${a.desc}</p>
      </div>
      <span style="font-family:var(--font-mono); font-size:0.78rem; color:var(--primary);">
        ${a.unlocked ? "UNLOCKED" : "LOCKED"}
      </span>
    </div>
  `).join("");
  trophyModal.classList.add("active");
});
document.getElementById("close-trophy-modal").addEventListener("click", () => trophyModal.classList.remove("active"));

// =========================================================
// 3. TYPEWRITER, THEME SWITCHER & VISUAL FX
// =========================================================
const roles = [
  "Full-Stack Web Architect.",
  "AI & Automation Engineer.",
  "Digital Creator (@tanmay3.0).",
  "Interactive System Builder."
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
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

const cursorDot = document.getElementById("cursor-dot");
const cursorRing = document.getElementById("cursor-ring");
window.addEventListener("mousemove", (e) => {
  cursorDot.style.left = `${e.clientX}px`;
  cursorDot.style.top = `${e.clientY}px`;
  cursorRing.animate({ left: `${e.clientX}px`, top: `${e.clientY}px` }, { duration: 220, fill: "forwards" });
});

document.querySelectorAll(".spotlight-card").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
    card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
  });
});

document.querySelectorAll(".tilt-card").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    const rotateX = (((e.clientY - rect.top) - rect.height / 2) / (rect.height / 2)) * -5;
    const rotateY = (((e.clientX - rect.left) - rect.width / 2) / (rect.width / 2)) * 5;
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
  });
  card.addEventListener("mouseleave", () => {
    card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
  });
});

// =========================================================
// 4. PROJECT BLUEPRINT MODALS & CONTACT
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

const projModal = document.getElementById("project-modal");
document.querySelectorAll(".project-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    sfx.click();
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

const contactModal = document.getElementById("contact-modal");
document.getElementById("open-contact").addEventListener("click", () => { sfx.click(); contactModal.classList.add("active"); });
document.getElementById("close-contact-modal").addEventListener("click", () => contactModal.classList.remove("active"));
document.getElementById("contact-form").addEventListener("submit", (e) => {
  e.preventDefault();
  sfx.achievement();
  const name = document.getElementById("sender-name").value.trim();
  document.getElementById("contact-feedback").textContent = `✅ Signal transmitted from ${name}! DM @tanmay.sahu.45 for instant response.`;
  e.target.reset();
});

document.getElementById("copy-handle-btn").addEventListener("click", () => {
  sfx.click();
  navigator.clipboard.writeText("@tanmay.sahu.45");
  document.getElementById("copy-status-title").textContent = "Copied! ✅";
  document.getElementById("copy-status-sub").textContent = "@tanmay.sahu.45 copied to clipboard";
  setTimeout(() => {
    document.getElementById("copy-status-title").textContent = "Copy Creator Handle";
    document.getElementById("copy-status-sub").textContent = "Click to copy @tanmay.sahu.45";
  }, 2500);
});

// =========================================================
// 5. PLAYABLE ARCADE ENGINE (BUG BLASTER + NEON SNAKE)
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
let bestScores = { shooter: 0, snake: 0 };
let animId = null;
let snakeInterval = null;

// Switch Game Tabs
document.querySelectorAll(".game-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    sfx.click();
    document.querySelectorAll(".game-tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    activeGame = tab.getAttribute("data-game");
    stopGames();
    score = 0;
    scoreEl.textContent = "0";
    bestEl.textContent = bestScores[activeGame];
    overlay.classList.remove("hidden");
    if (activeGame === "shooter") {
      overlayTitle.textContent = "BUG BLASTER 3000";
      overlayDesc.textContent = "Move with Mouse or Left/Right Arrows. Auto-fire engaged! Blast incoming bugs.";
    } else {
      overlayTitle.textContent = "NEON CYBER-SNAKE";
      overlayDesc.textContent = "Use Arrow Keys, WASD, or the D-Pad below to collect glowing Data Nodes.";
    }
  });
});

function stopGames() {
  gameRunning = false;
  if (animId) cancelAnimationFrame(animId);
  if (snakeInterval) clearInterval(snakeInterval);
}

function updateScore(pts) {
  score += pts;
  scoreEl.textContent = score;
  if (score > bestScores[activeGame]) {
    bestScores[activeGame] = score;
    bestEl.textContent = score;
  }
  if (score >= 30) unlockAchievement("gamer");
}

function gameOver(msg) {
  stopGames();
  sfx.hit();
  overlayTitle.textContent = "SYSTEM CRASHED!";
  overlayDesc.textContent = `${msg} Final Score: ${score}`;
  startBtn.textContent = "PLAY AGAIN ⚡";
  overlay.classList.remove("hidden");
}

// --- GAME 1: BUG BLASTER 3000 ---
let ship = { x: 380, y: 335, w: 36, h: 24 };
let bullets = [];
let bugs = [];
let shootTimer = 0;
let spawnTimer = 0;
const bugLabels = ["BUG", "404", "ERR", "LAG", "NaN"];

arcadeCanvas.addEventListener("mousemove", (e) => {
  if (!gameRunning || activeGame !== "shooter") return;
  const rect = arcadeCanvas.getBoundingClientRect();
  const scaleX = arcadeCanvas.width / rect.width;
  ship.x = Math.max(24, Math.min(arcadeCanvas.width - 24, (e.clientX - rect.left) * scaleX));
});

function startShooter() {
  ship.x = arcadeCanvas.width / 2;
  bullets = [];
  bugs = [];
  score = 0;
  scoreEl.textContent = "0";
  gameRunning = true;
  overlay.classList.add("hidden");

  function loop() {
    if (!gameRunning || activeGame !== "shooter") return;
    actx.fillStyle = "#060913";
    actx.fillRect(0, 0, arcadeCanvas.width, arcadeCanvas.height);

    // Subtle Grid
    actx.strokeStyle = "rgba(255,255,255,0.03)";
    for (let x = 0; x < arcadeCanvas.width; x += 40) {
      actx.beginPath(); actx.moveTo(x, 0); actx.lineTo(x, arcadeCanvas.height); actx.stroke();
    }

    // Auto-shoot
    shootTimer++;
    if (shootTimer % 14 === 0) {
      bullets.push({ x: ship.x, y: ship.y - 14 });
      sfx.laser();
    }

    // Spawn bugs
    spawnTimer++;
    if (spawnTimer % 42 === 0) {
      bugs.push({
        x: Math.random() * (arcadeCanvas.width - 70) + 35,
        y: -20,
        speed: 2.1 + Math.min(2.5, score * 0.02),
        label: bugLabels[Math.floor(Math.random() * bugLabels.length)]
      });
    }

    // Draw Ship
    actx.fillStyle = "#00f5d4";
    actx.beginPath();
    actx.moveTo(ship.x, ship.y - 16);
    actx.lineTo(ship.x - 18, ship.y + 14);
    actx.lineTo(ship.x + 18, ship.y + 14);
    actx.closePath();
    actx.fill();

    // Update & Draw Bullets
    actx.fillStyle = "#3a86ff";
    for (let i = bullets.length - 1; i >= 0; i--) {
      bullets[i].y -= 7;
      actx.fillRect(bullets[i].x - 2, bullets[i].y, 4, 12);
      if (bullets[i].y < 0) bullets.splice(i, 1);
    }

    // Update & Draw Bugs
    for (let i = bugs.length - 1; i >= 0; i--) {
      const b = bugs[i];
      b.y += b.speed;

      actx.fillStyle = "rgba(255, 42, 109, 0.2)";
      actx.strokeStyle = "#ff2a6d";
      actx.lineWidth = 1.5;
      actx.fillRect(b.x - 24, b.y - 14, 48, 26);
      actx.strokeRect(b.x - 24, b.y - 14, 48, 26);
      actx.fillStyle = "#fff";
      actx.font = "bold 12px JetBrains Mono";
      actx.textAlign = "center";
      actx.fillText(b.label, b.x, b.y + 4);

      // Bullet collision
      for (let j = bullets.length - 1; j >= 0; j--) {
        if (Math.abs(bullets[j].x - b.x) < 26 && Math.abs(bullets[j].y - b.y) < 16) {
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

// --- GAME 2: NEON CYBER-SNAKE ---
let snake = [];
let snakeDir = "RIGHT";
let food = { x: 200, y: 200 };
const box = 20;

function spawnFood() {
  const cols = Math.floor(arcadeCanvas.width / box);
  const rows = Math.floor(arcadeCanvas.height / box);
  food = {
    x: Math.floor(Math.random() * cols) * box,
    y: Math.floor(Math.random() * rows) * box
  };
}

function startSnake() {
  snake = [{ x: 160, y: 180 }, { x: 140, y: 180 }, { x: 120, y: 180 }];
  snakeDir = "RIGHT";
  score = 0;
  scoreEl.textContent = "0";
  spawnFood();
  gameRunning = true;
  overlay.classList.add("hidden");

  snakeInterval = setInterval(() => {
    if (!gameRunning || activeGame !== "snake") return;
    actx.fillStyle = "#060913";
    actx.fillRect(0, 0, arcadeCanvas.width, arcadeCanvas.height);

    // Draw Food
    actx.fillStyle = "#ff2a6d";
    actx.beginPath();
    actx.arc(food.x + box / 2, food.y + box / 2, 8, 0, Math.PI * 2);
    actx.fill();

    // Move Head
    let headX = snake[0].x;
    let headY = snake[0].y;
    if (snakeDir === "LEFT") headX -= box;
    if (snakeDir === "RIGHT") headX += box;
    if (snakeDir === "UP") headY -= box;
    if (snakeDir === "DOWN") headY += box;

    // Wall or Self Collision
    if (
      headX < 0 || headX >= arcadeCanvas.width ||
      headY < 0 || headY >= arcadeCanvas.height ||
      snake.some(seg => seg.x === headX && seg.y === headY)
    ) {
      gameOver("Snake collided with the grid!");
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

    // Draw Snake
    snake.forEach((seg, idx) => {
      actx.fillStyle = idx === 0 ? "#00f5d4" : "rgba(0, 245, 212, 0.55)";
      actx.fillRect(seg.x + 1, seg.y + 1, box - 2, box - 2);
    });
  }, 105);
}

startBtn.addEventListener("click", () => {
  sfx.click();
  stopGames();
  if (activeGame === "shooter") startShooter();
  else startSnake();
});

// Keyboard & D-Pad Controls
function handleDirection(dir) {
  if (!gameRunning) return;
  if (activeGame === "shooter") {
    if (dir === "LEFT") ship.x = Math.max(24, ship.x - 28);
    if (dir === "RIGHT") ship.x = Math.min(arcadeCanvas.width - 24, ship.x + 28);
  } else if (activeGame === "snake") {
    if (dir === "LEFT" && snakeDir !== "RIGHT") snakeDir = "LEFT";
    if (dir === "RIGHT" && snakeDir !== "LEFT") snakeDir = "RIGHT";
    if (dir === "UP" && snakeDir !== "DOWN") snakeDir = "UP";
    if (dir === "DOWN" && snakeDir !== "UP") snakeDir = "DOWN";
  }
}

window.addEventListener("keydown", (e) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key) && gameRunning) {
    e.preventDefault();
  }
  const k = e.key.toLowerCase();
  if (k === "arrowleft" || k === "a") handleDirection("LEFT");
  if (k === "arrowright" || k === "d") handleDirection("RIGHT");
  if (k === "arrowup" || k === "w") handleDirection("UP");
  if (k === "arrowdown" || k === "s") handleDirection("DOWN");
});

document.querySelectorAll(".dpad-btn").forEach((btn) => {
  btn.addEventListener("click", () => handleDirection(btn.getAttribute("data-dir")));
});

// =========================================================
// 6. FLOATING MINI-JARVIS AI CHATBOT
// =========================================================
const jarvisWin = document.getElementById("jarvis-window");
const jarvisMsgs = document.getElementById("jarvis-messages");
const jarvisInput = document.getElementById("jarvis-input");

function toggleJarvis(forceOpen = false) {
  sfx.click();
  if (forceOpen) jarvisWin.classList.add("active");
  else jarvisWin.classList.toggle("active");
  if (jarvisWin.classList.contains("active")) {
    unlockAchievement("jarvis");
    jarvisInput.focus();
  }
}
document.getElementById("jarvis-launcher").addEventListener("click", () => toggleJarvis());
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
    return "Why do programmers prefer dark mode? Because light attracts bugs! Speaking of bugs—try blasting them in the Arcade section above.";
  }
  if (text.includes("contact") || text.includes("instagram") || text.includes("youtube")) {
    return "You can connect with Tanmay on YouTube (@tanmay3.0) or Instagram (@tanmay.sahu.45), or click 'Send Signal' in the hero section!";
  }
  return "Interesting query! Ask me about Tanmay's projects, tech stack, socials, or try playing Bug Blaster 3000 in the Arcade!";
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
  }, 300);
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
// 7. INTERACTIVE PARTICLE CONSTELLATION BACKGROUND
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
    this.vx = (Math.random() - 0.5) * 0.65;
    this.vy = (Math.random() - 0.5) * 0.65;
    this.radius = Math.random() * 1.8 + 0.6;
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
    bgCtx.fillStyle = "rgba(255, 255, 255, 0.42)";
    bgCtx.fill();
  }
}
for (let i = 0; i < 65; i++) particles.push(new Particle());

function animateBg() {
  bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
  for (let i = 0; i < particles.length; i++) {
    particles[i].update();
    particles[i].draw();
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 130) {
        bgCtx.beginPath();
        bgCtx.strokeStyle = `rgba(148, 163, 184, ${0.18 * (1 - dist / 130)})`;
        bgCtx.lineWidth = 0.8;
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
// 8. HACKER TERMINAL (TANMAYOS v3.0)
// =========================================================
const termModal = document.getElementById("terminal-modal");
const termInput = document.getElementById("terminal-input");
const termOutput = document.getElementById("terminal-output");

function openTerminal() {
  sfx.click();
  unlockAchievement("hacker");
  termModal.classList.add("active");
  termInput.focus();
}
document.getElementById("open-terminal").addEventListener("click", openTerminal);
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
    } else if (raw === "exit") {
      termModal.classList.remove("active");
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
