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

  // A read-only fitting room: detached samples never submit prices to the real cart.
  const fitting = $('#fitting');
  const form = fitting.querySelector('form');
  const fields = form.elements;
  for (const id of cards.keys()) fields.product.add(new Option(records.get(id).title,id));
  if (cards.has(sample[0])) fields.product.value = sample[0];
  fields.shadow.value = 'soft';
  fields.frame.value = 'rose';
  fields.stock.value = 'ready';
  function fit() {
    const id = fields.product.value;
    if (!cards.has(id)) return;
    const card = cards.get(id).cloneNode(true);
    card.hidden = false;
    card.inert = true;
    card.querySelectorAll('button,.stock-label,del').forEach(el => el.remove());
    card.querySelectorAll('a').forEach(el => el.removeAttribute('href'));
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
  form.onchange = fit;
  form.onsubmit = e => e.preventDefault();
  fitting.querySelector('.dismiss').onclick = () => fitting.close();
  fitting.onclose = () => {
    if (location.hash === '#styles') history.replaceState(null,'',location.pathname+location.search);
  };
  function openSample() {
    if (location.hash === '#styles' && !fitting.open) {fit(); fitting.showModal();}
    else if (location.hash !== '#styles' && fitting.open) fitting.close();
  }
  window.addEventListener('hashchange',openSample);
  openSample();
})();
