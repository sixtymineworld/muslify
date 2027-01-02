window.MuslifyUtils = (function () {
  "use strict";

  var ESC_MAP = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };

  function escapeHtml(val) {
    return String(val == null ? "" : val).replace(/[&<>"']/g, function (ch) {
      return ESC_MAP[ch];
    });
  }

  function formatUah(num) {
    var n = Math.round(Number(num) || 0);
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " ₴";
  }

  function pluralizeUk(count, one, few, many) {
    var n = Math.abs(Number(count) || 0);
    var mod10 = n % 10;
    var mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return n + " " + one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return n + " " + few;
    return n + " " + many;
  }

  function pluralizeShops(count) {
    return pluralizeUk(count, "магазин", "магазини", "магазинів");
  }

  function pluralizeOffers(count) {
    return pluralizeUk(count, "пропозицію", "пропозиції", "пропозицій");
  }

  function assetUrl(path) {
    return (window.MUSLIFY_ASSET_BASE || "") + String(path || "");
  }

  function pageUrl(path) {
    return (window.MUSLIFY_SITE_BASE || "") + String(path || "");
  }

  return {
    escapeHtml: escapeHtml,
    formatUah: formatUah,
    pluralizeShops: pluralizeShops,
    pluralizeOffers: pluralizeOffers,
    assetUrl: assetUrl,
    pageUrl: pageUrl
  };
})();

window.MuslifyData = {
  megaMenu: {
    highlights: {
      col1: ["Добірки", ["Подешевшали за місяць", "До 25 000 ₴", "Нові поставки", "Для домашньої студії"]],
      col2: ["Задачі", ["Навчання вдома", "Репетиційна база", "Концертна робота", "Запис вокалу й інструментів"]],
      col3: ["Фільтри", ["Нижче середньої за рік", "Є у 10+ магазинах", "Безкоштовна доставка", "Офіційна гарантія"]],
      col4: ["Бренди", ["Yamaha", "Roland", "Fender", "Marshall", "Taylor"]],
      image: "assets/images/editorial-steinway.jpg",
      imageAlt: "Емблема рояля Steinway & Sons",
      badge: "Грудень: ціни вниз на 8%",
      sub: "Сезонні знижки на цифрові піаніно та акустику",
      filter: "all"
    },
    strings: {
      col1: ["Категорії", ["Акустичні гітари", "Електрогітари", "Бас-гітари", "Класичні гітари"]],
      col2: ["Корпус", ["Дредноут", "Grand Auditorium / OM", "Strat та Tele", "Напівакустичні"]],
      col3: ["Деталі", ["Цільна верхня дека", "Хамбакери або сингли", "5-струнні баси", "З кейсом у комплекті"]],
      col4: ["Бренди", ["Yamaha", "Fender", "Taylor", "Lakland"]],
      image: "assets/images/cutouts/lakland-5501.png",
      imageAlt: "П'ятиструнний бас Lakland Skyline",
      badge: "38 магазинів у базі",
      sub: "Різниця на тій самій моделі сягає 2 000 ₴",
      filter: "strings"
    },
    keys: {
      col1: ["Категорії", ["Цифрові піаніно", "Сценічні синтезатори", "MIDI-клавіатури", "Акустичні піаніно та роялі"]],
      col2: ["Клавіатура", ["Молоточкова 88 клавіш", "Напівзважена 73 клавіші", "Синтезаторна 61 клавіша", "Компактна 37–49 клавіш"]],
      col3: ["Оснащення", ["Дерев'яні клавіші", "Два виходи на навушники", "USB-MIDI підключення", "Вбудовані динаміки"]],
      col4: ["Бренди", ["Roland", "Yamaha", "Korg", "Nord"]],
      image: "assets/images/cutouts/roland-fp30x.png",
      imageAlt: "Цифрове піаніно Roland FP-30X",
      badge: "Roland FP-30X: −2 500 ₴",
      sub: "Найнижча ціна за останні 12 місяців",
      filter: "keys"
    },
    drums: {
      col1: ["Категорії", ["Акустичні установки", "Малі барабани", "Електронні барабани", "Набори тарілок"]],
      col2: ["Матеріал", ["Клен", "Береза", "Бронза B20", "Сталеві та латунні малі"]],
      col3: ["Комплектація", ["Пластик Evans із коробки", "Стійки в комплекті", "Тихі сітчасті педи", "Компактні клубні сети"]],
      col4: ["Бренди", ["Gretsch", "Zildjian", "Meinl", "Tama"]],
      image: "assets/images/cutouts/gretsch-catalina-k.png",
      imageAlt: "Ударна установка Gretsch із тарілками Zildjian",
      badge: "24 магазини з ударними",
      sub: "Залишки по наборах корпусів та окремих тарілках",
      filter: "drums"
    },
    amps: {
      col1: ["Категорії", ["Лампові комбо", "Транзисторні комбо", "Підсилювачі-голови", "Гітарні кабінети"]],
      col2: ["Потужність", ["Для квартири 1–5 Вт", "Студійні 15–22 Вт", "Сценічні 30–50 Вт", "Стеки 100 Вт"]],
      col3: ["Опції", ["Пружинний ревербератор", "Атенюатор потужності", "Вихід у лінію з кабсімом", "Петля ефектів"]],
      col4: ["Бренди", ["Fender", "Marshall", "Vox", "Orange"]],
      image: "assets/images/cutouts/marshall-mg30gfx.png",
      imageAlt: "Комбопідсилювач Marshall MG30GFX",
      badge: "Комбо від 8 900 ₴",
      sub: "Наявність у офіційних дилерів в Україні",
      filter: "amps"
    }
  },

  monthsUk: [
    "Січень", "Лютий", "Березень", "Квітень", "Травень", "Червень",
    "Липень", "Серпень", "Вересень", "Жовтень", "Листопад", "Грудень"
  ],

  monthsShortUk: [
    "Січ", "Лют", "Бер", "Кві", "Тра", "Чер",
    "Лип", "Сер", "Вер", "Жов", "Лис", "Гру"
  ],

  chartSeries: {
    piano: {
      prices: [32100, 31900, 31400, 30800, 31000, 30350, 29950, 30550, 31250, 30650, 29600, 28900],
      minBound: 28500,
      maxBound: 33000
    },
    guitar: {
      prices: [16400, 16200, 15950, 15800, 15500, 15300, 15600, 15900, 16100, 15450, 14900, 14350],
      minBound: 14000,
      maxBound: 17000
    },
    amp: {
      prices: [21600, 21800, 21500, 21200, 20900, 20750, 21100, 21400, 21700, 21050, 20400, 19950],
      minBound: 19500,
      maxBound: 22500
    }
  }
};
