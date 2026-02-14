// ---------- Helpers ----------
const $ = (s) => document.querySelector(s);
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const rand = (min, max) => Math.random() * (max - min) + min;

// ---------- Elements ----------
const yesBtn = $("#yesBtn");
const noBtn = $("#noBtn");
const replayBtn = $("#replayBtn");
const downloadBtn = $("#downloadBtn");
const card = $("#card");
const final = $("#final");
const microText = $("#microText");

const heartsCanvas = $("#hearts");
const confettiCanvas = $("#confetti");
const hctx = heartsCanvas.getContext("2d");
const cctx = confettiCanvas.getContext("2d");

// ✅ Music elements
const bgMusic = $("#bgMusic");
const musicBtn = $("#musicBtn");
let musicOn = false;

function updateMusicUI(){
  if(!musicBtn) return;
  musicBtn.textContent = musicOn ? "🔈 Music: On" : "🔊 Music: Off";
}

async function startMusic(){
  if(!bgMusic) return;
  try{
    bgMusic.volume = 0.75;
    await bgMusic.play();
    musicOn = true;
    updateMusicUI();
  }catch(err){
    // autoplay blocked until user interaction
    musicOn = false;
    updateMusicUI();
  }
}

function stopMusic(){
  if(!bgMusic) return;
  bgMusic.pause();
  musicOn = false;
  updateMusicUI();
}

musicBtn?.addEventListener("click", async () => {
  if(!musicOn) await startMusic();
  else stopMusic();
});

// ✅ Important: Start music on FIRST click anywhere (fix autoplay rules)
window.addEventListener("click", async () => {
  if(!musicOn) await startMusic();
}, { once: true });

// ---------- Canvas resize ----------
let w, h, dpr;

function resize() {
  dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  w = Math.floor(window.innerWidth);
  h = Math.floor(window.innerHeight);

  [heartsCanvas, confettiCanvas].forEach(cv => {
    cv.width = Math.floor(w * dpr);
    cv.height = Math.floor(h * dpr);
    cv.style.width = w + "px";
    cv.style.height = h + "px";
  });

  hctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  keepNoInBounds();
}
window.addEventListener("resize", resize);

// ---------- Floating Hearts ----------
const hearts = [];
function spawnHeart() {
  const size = rand(10, 26);
  hearts.push({
    x: rand(0, w),
    y: h + size + rand(0, 100),
    vy: rand(0.6, 1.8),
    vx: rand(-0.4, 0.4),
    rot: rand(0, Math.PI),
    vr: rand(-0.01, 0.01),
    size,
    life: rand(0.65, 1.0),
    hue: rand(320, 360)
  });
  if (hearts.length > 120) hearts.shift();
}

function drawHeart(ctx, x, y, s, rot, alpha, hue) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;

  ctx.beginPath();
  const t = s / 16;
  ctx.moveTo(0, -6 * t);
  ctx.bezierCurveTo(8 * t, -14 * t, 18 * t, -2 * t, 0, 14 * t);
  ctx.bezierCurveTo(-18 * t, -2 * t, -8 * t, -14 * t, 0, -6 * t);
  ctx.closePath();

  const grad = ctx.createLinearGradient(-s, -s, s, s);
  grad.addColorStop(0, `hsla(${hue}, 100%, 70%, ${alpha})`);
  grad.addColorStop(1, `hsla(${hue - 40}, 100%, 60%, ${alpha})`);
  ctx.fillStyle = grad;
  ctx.shadowColor = `hsla(${hue}, 100%, 70%, ${alpha})`;
  ctx.shadowBlur = 18;
  ctx.fill();

  ctx.restore();
}

function heartsLoop() {
  hctx.clearRect(0, 0, w, h);
  if (Math.random() < 0.55) spawnHeart();

  for (let i = hearts.length - 1; i >= 0; i--) {
    const p = hearts[i];
    p.y -= p.vy;
    p.x += p.vx;
    p.rot += p.vr;

    drawHeart(hctx, p.x, p.y, p.size, p.rot, p.life * 0.85, p.hue);

    if (p.y < -40) hearts.splice(i, 1);
  }
  requestAnimationFrame(heartsLoop);
}

// ---------- Confetti ----------
let confetti = [];
let confettiActive = false;

function burstConfetti() {
  confettiActive = true;
  confetti = [];
  const count = 220;

  for (let i = 0; i < count; i++) {
    confetti.push({
      x: w / 2 + rand(-40, 40),
      y: h / 2 + rand(-20, 20),
      vx: rand(-6, 6),
      vy: rand(-10, -2),
      g: rand(0.14, 0.24),
      size: rand(4, 9),
      rot: rand(0, Math.PI),
      vr: rand(-0.18, 0.18),
      life: rand(90, 160),
      hue: rand(300, 360)
    });
  }
  setTimeout(() => (confettiActive = false), 2500);
}

