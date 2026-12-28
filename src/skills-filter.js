const FILTER_GROUPS = {
  systems: ["systems", "m365", "windows", "ad", "gpo", "printers", "teams"],
  network: ["network", "fortigate", "vpn", "lan"],
  automation: ["automation", "apps-script", "sheets", "forms", "sql", "python", "powerbi", "docs", "data", "tickets"],
  support: ["support", "rdp", "voip", "teams", "tickets"],
};

function tagsOf(element) {
  const tags = (element.dataset.tags || "")
    .split(/\s+/)
    .filter(Boolean);
  if (element.dataset.filter && element.dataset.filter !== "all") {
    tags.push(element.dataset.filter);
  }
  return tags;
}

function matchesFilter(element, filter) {
  if (filter === "all") return true;
  const tags = tagsOf(element);
  if (tags.includes(filter)) return true;
  const group = FILTER_GROUPS[filter];
  return Boolean(group && tags.some((tag) => group.includes(tag)));
}

export function initSkillsFilter() {
  const pills = [...document.querySelectorAll("[data-filter]")];
  const status = document.querySelector("#filter-status");
  const targets = [
    ...document.querySelectorAll(".skill-card"),
    ...document.querySelectorAll(".skill-chip"),
    ...document.querySelectorAll(".timeline-body li[data-tags]"),
    ...document.querySelectorAll(".plain-list li[data-tags]"),
    ...document.querySelectorAll(".project-points article[data-tags]"),
  ];

  if (!pills.length) return;

  function applyFilter(filter, label) {
    pills.forEach((pill) => {
      const active = pill.dataset.filter === filter;
      pill.classList.toggle("is-active", active);
      if (pill.classList.contains("filter-pill")) {
        pill.setAttribute("aria-pressed", String(active));
      }
    });

    targets.forEach((target) => {
      const hit = matchesFilter(target, filter);
      target.classList.toggle("is-filter-hit", filter !== "all" && hit);
      target.classList.toggle("is-filter-dim", filter !== "all" && !hit);
    });

    if (status) {
      status.textContent =
        filter === "all"
          ? "Showing all skills, experience, certifications, and project capabilities."
          : `Highlighting work related to ${label}.`;
    }
  }

  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      applyFilter(pill.dataset.filter, pill.textContent.trim());
    });
  });
}
