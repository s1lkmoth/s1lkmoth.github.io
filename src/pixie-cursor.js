const COLORS = {
  cream: "#f1efec",
  pink: "#d5b0b0",
  ink: "#123458",
};

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function touchOnly() {
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const fine = window.matchMedia("(any-pointer: fine)").matches;
  return coarse && !fine;
}

function drawPointer(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(1.1, 1.4);
  ctx.quadraticCurveTo(-0.4, 8.2, 1.6, 15.2);
  ctx.quadraticCurveTo(3.4, 12.6, 5.4, 13.4);
  ctx.quadraticCurveTo(6.2, 18.6, 8.8, 19.8);
  ctx.quadraticCurveTo(11.2, 18.4, 9.2, 13.2);
  ctx.quadraticCurveTo(13.4, 13.8, 14.2, 11.4);
  ctx.quadraticCurveTo(9.4, 6.2, 1.1, 1.4);
  ctx.closePath();
  ctx.fillStyle = COLORS.pink;
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 1.35;
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(2.4, 3.2);
  ctx.quadraticCurveTo(1.6, 7.4, 2.8, 11.4);
  ctx.strokeStyle = "rgba(241, 239, 236, 0.9)";
  ctx.lineWidth = 1.1;
  ctx.stroke();

  ctx.fillStyle = "rgba(18, 52, 88, 0.28)";
  ctx.beginPath();
  ctx.ellipse(4.1, 8.4, 1.15, 0.7, -0.4, 0, Math.PI * 2);
  ctx.ellipse(7.3, 9.3, 1.15, 0.7, -0.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = COLORS.cream;
  ctx.beginPath();
  ctx.moveTo(11.6, 15.2);
  ctx.bezierCurveTo(10.2, 13.4, 8.2, 14.6, 9.6, 16.6);
  ctx.bezierCurveTo(10.4, 17.8, 11.6, 18.2, 11.6, 18.2);
  ctx.bezierCurveTo(11.6, 18.2, 12.8, 17.8, 13.6, 16.6);
  ctx.bezierCurveTo(15, 14.6, 13, 13.4, 11.6, 15.2);
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 0.8;
  ctx.stroke();

  ctx.restore();
}

export function initPixieCursor() {
  if (touchOnly() || prefersReducedMotion()) return;

  const canvas = document.createElement("canvas");
  canvas.className = "pixie-canvas";
  canvas.setAttribute("aria-hidden", "true");
  canvas.dataset.particles = "0";
  document.body.append(canvas);
  document.documentElement.classList.add("has-pixie");

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const pointer = { x: -40, y: -40, visible: false };
  let width = 0;
  let height = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    if (pointer.visible) drawPointer(ctx, pointer.x, pointer.y);
  }

  function movePointer(event) {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.visible = true;
    draw();
  }

  resize();

  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", movePointer, { passive: true });
  document.addEventListener("pointerleave", () => {
    pointer.visible = false;
    draw();
  });

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  motionQuery.addEventListener("change", () => {
    if (motionQuery.matches) {
      pointer.visible = false;
      draw();
      canvas.hidden = true;
      document.documentElement.classList.remove("has-pixie");
    } else if (!touchOnly()) {
      canvas.hidden = false;
      document.documentElement.classList.add("has-pixie");
      draw();
    }
  });
}
