(function () {
  "use strict";

  var filterChips = document.querySelectorAll(".filter-chip");
  var productCards = document.querySelectorAll(".product-card");
  var emptyMsg = document.getElementById("emptySearchMsg");
  var searchInput = document.getElementById("heroSearchInput");
  var heroSearchForm = document.getElementById("heroSearchForm");
  var resetFilterLink = document.getElementById("resetFilterLink");
  var focusSearchBtn = document.getElementById("focusSearchBtn");
  var productsSection = document.getElementById("products");

  if (!productCards.length) return;

  var currentCategory = "all";
  var currentQuery = "";

  /* Pre-index lowercase searchable text per card once at startup */
  var indexedCards = Array.prototype.map.call(productCards, function (card) {
    return {
      el: card,
      category: card.getAttribute("data-category") || "",
      haystack: ((card.getAttribute("data-search") || "") + " " + card.textContent).toLowerCase()
    };
  });

  function applyProductFilter() {
    var visibleCount = 0;
    var q = currentQuery.trim().toLowerCase();

    for (var i = 0; i < indexedCards.length; i++) {
      var item = indexedCards[i];
      var catMatch = currentCategory === "all" || item.category === currentCategory;
      var textMatch = !q || item.haystack.indexOf(q) !== -1;
      var show = catMatch && textMatch;
      item.el.hidden = !show;
      if (show) visibleCount++;
    }

    if (emptyMsg) {
      emptyMsg.style.display = visibleCount === 0 ? "block" : "none";
    }
  }

  function setCategory(cat) {
    currentCategory = cat;
    filterChips.forEach(function (chip) {
      var active = chip.getAttribute("data-filter") === cat;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-selected", active ? "true" : "false");
    });
    applyProductFilter();
  }

  filterChips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      setCategory(chip.getAttribute("data-filter"));
    });
  });

  if (resetFilterLink) {
    resetFilterLink.addEventListener("click", function () {
      currentQuery = "";
      if (searchInput) searchInput.value = "";
      setCategory("all");
    });
  }

  document.addEventListener("click", function (e) {
    var jump = e.target.closest("[data-filter-jump]");
    if (!jump) {
      var tile = e.target.closest(".cat-tile");
      if (tile && !e.target.closest("a")) {
        var tileLink = tile.querySelector("a.btn-rect");
        if (tileLink) {
          tileLink.click();
          return;
        }
      }
    }

    if (jump) {
      var cat = jump.getAttribute("data-filter-jump");
      currentQuery = "";
      if (searchInput) searchInput.value = "";
      setCategory(cat);
      if (window.MuslifyNav) {
        window.MuslifyNav.closeAllOverlays();
      }
    }
  });

  if (heroSearchForm && searchInput) {
    heroSearchForm.addEventListener("submit", function (e) {
      e.preventDefault();
      currentQuery = searchInput.value;
      setCategory("all");
      if (productsSection) {
        productsSection.scrollIntoView({ behavior: "smooth" });
      }
    });
  }

  if (focusSearchBtn && searchInput) {
    focusSearchBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
      searchInput.focus();
    });
  }
})();
