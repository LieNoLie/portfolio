const themeToggle = document.getElementById("theme-toggle");
const themeIcon = themeToggle.querySelector(".theme-icon");
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.querySelector(".nav-links");
const yearEl = document.getElementById("year");
const canvas = document.getElementById("starfield");
const context = canvas.getContext("2d", { alpha: true });
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let stars = [];
let width = 0;
let height = 0;
let frame = 0;

yearEl.textContent = new Date().getFullYear();

const savedTheme = localStorage.getItem("theme") || "dark";
document.documentElement.setAttribute("data-theme", savedTheme);
themeIcon.textContent = savedTheme === "dark" ? "☀️" : "🌙";

themeToggle.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("theme", next);
  themeIcon.textContent = next === "dark" ? "☀️" : "🌙";
});

menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Đóng menu" : "Mở menu");
  menuToggle.textContent = isOpen ? "×" : "☰";
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Mở menu");
    menuToggle.textContent = "☰";
  });
});

function makeStars() {
  const density = Math.min(1, (width * height) / 900000);
  const count = Math.round(105 * density) + 35;
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: Math.random() * 1.35 + 0.25,
    alpha: Math.random() * 0.65 + 0.2,
    twinkle: Math.random() * 0.018 + 0.004,
    drift: Math.random() * 0.12 + 0.025,
    hue: Math.random() > 0.84 ? 190 : 245
  }));
}

function resizeCanvas() {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * pixelRatio);
  canvas.height = Math.floor(height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  makeStars();
  if (reducedMotion.matches) drawStars(false);
}

function drawStars(animate = true) {
  context.clearRect(0, 0, width, height);
  for (const star of stars) {
    if (animate) {
      star.alpha += star.twinkle * (Math.random() > 0.5 ? 1 : -1);
      star.alpha = Math.max(0.15, Math.min(0.9, star.alpha));
      star.y -= star.drift;
      if (star.y < -2) {
        star.y = height + 2;
        star.x = Math.random() * width;
      }
    }
    context.beginPath();
    context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    context.fillStyle = `hsla(${star.hue}, 95%, 85%, ${star.alpha})`;
    context.shadowBlur = star.radius > 1.1 ? 9 : 0;
    context.shadowColor = "#9b8cff";
    context.fill();
  }
  context.shadowBlur = 0;
  if (animate) frame = requestAnimationFrame(() => drawStars(true));
}

function startStarfield() {
  cancelAnimationFrame(frame);
  if (reducedMotion.matches) drawStars(false);
  else drawStars(true);
}

window.addEventListener("resize", resizeCanvas, { passive: true });
document.addEventListener("visibilitychange", () => {
  if (document.hidden) cancelAnimationFrame(frame);
  else startStarfield();
});
reducedMotion.addEventListener?.("change", startStarfield);
resizeCanvas();
startStarfield();
