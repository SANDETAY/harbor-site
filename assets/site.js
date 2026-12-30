(function () {
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  function openPolicyHash() {
    var id = (location.hash || "").replace(/^#/, "");
    if (!id) return;
    var target = document.getElementById(id);
    if (target && target.tagName === "DETAILS") target.open = true;
  }

  openPolicyHash();
  window.addEventListener("hashchange", openPolicyHash);
  document.querySelectorAll(".policy-jump a").forEach(function (link) {
    link.addEventListener("click", function () {
      var id = (link.getAttribute("href") || "").replace(/^#/, "");
      var target = document.getElementById(id);
      if (target && target.tagName === "DETAILS") target.open = true;
    });
  });

  var search = document.getElementById("support-search");
  if (search) {
    var items = document.querySelectorAll("[data-support-item]");
    var empty = document.getElementById("support-empty");
    var sections = document.querySelectorAll("[data-support-section]");

    function filter() {
      var q = (search.value || "").trim().toLowerCase();
      var shown = 0;
      for (var i = 0; i < items.length; i++) {
        var text = items[i].textContent.toLowerCase();
        var match = !q || text.indexOf(q) !== -1;
        items[i].hidden = !match;
        if (match) shown += 1;
      }
      for (var s = 0; s < sections.length; s++) {
        var visible = sections[s].querySelector("[data-support-item]:not([hidden])");
        sections[s].hidden = !visible;
      }
      if (empty) empty.hidden = shown !== 0;
    }

    search.addEventListener("input", filter);
  }

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nodes = document.querySelectorAll(".reveal");
  if (!nodes.length) return;

  if (reduce || !("IntersectionObserver" in window)) {
    for (var i = 0; i < nodes.length; i++) nodes[i].classList.add("is-in");
    return;
  }

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
  );

  for (var j = 0; j < nodes.length; j++) observer.observe(nodes[j]);
})();
