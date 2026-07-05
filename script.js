const header = document.querySelector("[data-header]");
const themeToggle = document.querySelector("[data-theme-toggle]");
const canvas = document.querySelector("[data-network-canvas]");
const savedTheme = window.localStorage.getItem("resume-theme");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (savedTheme === "light") {
  document.body.classList.add("light");
}

const updateHeader = () => {
  header.classList.toggle("scrolled", window.scrollY > 16);
};

window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light");
  window.localStorage.setItem("resume-theme", document.body.classList.contains("light") ? "light" : "dark");
});

document
  .querySelectorAll(".section-heading, .intro-grid, .feature-card, .split-media, .split-copy, .timeline article, .credentials > div, .footer > div")
  .forEach((element) => element.setAttribute("data-reveal", ""));

if (!prefersReducedMotion) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 }
  );

  document.querySelectorAll("[data-reveal]").forEach((element) => revealObserver.observe(element));

  document
    .querySelectorAll(".feature-card, .metrics div, .timeline article, .credential-grid article, .initiative-list article")
    .forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
        card.style.setProperty("--my", `${event.clientY - rect.top}px`);
      });
    });
}

if (canvas && !prefersReducedMotion) {
  const ctx = canvas.getContext("2d");
  const points = [];
  let width = 0;
  let height = 0;
  let animationFrame = 0;

  const resizeCanvas = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    points.length = 0;
    const count = Math.min(76, Math.max(34, Math.floor(width / 22)));
    for (let index = 0; index < count; index += 1) {
      points.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.8 + 0.7,
      });
    }
  };

  const drawNetwork = () => {
    ctx.clearRect(0, 0, width, height);
    const lightMode = document.body.classList.contains("light");
    const lineColor = lightMode ? "rgba(21, 90, 120," : "rgba(79, 213, 255,";
    const nodeColor = lightMode ? "rgba(16, 112, 142, 0.62)" : "rgba(113, 231, 170, 0.7)";

    points.forEach((point) => {
      point.x += point.vx;
      point.y += point.vy;

      if (point.x < -20) point.x = width + 20;
      if (point.x > width + 20) point.x = -20;
      if (point.y < -20) point.y = height + 20;
      if (point.y > height + 20) point.y = -20;
    });

    for (let i = 0; i < points.length; i += 1) {
      for (let j = i + 1; j < points.length; j += 1) {
        const dx = points[i].x - points[j].x;
        const dy = points[i].y - points[j].y;
        const distance = Math.hypot(dx, dy);

        if (distance < 145) {
          const alpha = (1 - distance / 145) * 0.24;
          ctx.strokeStyle = `${lineColor} ${alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(points[i].x, points[i].y);
          ctx.lineTo(points[j].x, points[j].y);
          ctx.stroke();
        }
      }
    }

    points.forEach((point) => {
      ctx.fillStyle = nodeColor;
      ctx.beginPath();
      ctx.arc(point.x, point.y, point.r, 0, Math.PI * 2);
      ctx.fill();
    });

    animationFrame = window.requestAnimationFrame(drawNetwork);
  };

  window.addEventListener("resize", resizeCanvas, { passive: true });
  resizeCanvas();
  drawNetwork();

  window.addEventListener("beforeunload", () => window.cancelAnimationFrame(animationFrame));
} else {
  document.querySelectorAll("[data-reveal]").forEach((element) => element.classList.add("is-visible"));
}
