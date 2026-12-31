(function () {
  var live = document.getElementById("story-live");
  var fallback = document.getElementById("story-fallback");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setLockDates(root) {
    var nodes = (root || document).querySelectorAll(".lock-date");
    if (!nodes.length) return;
    var text = new Date().toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric"
    });
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = text;
  }

  function fitPhone(fit) {
    if (!fit) return;
    var stage = fit.closest(".story-stage");
    var mobile = stage && window.matchMedia("(max-width: 768px)").matches;
    if (mobile) {
      var copy = stage.querySelector(".story-copy");
      var copyH = copy ? copy.offsetHeight : 120;
      var availW = stage.clientWidth;
      var scale = availW / 390;
      var cardBottom = 844 * scale * (document.querySelector("#story-live .device")?.dataset.screen === "lock" ? 0.62 : 0.80);
      var captionTop = stage.clientHeight - copyH;
      if (cardBottom > captionTop - 6) {
        scale = scale * ((captionTop - 6) / cardBottom);
      }
      fit.style.width = Math.round(390 * scale) + "px";
      fit.style.height = Math.round(844 * scale) + "px";
      fit.style.marginLeft = "auto";
      fit.style.marginRight = "auto";
      fit.style.setProperty("--phone-scale", String(scale));
      return;
    }
    fit.style.width = "";
    fit.style.height = "";
    var scale = fit.clientWidth / 390;
    if (fit.clientHeight) scale = Math.min(scale, fit.clientHeight / 844);
    fit.style.setProperty("--phone-scale", String(scale));
  }

  function fitAllPhones() {
    var fits = document.querySelectorAll(".phone-fit");
    for (var i = 0; i < fits.length; i++) fitPhone(fits[i]);
  }

  function phoneDevice() {
    var tpl = document.getElementById("phone-template");
    if (!tpl) return null;
    var fit = tpl.content.querySelector(".phone-fit");
    return fit ? fit.cloneNode(true) : null;
  }

  function clonePhone(target, state) {
    if (!target) return;
    var node = phoneDevice();
    if (!node) return;
    target.innerHTML = "";
    target.appendChild(node.firstElementChild);
    applyState(target.querySelector(".device"), state || { screen: "today" });
    setLockDates(target);
    fitPhone(target);
  }

  function applyState(device, state) {
    if (!device) return;
    device.setAttribute("data-screen", state.screen || "today");
    device.setAttribute("data-layout", state.layout || "default");
    device.setAttribute("data-dock", state.dock || "open");
    device.setAttribute("data-panel", state.panel || "closed");
    device.setAttribute("data-flow", state.flow || "0");
    device.setAttribute("data-note", state.note || "out");
    device.setAttribute("data-talk", state.talk || "off");
    device.setAttribute("data-nav", state.nav || "tasks");
    device.setAttribute("data-library", state.library || "closed");
    device.setAttribute("data-tap", state.tap || "off");
    device.setAttribute("data-brief", state.brief || "off");
    device.setAttribute("data-meal", state.meal || "idle");
    device.setAttribute("data-groc", state.groc || "off");
    device.classList.toggle("is-live", !!state.live);

    var body = device.querySelector(".phone-body");
    if (body) body.classList.toggle("is-zoom", !!state.zoom);

    var cards = device.querySelectorAll("[data-card], .upnext");
    for (var i = 0; i < cards.length; i++) {
      cards[i].classList.remove("is-lit", "is-dim");
      if (state.lit) {
        if (cards[i].getAttribute("data-card") === state.lit || (state.lit === "upnext" && cards[i].classList.contains("upnext"))) {
          cards[i].classList.add("is-lit");
        } else if (state.dimOthers) {
          cards[i].classList.add("is-dim");
        }
      }
    }
  }

  if (!live) return;

  var mobileQuery = window.matchMedia("(max-width: 768px)");

  function beatState(beat, settled) {
    var state = { screen: "today" };
    if (beat === "day") state = settled ? { screen: "today", lit: "tasks", dimOthers: true } : { screen: "today" };
    if (beat === "yours-lib") state = { screen: "today", library: "open", brief: "slot" };
    if (beat === "yours") state = { screen: "today", brief: "in" };
    if (beat === "once") state = { screen: "groc", groc: "in" };
    if (beat === "plan") state = { screen: "plan" };
    if (beat === "talk") state = settled ? { screen: "nav", dock: "tucked", panel: "open" } : { screen: "nav", dock: "open" };
    if (beat === "milk") state = settled ? { screen: "nav", dock: "tucked", nav: "groceries", talk: "hold" } : { screen: "nav", dock: "tucked", nav: "groceries" };
    if (beat === "morning") state = { screen: "lock", note: settled ? "in" : "out" };
    if (beat === "start") state = { screen: "plus" };
    return state;
  }

  function showcaseState(beat) {
    if (beat === "day") return { screen: "today", lit: "upnext", dimOthers: true, live: true };
    if (beat === "yours") return { screen: "today", library: "open", brief: "slot", live: true };
    if (beat === "yours-add") return { screen: "today", library: "open", brief: "slot", tap: "add", live: true };
    if (beat === "yours-land") return { screen: "today", library: "closed", brief: "in", live: true };
    if (beat === "once") return { screen: "meals", meal: "idle", live: true };
    if (beat === "once-add") return { screen: "meals", meal: "added", tap: "meal", live: true };
    if (beat === "once-list") return { screen: "groc", groc: "in", live: true };
    if (beat === "plan") return { screen: "plan", live: true };
    if (beat === "talk") return { screen: "nav", dock: "tucked", panel: "open", live: true };
    if (beat === "milk") return { screen: "nav", dock: "tucked", nav: "groceries", talk: "hold", live: true };
    if (beat === "morning") return { screen: "lock", note: "in", live: true };
    if (beat === "start") return { screen: "plus", live: true };
    return { screen: "today", live: true };
  }

  function fitShowcasePhone(fit) {
    if (!fit) return;
    var scale = fit.clientWidth / 390;
    fit.style.setProperty("--phone-scale", String(scale));
  }

  function runMobileShowcase() {
    var showcase = document.getElementById("story-showcase");
    if (!showcase) return;
    document.documentElement.classList.add("story-showcase-on");
    showcase.hidden = false;
    if (fallback) fallback.hidden = true;
    live.hidden = true;

    var slot = document.getElementById("showcase-phone");
    clonePhone(slot, { screen: "today", live: true });
    var device = slot.querySelector(".device");
    if (device) device.classList.add("is-live");
    fitShowcasePhone(slot);

    var copies = showcase.querySelectorAll(".showcase-copy");
    var triggers = showcase.querySelectorAll(".showcase-trigger");
    var current = "hook";
    var timers = [];

    function clearTimers() {
      for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]);
      timers = [];
    }

    function showCopy(id) {
      for (var i = 0; i < copies.length; i++) {
        var on = copies[i].getAttribute("data-copy") === id;
        copies[i].classList.toggle("is-on", on);
        copies[i].classList.toggle("is-leaving", !on);
        copies[i].classList.add("is-animating");
        copies[i].setAttribute("aria-hidden", on ? "false" : "true");
      }
      timers.push(setTimeout(function () {
        for (var c = 0; c < copies.length; c++) copies[c].classList.remove("is-animating", "is-leaving");
      }, 380));
    }

    function setBeat(id, copyId) {
      if (!id || id === current) return;
      current = id;
      clearTimers();
      if (device) device.classList.add("is-animating");
      timers.push(setTimeout(function () {
        if (device) device.classList.remove("is-animating");
      }, 700));
      showCopy(copyId || id);

      if (id === "morning") {
        applyState(device, { screen: "lock", note: "out", live: true });
        timers.push(setTimeout(function () {
          applyState(device, { screen: "lock", note: "in", live: true });
        }, 280));
        return;
      }

      if (id === "day") {
        var lights = ["weather", "upnext", "food", "groceries", "money", "tasks"];
        applyState(device, { screen: "today", lit: lights[0], dimOthers: true, live: true });
        lights.forEach(function (card, index) {
          if (!index) return;
          timers.push(setTimeout(function () {
            if (current !== "day") return;
            applyState(device, { screen: "today", lit: card, dimOthers: true, live: true });
          }, index * 280));
        });
        return;
      }

      applyState(device, showcaseState(id));
    }

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        var best = null;
        for (var i = 0; i < entries.length; i++) {
          if (!entries[i].isIntersecting) continue;
          if (!best || entries[i].intersectionRatio >= best.intersectionRatio) best = entries[i];
        }
        if (best) setBeat(best.target.getAttribute("data-beat"), best.target.getAttribute("data-copy"));
      }, { rootMargin: "-45% 0px -45% 0px", threshold: 0 });
      for (var t = 0; t < triggers.length; t++) io.observe(triggers[t]);
    }

    var lastW = window.innerWidth;
    var lastH = window.innerHeight;
    var resizeTimer = 0;
    function onViewportChange() {
      var w = window.innerWidth;
      var h = window.innerHeight;
      var heightOnly = w === lastW && Math.abs(h - lastH) < 120;
      lastW = w;
      lastH = h;
      if (heightOnly) return;
      fitShowcasePhone(slot);
    }
    function queueViewportChange() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(onViewportChange, 160);
    }
    window.addEventListener("resize", queueViewportChange);
    window.addEventListener("orientationchange", queueViewportChange);
  }

  function runMobileStory() {
    var mobileStory = document.getElementById("story-mobile");
    if (!mobileStory) return;
    document.documentElement.classList.add("story-mobile-on");
    mobileStory.hidden = false;
    if (fallback) fallback.hidden = true;
    live.hidden = true;

    var sections = mobileStory.querySelectorAll(".mobile-beat");
    for (var i = 0; i < sections.length; i++) {
      var slot = sections[i].querySelector("[data-phone-slot]");
      var beat = slot.getAttribute("data-phone-slot");
      clonePhone(slot, beatState(beat, reduce));
      var deviceNode = slot.querySelector(".device");
      if (deviceNode && !reduce) deviceNode.classList.add("is-live");
    }

    if (reduce || !("IntersectionObserver" in window)) {
      for (var r = 0; r < sections.length; r++) sections[r].classList.add("is-in");
      return;
    }

    var reveal = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        reveal.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -8% 0px" });

    var settle = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var slot = entry.target.querySelector("[data-phone-slot]");
        var beat = slot.getAttribute("data-phone-slot");
        applyState(slot.querySelector(".device"), beatState(beat, true));
        settle.unobserve(entry.target);
      });
    }, { threshold: 0.5 });

    for (var s = 0; s < sections.length; s++) {
      reveal.observe(sections[s]);
      settle.observe(sections[s]);
    }

    window.addEventListener("resize", fitAllPhones);
  }

  if (mobileQuery.matches) {
    if (reduce || !("IntersectionObserver" in window)) runMobileStory();
    else runMobileShowcase();
    mobileQuery.addEventListener("change", function () { location.reload(); });
    return;
  }

  if (reduce) {
    document.documentElement.classList.add("story-static");
    if (fallback) {
      fallback.hidden = false;
      var slots = fallback.querySelectorAll("[data-phone-slot]");
      for (var s = 0; s < slots.length; s++) {
        var beat = slots[s].getAttribute("data-phone-slot");
        var state = { screen: "today" };
        if (beat === "day") state = { screen: "today", lit: "weather", dimOthers: true };
        if (beat === "yours-lib") state = { screen: "today", library: "open", brief: "slot" };
        if (beat === "yours") state = { screen: "today", brief: "in" };
        if (beat === "once") state = { screen: "groc", groc: "in" };
        if (beat === "plan") state = { screen: "plan" };
        if (beat === "talk") state = { screen: "nav", dock: "tucked", panel: "open" };
        if (beat === "milk") state = { screen: "nav", dock: "tucked", nav: "groceries", talk: "hold" };
        if (beat === "morning") state = { screen: "lock", note: "in" };
        if (beat === "start") state = { screen: "plus" };
        clonePhone(slots[s], state);
      }
    }
    window.addEventListener("resize", fitAllPhones);
    return;
  }

  document.documentElement.classList.add("story-on");
  live.hidden = false;
  if (fallback) fallback.hidden = true;

  var liveSlot = live.querySelector(".phone-fit");
  clonePhone(liveSlot, { screen: "today", live: true });
  var device = live.querySelector(".device");
  var copies = live.querySelectorAll(".beat-copy");
  var beats = live.querySelectorAll(".story-beat");
  var track = live.querySelector(".story-track");
  var pin = live.querySelector(".story-pin");
  if (device) device.classList.add("is-live");

  var order = ["hook", "day", "yours", "once", "plan", "talk", "morning", "start"];
  var ticking = false;
  var active = false;

  function beatProgress() {
    var total = 0;
    var heights = [];
    for (var i = 0; i < beats.length; i++) {
      heights.push(beats[i].offsetHeight);
      total += beats[i].offsetHeight;
    }
    var start = live.offsetTop;
    var pinH = pin ? pin.offsetHeight : window.innerHeight;
    var end = start + live.offsetHeight - pinH;
    var y = window.scrollY || window.pageYOffset;
    var traveled = Math.min(Math.max(y - start, 0), Math.max(1, end - start));
    var scale = total ? (end - start) / total : 1;
    var acc = 0;
    for (var b = 0; b < heights.length; b++) {
      var span = heights[b] * scale;
      if (traveled <= acc + span || b === heights.length - 1) {
        var local = span ? (traveled - acc) / span : 0;
        return { index: b, local: Math.max(0, Math.min(1, local)), id: order[b] };
      }
      acc += span;
    }
    return { index: 0, local: 0, id: "hook" };
  }

  function showCopy(id) {
    for (var i = 0; i < copies.length; i++) {
      var on = copies[i].getAttribute("data-copy") === id;
      copies[i].classList.toggle("is-on", on);
      copies[i].setAttribute("aria-hidden", on ? "false" : "true");
    }
  }

  function render() {
    ticking = false;
    var p = beatProgress();
    var state = { screen: "today", live: true };
    var copyId = p.id;

    if (p.id === "hook") {
      state.screen = "today";
      var phone = live.querySelector(".phone-fit");
      if (phone) {
        var rise = Math.min(1, p.local / 0.28);
        phone.style.transform = "translateY(" + ((1 - rise) * 28) + "px)";
        phone.style.opacity = String(0.82 + rise * 0.18);
      }
    } else {
      var phoneReset = live.querySelector(".phone-fit");
      if (phoneReset) {
        phoneReset.style.transform = "";
        phoneReset.style.opacity = "";
      }
    }

    if (p.id === "day") {
      state.screen = "today";
      if (p.local < 0.62) {
        var lights = ["weather", "upnext", "food", "groceries", "money", "tasks"];
        var idx = Math.min(lights.length - 1, Math.floor((p.local / 0.62) * lights.length));
        state.lit = lights[idx];
        state.dimOthers = true;
        state.zoom = p.local > 0.08;
        copyId = "day";
      }
    }

    if (p.id === "yours") {
      state.screen = "today";
      copyId = "yours";
      if (p.local < 0.18) {
        state.brief = "off";
      } else if (p.local < 0.42) {
        state.library = "open";
        state.brief = "slot";
      } else if (p.local < 0.62) {
        state.library = "open";
        state.brief = "slot";
        state.tap = "add";
      } else {
        state.library = "closed";
        state.brief = "in";
      }
    }

    if (p.id === "once") {
      copyId = "once";
      if (p.local < 0.28) {
        state.screen = "meals";
      } else if (p.local < 0.58) {
        state.screen = "meals";
        state.tap = "meal";
        state.meal = "added";
      } else {
        state.screen = "groc";
        state.groc = "in";
      }
    }

    if (p.id === "plan") state.screen = "plan";

    if (p.id === "talk") {
      state.screen = "nav";
      if (p.local < 0.22) {
        state.dock = "open";
        state.nav = "tasks";
      } else if (p.local < 0.55) {
        state.dock = "tucked";
        state.panel = "open";
        state.nav = "tasks";
        copyId = "talk";
      } else {
        state.dock = "tucked";
        state.nav = "groceries";
        state.talk = "hold";
        copyId = "milk";
      }
    }

    if (p.id === "morning") {
      state.screen = "lock";
      state.note = p.local > 0.25 ? "in" : "out";
    }

    if (p.id === "start") state.screen = "plus";

    applyState(device, state);
    showCopy(copyId);
    if (window.matchMedia("(max-width: 768px)").matches) fitAllPhones();
  }

  function onScroll() {
    if (!active || ticking) return;
    ticking = true;
    requestAnimationFrame(render);
  }

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      active = entries[0] && entries[0].isIntersecting;
      if (active) onScroll();
    }, { rootMargin: "20% 0px" });
    io.observe(live);
  } else {
    active = true;
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () {
    fitAllPhones();
    onScroll();
  });
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", function () {
      fitAllPhones();
      onScroll();
    });
  }
  fitAllPhones();
  render();
})();
