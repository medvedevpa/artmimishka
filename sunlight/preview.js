(() => {
  'use strict';
  // This page uses the existing catalogue renderer and delegated cart / favourite handlers.
  const $ = selector => document.querySelector(selector);
  const items = $('#items');
  const picked = $('#picked');
  const records = new Map(window.ART_MIMISHKA_CATALOG.map(p => [p.id, p]));
  const cards = new Map();
  const money = n => new Intl.NumberFormat('ru-RU').format(n) + ' ₽';

  for (const card of items.children) {
    const id = card.querySelector('[data-favorite]').dataset.favorite;
    const product = records.get(id);
    cards.set(id, card);
    card.className = 'piece';
    card.querySelector('.a15-item-photo').className = 'photo';
    card.querySelector('.a15-bag').className = 'add';
    const name = card.querySelector('.a15-item-name');
    name.textContent = product.title.replace(/^Кружка(?: и ложечка)? «(.+)»$/, '$1');
    name.title = product.title;
    if (card.querySelector('del')) card.classList.add('sale');
  }

  // The reference arrangement is opt-in. Never replace the editor's featured flags.
  const sample = ['kruzhka-vintazhnyy-mishka','cvetochnaya-feya','zakladki-dlya-knig','kruzhka-slonenok'];
  const reference = new URLSearchParams(location.search).get('look') === '1';
  const selection = reference ? sample.filter(id => cards.has(id)) :
    [...cards.keys()].filter(id => records.get(id).featured);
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
  // On narrow screens the shop shows a toast in place of its success modal.
  $("#config-add").addEventListener("click", () => {
    if (!$("#product-config").hidden) $("[data-close-config]").click();
  });
  const count = $('.actions [data-cart-count]');
  const checkCount = () => {count.hidden = count.textContent.trim() === '0';};
  new MutationObserver(checkCount).observe(count,{childList:true});
  checkCount();
  const toggle = $('#toggle');
  function menu(show) {
    $('#links').classList.toggle('open',show);
    toggle.setAttribute('aria-expanded',String(show));
  }
  document.addEventListener('click',e=>menu(toggle.contains(e.target) && !$('#links').classList.contains('open')));
  document.addEventListener('keydown',e=>{ if (e.key==='Escape') menu(false); });
  $('#lessons').hidden = !$('.a15-course');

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

  // This storage is exclusive to the preview. Neither editor drafts nor prices are written.
  const key = 'artmimishka_sunlight_design_v1';
  let design = {};
  try { design = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
  const looks = new Map(Array.isArray(design.cards) ? design.cards.filter(Array.isArray) : []);
  const panel = $('#lighting');
  const hits = $('#hits');
  const lightToggle = $('#light-toggle');
  const swatches = [...panel.querySelectorAll('.palette button')];
  let tint = swatches.some(el => el.value === design.tint) ? design.tint : 'blush';
  if (Number.isFinite(design.glow)) panel.elements.glow.value = design.glow;
  function remember() {
    try {
      localStorage.setItem(key,JSON.stringify({cards:[...looks],tint,glow:panel.elements.glow.valueAsNumber}));
    } catch {
      $('#lighting small').textContent = $('#fitting p').textContent = 'Хранилище недоступно. Изменения видны до перезагрузки страницы.';
    }
  }
  function paint() {
    hits.dataset.tint = tint;
    panel.elements.glow.disabled = tint === 'plain';
    hits.style.setProperty('--glow',panel.elements.glow.valueAsNumber / 100);
    for (const b of swatches) b.setAttribute('aria-pressed',String(b.value === tint));
  }
  swatches.forEach(b => b.onclick = () => { tint = b.value; paint(); remember(); });
  panel.elements.glow.oninput = paint;
  panel.elements.glow.onchange = remember;
  paint();
  function showLights(open) {
    panel.hidden = !open;
    lightToggle.setAttribute('aria-expanded',String(open));
    if (open) hits.scrollIntoView({block:'start'});
    else if (location.hash === '#lighting') history.replaceState(null,'',location.pathname+location.search);
  }
  lightToggle.onclick = () => showLights(panel.hidden);
  $('#light-ok').onclick = () => { showLights(false); lightToggle.focus({preventScroll:true}); };

  const styleKeys = ['shadow','frame','inner'];
  function applyLook(card,look) {
    for (const name of styleKeys) card.dataset[name] = look[name] || '';
  }
  const storefrontCards = [...document.querySelectorAll('#picked .piece, #items .piece')];
  function decorate() {
    for (const card of storefrontCards) {
      const id = card.querySelector('[data-favorite]').dataset.favorite;
      applyLook(card,looks.get(id) || records.get(id));
    }
  }
  decorate();

  const fitting = $('#fitting');
  const form = fitting.querySelector('form');
  const fields = form.elements;
  for (const id of cards.keys()) fields.product.add(new Option(records.get(id).title,id));
  if (cards.has(sample[0])) fields.product.value = sample[0];
  function fit() {
    const id = fields.product.value;
    if (!cards.has(id)) return;
    const card = cards.get(id).cloneNode(true);
    card.hidden = false;
    card.inert = true;
    card.querySelectorAll('button,.stock-label,del').forEach(el => el.remove());
    card.querySelectorAll('a').forEach(el => el.removeAttribute('href'));
    card.dataset.inner = fields.inner.value;
    card.dataset.shadow = fields.shadow.value;
    card.dataset.frame = fields.frame.value;
    const price = records.get(id).price_rub;
    fields.sale.disabled = !(price > 0);
    const sale = !fields.sale.disabled && fields.sale.checked;
    card.classList.toggle('sale',sale);
    const row = card.querySelector('.a15-item-bottom');
    if (sale) {
      row.querySelector('strong').textContent = money(Math.round(price * .8));
      const old = document.createElement('del');
      old.textContent = money(price);
      row.append(old);
    }
    if (fields.stock.value) {
      const label = document.createElement('span');
      label.className = 'stock-label';
      label.textContent = fields.stock.selectedOptions[0].text;
      row.before(label);
    }
    $('#example').replaceChildren(card);
  }
  function loadLook() {
    const id = fields.product.value;
    if (!cards.has(id)) return;
    const look = looks.get(id) || records.get(id);
    for (const name of styleKeys) fields[name].value = look[name] || '';
    if (!looks.has(id) && !look.inner && !look.shadow && !look.frame) {
      fields.inner.value = 'petal';
      fields.shadow.value = 'soft';
      fields.frame.value = 'rose';
    }
    fields.stock.value = records.get(id).stock || 'ready';
    fields.sale.checked = false;
  }
  form.onchange = e => {
    if (e.target === fields.product) loadLook();
    fit();
  };
  function finishFit() {
    decorate();
    remember();
    fitting.close();
    const id = fields.product.value;
    const card = storefrontCards.find(c => c.querySelector('[data-favorite]').dataset.favorite === id);
    if (card?.hidden) {
      choose('all');
      expanded = true;
      refresh();
    }
    card?.scrollIntoView({block:'center', inline:'center'});
  }
  form.onsubmit = e => {
    e.preventDefault();
    if (!cards.has(fields.product.value)) return;
    looks.set(fields.product.value,Object.fromEntries(styleKeys.map(k => [k,fields[k].value])));
    finishFit();
  };
  $('#clear-fit').onclick = () => {
    looks.delete(fields.product.value);
    finishFit();
  };
  fitting.onclose = () => {
    if (location.hash === '#styles') history.replaceState(null,'',location.pathname+location.search);
  };
  function openSample() {
    if (location.hash === '#lighting' && !hits.hidden) showLights(true);
    if (location.hash === '#styles' && !fitting.open) {
      loadLook();
      fit();
      fitting.showModal();
    } else if (location.hash !== '#styles' && fitting.open) fitting.close();
  }
  window.addEventListener('hashchange',openSample);
  openSample();
})();