function confettiLoop() {
  cctx.clearRect(0, 0, w, h);

  if (!confettiActive) {
    requestAnimationFrame(confettiLoop);
    return;
  }

  for (let i = confetti.length - 1; i >= 0; i--) {
    const p = confetti[i];
    p.vy += p.g;
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vr;
    p.life--;

    cctx.save();
    cctx.translate(p.x, p.y);
    cctx.rotate(p.rot);
    cctx.globalAlpha = clamp(p.life / 120, 0, 1);
    cctx.fillStyle = `hsla(${p.hue}, 100%, 70%, 1)`;
    cctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
    cctx.restore();

    if (p.life <= 0 || p.y > h + 30) confetti.splice(i, 1);
  }

  requestAnimationFrame(confettiLoop);
}

// ---------- No button runs away ----------
const noLines = [
  "Hehe… try again 😶‍🌫️",
  "Nope button is shy 🫣",
  "Nice try 😌",
  "I’m avoiding that… 😅",
  "Tap YES 😇",
  "My legs are faster 🏃‍♀️💨"
];
let noCount = 0;

function keepNoInBounds() {
  if (getComputedStyle(noBtn).position !== "absolute") return;

  const rect = noBtn.getBoundingClientRect();
  let left = parseFloat(noBtn.style.left || rect.left);
  let top = parseFloat(noBtn.style.top || rect.top);

  left = clamp(left, 12, w - rect.width - 12);
  top = clamp(top, 12, h - rect.height - 12);

  noBtn.style.left = left + "px";
  noBtn.style.top = top + "px";
}

function flee() {
  const rect = noBtn.getBoundingClientRect();
  noBtn.style.position = "absolute";
  noBtn.style.left = rect.left + "px";
  noBtn.style.top = rect.top + "px";
  noBtn.style.zIndex = 10;

  const bw = rect.width;
  const bh = rect.height;

  const newLeft = rand(12, w - bw - 12);
  const newTop = rand(12, h - bh - 12);

  noBtn.animate(
    [
      { transform: "translate(0,0) scale(1)" },
      { transform: "translate(0,-2px) scale(1.02)" },
      { transform: `translate(${newLeft - rect.left}px, ${newTop - rect.top}px) scale(1)` }
    ],
    { duration: 380, easing: "cubic-bezier(.2,.9,.2,1)" }
  );

  noBtn.style.left = newLeft + "px";
  noBtn.style.top = newTop + "px";

  noCount++;
  microText.textContent = noLines[noCount % noLines.length];
}

noBtn.addEventListener("mouseenter", flee);
noBtn.addEventListener("click", flee);
noBtn.addEventListener("focus", flee);

// ---------- YES flow ----------
function showFinal() {
  card.animate(
    [
      { transform: "translateY(0) scale(1)", opacity: 1, filter: "blur(0px)" },
      { transform: "translateY(10px) scale(.98)", opacity: 0, filter: "blur(4px)" }
    ],
    { duration: 500, easing: "cubic-bezier(.2,.9,.2,1)", fill: "forwards" }
  );

  setTimeout(() => {
    card.classList.add("hidden");
    final.classList.remove("hidden");
    final.animate(
      [
        { transform: "translateY(12px) scale(.98)", opacity: 0, filter: "blur(4px)" },
        { transform: "translateY(0) scale(1)", opacity: 1, filter: "blur(0px)" }
      ],
      { duration: 650, easing: "cubic-bezier(.2,.9,.2,1)", fill: "forwards" }
    );
  }, 420);
}

yesBtn.addEventListener("click", async () => {
  await startMusic();      // ✅ start music when YES clicked
  burstConfetti();
  showFinal();
});

// ---------- Replay ----------
replayBtn?.addEventListener("click", () => {
  final.classList.add("hidden");
  card.classList.remove("hidden");
  card.style.opacity = "";
  card.style.filter = "";
  card.style.transform = "";

  noBtn.style.position = "";
  noBtn.style.left = "";
  noBtn.style.top = "";
  noBtn.style.zIndex = "";

  noCount = 0;
  microText.textContent = "Tip: the “No” button is… kinda shy 😅";

  card.animate(
    [
      { transform: "translateY(12px) scale(.98)", opacity: 0 },
      { transform: "translateY(0) scale(1)", opacity: 1 }
    ],
    { duration: 520, easing: "cubic-bezier(.2,.9,.2,1)" }
  );
});

// ---------- Download sweet message ----------
downloadBtn?.addEventListener("click", () => {
  const msg =
`Happy Valentine's Day 💖

I just wanted to say:
You mean a lot to me, and I’m really happy you said YES.

— from your Valentine 💌
`;
  const blob = new Blob([msg], { type: "text/plain" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "valentine-message.txt";
  document.body.appendChild(a);
  a.click();
  a.remove();

  URL.revokeObjectURL(url);
});

// ---------- Start ----------
resize();
heartsLoop();
confettiLoop();
updateMusicUI();
