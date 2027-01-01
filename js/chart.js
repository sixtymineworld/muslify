(function () {
  "use strict";

  var chartSvg = document.getElementById("priceChartSvg");
  if (!chartSvg) return;

  var utils = window.MuslifyUtils || {};
  var formatUah = utils.formatUah || function (n) { return n + " ₴"; };
  var esc = utils.escapeHtml || function (s) { return String(s); };

  var monthsUk = (window.MuslifyData && window.MuslifyData.monthsUk) || [];
  var chartSeries = (window.MuslifyData && window.MuslifyData.chartSeries) || {};

  var kpiCurrentEl = document.getElementById("kpiCurrent");
  var kpiAverageEl = document.getElementById("kpiAverage");
  var kpiDiffEl = document.getElementById("kpiDiff");
  var yLabelsEl = document.getElementById("chartYLabels");
  var avgLineEl = document.getElementById("chartAvgLine");
  var avgTagEl = document.getElementById("chartAvgTag");
  var lineEl = document.getElementById("chartLine");
  var areaEl = document.getElementById("chartArea");
  var readoutEl = document.getElementById("chartPointReadout");
  var hoverGuideEl = document.getElementById("chartHoverGuide");
  var hitGroupEl = document.getElementById("chartHitZones");
  var chartTabs = document.querySelectorAll(".chart-tab");

  function renderPriceChart(key) {
    var data = chartSeries[key];
    if (!data || !data.prices || !data.prices.length) return;

    var sum = data.prices.reduce(function (a, b) { return a + b; }, 0);
    var avg = Math.round(sum / data.prices.length);
    var current = data.prices[data.prices.length - 1];
    var diff = current - avg;

    kpiCurrentEl.textContent = formatUah(current);
    kpiAverageEl.textContent = formatUah(avg);
    kpiDiffEl.textContent = (diff <= 0 ? "−" : "+") + formatUah(Math.abs(diff));
    kpiDiffEl.className = diff <= 0 ? "delta-down" : "delta-up";

    var topY = 28;
    var bottomY = 192;
    var spanY = bottomY - topY;
    var range = Math.max(data.maxBound - data.minBound, 1);

    function priceToY(val) {
      return Math.round((bottomY - ((val - data.minBound) / range) * spanY) * 10) / 10;
    }

    var step = range / 3;
    var yLabels = [
      Math.round(data.maxBound),
      Math.round(data.maxBound - step),
      Math.round(data.maxBound - step * 2),
      Math.round(data.minBound)
    ];
    var yPositions = [32, 88, 144, 195];
    yLabelsEl.innerHTML = yLabels.map(function (v, idx) {
      return '<text x="0" y="' + yPositions[idx] + '">' + v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + "</text>";
    }).join("");

    var avgY = priceToY(avg);
    avgLineEl.setAttribute("y1", avgY);
    avgLineEl.setAttribute("y2", avgY);
    avgTagEl.setAttribute("y", Math.max(20, avgY - 6));
    avgTagEl.textContent = "Середня за рік: " + formatUah(avg);

    var coords = data.prices.map(function (p, i) {
      return { x: 54 + i * 44, y: priceToY(p), price: p, month: monthsUk[i] || "" };
    });

    var pointsStr = coords.map(function (c) { return c.x + "," + c.y; }).join(" ");
    lineEl.setAttribute("points", pointsStr);

    var areaPath = "M" + coords.map(function (c) { return c.x + "," + c.y; }).join(" L") +
                   " L538," + bottomY + " L54," + bottomY + " Z";
    areaEl.setAttribute("d", areaPath);

    readoutEl.textContent = "Грудень: " + formatUah(current);

    hitGroupEl.innerHTML = coords.map(function (c) {
      var priceText = esc(formatUah(c.price));
      var monthText = esc(c.month);
      return (
        '<rect x="' + (c.x - 18) + '" y="' + topY + '" width="36" height="' + spanY + '" ' +
        'fill="transparent" tabindex="0" role="button" ' +
        'aria-label="' + monthText + ": " + priceText + '" ' +
        'data-x="' + c.x + '" data-month="' + monthText + '" data-price="' + priceText + '"/>'
      );
    }).join("");
  }

  /* Event delegation once on hitGroupEl instead of 12×4 listeners per tab switch */
  function handleZoneActive(e) {
    var zone = e.target.closest("rect[data-x]");
    if (!zone) return;
    var x = zone.getAttribute("data-x");
    readoutEl.textContent = zone.getAttribute("data-month") + ": " + zone.getAttribute("data-price");
    if (hoverGuideEl) {
      hoverGuideEl.setAttribute("x1", x);
      hoverGuideEl.setAttribute("x2", x);
      hoverGuideEl.setAttribute("opacity", "1");
    }
  }

  function handleZoneLeave() {
    if (hoverGuideEl) {
      hoverGuideEl.setAttribute("opacity", "0");
    }
  }

  if (hitGroupEl) {
    hitGroupEl.addEventListener("mouseover", handleZoneActive);
    hitGroupEl.addEventListener("focusin", handleZoneActive);
    hitGroupEl.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleZoneActive(e);
      }
    });
    hitGroupEl.addEventListener("mouseleave", handleZoneLeave);
    hitGroupEl.addEventListener("focusout", handleZoneLeave);
  }

  chartTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      chartTabs.forEach(function (t) {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
      renderPriceChart(tab.getAttribute("data-chart-item"));
    });
  });

  renderPriceChart("piano");

  var newsletterForm = document.getElementById("newsletterForm");
  var newsletterStatus = document.getElementById("newsletterStatus");
  if (newsletterForm && newsletterStatus) {
    newsletterForm.addEventListener("submit", function (e) {
      e.preventDefault();
      newsletterStatus.style.display = "block";
      e.target.reset();
    });
  }
})();
