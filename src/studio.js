function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function initStudio() {
  const line = document.querySelector("#kinetic-line");
  const toggle = document.querySelector("#studio-toggle");
  const status = document.querySelector("#studio-toggle-status");

  if (line && !prefersReducedMotion()) {
    const text = line.dataset.kinetic || line.textContent || "";
    line.textContent = "";
    [...text].forEach((character, index) => {
      const span = document.createElement("span");
      span.textContent = character === " " ? "\u00a0" : character;
      span.style.animationDelay = `${index * 28}ms`;
      line.append(span);
    });
    line.classList.add("is-kinetic");
  }

  toggle?.addEventListener("click", () => {
    const pressed = toggle.getAttribute("aria-pressed") !== "true";
    toggle.setAttribute("aria-pressed", String(pressed));
    toggle.textContent = pressed ? "Reviewed" : "Mark reviewed";
    if (status) {
      status.textContent = pressed ? "Marked as reviewed." : "Waiting for a click.";
    }
  });
}
