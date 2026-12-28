import { initTicketSimulator } from "./ticket-sim.js";
import { initStackMap } from "./stack-map.js";
import { initSkillsFilter } from "./skills-filter.js";
import { initPixieCursor } from "./pixie-cursor.js";
import { initStudio } from "./studio.js";

const STEPS = [
  {
    kicker: "Step 01",
    title: "Google Forms intake",
    body: "A requester submits an IT request through Google Forms. The automation reads the new row and starts the ticket lifecycle.",
  },
  {
    kicker: "Step 02",
    title: "Parse by site and campaign",
    body: "The script parses the incoming submission by site and campaign so the ticket is associated with the correct location and queue.",
  },
  {
    kicker: "Step 03",
    title: "Thread-safe Ticket ID",
    body: "LockService generates a sequential Ticket ID so concurrent form submissions cannot receive the same identifier.",
  },
  {
    kicker: "Step 04",
    title: "Round-robin and rule-based assignment",
    body: "A technician is assigned using round-robin and rule-based routing, then the ticket is ready for notification and tracking.",
  },
  {
    kicker: "Step 05",
    title: "Email notification and sheet write-back",
    body: "GmailApp sends formatted HTML and plain-text notifications with the submitter set as replyTo. Ticket ID, Assignee, and Status are written back to Google Sheets.",
  },
  {
    kicker: "Step 06",
    title: "Monday weekly operations report",
    body: "Every Monday, a styled weekly IT operations report is emailed for the previous completed week, covering ticket volume, resolution rate, status breakdown, and issue categories by shift.",
  },
];

const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector("#site-nav");
const navLinks = [...document.querySelectorAll(".site-nav a")];
const steps = [...document.querySelectorAll(".step")];
const detail = document.querySelector("#step-detail");
const tabs = [...document.querySelectorAll('[role="tab"]')];
const panels = {
  "tab-lifecycle": document.querySelector("#panel-lifecycle"),
  "tab-report": document.querySelector("#panel-report"),
};

function closeNav() {
  siteNav?.classList.remove("is-open");
  navToggle?.setAttribute("aria-expanded", "false");
}

navToggle?.addEventListener("click", () => {
  const open = siteNav.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(open));
});

navLinks.forEach((link) => {
  link.addEventListener("click", closeNav);
});

function renderStep(index) {
  const step = STEPS[index];
  if (!step || !detail) return;

  steps.forEach((button, buttonIndex) => {
    const active = buttonIndex === index;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  detail.replaceChildren();
  const kicker = document.createElement("p");
  kicker.className = "detail-kicker";
  kicker.textContent = step.kicker;
  const title = document.createElement("h3");
  title.textContent = step.title;
  const body = document.createElement("p");
  body.textContent = step.body;
  detail.append(kicker, title, body);
}

steps.forEach((button) => {
  button.addEventListener("click", () => {
    renderStep(Number(button.dataset.step));
  });
});

function selectTab(tab) {
  tabs.forEach((item) => {
    const selected = item === tab;
    item.setAttribute("aria-selected", String(selected));
    const panel = panels[item.id];
    if (panel) panel.hidden = !selected;
  });
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const index = tabs.indexOf(tab);
    const next = event.key === "ArrowRight" ? (index + 1) % tabs.length : (index - 1 + tabs.length) % tabs.length;
    tabs[next].focus();
    selectTab(tabs[next]);
  });
});

const sections = [...document.querySelectorAll("main section[id]")];

function updateActiveNav() {
  const fromTop = window.scrollY + 220;
  let current = "";
  for (const section of sections) {
    if (section.offsetTop <= fromTop) current = section.id;
  }
  navLinks.forEach((link) => {
    link.classList.toggle("is-active", link.getAttribute("href") === `#${current}`);
  });
}

window.addEventListener("scroll", updateActiveNav, { passive: true });
updateActiveNav();

initTicketSimulator();
initStackMap();
initSkillsFilter();
initPixieCursor();
initStudio();
