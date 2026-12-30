(function () {
  var CODEX_IDS = {
    "The Lamb Slain": "the-lamb",
    "Zeruel": "zeruel",
    "Samyaza": "samyaza",
    "Adam": "adam",
    "Eve": "eve",
    "Abel": "abel",
    "Cain": "cain",
    "Seth": "seth",
    "Jubal": "jubal",
    "The Watchers": "the-watchers",
    "Azazel": "azazel",
    "Armaros": "armaros",
    "The Nephilim": "the-nephilim",
    "Ohyah": "ohyah",
    "Hahyah": "hahyah",
    "Mahway": "mahway",
    "Enoch": "enoch",
    "Noah": "noah",
    "Shem": "shem",
    "Ham": "ham",
    "Japheth": "japheth",
    "Canaan": "canaan",
    "Nimrod": "nimrod",
    "The Tower of Babel": "babel",
    "Cush": "cush",
    "Mizraim": "mizraim",
    "Put": "put",
    "Asshur": "asshur",
    "Arphaxad": "arphaxad",
    "Kainan": "kainan",
    "Eber": "eber",
    "Peleg": "peleg",
    "Joktan": "joktan",
    "Mastema": "mastema",
    "Terah": "terah",
    "Abram": "abram"
  };

  var state = { q: "", category: "all", label: "all", book: "all", live: [], entries: [] };
  var indexEl = document.getElementById("library-index");
  var entryEl = document.getElementById("library-entry");
  var grid = document.getElementById("library-grid");
  var countEl = document.getElementById("library-count");
  var emptyEl = document.getElementById("library-empty");

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (ch) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch];
    });
  }
  function labelKind(label) {
    if (label === "Scripture") return "scripture";
    if (label.indexOf("History") === 0) return "history";
    return "tradition";
  }
  function labelText(label) {
    if (label === "History/Archaeology") return "History";
    if (label.indexOf("Tradition") === 0) return "Tradition";
    return label;
  }
  function chapterLabel(chapter) {
    var parts = String(chapter).split("-");
    return "Book " + (parts[0] === "2" ? "II" : "I") + " · Chapter " + parts[1];
  }
  function published() {
    return state.entries.filter(function (entry) {
      return isPublishedEntry(entry, state.live);
    });
  }
  function matches(entry) {
    var live = liveChaptersOf(entry, state.live);
    if (state.category !== "all" && entry.category !== state.category) return false;
    if (state.book === "1" && !live.some(function (c) { return c.indexOf("1-") === 0; })) return false;
    if (state.book === "2" && !live.some(function (c) { return c.indexOf("2-") === 0; })) return false;
    if (state.label !== "all") {
      var kinds = (entry.labels || []).map(labelKind);
      if (kinds.indexOf(state.label) === -1) return false;
    }
    if (state.q) {
      var hay = [entry.title, entry.summary, entry.category, (entry.labels || []).join(" ")].join(" ").toLowerCase();
      if (hay.indexOf(state.q) === -1) return false;
    }
    return true;
  }
  function badges(entry) {
    var seen = {};
    return (entry.labels || []).map(function (label) {
      var kind = labelKind(label);
      var text = labelText(label);
      var key = kind + text;
      if (seen[key]) return "";
      seen[key] = true;
      return '<span class="badge ' + kind + '">' + esc(text) + "</span>";
    }).join("");
  }
  function renderIndex() {
    var list = published().filter(matches);
    countEl.textContent = list.length + (list.length === 1 ? " entry" : " entries");
    emptyEl.hidden = list.length !== 0;
    grid.innerHTML = list.map(function (entry) {
      return '<a class="card" href="library.html#' + esc(entry.id) + '">' +
        '<div class="meta"><span class="chip">' + esc(entry.category) + "</span>" + badges(entry) + "</div>" +
        "<h2>" + esc(entry.title) + "</h2>" +
        "<p>" + esc(entry.summary) + "</p></a>";
    }).join("");
  }
  function renderEntry(entry) {
    var live = liveChaptersOf(entry, state.live);
    var image = "";
    if (entry.image && entry.image.url) {
      image = '<figure class="figure"><img src="' + esc(entry.image.url) + '" alt="" loading="lazy" decoding="async">' +
        '<figcaption class="credit">' + esc(entry.image.license || "") +
        (entry.image.page ? ' · <a href="' + esc(entry.image.page) + '" target="_blank" rel="noopener noreferrer">Image source</a>' : "") +
        "</figcaption></figure>";
    }
    var links = (entry.links || []).map(function (link) {
      return '<li><a href="' + esc(link.url) + '" target="_blank" rel="noopener noreferrer">' + esc(link.label) + "</a></li>";
    }).join("");
    var chapters = live.map(function (chapter) {
      var parts = chapter.split("-");
      return '<li><a href="read.html?b=' + esc(parts[0]) + "&c=" + esc(parts[1]) + '">' + esc(chapterLabel(chapter)) + "</a></li>";
    }).join("");
    var people = (entry.related_codex || []).map(function (name) {
      var id = CODEX_IDS[name];
      if (!id) return "<li><span class=\"chip\">" + esc(name) + "</span></li>";
      return '<li><a href="codex.html?person=' + esc(id) + '">' + esc(name) + "</a></li>";
    }).join("");
    entryEl.innerHTML =
      '<article class="entry">' +
      '<a class="back" href="library.html">Back to the Library</a>' +
      '<div class="meta"><span class="chip">' + esc(entry.category) + "</span>" + badges(entry) + "</div>" +
      "<h1>" + esc(entry.title) + "</h1>" +
      "<p>" + esc(entry.summary) + "</p>" +
      image +
      "<h2>IN THE STORY</h2><p>" + esc(entry.in_chapter || "") + "</p>" +
      "<h2>WHAT THE SOURCES SAY</h2><p>" + esc(entry.what_sources_say || "") + "</p>" +
      (entry.keep_it_honest ? "<h2>KEEP IT HONEST</h2><p>" + esc(entry.keep_it_honest) + "</p>" : "") +
      (links ? "<h2>DIG DEEPER</h2><ul class=\"links\">" + links + "</ul>" : "") +
      (chapters ? "<h2>LIVE CHAPTERS</h2><ul class=\"chapters\">" + chapters + "</ul>" : "") +
      (people ? "<h2>IN THE CODEX</h2><ul class=\"people\">" + people + "</ul>" : "") +
      "</article>";
    document.title = entry.title + " — Library · Between Two Thrones";
  }
  function route() {
    var id = decodeURIComponent((location.hash || "").replace(/^#/, ""));
    var entry = published().find(function (item) { return item.id === id; });
    var hero = document.getElementById("library-hero");
    if (entry) {
      indexEl.hidden = true;
      entryEl.hidden = false;
      if (hero) hero.hidden = true;
      renderEntry(entry);
      window.scrollTo(0, 0);
      return;
    }
    entryEl.hidden = true;
    indexEl.hidden = false;
    var heroBack = document.getElementById("library-hero");
    if (heroBack) heroBack.hidden = false;
    document.title = "The Library — Between Two Thrones";
    if (id) {
      history.replaceState(null, "", "library.html");
    }
    renderIndex();
  }

  document.getElementById("library-search").addEventListener("input", function (e) {
    state.q = e.target.value.trim().toLowerCase();
    renderIndex();
  });
  document.querySelectorAll("[data-filter]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var kind = btn.getAttribute("data-filter");
      state[kind] = btn.getAttribute("data-value");
      document.querySelectorAll('[data-filter="' + kind + '"]').forEach(function (other) {
        other.setAttribute("aria-pressed", other === btn ? "true" : "false");
      });
      renderIndex();
    });
  });
  window.addEventListener("hashchange", route);

  Promise.all([
    discoverLiveChapters(),
    fetch("library-entries.json").then(function (r) { if (!r.ok) throw new Error("missing"); return r.json(); })
  ]).then(function (pair) {
    state.live = pair[0];
    state.entries = pair[1];
    route();
  }).catch(function () {
    grid.innerHTML = "";
    emptyEl.hidden = false;
    emptyEl.textContent = "The Library could not be opened. Return home and try again.";
  });
})();
