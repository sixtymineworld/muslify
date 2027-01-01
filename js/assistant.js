(function () {
  "use strict";

  var utils = window.MuslifyUtils || {};
  var esc = utils.escapeHtml || function (s) { return String(s); };

  var PROTOTYPE_REPLY = {
    text: "Зараз найвигідніше брати Yamaha FG830 Natural: цільна ялинова дека, є в наявності у 18 магазинах, а мінімальна ціна за місяць впала на 1 850 ₴ (нижче середньорічної).",
    model: "Yamaha FG830 Natural",
    sub: "від 14 350 ₴ · Музторг, JAM, Soundmaster",
    href: "product.html?id=yamaha-fg830"
  };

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
      var replyEntry = document.createElement("div");
      replyEntry.className = "assistant-msg assistant-msg--reply";
      replyEntry.innerHTML =
        '<span class="assistant-role assistant-brand">muslify</span>' +
        '<p class="assistant-text">' + esc(PROTOTYPE_REPLY.text) + "</p>" +
        '<div class="assistant-rec-card">' +
          '<div class="assistant-rec-meta">' +
            "<strong>" + esc(PROTOTYPE_REPLY.model) + "</strong>" +
            "<span>" + esc(PROTOTYPE_REPLY.sub) + "</span>" +
          "</div>" +
          '<a href="' + PROTOTYPE_REPLY.href + '" class="assistant-rec-link">Ціни</a>' +
        "</div>";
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
