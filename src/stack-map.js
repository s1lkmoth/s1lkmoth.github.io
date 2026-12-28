const LAYERS = {
  perimeter: {
    title: "Perimeter & Network",
    summary: "Yel configures and maintains the network edge that keeps multi-site offices connected.",
    items: [
      "Configure and maintain Fortinet FortiGate firewalls",
      "VPN administration and troubleshooting",
      "LAN/WAN connectivity across multiple office locations",
      "Secure and reliable site-to-site connectivity",
    ],
  },
  identity: {
    title: "Identity & Cloud",
    summary: "Yel administers identity, access, and Microsoft 365 services for day-to-day operations.",
    items: [
      "Active Directory and identity management",
      "User access, password policies, and Group Policy",
      "Microsoft 365 administration for Exchange, Teams, and SharePoint",
      "Windows environment support tied to user access",
    ],
  },
  endpoints: {
    title: "Endpoints & Remote Support",
    summary: "Yel supports Windows users across locations and provides authorized remote assistance.",
    items: [
      "Windows workstation support for 200+ users",
      "Authorized remote assistance with RDP, AnyDesk, TeamViewer, and UltraViewer",
      "Printer, email, software, and connectivity issue resolution",
      "Tier 1 and Tier 2 remote technical support",
    ],
  },
  comms: {
    title: "Communications",
    summary: "Yel supports the collaboration and voice platforms used for business communications.",
    items: [
      "Enterprise VoIP platforms: Five9, Convoso, and GoToConnect",
      "Microsoft Teams administration and troubleshooting",
      "Zoom and Slack collaboration support",
      "Clear user communication during ticket handling",
    ],
  },
  automation: {
    title: "Automation & Analytics",
    summary: "Yel builds support automation and uses data tools to improve visibility and process quality.",
    items: [
      "Google Apps Script IT ticketing with Forms and Sheets",
      "SQL (MySQL basics)",
      "Python (basic)",
      "Microsoft Power BI for Business Intelligence certification",
      "SOPs, knowledge base articles, and weekly operations reporting",
    ],
  },
};

export function initStackMap() {
  const map = document.querySelector("#stack-map");
  const detail = document.querySelector("#stack-detail");
  if (!map || !detail) return;

  const nodes = [...map.querySelectorAll(".stack-node")];
  const links = [...map.querySelectorAll("[data-link]")];
  const layerButtons = [...document.querySelectorAll("#stack-layer-list [data-layer]")];

  function renderDetail(key) {
    const layer = LAYERS[key];
    detail.replaceChildren();
    const kicker = document.createElement("p");
    kicker.className = "detail-kicker";
    kicker.textContent = "Layer detail";
    const title = document.createElement("h3");
    const summary = document.createElement("p");
    if (!layer) {
      title.textContent = "Select a layer";
      summary.textContent = "Click a node to see the systems Yel configures, administers, or supports in that part of the stack.";
      detail.append(kicker, title, summary);
      return;
    }
    title.textContent = layer.title;
    summary.textContent = layer.summary;
    const list = document.createElement("ul");
    layer.items.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      list.append(li);
    });
    detail.append(kicker, title, summary, list);
  }

  function selectNode(key) {
    nodes.forEach((node) => {
      const active = node.dataset.node === key;
      node.classList.toggle("is-active", active);
      node.classList.toggle("is-dim", Boolean(key) && !active);
      node.setAttribute("aria-pressed", String(active));
    });
    links.forEach((link) => {
      const related = (link.dataset.link || "").split(" ").includes(key);
      link.classList.toggle("is-active", Boolean(key) && related);
      link.classList.toggle("is-dim", Boolean(key) && !related);
    });
    layerButtons.forEach((button) => {
      button.classList.toggle("is-active", button.dataset.layer === key);
    });
    renderDetail(key);
  }

  nodes.forEach((node) => {
    const activate = () => selectNode(node.dataset.node);
    node.addEventListener("click", activate);
    node.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activate();
      }
    });
  });

  layerButtons.forEach((button) => {
    button.addEventListener("click", () => selectNode(button.dataset.layer));
  });

  renderDetail(null);
}
