(function () {
  "use strict";

  var db = window.MuslifyProducts;
  var storeListEl = document.getElementById("pdpStoreList");
  if (!db || !storeListEl) return;

  var utils = window.MuslifyUtils || {};
  var formatUah = utils.formatUah || function (n) { return n + " ₴"; };
  var esc = utils.escapeHtml || function (s) { return String(s); };
  var pluralizeShops = utils.pluralizeShops || function (n) { return n + " магазинів"; };
  var pluralizeOffers = utils.pluralizeOffers || function (n) { return n + " пропозицій"; };

  var MONTHS_SHORT = ["Січ", "Лют", "Бер", "Кві", "Тра", "Чер", "Лип", "Сер", "Вер", "Жов", "Лис", "Гру"];

  function getRequestedProductId() {
    var params = new URLSearchParams(window.location.search);
    var id = params.get("id");
    if (id && db.byId[id]) return id;
    var hashId = window.location.hash.replace("#", "");
    if (hashId && db.byId[hashId]) return hashId;
    return "yamaha-fg830";
  }

  var currentProduct = db.byId[getRequestedProductId()];
  var storeFilterMode = "all";

  document.title = currentProduct.brand + " " + currentProduct.name + " | muslify";

  var catRootHref = currentProduct.category === "strings" ? "strings.html" : "index.html#products";
  var subcatHref = currentProduct.category === "strings"
    ? "strings.html#" + encodeURIComponent(currentProduct.subcat)
    : "index.html#products";

  document.getElementById("pdpBreadcrumbs").innerHTML =
    '<a href="index.html">Головна</a>' +
    "<span>/</span>" +
    '<a href="' + catRootHref + '">' + esc(currentProduct.categoryLabel) + "</a>" +
    "<span>/</span>" +
    '<a href="' + subcatHref + '">' + esc(currentProduct.subcatLabel) + "</a>" +
    "<span>/</span>" +
    '<span class="is-current">' + esc(currentProduct.brand + " " + currentProduct.name) + "</span>";

  document.querySelectorAll(".nav-trigger").forEach(function (btn) {
    btn.classList.toggle("is-current-page", btn.getAttribute("data-mega") === currentProduct.category);
  });

  var imgEl = document.getElementById("pdpImage");
  imgEl.src = currentProduct.image;
  imgEl.alt = currentProduct.alt;

  var avg12m = Math.round(
    currentProduct.history12m.reduce(function (a, b) { return a + b; }, 0) / currentProduct.history12m.length
  );

  document.getElementById("metricBest").textContent = formatUah(currentProduct.price);
  document.getElementById("metricAvg").textContent = formatUah(avg12m);
  document.getElementById("metricShops").textContent = pluralizeShops(currentProduct.shops) + " в Україні";

  var offers = currentProduct.offers.slice().sort(function (a, b) { return a.price - b.price; });
  var lowestOffer = offers[0];
  var highestOffer = offers[offers.length - 1];

  document.getElementById("pdpBrand").textContent = currentProduct.brand;
  document.getElementById("pdpSku").textContent = "Арт. " + currentProduct.sku;
  document.getElementById("pdpTitle").textContent = currentProduct.name;
  document.getElementById("pdpBestPrice").textContent = "від " + formatUah(lowestOffer.price);
  document.getElementById("pdpPriceSpan").textContent =
    "до " + formatUah(highestOffer.price) + " · перевірено " + pluralizeOffers(offers.length);
  document.getElementById("pdpNote").textContent = currentProduct.note;

  var buyBestBtn = document.getElementById("pdpBuyBestBtn");
  buyBestBtn.textContent = "Купити за " + formatUah(lowestOffer.price) + " · " + lowestOffer.storeName.split(" ")[0];
  buyBestBtn.addEventListener("click", function () {
    var firstRow = storeListEl.querySelector(".pdp-store-row");
    if (firstRow) {
      firstRow.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });

  var trackBtn = document.getElementById("pdpTrackBtn");

  function syncTrackBtnState() {
    var active = Boolean(window.MuslifyWatchlist && window.MuslifyWatchlist.has(currentProduct.id));
    trackBtn.classList.toggle("is-tracked", active);
    trackBtn.setAttribute("aria-pressed", active ? "true" : "false");
    trackBtn.textContent = active ? "У відстежуваних (−7% на пошту)" : "Стежити за ціною";
  }

  syncTrackBtnState();

  trackBtn.addEventListener("click", function () {
    if (window.MuslifyWatchlist) {
      window.MuslifyWatchlist.toggle(currentProduct.id);
    }
    syncTrackBtnState();
  });

  window.addEventListener("muslify:watchlist-change", function (e) {
    if (!e.detail || e.detail.id === currentProduct.id) {
      syncTrackBtnState();
    }
  });

  var storesTitleEl = document.getElementById("pdpStoresTitle");

  function renderStores() {
    var list = offers.filter(function (o) {
      return storeFilterMode === "instock" ? o.inStock : true;
    });

    storesTitleEl.textContent = "Магазини (" + list.length + ")";

    if (list.length === 0) {
      storeListEl.innerHTML =
        '<p class="pdp-shipping-text" style="padding: 20px 0;">Сьогодні немає пропозицій у наявності. Перегляньте вкладку «Усі пропозиції».</p>';
      return;
    }

    storeListEl.innerHTML = list.map(function (offer, idx) {
      var isLowest = idx === 0;
      var stockText = offer.inStock ? offer.city : "Під замовлення (2 дні)";
      return (
        '<div class="pdp-store-row' + (isLowest ? " is-lowest" : "") + '">' +
          "<div>" +
            '<span class="pdp-store-name">' + esc(offer.storeName) + "</span>" +
            '<span class="pdp-store-city">' + esc(stockText) + "</span>" +
          "</div>" +
          '<div class="pdp-store-terms">' +
            esc(offer.shipping) +
            "<span>" + esc(offer.warranty) + "</span>" +
          "</div>" +
          '<div class="pdp-store-cta">' +
            '<span class="pdp-store-price">' + esc(formatUah(offer.price)) + "</span>" +
            '<a href="#store-' + esc(offer.storeId) + '" class="pdp-store-link" data-store-jump="1">В магазин</a>' +
          "</div>" +
        "</div>"
      );
    }).join("");
  }

  /* Single delegated click listener on storeListEl */
  storeListEl.addEventListener("click", function (e) {
    var link = e.target.closest("[data-store-jump]");
    if (!link) return;
    e.preventDefault();
    if (link._resetTimer) clearTimeout(link._resetTimer);
    link.textContent = "Перехід...";
    link._resetTimer = setTimeout(function () {
      link.textContent = "В магазин";
      link._resetTimer = null;
    }, 900);
  });

  document.querySelectorAll(".store-sort-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      storeFilterMode = btn.getAttribute("data-store-filter");
      document.querySelectorAll(".store-sort-btn").forEach(function (b) {
        var active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
      renderStores();
    });
  });

  renderStores();

  document.getElementById("pdpSpecsTable").innerHTML = currentProduct.specs.map(function (pair) {
    return "<tr><th>" + esc(pair[0]) + "</th><td>" + esc(pair[1]) + "</td></tr>";
  }).join("");

  function renderMiniHistory() {
    var prices = currentProduct.history12m;
    var minP = Math.min.apply(null, prices);
    var maxP = Math.max.apply(null, prices);
    var pad = Math.max((maxP - minP) * 0.25, 500);
    var low = minP - pad;
    var high = maxP + pad;
    var topY = 14;
    var bottomY = 104;
    var spanY = bottomY - topY;
    var denom = Math.max(high - low, 1);

    var poly = prices.map(function (p, i) {
      var x = 16 + i * 42;
      var y = Math.round((bottomY - ((p - low) / denom) * spanY) * 10) / 10;
      return x + "," + y;
    }).join(" ");

    var labels = MONTHS_SHORT.map(function (m, i) {
      return '<text x="' + (16 + i * 42) + '" y="124" font-size="9" fill="#595959" text-anchor="middle">' + m + "</text>";
    }).join("");

    document.getElementById("pdpMiniChart").innerHTML =
      '<svg viewBox="0 0 500 132" role="img" aria-label="Динаміка ціни за 12 місяців">' +
        '<line x1="16" y1="14" x2="478" y2="14" stroke="#e4e4e2" stroke-width="1"/>' +
        '<line x1="16" y1="59" x2="478" y2="59" stroke="#e4e4e2" stroke-width="1" stroke-dasharray="3 3"/>' +
        '<line x1="16" y1="104" x2="478" y2="104" stroke="#e4e4e2" stroke-width="1"/>' +
        '<polyline fill="none" stroke="#111111" stroke-width="1.6" points="' + poly + '"/>' +
        labels +
      "</svg>" +
      '<div class="pdp-mini-chart-caption">' +
        "<span>Річний діапазон: " + esc(formatUah(minP)) + " – " + esc(formatUah(maxP)) + "</span>" +
        "<span>Зараз: " + esc(formatUah(currentProduct.price)) + "</span>" +
      "</div>";
  }

  renderMiniHistory();

  document.querySelectorAll(".pdp-acc-trigger").forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      var panel = trigger.nextElementSibling;
      if (!panel) return;
      var open = panel.classList.toggle("is-open");
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  var sameCat = db.byCategory(currentProduct.category).filter(function (p) {
    return p.id !== currentProduct.id;
  });
  var fallbackOther = db.all.filter(function (p) {
    return p.category !== currentProduct.category;
  });
  var related = sameCat.concat(fallbackOther).slice(0, 4);

  document.getElementById("pdpRelatedGrid").innerHTML = related.map(function (item) {
    var href = "product.html?id=" + encodeURIComponent(item.id);
    var safeBrand = esc(item.brand);
    var safeName = esc(item.name);
    return (
      '<article class="collection-card">' +
        '<a href="' + href + '" class="collection-frame product-frame" aria-label="' + safeBrand + " " + safeName + '">' +
          '<img class="collection-img" src="' + esc(item.image) + '" alt="' + esc(item.alt) + '" loading="lazy" decoding="async">' +
        "</a>" +
        '<div class="collection-brand-row">' +
          "<span>" + safeBrand + "</span>" +
          "<span>" + esc(pluralizeShops(item.shops)) + "</span>" +
        "</div>" +
        '<div class="collection-info-row">' +
          '<h3 class="collection-name"><a href="' + href + '">' + safeName + "</a></h3>" +
          '<span class="collection-price">' + esc(formatUah(item.price)) + "</span>" +
        "</div>" +
      "</article>"
    );
  }).join("");
})();
