const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");
const soundButton = document.getElementById("soundButton");
let particles = [];
let audioContext;
let soundEnabled = false;

function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * ratio;
  canvas.height = window.innerHeight * ratio;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function burst(x, y, count = 55) {
  const colors = ["#e8c66d", "#fff8df", "#66b5ff", "#ff5370", "#72f1b8", "#ffffff"];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.12;
    const speed = 2.5 + Math.random() * 5;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 85 + Math.random() * 40,
      size: 1.5 + Math.random() * 2.5,
      color: colors[Math.floor(Math.random() * colors.length)]
    });
  }
  if (soundEnabled) playPop();
}

function playPop() {
  if (!audioContext) audioContext = new AudioContext();
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(90 + Math.random() * 120, audioContext.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(30, audioContext.currentTime + 0.16);
  gain.gain.setValueAtTime(0.035, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.18);
  oscillator.connect(gain).connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + 0.18);
}

function animate() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  particles = particles.filter(p => p.life > 0);
  particles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.025;
    p.vx *= 0.992;
    p.life -= 1;
    ctx.globalAlpha = Math.min(1, p.life / 35);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  requestAnimationFrame(animate);
}

function celebrate() {
  burst(window.innerWidth * 0.18, window.innerHeight * 0.2, 42);
  setTimeout(() => burst(window.innerWidth * 0.82, window.innerHeight * 0.16, 48), 180);
  setTimeout(() => burst(window.innerWidth * 0.5, window.innerHeight * 0.12, 60), 420);
}

function updateCountdown() {
  const now = new Date();
  const target = new Date(now.getFullYear() + 1, 0, 1);
  const distance = Math.max(0, target - now);
  const days = Math.floor(distance / 86400000);
  const hours = Math.floor((distance % 86400000) / 3600000);
  const minutes = Math.floor((distance % 3600000) / 60000);
  const seconds = Math.floor((distance % 60000) / 1000);
  document.getElementById("days").textContent = String(days).padStart(2, "0");
  document.getElementById("hours").textContent = String(hours).padStart(2, "0");
  document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
  document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
}

soundButton.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  soundButton.textContent = soundEnabled ? "♫" : "♪";
  soundButton.setAttribute("aria-label", soundEnabled ? "Turn celebration sound off" : "Turn celebration sound on");
  if (soundEnabled) {
    if (!audioContext) audioContext = new AudioContext();
    celebrate();
  }
});

const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxClose = document.getElementById("lightboxClose");

function openLightbox(button) {
  lightboxImage.src = button.dataset.image;
  lightboxImage.onerror = () => {
    lightboxImage.onerror = null;
    lightboxImage.src = button.dataset.fallback;
  };
  lightboxImage.alt = button.dataset.caption;
  lightboxCaption.textContent = button.dataset.caption;
  lightbox.hidden = false;
  lightboxClose.focus();
}

function closeLightbox() {
  lightbox.hidden = true;
  lightboxImage.src = "";
}

document.querySelectorAll("[data-image]").forEach(button => {
  button.addEventListener("click", () => openLightbox(button));
});

lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", event => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !lightbox.hidden) closeLightbox();
});

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
animate();
updateCountdown();
setInterval(updateCountdown, 1000);
setTimeout(celebrate, 650);
setInterval(() => {
  burst(
    80 + Math.random() * (window.innerWidth - 160),
    70 + Math.random() * (window.innerHeight * 0.55),
    55 + Math.floor(Math.random() * 40)
  );
}, 1700);
