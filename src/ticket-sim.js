const SITES = ["SITE-A", "SITE-B", "BRANCH-C", "WFH"];
const CATEGORIES = ["Software", "Hardware", "Network", "Account"];
const PIPELINE = [
  "Form Intake",
  "LockService ID",
  "Assignment",
  "Email Alert",
  "Sheet Write-back",
];

function padId(count) {
  return String(count).padStart(6, "0");
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function wait(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function shiftFor(ticket) {
  if (ticket.site === "SITE-A") return "Night Shift";
  if (ticket.site === "SITE-B" && ticket.assignee === "Tech Support B") return "Morning Shift";
  if (ticket.site === "SITE-B" && ticket.assignee === "Tech Support C") return "Night Shift";
  return "Other locations";
}

export function initTicketSimulator() {
  const form = document.querySelector("#sim-form");
  const siteSelect = document.querySelector("#sim-site");
  const campaignField = document.querySelector("#campaign-field");
  const campaignSelect = document.querySelector("#sim-campaign");
  const categorySelect = document.querySelector("#sim-category");
  const submitButton = document.querySelector("#simulate-ticket");
  const resetButton = document.querySelector("#reset-demo");
  const pipeline = [...document.querySelectorAll("#sim-pipeline li")];
  const result = document.querySelector("#sim-result");
  const log = document.querySelector("#ticket-log");
  const totalEl = document.querySelector("#metric-total");
  const resolutionEl = document.querySelector("#metric-resolution");
  const categoryList = document.querySelector("#metric-categories");
  const shiftList = document.querySelector("#metric-shifts");

  if (!form || !siteSelect || !result || !log) return;

  const state = {
    counters: Object.fromEntries(SITES.map((site) => [site, 0])),
    roundRobin: { "SITE-A": 0, "SITE-B": 0 },
    tickets: [],
    busy: false,
  };

  function assignTechnician(site, campaign) {
    if (site === "SITE-A" || site === "SITE-B") {
      const techs = ["Tech Support C", "Tech Support B"];
      const assignee = techs[state.roundRobin[site] % techs.length];
      state.roundRobin[site] += 1;
      return assignee;
    }
    if (site === "BRANCH-C") {
      if (campaign === "CAMPAIGN-1") return "Branch Tech 1";
      if (campaign === "CAMPAIGN-2") return "Branch Tech 2";
      if (campaign === "CAMPAIGN-3") return "Branch Tech 3";
      return "Branch Tech 3 / Branch Tech 2 / Branch Tech 1";
    }
    if (site === "WFH") return "IT";
    return "Unassigned";
  }

  function renderResult(ticket, stepLabel) {
    result.replaceChildren();
    const kicker = document.createElement("p");
    kicker.className = "detail-kicker";
    kicker.textContent = stepLabel;
    const title = document.createElement("h3");
    title.textContent = ticket ? ticket.id : "Choose a site and simulate";
    const body = document.createElement("p");
    if (!ticket) {
      body.textContent = "Ticket IDs increment per site. SITE-A and SITE-B use a separate round-robin counter for each site.";
    } else {
      const campaignText = ticket.campaign ? ` · ${ticket.campaign}` : "";
      body.textContent = `${ticket.site}${campaignText} · ${ticket.category} · assigned to ${ticket.assignee} · status ${ticket.status}`;
    }
    result.append(kicker, title, body);
  }

  function renderLog() {
    log.replaceChildren();
    if (!state.tickets.length) {
      const empty = document.createElement("li");
      empty.className = "ticket-empty";
      empty.textContent = "No demo tickets yet.";
      log.append(empty);
      return;
    }

    [...state.tickets].reverse().forEach((ticket) => {
      const item = document.createElement("li");
      const id = document.createElement("strong");
      id.textContent = ticket.id;
      item.append(id, document.createTextNode(` · ${ticket.assignee} · ${ticket.category} · ${ticket.status}`));
      log.append(item);
    });
  }

  function renderReport() {
    const tickets = state.tickets;
    const resolved = tickets.filter((ticket) => ticket.status === "Resolved").length;
    const rate = tickets.length ? Math.round((resolved / tickets.length) * 100) : 0;
    totalEl.textContent = String(tickets.length);
    resolutionEl.textContent = `${rate}%`;

    categoryList.replaceChildren();
    CATEGORIES.forEach((category) => {
      const item = document.createElement("li");
      const count = tickets.filter((ticket) => ticket.category === category).length;
      item.append(document.createTextNode(`${category} `), Object.assign(document.createElement("strong"), { textContent: String(count) }));
      categoryList.append(item);
    });

    const shifts = ["Night Shift", "Morning Shift", "Other locations"];
    shiftList.replaceChildren();
    shifts.forEach((shift) => {
      const item = document.createElement("li");
      const count = tickets.filter((ticket) => ticket.shift === shift).length;
      item.append(document.createTextNode(`${shift} `), Object.assign(document.createElement("strong"), { textContent: String(count) }));
      shiftList.append(item);
    });
  }

  function setPipeline(activeIndex, complete = false) {
    pipeline.forEach((item, index) => {
      item.classList.toggle("is-active", !complete && index === activeIndex);
      item.classList.toggle("is-done", complete || index < activeIndex);
    });
  }

  function syncCampaignField() {
    const show = siteSelect.value === "BRANCH-C";
    campaignField.hidden = !show;
    if (!show) campaignSelect.value = "";
  }

  async function runPipeline(ticket) {
    const delay = prefersReducedMotion() ? 0 : 420;
    for (let index = 0; index < PIPELINE.length; index += 1) {
      setPipeline(index);
      renderResult(ticket, PIPELINE[index]);
      if (delay) await wait(delay);
    }
    setPipeline(PIPELINE.length, true);
  }

  async function simulate(event) {
    event.preventDefault();
    if (state.busy) return;

    const site = siteSelect.value;
    const category = categorySelect.value;
    const campaign = site === "BRANCH-C" ? campaignSelect.value : "";
    if (!SITES.includes(site) || !CATEGORIES.includes(category)) return;

    state.busy = true;
    submitButton.disabled = true;

    state.tickets.forEach((ticket) => {
      if (ticket.status === "New") ticket.status = "Resolved";
    });

    state.counters[site] += 1;
    const ticket = {
      id: `${site}-${padId(state.counters[site])}`,
      site,
      campaign,
      category,
      assignee: assignTechnician(site, campaign),
      status: "New",
      shift: "",
    };
    ticket.shift = shiftFor(ticket);

    await runPipeline(ticket);
    state.tickets.push(ticket);
    renderResult(ticket, "Sheet write-back complete");
    renderLog();
    renderReport();

    state.busy = false;
    submitButton.disabled = false;
  }

  function resetDemo() {
    state.counters = Object.fromEntries(SITES.map((site) => [site, 0]));
    state.roundRobin = { "SITE-A": 0, "SITE-B": 0 };
    state.tickets = [];
    state.busy = false;
    submitButton.disabled = false;
    setPipeline(-1);
    renderResult(null, "Waiting for a ticket");
    renderLog();
    renderReport();
  }

  siteSelect.addEventListener("change", syncCampaignField);
  form.addEventListener("submit", simulate);
  resetButton?.addEventListener("click", resetDemo);

  syncCampaignField();
  resetDemo();
}
