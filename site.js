(function () {
  var nav = document.getElementById("nav");
  var hamburger = document.getElementById("hamburger");
  var drawer = document.getElementById("nav-drawer");
  if (nav) {
    function syncNav() {
      nav.classList.toggle("scrolled", window.scrollY > 24);
    }
    syncNav();
    window.addEventListener("scroll", syncNav, {passive: true});
    window.addEventListener("hashchange", syncNav);
    window.addEventListener("load", syncNav);
  }
  if (!hamburger || !drawer) return;

  function setDrawer(open) {
    hamburger.classList.toggle("open", open);
    hamburger.setAttribute("aria-expanded", open ? "true" : "false");
    hamburger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    drawer.classList.toggle("open", open);
    drawer.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      var first = drawer.querySelector("a");
      if (first) first.focus();
    }
  }
  hamburger.addEventListener("click", function () {
    setDrawer(!drawer.classList.contains("open"));
  });
  drawer.addEventListener("click", function (e) {
    if (e.target.closest("a")) setDrawer(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && drawer.classList.contains("open")) {
      setDrawer(false);
      hamburger.focus();
    }
  });
})();
