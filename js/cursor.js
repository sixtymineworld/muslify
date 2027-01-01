(function () {
  "use strict";

  var canUseCustomCursor =
    window.matchMedia &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!canUseCustomCursor) return;

  var layer = document.getElementById("customCursorLayer");
  var reticle = document.getElementById("cursorReticle");
  var tag = document.getElementById("cursorTag");
  if (!layer || !reticle || !tag) return;

  var siteHeader = document.getElementById("siteHeader");
  document.body.classList.add("has-custom-cursor");

  var targetX = -100;
  var targetY = -100;
  var tagX = -100;
  var tagY = -100;
  var hasMoved = false;
  var isMediaActive = false;
  var lastHoveredNode = null;
  var rafId = null;

  var DARK_CONTROLS =
    ".btn-solid, .pdp-btn-solid, .hero-search .btn-rect, .newsletter-form button, .chart-tab.is-active, .pdp-store-row.is-lowest .pdp-store-link, .assistant-trigger, .assistant-send, .watchlist-foot-link";
  var LIGHT_OVERLAYS = ".mega-menu, .mobile-drawer, .side-drawer, .assistant-panel, .watchlist-drawer";
  var DARK_SECTIONS = ".hero, .category-splits, .editorial-visual-pane--photo";

  function setTagPosition(x, y) {
    tag.style.transform = "translate3d(" + (x + 14).toFixed(1) + "px, " + (y + 14).toFixed(1) + "px, 0)";
  }

  function isLightSurface(target) {
    if (target.closest(DARK_CONTROLS)) return false;
    if (target.closest(LIGHT_OVERLAYS)) return true;
    if (target.closest(".hero-search")) return true;
    if (target.closest(".site-header")) {
      return Boolean(
        siteHeader &&
        (siteHeader.classList.contains("site-header--solid") ||
          siteHeader.classList.contains("is-scrolled") ||
          siteHeader.classList.contains("menu-open"))
      );
    }
    if (target.closest(DARK_SECTIONS)) {
      return Boolean(target.closest(".btn-rect"));
    }
    return true;
  }

  function updateCursorMode(target) {
    if (!target || !target.closest) return;

    layer.classList.toggle("is-on-light", isLightSurface(target));

    if (target.closest("input, textarea, select")) {
      isMediaActive = false;
      layer.classList.add("is-input");
      layer.classList.remove("is-media", "is-interactive");
      return;
    }

    layer.classList.remove("is-input");

    if (target.closest(".product-frame")) {
      if (!isMediaActive) {
        tagX = targetX;
        tagY = targetY;
        setTagPosition(tagX, tagY);
      }
      isMediaActive = true;
      tag.textContent = "Ціни";
      layer.classList.add("is-media");
      layer.classList.remove("is-interactive");
      return;
    }

    if (target.closest(".cat-tile") && !target.closest(".btn-rect")) {
      if (!isMediaActive) {
        tagX = targetX;
        tagY = targetY;
        setTagPosition(tagX, tagY);
      }
      isMediaActive = true;
      tag.textContent = "Переглянути";
      layer.classList.add("is-media");
      layer.classList.remove("is-interactive");
      return;
    }

    isMediaActive = false;
    layer.classList.remove("is-media");

    if (target.closest("a, button, [role='button'], [role='tab'], .chart-tab, .filter-chip")) {
      layer.classList.add("is-interactive");
    } else {
      layer.classList.remove("is-interactive");
    }
  }

  function renderTag() {
    if (!isMediaActive) {
      rafId = null;
      return;
    }

    tagX += (targetX - tagX) * 0.24;
    tagY += (targetY - tagY) * 0.24;
    setTagPosition(tagX, tagY);

    if (Math.abs(targetX - tagX) > 0.1 || Math.abs(targetY - tagY) > 0.1) {
      rafId = window.requestAnimationFrame(renderTag);
    } else {
      rafId = null;
    }
  }

  window.addEventListener("pointermove", function (e) {
    if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;

    targetX = e.clientX;
    targetY = e.clientY;

    if (!hasMoved) {
      hasMoved = true;
      tagX = targetX;
      tagY = targetY;
      layer.classList.add("is-visible");
    }

    reticle.style.transform = "translate3d(" + targetX + "px, " + targetY + "px, 0)";

    if (e.target !== lastHoveredNode) {
      lastHoveredNode = e.target;
      updateCursorMode(e.target);
    }

    if (isMediaActive && !rafId) {
      rafId = window.requestAnimationFrame(renderTag);
    }
  }, { passive: true });

  /* Re-sync cursor contrast when scrolling changes surface under stationary pointer */
  window.addEventListener("scroll", function () {
    if (!hasMoved || targetX < 0) return;
    var el = document.elementFromPoint(targetX, targetY);
    if (el && el !== lastHoveredNode) {
      lastHoveredNode = el;
      updateCursorMode(el);
    } else if (el) {
      layer.classList.toggle("is-on-light", isLightSurface(el));
    }
  }, { passive: true });

  document.addEventListener("mouseleave", function () {
    layer.classList.remove("is-visible");
    hasMoved = false;
    lastHoveredNode = null;
  });

  document.addEventListener("mouseenter", function () {
    if (targetX >= 0) {
      layer.classList.add("is-visible");
    }
  });
})();
