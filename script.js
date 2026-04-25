const canvas = document.getElementById("network-bg");
const ctx = canvas.getContext("2d");
const revealEls = document.querySelectorAll(".reveal");
const tiltEls = document.querySelectorAll(".skill-card, .project-card, .timeline-content");

let points = [];
let width = 0;
let height = 0;
let animationFrame;

function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const count = Math.min(90, Math.max(38, Math.floor(width / 18)));
  points = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.34,
    vy: (Math.random() - 0.5) * 0.34,
  }));
}

// Mouse-trail particles array
const mouseParticles = [];

function drawNetwork() {
  ctx.clearRect(0, 0, width, height);

  for (const point of points) {
    point.x += point.vx;
    point.y += point.vy;

    if (point.x < 0 || point.x > width) point.vx *= -1;
    if (point.y < 0 || point.y > height) point.vy *= -1;
  }

  for (let i = 0; i < points.length; i += 1) {
    for (let j = i + 1; j < points.length; j += 1) {
      const a = points[i];
      const b = points[j];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < 130) {
        const opacity = (1 - distance / 130) * 0.24;
        ctx.strokeStyle = `rgba(56, 232, 255, ${opacity})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }

  for (const point of points) {
    ctx.fillStyle = "rgba(104, 245, 178, 0.42)";
    ctx.fillRect(point.x, point.y, 2, 2);
  }

  // draw mouse-trail particles
  for (let i = mouseParticles.length - 1; i >= 0; i--) {
    const p = mouseParticles[i];
    p.life -= 0.025;
    p.x += p.vx;
    p.y += p.vy;
    p.r *= 0.96;
    if (p.life <= 0) {
      mouseParticles.splice(i, 1);
      continue;
    }
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(56,232,255,${p.life * 0.5})`;
    ctx.fill();
  }

  animationFrame = requestAnimationFrame(drawNetwork);
}

// ── Mouse-trail spawner ──
window.addEventListener("mousemove", (e) => {
  for (let k = 0; k < 3; k++) {
    mouseParticles.push({
      x: e.clientX + (Math.random() - 0.5) * 10,
      y: e.clientY + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 1.2,
      vy: (Math.random() - 0.5) * 1.2,
      r: Math.random() * 3 + 1,
      life: 1,
    });
  }
});

// ── Intersection reveal observer ──
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    }
  },
  { threshold: 0.14 }
);

for (const el of revealEls) {
  observer.observe(el);
}

// Observe stats-strip for statCount animation
const statsStrip = document.querySelector(".stats-strip");
if (statsStrip) observer.observe(statsStrip);

// ── 3D tilt on cards ──
for (const card of tiltEls) {
  card.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const rotateY = ((x / rect.width) - 0.5) * 6;
    const rotateX = ((y / rect.height) - 0.5) * -6;
    card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
  });

  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
}

// ── Scroll progress bar ──
const scrollBar = document.getElementById("scroll-progress");
function updateScrollProgress() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  scrollBar.style.width = `${pct}%`;
}
window.addEventListener("scroll", updateScrollProgress, { passive: true });

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
drawNetwork();

window.addEventListener("beforeunload", () => {
  cancelAnimationFrame(animationFrame);
});
