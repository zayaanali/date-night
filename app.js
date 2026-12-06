(function () {
  const config = window.DATE_NIGHT_CONFIG;
  const STORAGE_KEY = "date-night-progress";
  const UNCATEGORIZED = "Other";

  if (!config || !Array.isArray(config.items)) {
    document.getElementById("list").innerHTML =
      '<p class="empty">Couldn\'t load config.js — check it for a syntax error.</p>';
    return;
  }

  // ── State ──────────────────────────────────────────────────
  // progress: { [itemId]: ISO date string when completed }
  let progress = load();
  let filter = "All";

  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch {
      return {};
    }
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }

  // ── Header ─────────────────────────────────────────────────
  document.title = config.title || "Date Night";
  document.getElementById("title").textContent = config.title || "Date Night";
  document.getElementById("subtitle").textContent = config.subtitle || "";

  // ── Grouping ───────────────────────────────────────────────
  const categories = [...(config.categories || [])];
  for (const item of config.items) {
    const cat = item.category || UNCATEGORIZED;
    if (!categories.includes(cat)) categories.push(cat);
  }

  // ── Filters ────────────────────────────────────────────────
  const filterOptions = ["All", "To do", "Done", ...(categories.length > 1 ? categories : [])];
  const filtersEl = document.getElementById("filters");

  function renderFilters() {
    filtersEl.innerHTML = "";
    for (const name of filterOptions) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = name;
      btn.setAttribute("aria-pressed", String(name === filter));
      btn.addEventListener("click", () => {
        filter = name;
        render();
      });
      filtersEl.appendChild(btn);
    }
  }

  function matchesFilter(item) {
    const done = Boolean(progress[item.id]);
    if (filter === "All") return true;
    if (filter === "To do") return !done;
    if (filter === "Done") return done;
    return (item.category || UNCATEGORIZED) === filter;
  }

  // ── List ───────────────────────────────────────────────────
  const listEl = document.getElementById("list");

  function formatDate(iso) {
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  function renderItem(item) {
    const done = Boolean(progress[item.id]);
    const label = document.createElement("label");
    label.className = "item" + (done ? " done" : "");

    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = done;
    box.addEventListener("change", () => {
      if (box.checked) progress[item.id] = new Date().toISOString();
      else delete progress[item.id];
      save();
      render();
    });

    const body = document.createElement("div");
    body.className = "item-body";

    const title = document.createElement("div");
    title.className = "item-title";
    title.textContent = (item.emoji ? item.emoji + " " : "") + item.title;
    body.appendChild(title);

    if (item.description) {
      const desc = document.createElement("div");
      desc.className = "item-desc";
      desc.textContent = item.description;
      body.appendChild(desc);
    }

    const metaParts = [];
    if (done) metaParts.push(document.createTextNode("Done " + formatDate(progress[item.id])));
    if (item.link) {
      const a = document.createElement("a");
      a.href = item.link;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = "Link ↗";
      a.addEventListener("click", (e) => e.stopPropagation());
      metaParts.push(a);
    }
    if (metaParts.length) {
      const meta = document.createElement("div");
      meta.className = "item-meta";
      metaParts.forEach((part, i) => {
        if (i > 0) meta.appendChild(document.createTextNode(" · "));
        meta.appendChild(part);
      });
      body.appendChild(meta);
    }

    label.append(box, body);
    return label;
  }

  function renderList() {
    listEl.innerHTML = "";
    let shown = 0;

    for (const cat of categories) {
      const items = config.items.filter(
        (it) => (it.category || UNCATEGORIZED) === cat && matchesFilter(it)
      );
      if (!items.length) continue;

      const section = document.createElement("div");
      section.className = "category";
      if (categories.length > 1) {
        const h = document.createElement("h2");
        h.textContent = cat;
        section.appendChild(h);
      }
      items.forEach((it) => section.appendChild(renderItem(it)));
      listEl.appendChild(section);
      shown += items.length;
    }

    if (!shown) {
      const msg = filter === "To do" ? "All done! Time to add more ideas 💕" : "Nothing here yet.";
      listEl.innerHTML = `<p class="empty">${msg}</p>`;
    }
  }

  // ── Progress ───────────────────────────────────────────────
  function renderProgress() {
    const total = config.items.length;
    const done = config.items.filter((it) => progress[it.id]).length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    document.getElementById("progress-count").textContent = `${done} / ${total} completed`;
    document.getElementById("progress-pct").textContent = `${pct}%`;
    document.getElementById("progress-fill").style.width = `${pct}%`;
  }

  function render() {
    renderFilters();
    renderList();
    renderProgress();
  }

  document.getElementById("reset").addEventListener("click", () => {
    if (confirm("Uncheck everything?")) {
      progress = {};
      save();
      render();
    }
  });

  render();
})();
