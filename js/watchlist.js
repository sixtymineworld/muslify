(function () {
  "use strict";

  var STORAGE_KEY = "muslify_watchlist_v1";
  var DEFAULT_IDS = ["yamaha-fg830", "roland-fp30x", "fender-68-princeton"];

  var db = window.MuslifyProducts;
  var utils = window.MuslifyUtils || {};
  var esc = utils.escapeHtml || function (s) { return String(s); };
  var formatUah = utils.formatUah || function (n) { return n + " ₴"; };
  var pluralizeShops = utils.pluralizeShops || function (n) { return n + " магазинів"; };

  function loadIds() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw !== null) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.filter(function (id) { return !db || Boolean(db.byId[id]); });
        }
      }
    } catch (e) {}
    return DEFAULT_IDS.slice();
  }

  function saveIds(ids) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch (e) {}
  }

  var trackedIds = loadIds();

  /* Mount backdrop & drawer before custom cursor layer */
  var backdrop = document.createElement("div");
  backdrop.className = "watchlist-backdrop";
  backdrop.id = "watchlistBackdrop";

  var drawer = document.createElement("aside");
  drawer.className = "watchlist-drawer";
  drawer.id = "watchlistDrawer";
  drawer.setAttribute("role", "dialog");
  drawer.setAttribute("aria-modal", "true");
  drawer.setAttribute("aria-hidden", "true");
  drawer.setAttribute("inert", "");
  drawer.setAttribute("aria-label", "Відстежувані ціни");
  drawer.innerHTML =
    '<div class="watchlist-head">' +
      '<h2 class="watchlist-title" id="watchlistHeading">Відстежувані ціни</h2>' +
      '<button type="button" class="watchlist-close" id="watchlistCloseBtn">Закрити</button>' +
    "</div>" +
    '<div class="watchlist-body">' +
      '<p class="watchlist-note">Моделі, за якими ви стежите. Повідомимо на пошту, коли ціна в магазинах впаде на 7% або нижче.</p>' +
      '<div class="watchlist-list" id="watchlistItems"></div>' +
    "</div>" +
    '<div class="watchlist-foot">' +
      '<a href="index.html#newsletter" class="watchlist-foot-link" id="watchlistAlertLink">Налаштувати поштові сповіщення</a>' +
    "</div>";

  var cursorLayer = document.getElementById("customCursorLayer");
  var mountParent = (cursorLayer && cursorLayer.parentNode) || document.body;
  mountParent.insertBefore(backdrop, cursorLayer || null);
  mountParent.insertBefore(drawer, cursorLayer || null);

  var triggerBtn = document.getElementById("watchlistTriggerBtn");
  var countEl = document.getElementById("headerTrackCount");
  var closeBtn = document.getElementById("watchlistCloseBtn");
  var itemsEl = document.getElementById("watchlistItems");
  var headingEl = document.getElementById("watchlistHeading");
  var alertLink = document.getElementById("watchlistAlertLink");

  function render() {
    if (countEl) {
      countEl.textContent = "(" + trackedIds.length + ")";
    }
    if (triggerBtn) {
      triggerBtn.setAttribute("aria-label", "Відстежувані ціни: " + trackedIds.length);
    }
    if (headingEl) {
      headingEl.textContent = "Відстежувані ціни (" + trackedIds.length + ")";
    }

    if (!itemsEl || !db) return;

    if (trackedIds.length === 0) {
      itemsEl.innerHTML =
        '<p class="watchlist-empty">Список порожній. Відкрийте будь-яку модель у каталозі та натисніть «Стежити за ціною».</p>';
      return;
    }

    itemsEl.innerHTML = trackedIds.map(function (id) {
      var item = db.byId[id];
      if (!item) return "";
      var href = "product.html?id=" + encodeURIComponent(item.id);
      return (
        '<div class="watchlist-item">' +
          '<a href="' + href + '">' +
            '<img class="watchlist-thumb" src="' + esc(item.image) + '" alt="' + esc(item.alt) + '" loading="lazy" decoding="async">' +
          "</a>" +
          "<div>" +
            '<div class="watchlist-item-top">' +
              "<span>" + esc(item.brand) + "</span>" +
              "<span>" + esc(pluralizeShops(item.shops)) + "</span>" +
            "</div>" +
            '<a href="' + href + '" class="watchlist-item-name">' + esc(item.name) + "</a>" +
            '<div class="watchlist-item-foot">' +
              '<span class="watchlist-item-price">від ' + esc(formatUah(item.price)) + "</span>" +
              '<button type="button" class="watchlist-remove" data-remove-watch="' + esc(item.id) + '">Прибрати</button>' +
            "</div>" +
          "</div>" +
        "</div>"
      );
    }).join("");
  }

  function open() {
    render();
    backdrop.classList.add("is-open");
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    drawer.removeAttribute("inert");
    document.body.classList.add("drawer-open");
    if (triggerBtn) triggerBtn.setAttribute("aria-expanded", "true");
    if (closeBtn) closeBtn.focus();
  }

  function close(restoreFocus) {
    var wasOpen = drawer.classList.contains("is-open");
    backdrop.classList.remove("is-open");
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    drawer.setAttribute("inert", "");
    document.body.classList.remove("drawer-open");
    if (triggerBtn) {
      triggerBtn.setAttribute("aria-expanded", "false");
      if (restoreFocus && wasOpen) {
        triggerBtn.focus();
      }
    }
  }

  function has(id) {
    return trackedIds.indexOf(id) !== -1;
  }

  function toggle(id) {
    var idx = trackedIds.indexOf(id);
    if (idx === -1) {
      trackedIds.unshift(id);
    } else {
      trackedIds.splice(idx, 1);
    }
    saveIds(trackedIds);
    render();
    return idx === -1;
  }

  if (triggerBtn) {
    triggerBtn.addEventListener("click", function () {
      if (drawer.classList.contains("is-open")) {
        close();
      } else {
        open();
      }
    });
  }

  closeBtn.addEventListener("click", function () { close(true); });
  backdrop.addEventListener("click", function () { close(true); });

  if (alertLink) {
    alertLink.addEventListener("click", function () { close(false); });
  }

  itemsEl.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-remove-watch]");
    if (!btn) return;
    var removeId = btn.getAttribute("data-remove-watch");
    if (has(removeId)) {
      toggle(removeId);
      window.dispatchEvent(new CustomEvent("muslify:watchlist-change", { detail: { id: removeId } }));
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && drawer.classList.contains("is-open")) {
      close(true);
    }
  });

  render();

  window.MuslifyWatchlist = {
    has: has,
    toggle: toggle,
    open: open,
    close: close
  };
})();
