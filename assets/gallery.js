(function () {
  var stage = document.querySelector("[data-look]");
  if (!stage) return;

  var track = stage.querySelector(".look-track");
  var slides = Array.prototype.slice.call(track.querySelectorAll(".look-slide"));
  var caption = stage.querySelector(".look-caption");
  var kicker = caption.querySelector(".look-kicker");
  var title = caption.querySelector(".look-title");
  var copy = caption.querySelector(".look-copy");
  var dots = stage.querySelector("[data-look-dots]");
  var prev = stage.querySelector("[data-look-prev]");
  var next = stage.querySelector("[data-look-next]");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var index = 0;
  var pending = -1;
  var settleTimer = 0;
  var dragging = false;
  var dragStartX = 0;
  var dragStartScroll = 0;
  var dragIndex = 0;
  var moved = false;
  var depthTick = false;

  slides.forEach(function (slide, i) {
    var dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", "Show screen " + (i + 1));
    dot.addEventListener("click", function () { go(i); });
    dots.appendChild(dot);
  });

  function slideOffset(slide) {
    return slide.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
  }

  function nearest() {
    var mid = track.scrollLeft + track.clientWidth / 2;
    var best = 0;
    var bestDist = Infinity;
    slides.forEach(function (slide, i) {
      var center = slideOffset(slide) + slide.offsetWidth / 2;
      var dist = Math.abs(center - mid);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    return best;
  }

  function paint(i, animate) {
    var slide = slides[i];
    index = i;
    kicker.textContent = slide.getAttribute("data-kicker") || "";
    title.textContent = slide.getAttribute("data-title") || "";
    copy.textContent = slide.getAttribute("data-copy") || "";
    Array.prototype.forEach.call(dots.children, function (dot, n) {
      if (n === i) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
    slides.forEach(function (item) { item.classList.remove("is-settling"); });
    if (animate && !reduce) {
      caption.classList.remove("is-swap");
      void caption.offsetWidth;
      caption.classList.add("is-swap");
    }
  }

  function go(i) {
    var target = Math.max(0, Math.min(slides.length - 1, i));
    var slide = slides[target];
    var left = slideOffset(slide) - (track.clientWidth - slide.offsetWidth) / 2;
    var jump = Math.abs(target - index) > 1;
    var instant = reduce || jump || pending !== -1;
    pending = target;
    if (target !== index) paint(target, true);
    track.style.scrollBehavior = instant ? "auto" : "smooth";
    track.scrollTo({ left: left, behavior: instant ? "auto" : "smooth" });
  }

  function onSettled() {
    var i = nearest();
    if (pending !== -1 && i !== pending) {
      go(pending);
      return;
    }
    pending = -1;
    if (i !== index) paint(i, true);
    paintDepth();
  }

  function scheduleSettle() {
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(onSettled, 90);
  }

  function paintDepth() {
    if (reduce) return;
    var mid = track.scrollLeft + track.clientWidth / 2;
    var nearestDist = 1;
    slides.forEach(function (slide) {
      var center = slideOffset(slide) + slide.offsetWidth / 2;
      var raw = Math.abs(center - mid) / Math.max(1, slide.offsetWidth);
      var dist = Math.min(1, raw);
      if (raw < nearestDist) nearestDist = raw;
      var img = slide.querySelector("img");
      if (!img) return;
      img.style.transform = "translate3d(0,0,0) scale(" + (1 - dist * 0.12).toFixed(4) + ")";
      img.style.opacity = String((1 - dist * 0.34).toFixed(4));
    });
    if (caption) {
      var fade = Math.max(0.18, 1 - nearestDist * 1.05);
      caption.style.opacity = String(fade.toFixed(4));
      caption.style.transform = "translate3d(0," + (nearestDist * 10).toFixed(2) + "px,0)";
    }
  }

  function queueDepth() {
    if (depthTick) return;
    depthTick = true;
    window.requestAnimationFrame(function () {
      depthTick = false;
      paintDepth();
    });
  }

  track.addEventListener("scroll", function () {
    scheduleSettle();
    queueDepth();
  }, { passive: true });
  if ("onscrollend" in window) {
    track.addEventListener("scrollend", onSettled);
  }

  prev.addEventListener("click", function () { go(index - 1); });
  next.addEventListener("click", function () { go(index + 1); });

  track.addEventListener("keydown", function (event) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      go(index + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(index - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      go(0);
    } else if (event.key === "End") {
      event.preventDefault();
      go(slides.length - 1);
    }
  });

  track.addEventListener("pointerdown", function (event) {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    dragging = true;
    moved = false;
    pending = -1;
    dragIndex = index;
    track.classList.add("is-dragging");
    track.style.scrollBehavior = "auto";
    track.scrollLeft = track.scrollLeft;
    dragStartX = event.clientX;
    dragStartScroll = track.scrollLeft;
    track.setPointerCapture(event.pointerId);
  });

  track.addEventListener("pointermove", function (event) {
    if (!dragging) return;
    var dx = event.clientX - dragStartX;
    if (Math.abs(dx) > 3) moved = true;
    track.scrollLeft = dragStartScroll - dx;
  });

  function endDrag(event) {
    if (!dragging) return;
    dragging = false;
    track.classList.remove("is-dragging");
    if (track.hasPointerCapture && track.hasPointerCapture(event.pointerId)) {
      track.releasePointerCapture(event.pointerId);
    }
    var dx = event.clientX - dragStartX;
    var threshold = Math.max(48, Math.min(96, track.clientWidth * 0.08));
    if (moved && Math.abs(dx) >= threshold) {
      go(dragIndex + (dx < 0 ? 1 : -1));
    } else {
      go(dragIndex);
    }
  }

  track.addEventListener("pointerup", endDrag);
  track.addEventListener("pointercancel", endDrag);

  track.addEventListener("click", function (event) {
    if (moved) {
      event.preventDefault();
      moved = false;
    }
  });

  function center(i, instant) {
    var slide = slides[i];
    var left = slideOffset(slide) - (track.clientWidth - slide.offsetWidth) / 2;
    track.style.scrollBehavior = instant ? "auto" : "smooth";
    track.scrollTo({ left: left, behavior: instant ? "auto" : "smooth" });
  }

  paint(0, false);
  center(0, true);
  paintDepth();
  window.addEventListener("resize", function () {
    center(index, true);
    paintDepth();
  });
})();
