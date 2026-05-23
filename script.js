const canvas = document.querySelector("#signalCanvas");
const ctx = canvas.getContext("2d");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let width = 0;
let height = 0;
let ratio = 1;
let pointerX = 0.5;
let pointerY = 0.5;

const nodes = Array.from({ length: 84 }, (_, index) => ({
  x: (index * 61) % 100,
  y: (index * 37) % 100,
  radius: 0.9 + (index % 4) * 0.38,
  speed: 0.14 + (index % 8) * 0.025,
  color: index % 3,
}));

function resizeCanvas() {
  ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function draw(time = 0) {
  ctx.clearRect(0, 0, width, height);

  const gradient = ctx.createRadialGradient(
    width * pointerX,
    height * pointerY,
    0,
    width * 0.5,
    height * 0.5,
    Math.max(width, height),
  );
  gradient.addColorStop(0, "rgba(105, 231, 255, 0.16)");
  gradient.addColorStop(0.28, "rgba(154, 124, 255, 0.1)");
  gradient.addColorStop(0.68, "rgba(183, 255, 115, 0.04)");
  gradient.addColorStop(1, "rgba(8, 11, 18, 0.98)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  if (!reduceMotion) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    nodes.forEach((node, index) => {
      const drift = time * 0.001 * node.speed;
      const x = ((node.x / 100) * width + Math.cos(drift + index) * 42 + (pointerX - 0.5) * 50) % width;
      const y = ((node.y / 100) * height + Math.sin(drift + index) * 36 + (pointerY - 0.5) * 50) % height;

      ctx.beginPath();
      ctx.arc(x < 0 ? x + width : x, y < 0 ? y + height : y, node.radius, 0, Math.PI * 2);
      ctx.fillStyle =
        node.color === 0
          ? "rgba(105, 231, 255, 0.5)"
          : node.color === 1
            ? "rgba(154, 124, 255, 0.4)"
            : "rgba(183, 255, 115, 0.32)";
      ctx.fill();
    });
    ctx.restore();
  }

  requestAnimationFrame(draw);
}

function observeReveals() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18 },
  );

  document.querySelectorAll(".reveal").forEach((element, index) => {
    element.style.transitionDelay = `${Math.min(index * 48, 280)}ms`;
    observer.observe(element);
  });
}

window.addEventListener("resize", resizeCanvas);
window.addEventListener("pointermove", (event) => {
  pointerX = event.clientX / window.innerWidth;
  pointerY = event.clientY / window.innerHeight;
});

resizeCanvas();
observeReveals();
requestAnimationFrame(draw);
