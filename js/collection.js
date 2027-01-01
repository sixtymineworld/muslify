(function () {
  "use strict";

  var gridEl = document.getElementById("collectionGrid");
  if (!gridEl) return;

  var utils = window.MuslifyUtils || {};
  var formatUah = utils.formatUah || function (n) { return n + " ₴"; };
  var esc = utils.escapeHtml || function (s) { return String(s); };
  var pluralizeShops = utils.pluralizeShops || function (n) { return n + " магазинів"; };

  var ITEMS = (window.MuslifyProducts && window.MuslifyProducts.byCategory("strings")) || [];
  var VALID_SUBCATS = ["all", "acoustic", "electric", "bass", "classical"];

  var countEl = document.getElementById("catalogCount");
  var emptyEl = document.getElementById("collectionEmpty");
  var sortSelect = document.getElementById("sortSelect");
  var subcatTabs = document.querySelectorAll(".subcat-tab");
  var gridBtns = document.querySelectorAll(".grid-switch-btn");
  var searchBox = document.getElementById("collectionSearchBox");
  var searchInput = document.getElementById("collectionSearchInput");
  var focusSearchBtn = document.getElementById("focusSearchBtn");

  var backdrop = document.getElementById("drawerBackdrop");
  var filterDrawer = document.getElementById("filterDrawer");
  var filterCountSuffix = document.getElementById("filterCountSuffix");

  var state = {
    subcat: "all",
    sort: "popular",
    query: "",
    brands: [],
    priceBand: "all",
    saleOnly: false
  };

  function matchesPriceBand(price, band) {
    if (band === "under20") return price < 20000;
    if (band === "20to55") return price >= 20000 && price <= 55000;
    if (band === "over50") return price > 55000;
    return true;
  }

  function setSubcategory(subcat) {
    if (VALID_SUBCATS.indexOf(subcat) === -1) return;
    state.subcat = subcat;
    subcatTabs.forEach(function (t) {
      var active = t.getAttribute("data-subcat") === subcat;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", active ? "true" : "false");
    });
    renderCatalog();
  }

  function renderCatalog() {
    var q = state.query.trim().toLowerCase();

    var filtered = ITEMS.filter(function (item) {
      if (state.subcat !== "all" && item.subcat !== state.subcat) return false;
      if (state.brands.length > 0 && state.brands.indexOf(item.brand) === -1) return false;
      if (!matchesPriceBand(item.price, state.priceBand)) return false;
      if (state.saleOnly && !item.discountPct) return false;
      if (q) {
        var hay = (item.brand + " " + item.name).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    filtered.sort(function (a, b) {
      if (state.sort === "price-asc") return a.price - b.price;
      if (state.sort === "price-desc") return b.price - a.price;
      if (state.sort === "discount") return b.discountPct - a.discountPct || a.popularRank - b.popularRank;
      return a.popularRank - b.popularRank;
    });

    countEl.textContent = filtered.length;
    emptyEl.style.display = filtered.length === 0 ? "block" : "none";

    gridEl.innerHTML = filtered.map(function (item) {
      var tagHtml = item.tag
        ? '<span class="v-tag">' + esc(item.tag) + "</span>"
        : "";
      var href = "product.html?id=" + encodeURIComponent(item.id);
      var safeBrand = esc(item.brand);
      var safeName = esc(item.name);
      return (
        '<article class="collection-card">' +
          '<a href="' + href + '" class="collection-frame product-frame" aria-label="' + safeBrand + " " + safeName + '">' +
            tagHtml +
            '<img class="collection-img" src="' + esc(item.image) + '" alt="' + esc(item.alt) + '" loading="lazy" decoding="async">' +
          "</a>" +
          '<div class="collection-brand-row">' +
            "<span>" + safeBrand + "</span>" +
            "<span>" + esc(pluralizeShops(item.shops)) + "</span>" +
          "</div>" +
          '<div class="collection-info-row">' +
            '<h2 class="collection-name"><a href="' + href + '">' + safeName + "</a></h2>" +
            '<span class="collection-price">' + esc(formatUah(item.price)) + "</span>" +
          "</div>" +
        "</article>"
      );
    }).join("");
  }

  subcatTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      setSubcategory(tab.getAttribute("data-subcat"));
    });
  });

  document.addEventListener("click", function (e) {
    var jump = e.target.closest("[data-subcat-jump]");
    if (jump) {
      setSubcategory(jump.getAttribute("data-subcat-jump"));
      if (window.MuslifyNav) {
        window.MuslifyNav.closeAllOverlays();
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });

  sortSelect.addEventListener("change", function () {
    state.sort = sortSelect.value;
    renderCatalog();
  });

  gridBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var cols = btn.getAttribute("data-cols");
      gridEl.classList.toggle("is-two-col", cols === "2");
      gridBtns.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
    });
  });

  if (focusSearchBtn && searchBox && searchInput) {
    focusSearchBtn.addEventListener("click", function () {
      var open = searchBox.classList.toggle("is-open");
      focusSearchBtn.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) {
        searchInput.focus();
      } else {
        searchInput.value = "";
        state.query = "";
        renderCatalog();
      }
    });

    searchInput.addEventListener("input", function () {
      state.query = searchInput.value;
      renderCatalog();
    });
  }

  var openFilterBtn = document.getElementById("openFilterBtn");

  function closeDrawers(restoreFocus) {
    var wasOpen = filterDrawer.classList.contains("is-open");
    backdrop.classList.remove("is-open");
    filterDrawer.classList.remove("is-open");
    filterDrawer.setAttribute("aria-hidden", "true");
    filterDrawer.setAttribute("inert", "");
    document.body.classList.remove("drawer-open");
    if (openFilterBtn) {
      openFilterBtn.setAttribute("aria-expanded", "false");
      if (restoreFocus && wasOpen) {
        openFilterBtn.focus();
      }
    }
  }

  if (openFilterBtn) {
    openFilterBtn.addEventListener("click", function () {
      backdrop.classList.add("is-open");
      filterDrawer.classList.add("is-open");
      filterDrawer.setAttribute("aria-hidden", "false");
      filterDrawer.removeAttribute("inert");
      openFilterBtn.setAttribute("aria-expanded", "true");
      document.body.classList.add("drawer-open");
      var closeBtn = document.getElementById("closeFilterBtn");
      if (closeBtn) closeBtn.focus();
    });
  }

  document.getElementById("closeFilterBtn").addEventListener("click", function () {
    closeDrawers(true);
  });
  backdrop.addEventListener("click", function () {
    closeDrawers(true);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && filterDrawer.classList.contains("is-open")) {
      closeDrawers(true);
    }
  });

  function syncFiltersFromInputs() {
    var checkedBrands = [];
    document.querySelectorAll("input[name='brandFilter']:checked").forEach(function (cb) {
      checkedBrands.push(cb.value);
    });
    var selectedBand = document.querySelector("input[name='priceBand']:checked");
    var saleCb = document.getElementById("saleOnlyCheck");

    state.brands = checkedBrands;
    state.priceBand = selectedBand ? selectedBand.value : "all";
    state.saleOnly = Boolean(saleCb && saleCb.checked);

    var activeCount = checkedBrands.length + (state.priceBand !== "all" ? 1 : 0) + (state.saleOnly ? 1 : 0);
    filterCountSuffix.textContent = activeCount > 0 ? "(" + activeCount + ")" : "";
    renderCatalog();
  }

  document.querySelectorAll("#filterDrawer input").forEach(function (inp) {
    inp.addEventListener("change", syncFiltersFromInputs);
  });

  document.getElementById("applyFilterBtn").addEventListener("click", closeDrawers);

  document.getElementById("resetDrawerFiltersBtn").addEventListener("click", function () {
    document.querySelectorAll("input[name='brandFilter']").forEach(function (cb) {
      cb.checked = false;
    });
    var allBand = document.querySelector("input[name='priceBand'][value='all']");
    if (allBand) allBand.checked = true;
    var saleCb = document.getElementById("saleOnlyCheck");
    if (saleCb) saleCb.checked = false;
    syncFiltersFromInputs();
  });

  function applyHashSubcat() {
    var hashSub = window.location.hash.replace("#", "");
    if (hashSub && VALID_SUBCATS.indexOf(hashSub) !== -1) {
      setSubcategory(hashSub);
    }
  }

  window.addEventListener("hashchange", applyHashSubcat);
  var initialHash = window.location.hash.replace("#", "");
  if (initialHash && VALID_SUBCATS.indexOf(initialHash) !== -1) {
    setSubcategory(initialHash);
  } else {
    renderCatalog();
  }
})();
