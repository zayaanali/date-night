(function () {
  const config = window.DATE_NIGHT_CONFIG;
  const app = document.getElementById("app");

  if (!config || !Array.isArray(config.items)) {
    app.innerHTML = "<p>Couldn't load config.js — check it for a syntax error.</p>";
    return;
  }

  const items = config.items;
  const welcome = config.welcome || {};
  const listCfg = config.list || {};
  const finale = config.finale || {};
  const congrats = config.congrats || {};
  const prize = config.prize || {};
  const lock = config.lock || {};
  document.title = welcome.title || "Date Night";

  const PROGRESS_KEY = "date-night-progress"; // { [itemId]: ISO date checked off }
  const REVEAL_KEY = "date-night-reveal"; // { seen: furthest index shown, all: reached the list }
  const UNLOCK_KEY = "date-night-unlocked";

  // ── Saved state (per browser) ──────────────────────────────
  function load(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) || fallback;
    } catch {
      return fallback;
    }
  }
  const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));

  let progress = load(PROGRESS_KEY, {});
  let reveal = load(REVEAL_KEY, { seen: -1, all: false });
  // If objectives were removed from config.js, don't point past the end.
  reveal.seen = Math.min(reveal.seen, items.length - 1);

  const doneCount = () => items.filter((it) => progress[it.id]).length;

  // ── Password gate ──────────────────────────────────────────
  const normalize = (s) => String(s || "").trim().toLowerCase();
  function isUnlocked() {
    if (!lock.password) return true; // no password set = no gate
    return localStorage.getItem(UNLOCK_KEY) === normalize(lock.password);
  }

  // ── Routing: #/ , #/objective/3 , #/list , #/congrats , #/prize
  const itemHash = (i) => `#/objective/${i + 1}`;
  function go(hash) {
    if (location.hash === hash) render();
    else location.hash = hash;
  }

  function render() {
    if (!isUnlocked()) return renderLock();
    const hash = location.hash || "#/";

    const m = hash.match(/^#\/objective\/(\d+)$/);
    if (m) {
      const i = Number(m[1]) - 1;
      // Not revealed yet (or out of range): back to where they're up to.
      if (i < 0 || i >= items.length || i > reveal.seen) {
        return go(reveal.all ? "#/list" : reveal.seen >= 0 ? itemHash(reveal.seen) : "#/");
      }
      return renderItem(i);
    }
    if (hash === "#/congrats" || hash === "#/prize") {
      // Only once every objective is checked off.
      if (!reveal.all || doneCount() < items.length) return go(reveal.all ? "#/list" : "#/");
      return hash === "#/congrats" ? renderCongrats() : renderPrize();
    }
    if (hash === "#/list") {
      if (!reveal.all) return go(reveal.seen >= 0 ? itemHash(reveal.seen) : "#/");
      return renderList();
    }
    // Welcome page — returning visitors who've seen everything skip it.
    if (reveal.all) return go("#/list");
    renderWelcome();
  }

  window.addEventListener("hashchange", render);

  function revealUpTo(i) {
    if (i > reveal.seen) {
      reveal.seen = i;
      save(REVEAL_KEY, reveal);
    }
    go(itemHash(i));
  }

  // ── Helpers ────────────────────────────────────────────────
  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "onclick") node.addEventListener("click", v);
      else node.setAttribute(k, v);
    }
    for (const c of children) if (c != null) node.append(c);
    return node;
  }

  function show(...nodes) {
    delete app.dataset.view;
    app.replaceChildren(...nodes.filter((n) => n != null));
    app.classList.remove("enter");
    void app.offsetWidth; // restart the entrance animation
    app.classList.add("enter");
    window.scrollTo(0, 0);
  }

  // ── Pages ──────────────────────────────────────────────────
  function renderLock() {
    const input = el("input", {
      class: "password",
      type: "password",
      placeholder: "Password",
      autocomplete: "current-password",
      autocapitalize: "none",
      "aria-label": "Password",
    });
    const error = el("p", { class: "error", role: "alert" });

    const form = el(
      "form",
      { class: "actions" },
      input,
      el("button", { class: "btn", type: "submit" }, lock.button || "Unlock"),
      error
    );
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (normalize(input.value) === normalize(lock.password)) {
        localStorage.setItem(UNLOCK_KEY, normalize(lock.password));
        render();
      } else {
        error.textContent = "Not quite — try again.";
        input.value = "";
        input.classList.remove("shake");
        void input.offsetWidth; // restart the shake animation
        input.classList.add("shake");
        input.focus();
      }
    });

    show(
      el("h1", {}, lock.title || "Hey you 💕"),
      lock.message ? el("p", { class: "message" }, lock.message) : null,
      form
    );
    input.focus();
  }

  function renderWelcome() {
    const started = reveal.seen >= 0;
    const button = started
      ? el("a", { class: "btn", href: itemHash(reveal.seen) }, "Continue →")
      : el("button", { class: "btn", type: "button", onclick: () => revealUpTo(0) }, welcome.startButton || "Let's begin");

    show(
      el("h1", {}, welcome.title || "Date Night"),
      welcome.message ? el("p", { class: "message" }, welcome.message) : null,
      el("div", { class: "actions" }, button)
    );
  }

  function renderItem(i) {
    const item = items[i];
    const isLast = i === items.length - 1;

    const card = el(
      "div",
      { class: "card" },
      item.emoji ? el("div", { class: "emoji" }, item.emoji) : null,
      item.category ? el("div", { class: "category" }, item.category) : null,
      el("h1", {}, item.title),
      item.description ? el("p", { class: "desc" }, item.description) : null,
      item.link
        ? el("a", { class: "item-link", href: item.link, target: "_blank", rel: "noopener noreferrer" }, "Link ↗")
        : null
    );

    const next = isLast
      ? el("button", {
          class: "btn",
          type: "button",
          onclick: () => {
            reveal.all = true;
            save(REVEAL_KEY, reveal);
            go("#/list");
          },
        }, "See all →")
      : el("button", { class: "btn", type: "button", onclick: () => revealUpTo(i + 1) }, "Next →");

    const topbar = el(
      "nav",
      { class: "topbar" },
      el("a", { href: i > 0 ? itemHash(i - 1) : "#/" }, "← Back"),
      reveal.all ? el("a", { href: "#/list" }, "All objectives") : el("span")
    );

    show(
      topbar,
      el("p", { class: "counter" }, `Objective ${i + 1} of ${items.length}`),
      card,
      el("div", { class: "actions" }, next)
    );
  }

  function renderList() {
    const done = doneCount();
    const allDone = done === items.length;

    const list = el("ul", { class: "checklist" });
    items.forEach((item) => {
      const checked = Boolean(progress[item.id]);
      const box = el("input", { type: "checkbox", id: `cb-${item.id}` });
      box.checked = checked;
      box.addEventListener("change", () => {
        if (box.checked) progress[item.id] = new Date().toISOString();
        else delete progress[item.id];
        save(PROGRESS_KEY, progress);
        // Ticking the last one off → straight to the congrats page.
        if (box.checked && doneCount() === items.length) go("#/congrats");
        else renderList();
      });

      list.append(
        el(
          "li",
          { class: checked ? "done" : "" },
          box,
          el(
            "label",
            { for: `cb-${item.id}` },
            el("span", { class: "c-emoji" }, item.emoji || "💖"),
            el(
              "span",
              { class: "c-text" },
              el("span", { class: "c-title" }, item.title),
              item.description ? el("span", { class: "c-desc" }, item.description) : null
            )
          ),
          item.link
            ? el("a", { class: "c-link", href: item.link, target: "_blank", rel: "noopener noreferrer", "aria-label": "Link" }, "↗")
            : null
        )
      );
    });

    const startOver = el("button", {
      class: "link-button",
      type: "button",
      onclick: () => {
        if (confirm("Start over? This clears all checkmarks and shows the objectives one at a time again.")) {
          progress = {};
          reveal = { seen: -1, all: false };
          save(PROGRESS_KEY, progress);
          save(REVEAL_KEY, reveal);
          location.hash = "#/";
          render();
        }
      },
    }, "Start over");

    const title = allDone ? finale.title || "We did them all 💕" : listCfg.title || "All objectives";
    const message = allDone ? finale.message : listCfg.message;

    // Re-rendering on every checkbox tap shouldn't replay the entrance animation.
    const replay = app.dataset.view !== "list";
    const nodes = [
      el("h1", {}, title),
      message ? el("p", { class: "message" }, message) : null,
      el("p", { class: "status" }, `${done} of ${items.length} done`),
      list,
      el(
        "div",
        { class: "actions" },
        allDone ? el("a", { class: "btn", href: "#/congrats" }, "See your prize 🎁") : null,
        startOver
      ),
    ];
    if (replay) show(...nodes);
    else app.replaceChildren(...nodes.filter((n) => n != null));
    app.dataset.view = "list";
  }

  function renderCongrats() {
    show(
      el("nav", { class: "topbar" }, el("a", { href: "#/list" }, "← Objectives"), el("span")),
      el("h1", {}, congrats.title || "Congratulations! 🎉"),
      el("p", { class: "message" }, congrats.message || "You completed every objective… and won a prize!"),
      el("div", { class: "actions" }, el("a", { class: "btn", href: "#/prize" }, congrats.button || "Claim your prize →"))
    );
  }

  function renderPrize() {
    show(
      el("nav", { class: "topbar" }, el("a", { href: "#/congrats" }, "← Back"), el("span")),
      el("p", { class: "prize" }, prize.text || "me :)")
    );
  }

  render();
})();
