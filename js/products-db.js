window.MuslifyProducts = (function () {
  "use strict";

  var STORE_TEMPLATES = [
    { id: "muztorg", name: "Музторг Україна", city: "Київ, Бессарабка", shipping: "Самовивіз сьогодні, Нова Пошта", warranty: "Офіційна гарантія 12 міс.", inStock: true },
    { id: "jam", name: "JAM Music", city: "Київ, Дніпро", shipping: "Безкоштовна доставка від 5 000 ₴", warranty: "Офіційний дилер", inStock: true },
    { id: "soundmaster", name: "Soundmaster", city: "Київ, просп. Берестейський", shipping: "Відправка в день замовлення", warranty: "Оплата частинами (6 міс.)", inStock: true },
    { id: "monkey", name: "Monkey Music", city: "Київ, Поділ", shipping: "Є в шоурумі, можна послухати", warranty: "Гарантія магазину 24 міс.", inStock: true },
    { id: "guitarhouse", name: "Гітарний Дім", city: "Київ, Верхній Вал", shipping: "Налаштування майстром перед відправкою", warranty: "Офіційна гарантія 12 міс.", inStock: true },
    { id: "tiktak", name: "Тік-Так Музика", city: "Львів, Київ", shipping: "Доставка Новою Поштою 1–2 дні", warranty: "Офіційна гарантія", inStock: true },
    { id: "beat", name: "Beat.com.ua", city: "Харків, Київ", shipping: "Зі складу дистриб'ютора (2 дні)", warranty: "Безкоштовна доставка", inStock: false }
  ];

  function roundPrice(val) {
    return Math.round(val / 50) * 50;
  }

  function buildOffers(basePrice, count, seedOffset) {
    var total = Math.min(Math.max(count, 4), STORE_TEMPLATES.length);
    var list = [];
    for (var i = 0; i < total; i++) {
      var st = STORE_TEMPLATES[(i + seedOffset) % STORE_TEMPLATES.length];
      var price = i === 0 ? basePrice : roundPrice(basePrice * (1 + i * 0.017 + ((seedOffset % 3) * 0.004)));
      list.push({
        storeId: st.id,
        storeName: st.name,
        city: st.city,
        shipping: st.shipping,
        warranty: st.warranty,
        inStock: i < total - 1 ? true : st.inStock,
        price: price
      });
    }
    return list;
  }

  function buildHistory(basePrice, discountPct) {
    var startFactor = discountPct > 0 ? 1 + (discountPct / 100) * 1.15 : 0.98;
    var curve = [1.0, 0.99, 0.98, 0.97, 0.975, 0.96, 0.965, 0.98, 0.99, 0.96, 0.93, 0.90];
    return curve.map(function (c, idx) {
      if (idx === 11) return basePrice;
      var ratio = startFactor - ((startFactor - 1) * (idx / 11)) * c;
      return roundPrice(basePrice * Math.max(0.95, ratio));
    });
  }

  var RAW = [
    {
      id: "yamaha-fg830",
      category: "strings",
      categoryLabel: "Струнні",
      subcat: "acoustic",
      subcatLabel: "Акустичні гітари",
      brand: "Yamaha",
      name: "FG830 Natural Dreadnought",
      sku: "YMH-FG830-NT",
      price: 14350,
      oldPrice: 16200,
      discountPct: 11,
      shops: 18,
      offerCount: 6,
      tag: "Знижка",
      tagLight: false,
      popularRank: 1,
      image: "assets/images/cutouts/yamaha-fg830.png",
      alt: "Акустична гітара Yamaha FG830 Natural",
      note: "Цільна верхня дека з ситхінської ялини, нижня дека й обичайки з палісандра. Перевірено на складах у Києві та Львові.",
      specs: [
        ["Тип корпусу", "Традиційний вестерн (Dreadnought)"],
        ["Верхня дека", "Цільна ялина (Solid Sitka Spruce)"],
        ["Нижня дека та обичайки", "Палісандр (Rosewood)"],
        ["Гриф", "Нато з палісандровою накладкою"],
        ["Мензура", "650 мм (25.6\")"],
        ["Ширина верхнього поріжка", "43 мм"]
      ]
    },
    {
      id: "fender-tele-polar",
      category: "strings",
      categoryLabel: "Струнні",
      subcat: "electric",
      subcatLabel: "Електрогітари",
      brand: "Fender",
      name: "Player Telecaster Polar White",
      sku: "FEN-0145212515",
      price: 34900,
      oldPrice: 0,
      discountPct: 0,
      shops: 21,
      offerCount: 7,
      tag: "Новинка",
      tagLight: true,
      popularRank: 2,
      image: "assets/images/cutouts/fender-tele-polar.png",
      alt: "Електрогітара Fender Player Telecaster Polar White",
      note: "Вільховий корпус, кленовий гриф профілю Modern C та пара синглів Player Series Alnico 5. Виробництво Мексика.",
      specs: [
        ["Корпус", "Вільха, глянцевий поліестер"],
        ["Гриф та накладка", "Клен, профіль Modern C, 22 лади Medium Jumbo"],
        ["Звукознімачі", "2 × Player Series Alnico 5 Tele Single-Coil"],
        ["Бридж", "6-сідельний String-Through-Body Tele"],
        ["Мензура", "648 мм (25.5\")"],
        ["Країна виробництва", "Мексика (Ensenada)"]
      ]
    },
    {
      id: "lakland-5501",
      category: "strings",
      categoryLabel: "Струнні",
      subcat: "bass",
      subcatLabel: "Бас-гітари",
      brand: "Lakland",
      name: "Skyline 55-01 Quilted Amber",
      sku: "LAK-SK5501-QA",
      price: 54800,
      oldPrice: 0,
      discountPct: 0,
      shops: 7,
      offerCount: 5,
      tag: "Новинка",
      tagLight: true,
      popularRank: 5,
      image: "assets/images/cutouts/lakland-5501.png",
      alt: "П'ятиструнна бас-гітара Lakland Skyline 55-01",
      note: "П'ятиструнний бас зі збільшеною мензурою 35 дюймів для чіткої струни Сі. Активний преамп та датчики Bartolini MK-1.",
      specs: [
        ["Корпус", "Ясен із топом із хвилястого клена (Quilted Maple)"],
        ["Мензура", "889 мм (35\" Extra Long Scale)"],
        ["Звукознімачі", "2 × Bartolini MK-1 Soapbar"],
        ["Електроніка", "Активний 3-смуговий преамп Bartolini HR-5.4"],
        ["Кількість струн", "5 струн, 22 лади"],
        ["Бридж", "Lakland Dual-Design"]
      ]
    },
    {
      id: "alhambra-4p",
      category: "strings",
      categoryLabel: "Струнні",
      subcat: "classical",
      subcatLabel: "Класичні гітари",
      brand: "Alhambra",
      name: "4P Classic Solid Cedar",
      sku: "ALH-4P-CED",
      price: 26400,
      oldPrice: 28100,
      discountPct: 6,
      shops: 11,
      offerCount: 5,
      tag: "",
      popularRank: 6,
      image: "assets/images/cutouts/alhambra-4p.png",
      alt: "Класична гітара Alhambra 4P Cedar",
      note: "Класична іспанська гітара з цільним червоним кедром та накладкою з чорного дерева. Ручна збірка в Муро-де-Алькой.",
      specs: [
        ["Верхня дека", "Цільний червоний кедр (Solid Red Cedar)"],
        ["Корпус", "Ламінований індійський палісандр"],
        ["Накладка грифа", "Чорне дерево (Ebony)"],
        ["Мензура", "650 мм, ширина поріжка 52 мм"],
        ["Кілки", "Позолочена класична механіка"],
        ["Виробництво", "Іспанія"]
      ]
    },
    {
      id: "taylor-214ce",
      category: "strings",
      categoryLabel: "Струнні",
      subcat: "acoustic",
      subcatLabel: "Акустичні гітари",
      brand: "Taylor",
      name: "214ce Rosewood Grand Auditorium",
      sku: "TAY-214CE-RW",
      price: 52300,
      oldPrice: 56500,
      discountPct: 7,
      shops: 13,
      offerCount: 6,
      tag: "Знижка",
      tagLight: true,
      popularRank: 3,
      image: "assets/images/cutouts/taylor-214ce.png",
      alt: "Електроакустична гітара Taylor 214ce",
      note: "Корпус Grand Auditorium із вирізом, електроніка Taylor Expression System 2 та фірмовий напівжорсткий чохол у комплекті.",
      specs: [
        ["Форма корпусу", "Grand Auditorium з венеційським вирізом"],
        ["Верхня дека", "Цільна торрефікована ялина"],
        ["Електроніка", "Taylor Expression System 2 (ES2)"],
        ["Накладка та бридж", "Західноафриканський ебоні (Crelicam Ebony)"],
        ["Комплектація", "Фірмовий ущільнений чохол Taylor Structured Gig Bag"]
      ]
    },
    {
      id: "squier-cv-70s-pbass",
      category: "strings",
      categoryLabel: "Струнні",
      subcat: "bass",
      subcatLabel: "Бас-гітари",
      brand: "Squier",
      name: "Classic Vibe '70s Precision Bass",
      sku: "SQ-0374520506",
      price: 19600,
      oldPrice: 0,
      discountPct: 0,
      shops: 17,
      offerCount: 6,
      tag: "",
      popularRank: 8,
      image: "assets/images/cutouts/squier-cv-70s-pbass.png",
      alt: "Бас-гітара Squier Classic Vibe Precision Bass",
      note: "Вінтажний дизайн 70-х із чорними прямокутними маркерами на кленовому грифі та датчиком Fender-Designed Alnico Split-Coil.",
      specs: [
        ["Корпус", "Нато, глянцевий поліуретан"],
        ["Гриф", "Клен із окантовкою та чорними блоками"],
        ["Звукознімач", "Fender-Designed Alnico Split Single-Coil"],
        ["Мензура", "864 мм (34\"), 20 ладів Narrow Tall"],
        ["Бридж", "4-сідельний Vintage-Style"]
      ]
    },
    {
      id: "yamaha-ncx1",
      category: "strings",
      categoryLabel: "Струнні",
      subcat: "classical",
      subcatLabel: "Класичні гітари",
      brand: "Yamaha",
      name: "NCX1C Nylon Cutaway White",
      sku: "YMH-NCX1-WT",
      price: 18700,
      oldPrice: 0,
      discountPct: 0,
      shops: 12,
      offerCount: 5,
      tag: "Новинка",
      tagLight: true,
      popularRank: 12,
      image: "assets/images/cutouts/yamaha-ncx1.png",
      alt: "Класична електроакустична гітара Yamaha NCX1C",
      note: "Нейлонова класика з вирізом, вбудованим тюнером і системою звукознімача Yamaha Atmosfeel для підключення на сцені.",
      specs: [
        ["Корпус", "Класичний із вирізом (Cutaway)"],
        ["Верхня дека", "Цільний кедр / ялина"],
        ["Ширина поріжка", "52 мм (класичний профіль грифа)"],
        ["Електроніка", "Вбудований преамп із 3-смуговим еквалайзером і тюнером"]
      ]
    },

    /* Additional homepage instruments so every card on index.html also loads in product.html */
    {
      id: "roland-fp30x",
      category: "keys",
      categoryLabel: "Клавішні",
      subcat: "piano",
      subcatLabel: "Цифрові піаніно",
      brand: "Roland",
      name: "FP-30X Black Digital Piano",
      sku: "ROL-FP30X-BK",
      price: 28900,
      oldPrice: 31400,
      discountPct: 8,
      shops: 14,
      offerCount: 6,
      tag: "Знижка",
      tagLight: true,
      popularRank: 2,
      image: "assets/images/cutouts/roland-fp30x.png",
      alt: "Цифрове піаніно Roland FP-30X",
      note: "Молоточкова механіка PHA-4 Standard на 88 клавіш із покриттям під слонову кістку, поліфонія 256 голосів та Bluetooth Audio/MIDI.",
      specs: [
        ["Клавіатура", "88 клавіш PHA-4 Standard з функцією Escapement"],
        ["Звуковий рушій", "SuperNATURAL Piano, поліфонія 256 нот"],
        ["Акустика", "2 × 11 Вт (динаміки 12 см)"],
        ["Підключення", "2 виходи на навушники, стереовиходи 1/4\", USB-MIDI/Audio, Bluetooth"],
        ["Вага", "14,8 кг"]
      ]
    },
    {
      id: "fender-68-princeton",
      category: "amps",
      categoryLabel: "Підсилювачі",
      subcat: "tube",
      subcatLabel: "Лампові комбо",
      brand: "Fender",
      name: "'68 Custom Princeton Reverb",
      sku: "FEN-2272006000",
      price: 19950,
      oldPrice: 21800,
      discountPct: 8,
      shops: 12,
      offerCount: 5,
      tag: "Знижка",
      tagLight: true,
      popularRank: 3,
      image: "assets/images/cutouts/fender-68-princeton.png",
      alt: "Ламповий комбопідсилювач Fender Silverface",
      note: "Компактний ламповий комбо на 12 Вт із динаміком Celestion Ten 30, ламповим пружинним ревербератором і тремоло.",
      specs: [
        ["Потужність", "12 Вт (повністю лампова схема)"],
        ["Лампи", "3 × 12AX7, 1 × 12AT7, 2 × 6V6, кенотрон 5AR4"],
        ["Динамік", "1 × 10\" Celestion Ten 30 (8 Ом)"],
        ["Ефекти", "Пружинний ревербератор та лампове вібрато + футсвітч"]
      ]
    },
    {
      id: "gretsch-catalina-k",
      category: "drums",
      categoryLabel: "Ударні",
      subcat: "acoustic-drums",
      subcatLabel: "Акустичні установки",
      brand: "Gretsch / Zildjian",
      name: "Catalina Club Jazz + K Dark Set",
      sku: "GRT-CT1J484-KD",
      price: 42800,
      oldPrice: 46500,
      discountPct: 8,
      shops: 9,
      offerCount: 5,
      tag: "Знижка",
      tagLight: true,
      popularRank: 4,
      image: "assets/images/cutouts/gretsch-catalina-k.png",
      alt: "Ударна установка Gretsch із тарілками Zildjian K",
      note: "Семишарові корпуси з червоного дерева зі скосом 30°, пластики Remo/Evans та комплект бронзових тарілок серії K Dark.",
      specs: [
        ["Конфігурація барабанів", "Бас 18×14\", том 12×8\", флор-том 14×14\", малий 14×5\""],
        ["Матеріал корпусів", "7-шаровий махагоні (Gretsch Formula Mahogany)"],
        ["Тарілки у сеті", "14\" Hi-Hat, 16\" Dark Crash, 20\" Ride (бронза B20)"],
        ["Ободи", "1.6 мм сталеві штамповані, кріплення Mini GTS"]
      ]
    },
    {
      id: "korg-microkontrol",
      category: "keys",
      categoryLabel: "Клавішні",
      subcat: "midi",
      subcatLabel: "MIDI-контролери",
      brand: "Korg",
      name: "microKONTROL 37 Studio",
      sku: "KRG-MK37-SL",
      price: 18200,
      oldPrice: 0,
      discountPct: 0,
      shops: 16,
      offerCount: 6,
      tag: "",
      popularRank: 6,
      image: "assets/images/cutouts/korg-microkontrol.png",
      alt: "Клавішний контролер Korg microKONTROL",
      note: "Алюмінієвий корпус, 37 чутливих міні-клавіш, 16 тригер-педів та 8 канальних фейдерів з окремими РК-індикаторами параметрів.",
      specs: [
        ["Клавіатура", "37 динамічних міні-клавіш"],
        ["Керування", "16 педів, 8 енкодерів, 8 фейдерів + 9 кольорових дисплеїв"],
        ["Інтерфейси", "USB-MIDI, стандартні MIDI In / Out, вхід для педалі"],
        ["Живлення", "Від шини USB або адаптера 9V"]
      ]
    },
    {
      id: "marshall-mg30gfx",
      category: "amps",
      categoryLabel: "Підсилювачі",
      subcat: "solid",
      subcatLabel: "Гітарні комбо",
      brand: "Marshall",
      name: "MG30GFX Gold 30W Combo",
      sku: "MRS-MG30GFX",
      price: 16900,
      oldPrice: 0,
      discountPct: 0,
      shops: 19,
      offerCount: 6,
      tag: "",
      popularRank: 5,
      image: "assets/images/cutouts/marshall-mg30gfx.png",
      alt: "Комбопідсилювач Marshall MG30GFX",
      note: "Чотири програмовані канали (Clean, Crunch, OD-1, OD-2), 10-дюймовий динамік, вбудований ревербератор, ділей і тюнер.",
      specs: [
        ["Потужність", "30 Вт RMS"],
        ["Динамік", "1 × 10\" Custom Marshall (4 Ом)"],
        ["Канали", "4 канали зі збереженням пресетів"],
        ["Ефекти", "Reverb (Studio/Spring), Chorus, Phaser, Flanger, Delay, Octave"]
      ]
    }
  ];

  var enriched = RAW.map(function (item, idx) {
    item.offers = buildOffers(item.price, item.offerCount, idx);
    item.history12m = buildHistory(item.price, item.discountPct);
    return item;
  });

  var byId = {};
  enriched.forEach(function (p) {
    byId[p.id] = p;
  });

  return {
    all: enriched,
    byId: byId,
    byCategory: function (cat) {
      return enriched.filter(function (p) { return p.category === cat; });
    }
  };
})();
