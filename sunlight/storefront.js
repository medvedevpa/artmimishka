(() => {
  'use strict';
  // This page uses the existing catalogue renderer and delegated cart / favourite handlers.
  const $ = selector => document.querySelector(selector);
  const items = $('#items');
  const picked = $('#picked');
  const records = new Map(window.ART_MIMISHKA_CATALOG.map(p => [p.id, p]));
  const cards = new Map();


  for (const card of items.children) {
    const id = card.querySelector('[data-favorite]').dataset.favorite;
    const product = records.get(id);
    cards.set(id, card);
    card.className = 'piece';
    card.dataset.inner = product.inner || '';
    card.querySelector('.a15-item-photo').className = 'photo';
    card.querySelector('.a15-bag').className = 'add';
    const name = card.querySelector('.a15-item-name');
    name.textContent = product.title.replace(/^Кружка(?: и ложечка)? «(.+)»$/, '$1');
    name.title = product.title;
    if (card.querySelector('del')) card.classList.add('sale');
  }

  const selection = [...cards.keys()].filter(id => records.get(id).featured);
  window.ArtCover.paint($('.portrait'));
  window.ArtCover.highlight($('#hits'));
  $('#lessons').hidden = !$('.a15-course');
  $('#hits').hidden = !selection.length;
  for (const id of selection) {
    const copy = cards.get(id).cloneNode(true);
    copy.querySelector('img').loading = 'eager';
    picked.append(copy);
  }
  // With the full collection below, start with different products when possible.
  const byRank = [...cards.values()].sort((a,b) => {
    const inRow = card => selection.includes(card.querySelector('[data-favorite]').dataset.favorite);
    return Number(inRow(a)) - Number(inRow(b));
  });
  const arrows = $('#turn');
  const updateArrows = () => {
    arrows.hidden = picked.scrollWidth <= picked.clientWidth + 2;
    arrows.firstElementChild.disabled = picked.scrollLeft < 2;
    arrows.lastElementChild.disabled = picked.scrollWidth - picked.clientWidth - picked.scrollLeft < 2;
  };
  arrows.onclick = event => {
    const btn = event.target.closest('button');
    if (!btn || !picked.children[1]) return;
    const step = picked.children[1].offsetLeft - picked.children[0].offsetLeft;
    picked.scrollBy({left: btn === arrows.firstElementChild ? -step : step});
  };
  picked.addEventListener('scroll', updateArrows);
  new ResizeObserver(updateArrows).observe(picked);
  updateArrows();

  const labels = {mugs:'Кружки',candles:'Свечи',trees:'Ёлки-шкатулки',ornaments:'Игрушки',
    accessories:'Аксессуары',spoons:'Ложечки',brooches:'Броши',gifts:'Подарки'};
  const options = $('#options');
  function openFilters(show) {
    options.setAttribute('aria-expanded',String(show));
    $('#choices').classList.toggle('open',show);
  }
  options.onclick = () => openFilters(options.getAttribute('aria-expanded') !== 'true');
  const term = $('#term');
  const wishes = $('#wishes');
  let category = 'all';
  let expanded = false;
  const has = (card,key) => card.dataset.category.split(/\s+/).includes(key);
  function refresh() {
    const query = term.value.trim().toLowerCase().replaceAll('ё','е');
    const order = $('#sort').value;
    const list = byRank.slice();
    if (order === 'title') list.sort((a,b) => a.dataset.title.localeCompare(b.dataset.title, 'ru'));
    if (order === 'low' || order === 'high') list.sort((a,b) => {
      const price = node => Number(node.dataset.price);
      if (price(a) === 99999999 || price(b) === 99999999) return price(a)-price(b);
      return (price(a)-price(b)) * (order === 'low' ? 1 : -1);
    });
    let count = 0;
    for (const card of list) {
      const matches = category === 'all' || has(card, category) ||
        (category === 'favorites' && card.querySelector('[data-favorite][aria-pressed=true]')) ||
        (category === 'sale' && card.classList.contains('sale')) ||
        (category === 'new' && card.dataset.new === 'true');
      const visible = matches && card.dataset.title.toLowerCase().replaceAll('ё','е').includes(query);
      if (visible) count++;
      card.hidden = !visible || (!expanded && count > 4);
    }
    items.append(...list);
    $('#show-all').hidden = expanded || count <= 4;
    $('#nothing').hidden = count !== 0;
    $('#nothing').textContent = category === 'favorites' ?
      'Нажмите на сердечко рядом с понравившимся изделием.' : 'Изделий не найдено. Попробуйте другое название.';
    $('#list-title').textContent = category === 'favorites' ? 'Избранное' : 'Все изделия';
    wishes.setAttribute('aria-pressed',String(category === 'favorites'));
    for (const btn of $('#filters').children) btn.setAttribute('aria-pressed',String(category === btn.value));
  }
  function choose(key, search = false) {
    expanded = false;
    category = key;
    term.hidden = !search;
    term.value = '';
    refresh();
    options.querySelector('span').textContent = filters[key] && key !== 'all' ? filters[key] : 'Фильтры';
    openFilters(false);
    $('#catalog').scrollIntoView();
    if (search) term.focus({preventScroll:true});
  }
  const filters = {all:'Все',...labels};
  if (byRank.some(c=>c.classList.contains('sale'))) filters.sale = 'Акции';
  if (byRank.some(c=>c.dataset.new==='true')) filters.new = 'Новинки';
  for (const [key,label] of Object.entries(filters)) {
    if (key in labels && !byRank.some(c=>has(c,key))) continue;
    const add = parent => {
      const btn = document.createElement('button');
      btn.textContent = label;
      btn.value = key;
      btn.onclick = () => choose(key);
      parent.append(btn);
    };
    add($('#filters'));
    if (key in labels && $('#ribbon').children.length < 5) add($('#ribbon'));
  }
  for (const link of [...$('#ribbon').children].slice(1)) {
    const star = document.createElement('i');
    star.setAttribute('aria-hidden','true');
    link.before(star);
  }
  term.oninput = () => {expanded = false; refresh();};
  $('#sort').onchange = refresh;
  $('#show-all').onclick = () => {expanded = true; refresh();};
  $('#find').onclick = () => choose('all',true);
  wishes.onclick = () => choose(category === 'favorites' ? 'all' : 'favorites');
  document.addEventListener('click', event => {
    if (category==='favorites' && event.target.closest('[data-favorite]')) refresh();
  });
  refresh();
  if ('IntersectionObserver' in window) {
    const links = [...document.querySelectorAll('#links a')];
    const sectionLinks = new Map(links.map(link => [$(link.hash),link]));
    const navigation = new IntersectionObserver(entries => {
      const current = entries.find(entry => entry.isIntersecting);
      if (current) {
        for (const link of links) link.removeAttribute('aria-current');
        sectionLinks.get(current.target).setAttribute('aria-current','location');
      } else {
        for (const entry of entries) sectionLinks.get(entry.target).removeAttribute('aria-current');
      }
    }, {rootMargin:'-25% 0px -65% 0px'});
    for (const section of sectionLinks.keys()) navigation.observe(section);

    if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      const appearance = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('section-arrives');
          appearance.unobserve(entry.target);
        }
      }, {threshold:.05});
      for (const section of document.querySelectorAll('#picked,#items,#olga .shell,.a15-courses-grid,#steps')) {
        appearance.observe(section);
      }
    }
  }
  const anchors = {bestsellers:'hits', about:'olga', courses:'lessons', order:'steps'};
  function followHash() {
    const key = location.hash.slice(1);
    if (key === 'find-items') choose('all',true);
    if (key === 'wishlist') choose('favorites');
    if (Object.hasOwn(anchors,key)) document.getElementById(anchors[key]).scrollIntoView();
  }
  followHash();
  window.addEventListener('hashchange',followHash);

  // Preserve the normal product URL for open-in-new-tab, sharing and the full page.
  const quick = $('#quick');
  function openProduct(event) {
    const link = event.target.closest('.photo, .a15-item-name');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
    event.preventDefault();
    const card = link.closest('.piece');
    const product = records.get(card.querySelector('[data-favorite]').dataset.favorite);
    const image = $('.quick-image img');
    image.src = card.querySelector('img').src;
    image.alt = product.title;
    $('.quick-image').dataset.inner = card.dataset.inner || '';
    $('#quick-title').textContent = product.title;
    $('#quick .kind').textContent = product.kind || 'Ручная работа';
    $('#quick .story').textContent = product.description || product.subtitle || '';
    const specs = $('#quick dl');
    specs.replaceChildren();
    const specsToShow = (product.specifications || []).filter(spec =>
      !card.querySelector('.stock-label') || spec.name?.trim().toLowerCase() !== 'наличие');
    for (const spec of specsToShow.slice(0,3)) {
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = spec.name;
      dd.textContent = spec.value;
      specs.append(dt,dd);
    }
    const price = $('.quick-price');
    price.replaceChildren();
    for (const el of card.querySelectorAll('strong,del,.stock-label')) price.append(el.cloneNode(true));
    $('#quick .detail').href = link.href;
    const add = $('#quick [data-add-cart]');
    add.dataset.addCart = product.id;
    add.lastChild.textContent = product.scents || product.variants?.length ? ' Выбрать вариант' : ' В корзину';
    quick.scrollTop = 0;
    quick.showModal();
  }
  picked.addEventListener('click',openProduct);
  items.addEventListener('click',openProduct);
  // Close the native modal before the shared shop opens its own cart/configuration UI.
  $('#quick [data-add-cart]').onclick = () => quick.close();
  for (const dialog of document.querySelectorAll('dialog')) {
    dialog.querySelector('.dismiss').onclick = () => dialog.close();
    dialog.onclick = e => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    };
  }

})();
