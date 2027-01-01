(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduce.matches || !("requestAnimationFrame" in window)) return;

  document.body.classList.add("motion-on");

  var track = document.querySelector("[data-hero-track]");
  var hero = document.querySelector(".hero");
  var copy = document.querySelector("[data-hero-copy]");
  var phone = document.querySelector("[data-hero-phone]");
  var highlights = document.querySelector(".highlights");
  var lookPin = document.querySelector("[data-look-pin]");
  var look = document.querySelector(".look");
  var statements = document.querySelector(".statements");
  var stage = statements ? statements.querySelector(".statements-stage") : null;
  var lines = statements ? Array.prototype.slice.call(statements.querySelectorAll(".statement")) : [];
  var shots = statements ? Array.prototype.slice.call(statements.querySelectorAll(".statement-shot")) : [];
  var beats = Array.prototype.slice.call(document.querySelectorAll(
    ".highlights h2, .highlights li, .look-head, .look-stage, .pricing-grid > *, .home .faq .wrap > *, .closing .wrap > *"
  ));
  var header = document.querySelector(".site-header");
  var ticking = false;
  var phoneH = 0;
  var phoneLayoutTop = 0;
  var phoneLayoutLeft = 0;

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function smooth(t) {
    t = clamp(t, 0, 1);
    return t * t * (3 - 2 * t);
  }

  function headerH() {
    return header ? header.offsetHeight : 62;
  }

  function measure() {
    if (track && hero) {
      var pinH = Math.max(420, window.innerHeight - headerH());
      hero.style.height = pinH + "px";
      var cover = 0;
      if (highlights) {
        var gap = parseFloat(getComputedStyle(highlights).marginTop) || 0;
        cover = highlights.offsetHeight + gap;
      }
      track.style.height = (pinH + cover) + "px";
      if (phone) {
        phone.style.transform = "none";
        var heroBox = hero.getBoundingClientRect();
        var phoneBox = phone.getBoundingClientRect();
        phoneH = phoneBox.height;
        phoneLayoutTop = phoneBox.top - heroBox.top;
        phoneLayoutLeft = phoneBox.left - heroBox.left;
      }
    }
    if (lookPin && look) {
      var dwell = window.innerHeight + Math.round(window.innerHeight * 0.55);
      var cover = window.innerHeight;
      lookPin.style.height = (look.offsetHeight + dwell + cover) + "px";
      if (statements) statements.style.marginTop = (-cover) + "px";
    }
    if (statements) {
      statements.style.height = (window.innerHeight * (1.18 + lines.length * 0.5)) + "px";
    }
  }

  function heroProgress() {
    if (!track || !hero) return 0;
    var rect = track.getBoundingClientRect();
    var span = track.offsetHeight - hero.offsetHeight;
    if (span <= 0) return 0;
    return clamp((headerH() - rect.top) / span, 0, 1);
  }

  function paintHero(progress) {
    if (!copy || !phone || !hero) return;
    var mobile = window.innerWidth < 860;
    var copyOut = smooth(progress / (mobile ? 0.2 : 0.22));
    copy.style.opacity = String(1 - copyOut);
    copy.style.transform = "translate3d(0," + (-42 * copyOut).toFixed(2) + "px,0)";
    copy.style.pointerEvents = copyOut > 0.92 ? "none" : "auto";
    copy.style.visibility = copyOut > 0.98 ? "hidden" : "visible";

    var settle = smooth((progress - (mobile ? 0.08 : 0.04)) / 0.3);
    var handoff = smooth((progress - 0.7) / 0.16);
    var fitScale = phoneH > 0 ? Math.min(mobile ? 1.16 : 1.12, (hero.offsetHeight - 36) / phoneH) : 1;
    var scale = mobile
      ? 1 + (fitScale - 1) * settle - handoff * 0.04
      : 1 + (fitScale - 1) * settle - handoff * 0.05;
    var layoutCenterY = phoneLayoutTop + phoneH / 2;
    var rise = mobile
      ? (hero.offsetHeight / 2 - layoutCenterY) * settle * 0.86
      : (hero.offsetHeight / 2 - layoutCenterY) * settle * 0.42;
    var layoutCenterX = phoneLayoutLeft + (phone.offsetWidth / 2);
    var drift = mobile
      ? 0
      : (hero.offsetWidth / 2 - layoutCenterX) * settle * 0.78;
    var cover = 0;
    if (highlights) {
      var coverStart = headerH() + hero.offsetHeight * 0.58;
      var coverEnd = headerH() + 18;
      cover = smooth((coverStart - highlights.getBoundingClientRect().top) / Math.max(1, coverStart - coverEnd));
    }
    scale = scale * (1 - cover * 0.08);
    rise -= cover * (mobile ? 28 : 18);
    phone.style.transform = "translate3d(" + drift.toFixed(2) + "px," + rise.toFixed(2) + "px,0) scale(" + scale.toFixed(4) + ")";
    phone.style.opacity = String((1 - cover * 0.62).toFixed(4));
  }

  function paintBeats() {
    var vh = window.innerHeight;
    for (var i = 0; i < beats.length; i++) {
      var el = beats[i];
      var rect = el.getBoundingClientRect();
      var enter = smooth((vh * 0.92 - rect.top) / (vh * 0.22));
      var rise = (1 - enter) * 36;
      var scale = 1;
      if (el.classList.contains("look-stage") || el.classList.contains("pricing-phone")) {
        scale = 0.94 + enter * 0.06;
      }
      el.style.opacity = String(enter);
      el.style.transform = "translate3d(0," + rise.toFixed(2) + "px,0) scale(" + scale.toFixed(4) + ")";
    }
  }

  function paintStatements() {
    if (!statements || !lines.length) return;
    var rect = statements.getBoundingClientRect();
    var span = statements.offsetHeight - window.innerHeight;
    var progress = span <= 0 ? 0 : clamp(-rect.top / span, 0, 1);
    var position = progress * (lines.length - 1);
    if (stage) stage.style.transform = "translate3d(0,0,0)";
    if (look) {
      var cover = clamp((window.innerHeight * 0.78 - rect.top) / (window.innerHeight * 0.78), 0, 1);
      var fade = smooth(cover);
      look.style.opacity = String((1 - fade * 0.42).toFixed(4));
      look.style.transform = "translate3d(0," + (-22 * fade).toFixed(2) + "px,0)";
    }
    for (var i = 0; i < lines.length; i++) {
      var delta = position - i;
      var dist = Math.abs(delta);
      var hold = 0.34;
      var gone = 0.78;
      var visible = dist <= hold ? 1 : dist >= gone ? 0 : 1 - smooth((dist - hold) / (gone - hold));
      var mobile = window.innerWidth < 860;
      var lift = (delta * (mobile ? -54 : -78)).toFixed(2);
      lines[i].style.opacity = String(visible.toFixed(4));
      lines[i].style.transform = mobile
        ? "translate3d(-50%, calc(-50% + " + lift + "px), 0)"
        : "translate3d(0, calc(-50% + " + lift + "px), 0)";
      if (shots[i]) {
        var shotHold = 0.28;
        var shotGone = 0.76;
        var shotOp = 0;
        var shotShift = 0;
        var shotScale = 0.94;
        if (dist <= shotHold) {
          shotOp = 1;
          shotScale = 1;
        } else if (dist < shotGone) {
          var swap = smooth((dist - shotHold) / (shotGone - shotHold));
          shotOp = 1 - swap;
          shotShift = swap;
          shotScale = 1 - swap * 0.06;
        }
        var shotX = 0;
        if (delta < 0) shotX = shotShift * (mobile ? 78 : 112);
        else if (delta > 0) shotX = -shotShift * (mobile ? 62 : 88);
        shots[i].style.opacity = String(shotOp.toFixed(4));
        shots[i].style.transform = "translate3d(calc(-50% + " + shotX.toFixed(2) + "px), 0, 0) scale(" + shotScale.toFixed(4) + ")";
      }
    }
  }

  function frame() {
    ticking = false;
    paintHero(heroProgress());
    paintBeats();
    paintStatements();
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(frame);
  }

  measure();
  frame();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () {
    measure();
    frame();
  });
  window.addEventListener("load", function () {
    measure();
    frame();
  });
})();
