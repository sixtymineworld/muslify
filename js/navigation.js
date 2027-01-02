(function () {
  "use strict";

  var header = document.getElementById("siteHeader");
  if (!header) return;

  var utils = window.MuslifyUtils;
  var esc = utils.escapeHtml;
  var assetUrl = utils.assetUrl;
  var pageUrl = utils.pageUrl || function (p) { return String(p || ""); };
  var routes = window.MUSLIFY_ROUTES || {};

  var heroSection = document.querySelector(".hero");
  var productsSection = document.getElementById("products");
  var catTiles = document.querySelectorAll(".cat-tile");
  var editorialPhotos = document.querySelectorAll(".editorial-full-photo");
  var megaMenu = document.getElementById("megaMenu");
  var megaGridContent = document.getElementById("megaGridContent");
  var navTriggers = document.querySelectorAll(".nav-trigger");
  var mobileMenuBtn = document.getElementById("mobileMenuBtn");
  var mobileDrawer = document.getElementById("mobileDrawer");

  var isSolidHeader = header.classList.contains("site-header--solid");
  var prefersReducedMotion =
    Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var hasFinePointer =
    Boolean(window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches);

  var activeMegaKey = null;
  var scrollTicking = false;
  var headerH = 58;
  var heroH = 800;
  var productsOffsetTop = 700;
  var lastProgressStr = "";
  var lastHeaderMode = "";
  var lastScrollY = window.scrollY || window.pageYOffset || 0;
  var isHeaderHidden = false;

  function measureLayout() {
    headerH = header.offsetHeight || 58;
    if (heroSection) {
      heroH = heroSection.offsetHeight || 800;
    }
    if (productsSection) {
      var scrollY = window.scrollY || window.pageYOffset || 0;
      productsOffsetTop = productsSection.getBoundingClientRect().top + scrollY;
    }
  }

  function applyHeaderMode(mode) {
    if (mode === lastHeaderMode) return;
    lastHeaderMode = mode;
    header.classList.toggle("is-scrolled", mode === "light");
    header.classList.toggle("is-scrolled-dark", mode === "dark");
  }

  function setHeaderHidden(hidden) {
    if (hidden === isHeaderHidden) return;
    isHeaderHidden = hidden;
    header.classList.toggle("is-hidden", hidden);
  }

  function syncScrollVisuals() {
    scrollTicking = false;
    var scrollY = Math.max(window.scrollY || window.pageYOffset || 0, 0);
    var deltaY = scrollY - lastScrollY;
    var overlayOpen =
      header.classList.contains("menu-open") ||
      Boolean(mobileDrawer && mobileDrawer.classList.contains("is-open")) ||
      Boolean(activeMegaKey);

    if (overlayOpen || scrollY <= headerH + 60) {
      setHeaderHidden(false);
    } else if (deltaY > 6) {
      setHeaderHidden(true);
    } else if (deltaY < -6) {
      setHeaderHidden(false);
    }

    lastScrollY = scrollY;

    if (isSolidHeader) {
      applyHeaderMode(scrollY > 16 ? "light" : "top");
      return;
    }

    if (heroSection && !prefersReducedMotion) {
      var rawProgress = Math.min(Math.max(scrollY / (heroH * 0.82), 0), 1);
      var progressStr = rawProgress.toFixed(3);
      if (progressStr !== lastProgressStr) {
        lastProgressStr = progressStr;
        var easedDim = Math.min(rawProgress * 1.08, 0.94);
        heroSection.style.setProperty("--hero-progress", progressStr);
        heroSection.style.setProperty("--hero-dim", easedDim.toFixed(3));
      }
    }

    if (!prefersReducedMotion && (catTiles.length || editorialPhotos.length)) {
      var viewH = window.innerHeight || 800;
      catTiles.forEach(function (tile) {
        var rect = tile.getBoundingClientRect();
        if (rect.bottom < -60 || rect.top > viewH + 60) return;
        var centerOffset = (rect.top + rect.height * 0.5 - viewH * 0.5) / viewH;
        var shift = Math.max(-24, Math.min(24, centerOffset * 28));
        tile.style.setProperty("--tile-shift", shift.toFixed(2));
      });
      editorialPhotos.forEach(function (photo) {
        var rect = photo.getBoundingClientRect();
        if (rect.bottom < -60 || rect.top > viewH + 60) return;
        var centerOffset = (rect.top + rect.height * 0.5 - viewH * 0.5) / viewH;
        var shift = Math.max(-26, Math.min(26, centerOffset * 32));
        photo.style.setProperty("--editorial-shift", shift.toFixed(2));
      });
    }

    var reachedCatalog = productsSection
      ? scrollY + headerH + 8 >= productsOffsetTop
      : scrollY > 700;

    if (reachedCatalog) {
      applyHeaderMode("light");
    } else if (scrollY > 28) {
      applyHeaderMode("dark");
    } else {
      applyHeaderMode("top");
    }
  }

  function onWindowScroll() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(syncScrollVisuals);
    }
  }

  measureLayout();
  syncScrollVisuals();

  window.addEventListener("scroll", onWindowScroll, { passive: true });
  window.addEventListener("resize", function () {
    measureLayout();
    onWindowScroll();
  }, { passive: true });
  window.addEventListener("load", measureLayout, { once: true });

  function targetHrefForFilter(filterKey) {
    if (filterKey === "strings") return routes.strings || pageUrl("strings.html");
    return productsSection ? "#products" : (routes.index || pageUrl("index.html")) + "#products";
  }

  function buildColHtml(colTuple, filterKey) {
    var href = targetHrefForFilter(filterKey);
    var jumpAttr = filterKey !== "strings" && productsSection ? ' data-filter-jump="' + esc(filterKey) + '"' : "";
    var items = colTuple[1].map(function (label) {
      return '<li><a href="' + href + '"' + jumpAttr + ">" + esc(label) + "</a></li>";
    }).join("");
    return '<div><h2 class="mega-col-title">' + esc(colTuple[0]) + '</h2><ul class="mega-list">' + items + "</ul></div>";
  }

  function openMega(key) {
    if (!megaMenu || !megaGridContent) return;
    var megaSource = window.MuslifyData && window.MuslifyData.megaMenu;
    var d = megaSource && megaSource[key];
    if (!d) return;

    var featHref = targetHrefForFilter(d.filter);
    var featJump = d.filter !== "strings" && productsSection ? ' data-filter-jump="' + esc(d.filter) + '"' : "";

    activeMegaKey = key;
    megaGridContent.innerHTML =
      buildColHtml(d.col1, d.filter) +
      buildColHtml(d.col2, d.filter) +
      buildColHtml(d.col3, d.filter) +
      buildColHtml(d.col4, d.filter) +
      '<a href="' + featHref + '" class="mega-feature"' + featJump + ">" +
        '<div class="mega-feature-visual">' +
          '<img src="' + esc(assetUrl(d.image)) + '" alt="' + esc(d.imageAlt) + '" loading="lazy" decoding="async">' +
        "</div>" +
        '<div class="mega-feature-meta">' +
          "<strong>" + esc(d.badge) + "</strong>" +
          "<span>" + esc(d.sub) + "</span>" +
        "</div>" +
      "</a>";

    megaMenu.classList.add("is-active");
    header.classList.add("menu-open");
    navTriggers.forEach(function (btn) {
      btn.setAttribute("aria-expanded", btn.getAttribute("data-mega") === key ? "true" : "false");
    });
  }

  function closeMega() {
    if (!megaMenu) return;
    activeMegaKey = null;
    megaMenu.classList.remove("is-active");
    if (!mobileDrawer || !mobileDrawer.classList.contains("is-open")) {
      header.classList.remove("menu-open");
    }
    navTriggers.forEach(function (btn) {
      btn.setAttribute("aria-expanded", "false");
    });
  }

  function closeAllOverlays(restoreFocus) {
    closeMega();
    var wasMobileOpen = Boolean(mobileDrawer && mobileDrawer.classList.contains("is-open"));
    if (mobileDrawer) {
      mobileDrawer.classList.remove("is-open");
      mobileDrawer.setAttribute("aria-hidden", "true");
      mobileDrawer.setAttribute("inert", "");
    }
    header.classList.remove("menu-open");
    document.body.classList.remove("drawer-open");
    document.body.style.overflow = "";
    if (mobileMenuBtn) {
      mobileMenuBtn.setAttribute("aria-expanded", "false");
      if (restoreFocus && wasMobileOpen) {
        mobileMenuBtn.focus();
      }
    }
    syncScrollVisuals();
  }

  var lastHoverOpenAt = 0;

  navTriggers.forEach(function (btn) {
    var key = btn.getAttribute("data-mega");
    btn.addEventListener("mouseenter", function () {
      if (activeMegaKey !== key) {
        lastHoverOpenAt = Date.now();
        openMega(key);
      }
    });
    btn.addEventListener("click", function () {
      if (activeMegaKey === key) {
        if (Date.now() - lastHoverOpenAt < 400) return;
        closeMega();
      } else {
        openMega(key);
      }
    });
  });

  header.addEventListener("mouseleave", closeMega);

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener("click", function () {
      var willOpen = !mobileDrawer.classList.contains("is-open");
      mobileDrawer.classList.toggle("is-open", willOpen);
      mobileDrawer.setAttribute("aria-hidden", willOpen ? "false" : "true");
      if (willOpen) {
        mobileDrawer.removeAttribute("inert");
      } else {
        mobileDrawer.setAttribute("inert", "");
      }
      header.classList.toggle("menu-open", willOpen);
      document.body.classList.toggle("drawer-open", willOpen);
      document.body.style.overflow = willOpen ? "hidden" : "";
      mobileMenuBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
    });
  }

  document.querySelectorAll(".mobile-acc-btn").forEach(function (accBtn) {
    accBtn.addEventListener("click", function () {
      var panel = accBtn.nextElementSibling;
      if (!panel) return;
      var open = panel.classList.toggle("is-open");
      accBtn.setAttribute("aria-expanded", open ? "true" : "false");
      if (accBtn.lastElementChild) {
        accBtn.lastElementChild.textContent = open ? "−" : "+";
      }
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeAllOverlays(true);
    }
  });

  /* Hero Background Video Control & Off-Screen GPU Pause */
  var heroVideo = document.getElementById("heroVideo");
  var heroVideoToggle = document.getElementById("heroVideoToggle");
  var heroVideoToggleLabel = document.getElementById("heroVideoToggleLabel");
  var userPausedVideo = prefersReducedMotion;

  if (heroVideo && heroVideoToggle) {
    function syncVideoBtnState(paused) {
      heroVideoToggle.classList.toggle("is-paused", paused);
      heroVideoToggle.setAttribute("aria-pressed", paused ? "true" : "false");
      heroVideoToggle.setAttribute(
        "aria-label",
        paused ? "Відтворити фонове відео" : "Поставити фонове відео на паузу"
      );
      if (heroVideoToggleLabel) {
        heroVideoToggleLabel.textContent = paused ? "Відео" : "Пауза";
      }
    }

    if (prefersReducedMotion) {
      heroVideo.pause();
      syncVideoBtnState(true);
    }

    heroVideoToggle.addEventListener("click", function () {
      if (heroVideo.paused) {
        userPausedVideo = false;
        var playPromise = heroVideo.play();
        if (playPromise && playPromise.catch) playPromise.catch(function () {});
        syncVideoBtnState(false);
      } else {
        userPausedVideo = true;
        heroVideo.pause();
        syncVideoBtnState(true);
      }
    });

    if ("IntersectionObserver" in window && heroSection) {
      var heroObserver = new IntersectionObserver(function (entries) {
        var entry = entries[0];
        if (!entry) return;
        if (!entry.isIntersecting) {
          if (!heroVideo.paused) heroVideo.pause();
        } else if (!userPausedVideo && heroVideo.paused) {
          var p = heroVideo.play();
          if (p && p.catch) p.catch(function () {});
        }
      }, { threshold: 0.02 });
      heroObserver.observe(heroSection);
    }
  }

  /* Subtle Scroll-Reveal for Editorial Sections & Cards */
  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    var revealNodes = document.querySelectorAll(
      ".cat-tile, .product-card, .editorial-copy, .how-grid article"
    );
    if (revealNodes.length) {
      var revealObserver = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          obs.unobserve(entry.target);
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });

      revealNodes.forEach(function (node, idx) {
        node.classList.add("reveal-item");
        if (node.classList.contains("product-card") || node.classList.contains("how-grid")) {
          node.style.transitionDelay = ((idx % 4) * 55) + "ms";
        }
        revealObserver.observe(node);
      });
    }
  }

  /* Subtle Interactive 3D Tilt on Instrument Cutout Frames (Desktop Fine Pointer Only) */
  if (!prefersReducedMotion && hasFinePointer) {
    var activeTiltFrame = null;

    document.addEventListener("pointermove", function (e) {
      var frame = e.target.closest(".product-frame, .collection-frame, .pdp-photo-frame");
      if (!frame) {
        if (activeTiltFrame) {
          activeTiltFrame.style.setProperty("--tilt-x", "0deg");
          activeTiltFrame.style.setProperty("--tilt-y", "0deg");
          activeTiltFrame = null;
        }
        return;
      }

      if (activeTiltFrame && activeTiltFrame !== frame) {
        activeTiltFrame.style.setProperty("--tilt-x", "0deg");
        activeTiltFrame.style.setProperty("--tilt-y", "0deg");
      }
      activeTiltFrame = frame;

      var rect = frame.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var nx = (e.clientX - rect.left) / rect.width - 0.5;
      var ny = (e.clientY - rect.top) / rect.height - 0.5;
      var rotY = Math.max(-4.5, Math.min(4.5, nx * 8.5));
      var rotX = Math.max(-4.5, Math.min(4.5, -ny * 8.5));
      frame.style.setProperty("--tilt-x", rotX.toFixed(2) + "deg");
      frame.style.setProperty("--tilt-y", rotY.toFixed(2) + "deg");
    }, { passive: true });

    document.addEventListener("pointerleave", function () {
      if (activeTiltFrame) {
        activeTiltFrame.style.setProperty("--tilt-x", "0deg");
        activeTiltFrame.style.setProperty("--tilt-y", "0deg");
        activeTiltFrame = null;
      }
    });
  }

  window.MuslifyNav = {
    closeAllOverlays: closeAllOverlays,
    measureLayout: measureLayout
  };
})();
