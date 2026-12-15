(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const params = new URLSearchParams(location.search);
  const {root:prefix, page, id:slug} = document.body.dataset;
  const id = slug === 'view' ? params.get('id') : slug;
  const root = $('.inside-body');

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
    link.append(' →');
    link.href = 'https://t.me/olmimishka';
    link.target = '_blank';
    link.rel = 'noopener';
  }
  function media(item, parent) {
    const gallery = make('div','',parent,'inside-media');
    const image = make('img','',gallery);
    const src = file=>/^(https?:|data:|blob:)/.test(file) ? file : prefix + 'assets/img/'+encodeURI(file);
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
      video.src = /^(https?:|data:|blob:)/.test(item.video) ? item.video : prefix + item.video;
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
    const price = make('div','',copy,'quick-price');
    const rub = amount => new Intl.NumberFormat('ru-RU').format(amount) + ' ₽';
    const priced = item.price_rub != null && item.price_rub !== '';
    make('strong',priced ? rub(item.price_rub) : 'Цена по запросу',price);
    if (priced && Number(item.old_price_rub) > Number(item.price_rub)) make('del',rub(item.old_price_rub),price);
    const actions = make('div','',copy,'inside-actions');
    const add = make('button',item.scents||item.variants?.length?'Выбрать вариант':'В корзину',actions,'pink');
    add.dataset.addCart = id;
    const heart = make('button','♡',actions,'a15-heart');
    heart.dataset.favorite = id;
    heart.setAttribute('aria-label','В избранное');
    make('p','Упаковку можно выбрать в корзине. Сроки и доставку Ольга уточнит перед заказом.',copy,'note');
  }
  function showCourse(item) {
    const wrap = make('article','',root,'inside-layout lesson');
    const copy = make('div','',wrap,'inside-copy');
    make('span',item.kind||'Мастер-класс',copy,'kind');
    title(item.title,copy);
    make('p',item.description || item.long,copy);
    if (item.price_rub != null) make('p',new Intl.NumberFormat('ru-RU').format(item.price_rub)+' ₽',copy);
    else make('p','Формат, стоимость и даты уточните у Ольги.',copy,'note');
    contact(copy,'Узнать о занятиях');
    media(item,wrap);
    const topics = $('#lesson-topics');
    if (topics) root.append(topics.content.cloneNode(true));
    else if (item.long && item.long!==item.description) make('p',item.long);
  }
  function render() {
    const list = page === 'product' ? window.ART_MIMISHKA_CATALOG : window.ART_MIMISHKA_COURSES;
    const item = list.find(x => x.id === id && x.active !== false);
    if (!item && $('.inside-body .inside-layout')) return; // archive, no purchasing controls
    root.replaceChildren();
    if (!item) title('Страница не найдена',root);
    else if (page === 'product') showProduct(item);
    else showCourse(item);
  }
  render();
})();
