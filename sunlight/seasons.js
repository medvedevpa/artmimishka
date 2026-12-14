(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const params = new URLSearchParams(location.search);
  const selector = $('#season');
  const seasons = ['winter','spring','summer','autumn'];
  const labels = ['зимой у нарядной ели','в цветущей сирени','на летнем лугу','в осеннем саду'];
  function showSeason() {
    const chosen = selector.value;
    const index = chosen === 'auto' ? Math.floor(((new Date().getMonth()+1)%12)/3) : seasons.indexOf(chosen);
    $('.sun').dataset.season = seasons[index];
    $('.portrait').setAttribute('aria-label','Ольга с подарками ART.MIMISHKA '+labels[index]);
    $('#season-name').textContent = selector.selectedOptions[0].text;
  }
  selector.value = seasons.includes(params.get('season')) ? params.get('season') : 'auto';
  showSeason();

  // All internal links stay in the preview, including new tabs and browser Back.
  function path(page, id, hash='') {
    const url = new URL('sunlight.html',location.href);
    url.searchParams.set('season', selector.value);
    if (params.get('look') === '1') url.searchParams.set('look','1');
    if (page) url.searchParams.set(page,id);
    url.hash = hash;
    return url.href;
  }
  const courses = window.ART_MIMISHKA_COURSES.filter(c=>c.active!==false)
    .sort((a,b)=>(a.rank||99)-(b.rank||99));
  function linkPages() {
    for (const card of document.querySelectorAll('#picked .piece,#items .piece')) {
      const id = card.querySelector('[data-favorite]').dataset.favorite;
      card.querySelectorAll('a').forEach(a=>a.href=path('product',id));
    }
    document.querySelectorAll('.a15-course').forEach((row,i)=>{
      row.querySelectorAll('a').forEach(a=>a.href=path('course',courses[i].id));
    });
    for (const a of document.querySelectorAll('.legal [data-document]')) a.href=path('document',a.dataset.document);
    $('#curated').href = path().replace('&look=1','');
    $('#reference').href = $('#curated').href+'&look=1';
  }
  linkPages();
  selector.onchange = () => {
    showSeason();
    history.replaceState(null,'',path());
    linkPages();
  };

  // Reuse the storefront's complete packaging widget, including media, total and pricing.
  const packing = $('#a18-packaging');
  if (packing) {
    const choice = $('#a18-packing-choice');
    const success = $('#cart-success');
    const checkout = $('#checkout-dialog');
    const drawer = $('#cart-drawer');
    const updateTotal = () => {
      if (!success.hidden) $('#success-total').textContent = $('#cart-total').textContent;
    };
    const sync = () => {
      if (!success.hidden) {
        $('#success-total').before(packing);
        updateTotal();
      } else if (!checkout.hidden) {
        const shortChoice = $('#a18-checkout-packing');
        shortChoice.hidden = true;
        $('.a18-checkout-pack-label').hidden = true;
        shortChoice.before(packing);
      } else if (!drawer.hidden) {
        $('#cart-total').before(packing);
      }
    };
    const observer = new MutationObserver(sync);
    for (const dialog of [drawer, success, checkout]) observer.observe(dialog,{attributes:true,attributeFilter:['hidden']});
    choice.addEventListener('change',()=>{
      updateTotal();
      if (checkout.hidden) return;
      const shortChoice = $('#a18-checkout-packing');
      shortChoice.value = choice.value;
      shortChoice.dispatchEvent(new Event('change'));
    });
    // Normalise an unavailable saved option against the current active list.
    if (!$('#a18-packing-preview').children.length) choice.dispatchEvent(new Event('change'));
  }

  const page = ['product','course','document'].find(key=>params.has(key));
  if (!page) {
    if (location.hash==='#find-items') $('#find').click();
    if (location.hash==='#wishlist') $('#wishes').click();
    return;
  }
  const id = params.get(page);
  const view = $('#inside');
  const main = $('main');
  for (const child of main.children) child.hidden = child !== view;
  document.querySelectorAll('header a,footer a[href^="#"]').forEach(a=>a.href=path(null,null,a.hash));
  $('#find').onclick = () => location.assign(path(null,null,'find-items'));
  $('#wishes').onclick = () => location.assign(path(null,null,'wishlist'));
  const root = $('.inside-body');
  const back = $('#back-list');
  function make(tag, text, parent=root, className='') {
    const node = document.createElement(tag);
    node.textContent = text;
    if (className) node.className = className;
    parent.append(node);
    return node;
  }
  function title(text, parent) {
    document.title = text+' · ART.MIMISHKA';
    make('h1',text,parent);
  }
  function contact(parent, text) {
    const link = make('a',text,parent,'pink');
    link.append($('#olga a svg').cloneNode(true));
    link.href = $('#olga a').href;
    link.target = '_blank';
    link.rel = 'noopener';
  }
  function media(item, parent) {
    const gallery = make('div','',parent,'inside-media');
    const image = make('img','',gallery);
    const src = file=>/^(https?:|data:|blob:)/.test(file) ? file : 'assets/img/'+encodeURI(file);
    image.src = src(item.image);
    image.alt = item.title;
    if (item.gallery?.length) {
      const thumbnails = make('div','',gallery,'thumbnails');
      [item.image,...item.gallery.filter(Boolean)].forEach((file,i)=>{
        const thumb = make('button','',thumbnails);
        thumb.setAttribute('aria-label','Фото '+(i+1));
        const pic = make('img','',thumb);
        pic.alt = '';
        pic.src = src(file);
        thumb.onclick = () => image.src = pic.src;
      });
    }
    if (item.video) {
      const video = make('video','',gallery);
      video.controls = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.src = item.video;
    }
  }
  function showProduct(item) {
    const wrap = make('article','',root,'inside-layout');
    media(item,wrap);
    const copy = make('div','',wrap,'inside-copy');
    make('span',item.kind || 'Ручная работа',copy,'kind');
    title(item.title,copy);
    make('p',item.long || item.description,copy);
    const info = make('dl','',copy);
    const row = (key,val) => { make('dt',key,info); make('dd',val,info); };
    const dims = item.dimensions || {};
    const keys = new Set();
    for (const [label,value,unit] of [['Высота',dims.height_cm,'см'],['Длина',dims.length_cm,'см'],
      ['Ширина',dims.width_cm,'см'],['Вес',dims.weight_g,'г']]) {
      if (Number(value)>0) { row(label,value+' '+unit); keys.add(label.toLowerCase()); }
    }
    if (item.stock==='ready'||item.stock==='order') {
      row('Наличие',item.stock==='ready'?'В наличии':'Под заказ');
      keys.add('наличие');
    }
    for (const spec of item.specifications || []) {
      if (!keys.has(spec.name?.trim().toLowerCase())) row(spec.name,spec.value);
    }
    const card = [...document.querySelectorAll('#items .piece')].find(el=>el.querySelector('[data-favorite]').dataset.favorite===id);
    const price = make('div','',copy,'quick-price');
    card.querySelectorAll('strong,del').forEach(n=>price.append(n.cloneNode(true)));
    const actions = make('div','',copy,'inside-actions');
    const add = make('button',item.scents||item.variants?.length?'Выбрать вариант':'В корзину',actions,'pink');
    add.dataset.addCart = id;
    const heart = card.querySelector('.a15-heart').cloneNode(true);
    actions.append(heart);
    make('p','Упаковку можно выбрать в корзине. Сроки и доставку Ольга уточнит перед заказом.',copy,'note');
  }
  async function readPage(slug) {
    const response = await fetch(slug+'/index.html');
    if (!response.ok) throw new Error('Document unavailable');
    return new DOMParser().parseFromString(await response.text(),'text/html');
  }
  async function showCourse(item) {
    const wrap = make('article','',root,'inside-layout lesson');
    const copy = make('div','',wrap,'inside-copy');
    make('span',item.kind||'Мастер-класс',copy,'kind');
    title(item.title,copy);
    make('p',item.description || item.long,copy);
    if (item.price_rub != null) make('p',new Intl.NumberFormat('ru-RU').format(item.price_rub)+' ₽',copy);
    else make('p','Формат, стоимость и даты уточните у Ольги.',copy,'note');
    contact(copy,'Узнать о занятиях');
    media(item,wrap);
    if (!['volshebnyefei','rozhdestvenskayaprincessa'].includes(id)) {
      if (item.long && item.long!==item.description) make('p',item.long);
      return;
    }
    const source = await readPage(id);
    const topics = source.querySelectorAll('.lesson-grid p');
    if (!topics.length) return;
    make('h2','Что будем создавать');
    const list = make('ol','',root,'topics');
    topics.forEach(topic=>make('li',topic.textContent,list));
    make('p','Состав уроков может меняться. Перед покупкой уточните программу у Ольги.',root,'note');
  }
  async function showDocument() {
    const doc = await readPage(id);
    const block = make('article','',root,'inside-document');
    title(doc.querySelector('main h1').textContent,block);
    doc.querySelectorAll('main .legal-content > :is(h2,p)').forEach(n=>make(n.localName,n.textContent,block));
  }
  async function render() {
    const product = window.ART_MIMISHKA_CATALOG.find(x=>x.id===id && x.active!==false);
    const course = courses.find(x=>x.id===id);
    const anchor = page==='course'?'lessons':page==='product'?'catalog':'top';
    back.href = path(null,null,anchor);
    back.textContent = {lessons:'Мастер-классы',catalog:'Каталог',top:'Главная'}[anchor];
    try {
      if (page==='product' && product) showProduct(product);
      else if (page==='course' && course) await showCourse(course);
      else if (page==='document' && ['oferta','privacy'].includes(id)) await showDocument();
      else title('Страница не найдена',root);
    } catch {
      make('p','Не удалось загрузить все сведения. Попробуйте обновить страницу.');
    }
  }
  render();
})();
