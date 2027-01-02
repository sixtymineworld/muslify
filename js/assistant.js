(function () {
  "use strict";

  var utils = window.MuslifyUtils;
  var esc = utils.escapeHtml;
  var formatUah = utils.formatUah;
  var pluralizeShops = utils.pluralizeShops;

  function pickRecommendation(query) {
    var catalog = (window.MuslifyProducts && window.MuslifyProducts.all) || [];
    if (!catalog.length) return null;

    var q = query.toLowerCase();
    var budgetMatch = q.replace(/\s+/g, "").match(/(\d{4,6})/);
    var maxBudget = budgetMatch ? Number(budgetMatch[1]) : 0;

    var categoryMap = [
      { re: /акуст|фолк|дредноут/, subcat: "acoustic" },
      { re: /електр|телекастер|страт/, subcat: "electric" },
      { re: /бас|bass/, subcat: "bass" },
      { re: /класич|нейлон/, subcat: "classical" },
      { re: /піан|клавіш|синт|midi|контрол/, category: "keys" },
      { re: /удар|барабан|таріл/, category: "drums" },
      { re: /комбо|підсил|ламп|amp/, category: "amps" }
    ];

    var target = categoryMap.find(function (m) { return m.re.test(q); });
    var pool = catalog.filter(function (item) {
      if (maxBudget && item.price > maxBudget) return false;
      if (target && target.subcat) return item.subcat === target.subcat;
      if (target && target.category) return item.category === target.category;
      return true;
    });

    if (!pool.length) pool = catalog;

    pool = pool.slice().sort(function (a, b) {
      return (b.discountPct - a.discountPct) || (a.popularRank - b.popularRank);
    });

    var best = pool[0];
    var topStores = (best.offers || []).slice(0, 3).map(function (o) {
      return o.storeName.split(" ")[0];
    }).join(", ");
    var diffText = best.oldPrice > best.price
      ? " ціна впала на " + formatUah(best.oldPrice - best.price) + " (−" + best.discountPct + "%)."
      : " одна з найпопулярніших моделей у каталозі.";

    return {
      text: "Під ваш запит найкраще підходить " + best.brand + " " + best.name + ": є у " + pluralizeShops(best.shops) + "," + diffText,
      model: best.brand + " " + best.name,
      sub: "від " + formatUah(best.price) + (topStores ? " · " + topStores : ""),
      href: utils.pageUrl("product.html?id=" + encodeURIComponent(best.id))
    };
  }

  var root = document.createElement("aside");
  root.className = "assistant-widget";
  root.id = "assistantWidget";
  root.setAttribute("aria-label", "Помічник з підбору інструмента");

  root.innerHTML =
    '<div class="assistant-panel" id="assistantPanel" role="dialog" aria-modal="false" aria-labelledby="assistantHeading">' +
      '<div class="assistant-head">' +
        '<h2 class="assistant-title" id="assistantHeading">Помічник <span class="assistant-brand">muslify</span></h2>' +
        '<button type="button" class="assistant-close" id="assistantCloseBtn">Закрити</button>' +
      "</div>" +
      '<div class="assistant-log" id="assistantLog" aria-live="polite">' +
        '<div class="assistant-msg">' +
          '<span class="assistant-role assistant-brand">muslify</span>' +
          '<p class="assistant-text">Напишіть, що шукаєте і в який бюджет. Підкажу модель з найкращою ціною по складах України.</p>' +
          '<div class="assistant-presets" id="assistantPresets">' +
            '<button type="button" class="assistant-preset-btn" data-prompt="Порадь акустичну гітару до 16 000 ₴">Акустика до 16 000 ₴</button>' +
            '<button type="button" class="assistant-preset-btn" data-prompt="Що зараз найбільше впало в ціні?">Що подешевшало?</button>' +
          "</div>" +
        "</div>" +
      "</div>" +
      '<form class="assistant-form" id="assistantForm">' +
        '<label for="assistantInput" class="sr-only">Запит до помічника</label>' +
        '<input type="text" class="assistant-input" id="assistantInput" placeholder="Напишіть запит..." autocomplete="off">' +
        '<button type="submit" class="assistant-send">Надіслати</button>' +
      "</form>" +
    "</div>" +
    '<button type="button" class="assistant-trigger" id="assistantTriggerBtn" aria-expanded="false" aria-controls="assistantPanel">' +
      "<span>Помічник</span>" +
      '<span class="assistant-trigger-mark" id="assistantTriggerMark" aria-hidden="true">+</span>' +
    "</button>";

  /* Insert before custom cursor layer so cursor renders above the widget */
  var cursorLayer = document.getElementById("customCursorLayer");
  if (cursorLayer && cursorLayer.parentNode) {
    cursorLayer.parentNode.insertBefore(root, cursorLayer);
  } else {
    document.body.appendChild(root);
  }

  var triggerBtn = document.getElementById("assistantTriggerBtn");
  var triggerMark = document.getElementById("assistantTriggerMark");
  var closeBtn = document.getElementById("assistantCloseBtn");
  var logEl = document.getElementById("assistantLog");
  var formEl = document.getElementById("assistantForm");
  var inputEl = document.getElementById("assistantInput");
  var presetsEl = document.getElementById("assistantPresets");
  var pendingTimer = null;

  function setOpen(open, restoreFocus) {
    root.classList.toggle("is-open", open);
    triggerBtn.setAttribute("aria-expanded", open ? "true" : "false");
    triggerMark.textContent = open ? "−" : "+";
    if (open) {
      inputEl.focus();
    } else if (restoreFocus) {
      triggerBtn.focus();
    }
  }

  function submitPrompt(rawText) {
    var query = String(rawText || "").trim();
    if (!query) return;

    if (presetsEl && presetsEl.parentNode) {
      presetsEl.parentNode.removeChild(presetsEl);
      presetsEl = null;
    }

    var userEntry = document.createElement("div");
    userEntry.className = "assistant-msg assistant-msg--user";
    userEntry.innerHTML =
      '<span class="assistant-role">Ви</span>' +
      '<p class="assistant-text">' + esc(query) + "</p>";
    logEl.appendChild(userEntry);
    logEl.scrollTop = logEl.scrollHeight;

    inputEl.value = "";

    if (pendingTimer) clearTimeout(pendingTimer);
    pendingTimer = setTimeout(function () {
      var rec = pickRecommendation(query);
      var replyEntry = document.createElement("div");
      replyEntry.className = "assistant-msg assistant-msg--reply";
      replyEntry.innerHTML = rec
        ? '<span class="assistant-role assistant-brand">muslify</span>' +
          '<p class="assistant-text">' + esc(rec.text) + "</p>" +
          '<div class="assistant-rec-card">' +
            '<div class="assistant-rec-meta">' +
              "<strong>" + esc(rec.model) + "</strong>" +
              "<span>" + esc(rec.sub) + "</span>" +
            "</div>" +
            '<a href="' + rec.href + '" class="assistant-rec-link">Ціни</a>' +
          "</div>"
        : '<span class="assistant-role assistant-brand">muslify</span>' +
          '<p class="assistant-text">Каталог тимчасово порожній — спробуйте пізніше.</p>';
      logEl.appendChild(replyEntry);
      logEl.scrollTop = logEl.scrollHeight;
      pendingTimer = null;
    }, 260);
  }

  triggerBtn.addEventListener("click", function () {
    setOpen(!root.classList.contains("is-open"));
  });

  closeBtn.addEventListener("click", function () {
    setOpen(false, true);
  });

  logEl.addEventListener("click", function (e) {
    var preset = e.target.closest("[data-prompt]");
    if (preset) {
      submitPrompt(preset.getAttribute("data-prompt"));
    }
  });

  formEl.addEventListener("submit", function (e) {
    e.preventDefault();
    submitPrompt(inputEl.value);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && root.classList.contains("is-open")) {
      setOpen(false, true);
    }
  });
})();
