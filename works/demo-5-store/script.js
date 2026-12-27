/* ==========================================================================
   MGWorks 데모 5 — 토운 스튜디오 (브랜드 스토어 가상 데모)
   - 헤더·모바일 메뉴, 스크롤 등장, 카테고리 필터, 상품 상세 모달,
     장바구니 드로어(수량 변경·삭제·합계 계산)를 순수 메모리 상태로만 처리합니다.
   - 실제 결제·브라우저 저장·개인정보 수집·외부 결제 스크립트 없음.
   - JS가 없거나 모션 최소화 설정이면 상품 목록과 안내는 그대로 보입니다.
   ========================================================================== */
(function () {
  'use strict';

  /* ----------------------------------------------------------------------
     0. 가상 상품 데이터 (모두 데모용 예시)
     ---------------------------------------------------------------------- */
  var PRODUCTS = {
    dinnerware: {
      name: '하루 식기 2인 세트',
      en: 'Everyday Tableware Set',
      cat: 'tableware',
      price: 86000,
      badge: '세트',
      img: '../../assets/img/store-dinnerware.jpg',
      alt: '린넨 천 위에 놓인 크림색 밥그릇과 흙빛 국그릇, 앞접시로 구성된 수제 도자기 2인 식기 세트 (가상 데모 이미지)',
      desc: '두 사람이 매일 쓰는 밥그릇·국그릇·앞접시를 한 벌로 묶었습니다. 크림빛 무광 유약과 흙빛 국그릇의 대비가 밥상을 차분하게 만듭니다.',
      optionLabel: '유약 색상',
      options: [
        { label: '달빛 백', add: 0 },
        { label: '안개 회색', add: 0 }
      ],
      specs: [
        ['소재', '도자기 · 1300℃ 소성 (가상)'],
        ['구성', '밥그릇 2 · 국그릇 2 · 앞접시 2 (6점)'],
        ['크기', '밥그릇 지름 11cm · 국그릇 12cm · 앞접시 15cm (가상)'],
        ['관리', '식기세척기 · 전자레인지 사용 가능 (가상)']
      ]
    },
    plate: {
      name: '달팽이 접시',
      en: 'Wave Rim Plate',
      cat: 'tableware',
      price: 32000,
      badge: '',
      img: '../../assets/img/store-plate.jpg',
      alt: '손으로 눌러 만든 듯 물결치는 가장자리의 크림색 수제 도자기 접시 (가상 데모 이미지)',
      desc: '손으로 가장자리를 눌러 만든 듯 물결치는 접시입니다. 간단한 간식이나 앞접시로 쓰기 좋습니다.',
      optionLabel: '크기',
      options: [
        { label: '소 · 14cm', add: 0 },
        { label: '대 · 20cm', add: 8000 }
      ],
      specs: [
        ['소재', '도자기 · 무광 유약 (가상)'],
        ['크기', '소 지름 14cm / 대 지름 20cm (가상)'],
        ['관리', '식기세척기 · 전자레인지 사용 가능 (가상)']
      ]
    },
    bowl: {
      name: '낮은 면기',
      en: 'Low Noodle Bowl',
      cat: 'tableware',
      price: 26000,
      badge: '인기',
      img: '../../assets/img/store-bowl.jpg',
      alt: '흙빛 갈색 무광 유약의 낮고 넓은 수제 도자기 면기 (가상 데모 이미지)',
      desc: '국물 요리와 비빔밥, 파스타까지 두루 담기는 낮고 넓은 면기입니다. 흙빛 무광 유약이 음식 색을 따뜻하게 받쳐 줍니다.',
      optionLabel: '색상',
      options: [
        { label: '흙빛 갈색', add: 0 },
        { label: '달빛 백', add: 0 }
      ],
      specs: [
        ['소재', '도자기 · 무광 유약 (가상)'],
        ['크기', '지름 19cm · 높이 6.5cm (가상)'],
        ['관리', '식기세척기 · 전자레인지 사용 가능 (가상)']
      ]
    },
    mug: {
      name: '안개 머그',
      en: 'Mist Mug',
      cat: 'mug',
      price: 24000,
      badge: '베스트',
      img: '../../assets/img/store-mug.jpg',
      alt: '안개 회색 무광 유약의 둥근 손잡이 수제 머그컵 (가상 데모 이미지)',
      desc: '손에 감기는 둥근 손잡이와 입술에 닿는 부드러운 입술선. 안개 회색 무광 유약으로 마감한 350ml 머그입니다.',
      optionLabel: '색상',
      options: [
        { label: '안개 회색', add: 0 },
        { label: '달빛 백', add: 0 },
        { label: '흙빛 갈색', add: 0 }
      ],
      specs: [
        ['소재', '도자기 · 무광 유약 (가상)'],
        ['용량', '350ml (가상)'],
        ['크기', '지름 8.5cm · 높이 9.5cm (가상)'],
        ['관리', '식기세척기 · 전자레인지 사용 가능 (가상)']
      ]
    },
    teacup: {
      name: '느린 티컵',
      en: 'Slow Teacup',
      cat: 'mug',
      price: 22000,
      badge: '',
      img: '../../assets/img/store-teacup.jpg',
      alt: '달빛 백 무광 유약의 작은 찻잔과 받침 (가상 데모 이미지)',
      desc: '얇은 입술이 차의 향을 부드럽게 전하는 작은 찻잔입니다. 받침까지 함께 두면 더 차분한 티타임이 됩니다.',
      optionLabel: '구성',
      options: [
        { label: '컵 1개', add: 0 },
        { label: '컵 + 받침 세트', add: 6000 }
      ],
      specs: [
        ['소재', '도자기 · 무광 유약 (가상)'],
        ['용량', '150ml (가상)'],
        ['크기', '지름 7.5cm · 높이 6cm (가상)'],
        ['관리', '식기세척기 사용 가능 (가상)']
      ]
    },
    vase: {
      name: '달빛 화병',
      en: 'Moon Jar Vase',
      cat: 'objet',
      price: 68000,
      badge: '신상',
      img: '../../assets/img/store-vase.jpg',
      alt: '마른 가지를 꽂은 달항아리 모양의 크림색 수제 화병 (가상 데모 이미지)',
      desc: '달항아리에서 영감을 받은 둥글고 넉넉한 몸체의 화병입니다. 마른 가지 하나만 꽂아도 공간에 조용한 온기가 생깁니다.',
      optionLabel: '크기',
      options: [
        { label: '중 · 18cm', add: 0 },
        { label: '대 · 24cm', add: 18000 }
      ],
      specs: [
        ['소재', '도자기 · 무광 유약 (가상)'],
        ['크기', '중 높이 18cm · 지름 16cm / 대 높이 24cm · 지름 21cm (가상)'],
        ['관리', '물을 담아 생화를 꽂을 수 있습니다 (가상)']
      ]
    },
    incense: {
      name: '구름 향꽂이',
      en: 'Cloud Incense Holder',
      cat: 'objet',
      price: 28000,
      badge: '',
      img: '../../assets/img/store-incense.jpg',
      alt: '향을 한 대 꽂은 구름 모양의 달빛 백 향꽂이 (가상 데모 이미지)',
      desc: '뭉게구름 모양을 손으로 빚은 향꽂이입니다. 향 한 대를 꽂아 두면 책상 위에 작은 휴식이 생깁니다.',
      optionLabel: '색상',
      options: [
        { label: '달빛 백', add: 0 },
        { label: '안개 회색', add: 0 }
      ],
      specs: [
        ['소재', '도자기 · 무광 유약 (가상)'],
        ['크기', '가로 12cm · 세로 8cm · 높이 3.5cm (가상)'],
        ['관리', '향이 꽂히는 작은 홈이 있습니다 (가상)']
      ]
    },
    candle: {
      name: '작은 촛대',
      en: 'Small Candle Stand',
      cat: 'objet',
      price: 36000,
      badge: '',
      img: '../../assets/img/store-candle.jpg',
      alt: '크림 스페클 유약의 촛대와 아이보리 기둥 초 (가상 데모 이미지)',
      desc: '둥근 받침 위에 기둥 받침을 올린 촛대입니다. 아이보리 기둥 초가 함께 오며, 저녁 식탁의 분위기를 차분하게 만들어 줍니다.',
      optionLabel: '색상',
      options: [
        { label: '크림 스페클', add: 0 },
        { label: '안개 회색', add: 0 }
      ],
      specs: [
        ['소재', '도자기 · 무광 유약 (가상)'],
        ['크기', '지름 9cm · 높이 9cm · 기둥 초 7cm (가상)'],
        ['구성', '촛대 1개 + 기둥 초 1개 (가상)']
      ]
    }
  };

  var CATEGORY_LABELS = { all: '전체', tableware: '식기', mug: '머그·컵', objet: '오브제' };
  var SHIPPING_FEE = 3000;
  var FREE_SHIPPING_MIN = 50000;
  var MAX_QTY = 9;
  var ORDER_MESSAGE = '데모 화면입니다. 실제 결제는 스마트스토어·카페24 연동 또는 별도 견적으로 진행됩니다.';

  var state = {
    filter: 'all',
    currentId: null,
    optionIndex: 0,
    qty: 1,
    cart: [],
    returnFocus: null
  };

  function $(id) { return document.getElementById(id); }

  function each(list, fn) {
    for (var i = 0; i < list.length; i++) fn(list[i], i);
  }

  function formatWon(num) {
    return String(Math.round(num)).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '원';
  }

  function unitPrice(product, optionIndex) {
    var opt = product.options[optionIndex] || product.options[0];
    return product.price + (opt.add || 0);
  }

  function cartCount() {
    var n = 0;
    for (var i = 0; i < state.cart.length; i++) n += state.cart[i].qty;
    return n;
  }

  /* ----------------------------------------------------------------------
     1. 헤더 · 모바일 메뉴
     ---------------------------------------------------------------------- */
  var header = document.querySelector('.demo-header');
  var toggle = document.querySelector('.demo-toggle');
  var nav = document.getElementById('demo-nav');

  function updateHeader() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  }

  function closeMenu() {
    if (!header || !toggle) return;
    header.classList.remove('nav-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', '메뉴 열기');
  }

  if (header) {
    window.addEventListener('scroll', updateHeader, { passive: true });
    updateHeader();
  }

  if (header && toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    });

    nav.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a') : null;
      if (a) closeMenu();
    });
  }

  /* ----------------------------------------------------------------------
     2. 스크롤 등장 (IntersectionObserver · 모션 최소화 시 생략)
     ---------------------------------------------------------------------- */
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  if (revealEls.length && !reduceMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-reveal');

    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });

    revealEls.forEach(function (el) { observer.observe(el); });
  }

  /* ----------------------------------------------------------------------
     3. 카테고리 필터
     ---------------------------------------------------------------------- */
  var filterButtons = document.querySelectorAll('.st-filter');
  var productCards = document.querySelectorAll('.st-card');
  var filterStatus = $('filter-status');

  function applyFilter(value) {
    if (!CATEGORY_LABELS[value]) value = 'all';
    state.filter = value;
    var visible = 0;

    each(filterButtons, function (btn) {
      var on = btn.getAttribute('data-filter') === value;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    each(productCards, function (card) {
      var show = value === 'all' || card.getAttribute('data-category') === value;
      card.hidden = !show;
      if (show) visible++;
    });

    if (filterStatus) {
      filterStatus.textContent = CATEGORY_LABELS[value] + ' ' + visible + '개 상품';
    }
  }

  each(filterButtons, function (btn) {
    btn.addEventListener('click', function () {
      applyFilter(btn.getAttribute('data-filter'));
    });
  });

  /* ----------------------------------------------------------------------
     4. 레이어(모달·드로어) 공통 상태
     ---------------------------------------------------------------------- */
  var modal = $('product-modal');
  var drawer = $('cart-drawer');
  var backdrop = $('st-backdrop');
  var cartOpenBtn = $('cart-open');

  function syncLayers() {
    var open = !!(modal && !modal.hidden) || !!(drawer && !drawer.hidden);
    if (backdrop) backdrop.hidden = !open;
    document.body.classList.toggle('st-lock', open);
  }

  function restoreFocus() {
    var el = state.returnFocus;
    state.returnFocus = null;
    if (el && typeof el.focus === 'function' && document.body.contains(el)) {
      el.focus();
    }
  }

  /* ----------------------------------------------------------------------
     5. 상품 상세 모달
     ---------------------------------------------------------------------- */
  var modalImg = $('modal-img');
  var modalBadge = $('modal-badge');
  var modalCat = $('modal-cat');
  var modalTitle = $('modal-title');
  var modalEn = $('modal-en');
  var modalPrice = $('modal-price');
  var modalDesc = $('modal-desc');
  var modalSpecs = $('modal-specs');
  var modalOptLabel = $('modal-opt-label');
  var modalOptions = $('modal-options');
  var modalQty = $('modal-qty');
  var modalAdd = $('modal-add');

  function updateModalPrice() {
    var product = PRODUCTS[state.currentId];
    if (!product) return;
    var unit = unitPrice(product, state.optionIndex);
    if (modalPrice) modalPrice.textContent = formatWon(unit);
    if (modalQty) modalQty.textContent = String(state.qty);
    if (modalAdd) modalAdd.textContent = '장바구니 담기 · ' + formatWon(unit * state.qty);
  }

  function renderModalOptions() {
    var product = PRODUCTS[state.currentId];
    if (!product || !modalOptions) return;
    while (modalOptions.firstChild) modalOptions.removeChild(modalOptions.firstChild);
    if (modalOptLabel) modalOptLabel.textContent = product.optionLabel;

    each(product.options, function (opt, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'st-chip' + (idx === state.optionIndex ? ' is-selected' : '');
      btn.setAttribute('aria-pressed', idx === state.optionIndex ? 'true' : 'false');
      btn.appendChild(document.createTextNode(opt.label));
      if (opt.add) {
        var small = document.createElement('small');
        small.textContent = '+' + formatWon(opt.add);
        btn.appendChild(small);
      }
      btn.addEventListener('click', function () {
        state.optionIndex = idx;
        renderModalOptions();
        updateModalPrice();
        var selected = modalOptions.querySelector('.is-selected');
        if (selected) selected.focus();
      });
      modalOptions.appendChild(btn);
    });
  }

  function openProduct(id) {
    var product = PRODUCTS[id];
    if (!product || !modal) return;

    state.currentId = id;
    state.optionIndex = 0;
    state.qty = 1;
    state.returnFocus = document.activeElement;

    if (modalImg) {
      modalImg.src = product.img;
      modalImg.alt = product.alt;
    }
    if (modalCat) modalCat.textContent = CATEGORY_LABELS[product.cat] || '';
    if (modalTitle) modalTitle.textContent = product.name;
    if (modalEn) modalEn.textContent = product.en;
    if (modalDesc) modalDesc.textContent = product.desc;
    if (modalBadge) {
      modalBadge.textContent = product.badge || '';
      modalBadge.hidden = !product.badge;
    }
    if (modalSpecs) {
      while (modalSpecs.firstChild) modalSpecs.removeChild(modalSpecs.firstChild);
      each(product.specs, function (pair) {
        var row = document.createElement('div');
        var dt = document.createElement('dt');
        var dd = document.createElement('dd');
        dt.textContent = pair[0];
        dd.textContent = pair[1];
        row.appendChild(dt);
        row.appendChild(dd);
        modalSpecs.appendChild(row);
      });
    }

    renderModalOptions();
    updateModalPrice();

    modal.hidden = false;
    syncLayers();
    var closeBtn = $('modal-close');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal(restore) {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    syncLayers();
    if (restore) restoreFocus();
  }

  var cardButtons = document.querySelectorAll('[data-product]');
  each(cardButtons, function (btn) {
    btn.addEventListener('click', function () {
      openProduct(btn.getAttribute('data-product'));
    });
  });

  var modalClose = $('modal-close');
  if (modalClose) {
    modalClose.addEventListener('click', function () { closeModal(true); });
  }

  var qtyMinus = $('modal-qty-minus');
  var qtyPlus = $('modal-qty-plus');
  if (qtyMinus) {
    qtyMinus.addEventListener('click', function () {
      state.qty = Math.max(1, state.qty - 1);
      updateModalPrice();
    });
  }
  if (qtyPlus) {
    qtyPlus.addEventListener('click', function () {
      state.qty = Math.min(MAX_QTY, state.qty + 1);
      updateModalPrice();
    });
  }
  if (modalAdd) {
    modalAdd.addEventListener('click', function () { addToCart(); });
  }

  /* ----------------------------------------------------------------------
     6. 장바구니 (메모리 상태만 사용 · 저장하지 않음)
     ---------------------------------------------------------------------- */
  var cartList = $('cart-list');
  var cartEmpty = $('cart-empty');
  var cartFoot = $('cart-foot');
  var drawerCount = $('drawer-count');
  var orderStatus = $('order-status');
  var cartCountEl = $('cart-count');
  var toast = $('st-toast');
  var toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-show');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-show');
    }, 2600);
  }

  function bounceCount() {
    if (!cartCountEl) return;
    cartCountEl.classList.remove('is-pop');
    /* reflow로 애니메이션 재시작 */
    var unused = cartCountEl.offsetWidth;
    if (unused >= 0) cartCountEl.classList.add('is-pop');
  }

  function findCartIndex(id, optionIndex) {
    for (var i = 0; i < state.cart.length; i++) {
      if (state.cart[i].id === id && state.cart[i].optionIndex === optionIndex) return i;
    }
    return -1;
  }

  function buildCartItem(product, opt, unit, item, index) {
    var li = document.createElement('li');
    li.className = 'st-cart-item';

    var img = document.createElement('img');
    img.className = 'st-cart-thumb';
    img.src = product.img;
    img.alt = '';
    img.width = 900;
    img.height = 900;

    var info = document.createElement('div');
    info.className = 'st-cart-info';

    var name = document.createElement('strong');
    name.className = 'st-cart-name';
    name.textContent = product.name;

    var optEl = document.createElement('span');
    optEl.className = 'st-cart-opt';
    optEl.textContent = product.optionLabel + ': ' + opt.label;

    var unitEl = document.createElement('span');
    unitEl.className = 'st-cart-unit';
    unitEl.textContent = formatWon(unit);

    var qty = document.createElement('div');
    qty.className = 'st-qty';

    var minus = document.createElement('button');
    minus.type = 'button';
    minus.className = 'st-qty-btn';
    minus.textContent = '−';
    minus.setAttribute('data-cart-action', 'dec');
    minus.setAttribute('data-index', String(index));
    minus.setAttribute('aria-label', product.name + ' 수량 줄이기');

    var val = document.createElement('span');
    val.className = 'st-qty-val';
    val.textContent = String(item.qty);

    var plus = document.createElement('button');
    plus.type = 'button';
    plus.className = 'st-qty-btn';
    plus.textContent = '+';
    plus.setAttribute('data-cart-action', 'inc');
    plus.setAttribute('data-index', String(index));
    plus.setAttribute('aria-label', product.name + ' 수량 늘리기');

    qty.appendChild(minus);
    qty.appendChild(val);
    qty.appendChild(plus);

    info.appendChild(name);
    info.appendChild(optEl);
    info.appendChild(unitEl);
    info.appendChild(qty);

    var side = document.createElement('div');
    side.className = 'st-cart-side';

    var lineEl = document.createElement('strong');
    lineEl.className = 'st-cart-line';
    lineEl.textContent = formatWon(unit * item.qty);

    var remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'st-cart-remove';
    remove.textContent = '삭제';
    remove.setAttribute('data-cart-action', 'remove');
    remove.setAttribute('data-index', String(index));
    remove.setAttribute('aria-label', product.name + ' 장바구니에서 삭제');

    side.appendChild(lineEl);
    side.appendChild(remove);

    li.appendChild(img);
    li.appendChild(info);
    li.appendChild(side);
    return li;
  }

  function renderCart() {
    var count = cartCount();

    each(document.querySelectorAll('[data-cart-count]'), function (el) {
      el.textContent = String(count);
    });
    if (drawerCount) drawerCount.textContent = String(count);
    if (cartOpenBtn) cartOpenBtn.setAttribute('aria-label', '장바구니 열기 (' + count + '개)');

    if (!cartList) return;
    while (cartList.firstChild) cartList.removeChild(cartList.firstChild);

    if (orderStatus) orderStatus.textContent = '';

    if (!state.cart.length) {
      if (cartEmpty) cartEmpty.hidden = false;
      if (cartFoot) cartFoot.hidden = true;
      return;
    }

    if (cartEmpty) cartEmpty.hidden = true;
    if (cartFoot) cartFoot.hidden = false;

    var subtotal = 0;
    each(state.cart, function (item, index) {
      var product = PRODUCTS[item.id];
      var opt = product.options[item.optionIndex] || product.options[0];
      var unit = unitPrice(product, item.optionIndex);
      subtotal += unit * item.qty;
      cartList.appendChild(buildCartItem(product, opt, unit, item, index));
    });

    var shipping = subtotal >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;
    var total = subtotal + shipping;

    $('sum-subtotal').textContent = formatWon(subtotal);
    $('sum-shipping').textContent = shipping === 0 ? '무료' : formatWon(shipping);
    $('sum-total').textContent = formatWon(total);

    var hint = $('shipping-hint');
    if (hint) {
      if (subtotal >= FREE_SHIPPING_MIN) {
        hint.textContent = '5만 원 이상 구매로 배송비가 무료입니다 (가상)';
      } else {
        hint.textContent = '5만 원 이상 구매 시 배송비 무료 — ' +
          formatWon(FREE_SHIPPING_MIN - subtotal) + ' 더 담으면 무료 (가상)';
      }
    }
  }

  function openCart(keepReturnFocus) {
    if (!drawer) return;
    if (!keepReturnFocus || !state.returnFocus) state.returnFocus = document.activeElement;
    drawer.hidden = false;
    if (cartOpenBtn) cartOpenBtn.setAttribute('aria-expanded', 'true');
    syncLayers();
    renderCart();
    var closeBtn = $('cart-close');
    if (closeBtn) closeBtn.focus();
  }

  function closeCart(restore) {
    if (!drawer || drawer.hidden) return;
    drawer.hidden = true;
    if (cartOpenBtn) cartOpenBtn.setAttribute('aria-expanded', 'false');
    syncLayers();
    if (restore) restoreFocus();
  }

  function addToCart() {
    var product = PRODUCTS[state.currentId];
    if (!product) return;

    var idx = findCartIndex(state.currentId, state.optionIndex);
    if (idx >= 0) {
      state.cart[idx].qty = Math.min(99, state.cart[idx].qty + state.qty);
    } else {
      state.cart.push({ id: state.currentId, optionIndex: state.optionIndex, qty: state.qty });
    }

    bounceCount();
    renderCart();

    var addedQty = state.qty;
    var refocus = state.returnFocus;
    if (modal) modal.hidden = true;
    state.returnFocus = refocus;
    openCart(true);
    showToast('장바구니에 담았습니다. (' + product.name + ' ' + addedQty + '개)');
  }

  if (cartList) {
    cartList.addEventListener('click', function (e) {
      var target = e.target;
      while (target && target !== cartList && !target.getAttribute('data-cart-action')) {
        target = target.parentNode;
      }
      if (!target || target === cartList) return;

      var action = target.getAttribute('data-cart-action');
      var index = parseInt(target.getAttribute('data-index'), 10);
      if (isNaN(index) || !state.cart[index]) return;

      if (action === 'inc') {
        state.cart[index].qty = Math.min(99, state.cart[index].qty + 1);
      } else if (action === 'dec') {
        if (state.cart[index].qty <= 1) state.cart.splice(index, 1);
        else state.cart[index].qty -= 1;
      } else if (action === 'remove') {
        state.cart.splice(index, 1);
      }
      renderCart();
    });
  }

  var cartClose = $('cart-close');
  if (cartClose) {
    cartClose.addEventListener('click', function () { closeCart(true); });
  }

  each(document.querySelectorAll('[data-open-cart]'), function (btn) {
    btn.addEventListener('click', function () { openCart(false); });
  });

  var orderBtn = $('order-btn');
  if (orderBtn) {
    orderBtn.addEventListener('click', function () {
      if (orderStatus) orderStatus.textContent = ORDER_MESSAGE;
    });
  }

  if (backdrop) {
    backdrop.addEventListener('click', function () {
      if (modal && !modal.hidden) closeModal(true);
      if (drawer && !drawer.hidden) closeCart(true);
    });
  }

  /* ----------------------------------------------------------------------
     7. 키보드: Esc로 닫기 · 열린 레이어 안에서 Tab 순환
     ---------------------------------------------------------------------- */
  document.addEventListener('keydown', function (e) {
    var key = e.key;

    if (key === 'Escape' || key === 'Esc') {
      if (modal && !modal.hidden) { closeModal(true); return; }
      if (drawer && !drawer.hidden) { closeCart(true); return; }
      if (header && header.classList.contains('nav-open')) {
        closeMenu();
        if (toggle) toggle.focus();
      }
      return;
    }

    if (key === 'Tab') {
      var dialog = (modal && !modal.hidden) ? modal : ((drawer && !drawer.hidden) ? drawer : null);
      if (!dialog) return;

      var focusables = dialog.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      var list = [];
      each(focusables, function (el) {
        if (!el.disabled && (el.offsetWidth > 0 || el.offsetHeight > 0)) list.push(el);
      });
      if (!list.length) return;

      var first = list[0];
      var last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* ----------------------------------------------------------------------
     8. 초기 상태
     ---------------------------------------------------------------------- */
  renderCart();
  applyFilter(state.filter);
})();
