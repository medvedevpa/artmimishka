(() => {
  'use strict';
  const COURSE_KEY='artmimishka_courses_draft_v1';
  const PACK_KEY='artmimishka_packaging_draft_v1';
  const publishedCourses=Array.isArray(window.ART_MIMISHKA_COURSES)?window.ART_MIMISHKA_COURSES:[];
  const publishedPackaging=Array.isArray(window.ART_MIMISHKA_PACKAGING)?window.ART_MIMISHKA_PACKAGING:[];
  const KEY = 'artmimishka_editor_draft_v1';
  const published = Array.isArray(window.ART_MIMISHKA_CATALOG) ? window.ART_MIMISHKA_CATALOG : [];
  const clone = value => JSON.parse(JSON.stringify(value));
  const $ = id => document.getElementById(id);
  const coverKey = 'artmimishka_cover_draft_v1';
  const cover = $('cover-mode');
  const {published:publishedCover, valid:validCover, paint:paintCover, currentSeason,
    photos:publishedPhotos, normalizePhotos, uploadedPhoto} = window.ArtCover;
  const photosKey = 'artmimishka_cover_photos_draft_v1';
  const editSeason = $('cover-edit-season');
  const coverInput = $('cover-photo');
  const coverStatus = $('cover-photo-status');
  const defaultPhoto = $('cover-default-photo');
  let coverPhotos = {...publishedPhotos};
  try {
    const savedPhotos = localStorage.getItem(photosKey);
    if (savedPhotos !== null) coverPhotos = normalizePhotos(JSON.parse(savedPhotos),true);
  } catch {}

  function renderCover(message) {
    const season = editSeason.value;
    const source = coverPhotos[season];
    paintCover($('cover-preview'),season,coverPhotos);
    defaultPhoto.disabled = !source || coverInput.disabled;
    coverStatus.textContent = message || (source ? 'Выбрано ваше фото' : 'Стандартное фото сезона');
  }
  function saveCoverPhotos() {
    try {
      localStorage.setItem(photosKey,JSON.stringify(coverPhotos));
      renderCover('Фотография сохранена в черновике');
    } catch { renderCover('В браузере нет места. Скачайте ZIP или резервную копию до закрытия страницы.'); }
  }
  function setCover(mode, persist=false) {
    cover.value = validCover(mode) ? mode : publishedCover;
    editSeason.value = currentSeason(cover.value);
    renderCover();
    if (!persist) return;
    try {
      localStorage.setItem(coverKey,cover.value);
      status('Обложка сохранена в черновике');
    } catch { status('Не удалось сохранить обложку в браузере. Скачайте ZIP.'); }
  }
  let savedCover;
  try { savedCover=localStorage.getItem(coverKey); } catch {}
  setCover(savedCover);
  cover.onchange = () => setCover(cover.value,true);
  editSeason.onchange = () => renderCover();
  defaultPhoto.onclick = () => {
    delete coverPhotos[editSeason.value];
    saveCoverPhotos();
  };
  coverInput.onchange = async () => {
    const file = coverInput.files[0];
    if (!file) return;
    const season = editSeason.value;
    const controls = [coverInput,editSeason,cover,$('export-cover'),$('export-publish'),$('export-backup'),$('import-backup'),$('restore-published')];
    controls.forEach(control => control.disabled = true);
    renderCover('Обрабатываем фотографию…');
    let message;
    try {
      if (!['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error('Unsupported file');
      const source = await fileToImage(file,2000,.86);
      if (!uploadedPhoto(source)) throw new Error('WebP conversion failed');
      coverPhotos[season] = source;
    } catch { message = 'Не удалось открыть фото. Попробуйте JPG, PNG или WebP.'; }
    finally {
      coverInput.value = '';
      controls.forEach(control => control.disabled = false);
    }
    if (message) renderCover(message);
    else saveCoverPhotos();
  };
  const hitsKey = 'artmimishka_hits_draft_v1';
  const {hits:publishedHits,normalizeHits,highlight} = window.ArtCover;
  const tint = $('hits-tint'), glow = $('hits-glow');
  let hits;
  function setHits(settings,persist=false) {
    hits = normalizeHits(settings);
    tint.value = hits.tint;
    glow.value = hits.glow;
    glow.disabled = hits.tint === 'plain';
    $('hits-strength').textContent = glow.disabled ? '' : hits.glow + '%';
    highlight($('hits'),hits);
    if (!persist) return;
    try {
      localStorage.setItem(hitsKey,JSON.stringify(hits));
      status('Оформление бестселлеров сохранено в черновике');
    } catch { status('Не удалось сохранить оформление в браузере. Скачайте ZIP.'); }
  }
  let savedHits;
  try { savedHits=JSON.parse(localStorage.getItem(hitsKey)); } catch {}
  setHits(savedHits || publishedHits);
  tint.onchange = glow.oninput = () => setHits({tint:tint.value,glow:glow.valueAsNumber},true);
  function showHits() {
    const sample = $('hits-sample');
    sample.replaceChildren();
    for (const product of list.filter(x=>x.featured && x.active!==false).sort((a,b)=>(a.rank??999)-(b.rank??999))) {
      const photo = document.createElement('img');
      photo.alt = product.title;
      photo.loading = 'lazy';
      photo.src = fileImage(product.image);
      sample.append(photo);
    }
    if (!sample.children.length) sample.textContent = 'Пока нет выбранных товаров';
  }
  const formatter = new Intl.NumberFormat('ru-RU');
  const rub = n => n === null || n === undefined || n === '' ? 'Цена по запросу' : formatter.format(n) + ' ₽';
  const categories = {courses:'Мастер-классы',mugs:'Кружки', trees:'Ёлки-шкатулки', ornaments:'Ёлочные игрушки', candles:'Свечи', spoons:'Ложечки', brooches:'Броши', accessories:'Аксессуары', gifts:'Подарки'};
  const fileImage = src => /^(data:|https?:|blob:)/.test(src||'') ? src : '../assets/img/' + encodeURI(src||'');
  const $fields = ['stock','frame','shadow','inner','title','slug','category','price','old-price','kind','rank','active','new','hit','featured','scents','description','long','specs','variants'];
  const translit = {'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'yo','ж':'zh','з':'z','и':'i','й':'y','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'h','ц':'ts','ч':'ch','ш':'sh','щ':'shch','ъ':'','ы':'y','ь':'','э':'e','ю':'yu','я':'ya'};
  const slugify = s => s.toLowerCase().split('').map(c=>translit[c]??c).join('').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,70) || 'new-product';
  const labelPairs = rows => (rows || []).map(x => x.name + ' | ' + x.value).join('\n');
  const variantPairs = rows => (rows || []).map(x => (x.title||x.name) + ' | ' + (x.price_rub??x.price)).join('\n');
  const parsePairs = text => text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).map(x=>x.split('|').map(v=>v.trim()));
  let list;
  try {
    const draft = JSON.parse(localStorage.getItem(KEY) || 'null');
    list = Array.isArray(draft) && draft.every(p=>p && typeof p.id==='string') ? draft : clone(published);
  } catch (_) {list=clone(published)}
  let current=null; let imageValue=''; let previousId=null; let extraPhotos=[], productVideo='';
  const readDraft=(key,baseline)=>{try {const v=JSON.parse(localStorage.getItem(key)||'null');return Array.isArray(v)?v:clone(baseline)}catch(_){return clone(baseline)}};
  let courses=readDraft(COURSE_KEY,publishedCourses);
  let packaging=readDraft(PACK_KEY,publishedPackaging);
  let mode='products';let currentPack=null,packPhoto='',packVideo='',packGalleryFiles=[];
  const activeList=()=>mode==='courses'?courses:list;
  function saveExtra(){try{localStorage.setItem(COURSE_KEY,JSON.stringify(courses));localStorage.setItem(PACK_KEY,JSON.stringify(packaging));status('Черновики сохранены')}catch(_){status('Недостаточно памяти — скачайте резервную копию')}}
  function chooseTab(next){
    mode=next;document.querySelectorAll('[data-editor-tab]').forEach(b=>{b.classList.toggle('selected',b.dataset.editorTab===next);b.setAttribute('aria-selected',String(b.dataset.editorTab===next))});
    $('editor-heading').textContent=next==='products'?'Товары':next==='courses'?'Мастер-классы':'Упаковка';
    $('packaging-form').hidden=next!=='packaging';$('editor-form').hidden=next==='packaging';$('add-product').title=next==='packaging'?'Добавить упаковку':'Добавить запись';
    $('featured').closest('label').hidden=next!=='products';$('scents').closest('label').hidden=next!=='products';
    $('category').closest('label').hidden=next==='courses';$('kind').closest('label').hidden=false;
    if(next==='packaging'){renderPackaging();if(packaging.length)selectPack(packaging[0].id);else addPack()}else{current=null;previousId=null;renderList();if(activeList().length)select(activeList()[0].id);else add()}
  }
  document.querySelectorAll('[data-editor-tab]').forEach(b=>b.addEventListener('click',()=>chooseTab(b.dataset.editorTab)));
  function renderPackaging(){const q=$('search').value.toLowerCase();const matches=packaging.filter(p=>p.title.toLowerCase().includes(q));$('product-count').textContent=`${matches.length} из ${packaging.length} вариантов упаковки`;$('product-list').replaceChildren();matches.forEach(p=>{const b=document.createElement('button');b.type='button';b.className='list-item'+(p.id===currentPack?' active':'');b.textContent=p.title+' · '+rub(p.price_rub);b.addEventListener('click',()=>selectPack(p.id));$('product-list').append(b)})}
  function selectPack(id){const p=packaging.find(x=>x.id===id);if(!p)return;currentPack=id;$('form-title').textContent='Упаковка · '+p.title;$('pack-title').value=p.title;$('pack-id').value=p.id;$('pack-price').value=p.price_rub??'';$('pack-description').value=p.description||'';$('pack-active').checked=p.active!==false;packPhoto=p.image||'';packVideo=p.video||'';$('pack-long').value=p.long_description||'';$('pack-video').value=/^https?:/.test(packVideo)?packVideo:'';packGalleryFiles=Array.isArray(p.gallery)?p.gallery.slice():[];$('pack-gallery').value='';renderPackPhotos();$('pack-video-preview').hidden=!packVideo;if(packVideo)$('pack-video-preview').src=/^https?:|^data:/.test(packVideo)?packVideo:'../'+packVideo;$('pack-preview').hidden=!packPhoto;if(packPhoto)$('pack-preview').src=fileImage(packPhoto);renderPackaging();previewPackaging()}
  function addPack(){currentPack=null;packPhoto='';packVideo='';packGalleryFiles=[];renderPackPhotos();$('pack-video-preview').hidden=true;$('packaging-form').reset();$('pack-preview').hidden=true;$('form-title').textContent='Новая упаковка';previewPackaging()}
  $('packaging-form').addEventListener('submit',e=>{e.preventDefault();const id=$('pack-id').value.trim();if(!id)return;const p={id,title:$('pack-title').value.trim(),price_rub:$('pack-price').value.trim()===''?null:Number($('pack-price').value),description:$('pack-description').value.trim(),long_description:$('pack-long').value.trim(),video:packVideo||$('pack-video').value.trim(),gallery:[...packGalleryFiles,...$('pack-gallery').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean)],active:$('pack-active').checked,image:packPhoto};if(packaging.some(x=>x.id===id&&x.id!==currentPack)){alert('Такой ID уже существует');return;}const i=packaging.findIndex(x=>x.id===currentPack);if(i<0)packaging.push(p);else packaging[i]=p;currentPack=id;saveExtra();renderPackaging();previewPackaging()});
  $('pack-delete').addEventListener('click',()=>{if(!currentPack||!confirm('Удалить этот вариант упаковки?'))return;packaging=packaging.filter(x=>x.id!==currentPack);saveExtra();if(packaging.length)selectPack(packaging[0].id);else addPack()});
  $('pack-title').addEventListener('blur',()=>{if(!currentPack&&!$('pack-id').value)$('pack-id').value=slugify($('pack-title').value)});
  $('pack-image').addEventListener('change',async e=>{const f=e.target.files?.[0];if(!f)return;packPhoto=await fileToImage(f);$('pack-preview').src=packPhoto;$('pack-preview').hidden=false;previewPackaging()});
  $('pack-video').addEventListener('change',e=>{packVideo=e.target.value.trim();$('pack-video-preview').hidden=!packVideo;if(packVideo)$('pack-video-preview').src=packVideo;previewPackaging()});
  $('pack-video-clear').addEventListener('click',()=>{packVideo='';$('pack-video').value='';$('pack-video-file').value='';$('pack-video-preview').hidden=true;$('pack-video-preview').removeAttribute('src');previewPackaging()});
  $('pack-video-file').addEventListener('change',async e=>{const f=e.target.files?.[0];if(!f)return;if(f.size>1500000){alert('Видео слишком большое для хранения в браузере. Разместите MP4 на GitHub в assets/video/ и укажите ссылку.');e.target.value='';return}packVideo=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f)});$('pack-video-preview').src=packVideo;$('pack-video-preview').hidden=false;previewPackaging()});
  function mediaSrc(src){return /^(data:|https?:|blob:)/.test(src||'')?src:/^assets\//.test(src||'')?'../'+src:fileImage(src)}
  function setPreviewMedia(gallery,video){
    const holder=$('preview-gallery');holder.replaceChildren();
    (gallery||[]).filter(Boolean).slice(0,8).forEach(src=>{const img=document.createElement('img');img.src=mediaSrc(src);img.alt='Дополнительная фотография';img.loading='lazy';holder.append(img)});
    const el=$('preview-video');el.hidden=!video;if(video)el.src=/^(data:|https?:|blob:)/.test(video)?video:'../'+video;else el.removeAttribute('src');
  }
  function previewPackaging(){
    $('preview-heading').textContent='ПРЕДПРОСМОТР УПАКОВКИ';
    $('preview-image').src=packPhoto?mediaSrc(packPhoto):'../assets/img/placeholder-product.svg';
    $('preview-title').textContent=$('pack-title').value||'Название упаковки';
    $('preview-kind').textContent='Упаковка заказа';
    $('preview-description').textContent=$('pack-description').value||'Описание упаковки появится здесь';
    $('preview-price').textContent=$('pack-price').value.trim()===''?'Цена по согласованию':Number($('pack-price').value)===0?'Бесплатно':'+'+rub(Number($('pack-price').value));
    $('preview-badge').hidden=true;
    $('preview-old').hidden=true;
    $('preview-stock').textContent='';
    for (const key of ['frame','shadow','inner']) document.querySelector('.preview-card').dataset[key]='';
    setPreviewMedia([...packGalleryFiles,...$('pack-gallery').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean)],packVideo||$('pack-video').value.trim());
  }
  function renderPackPhotos(){
    const list=$('pack-extra-photo-list');list.replaceChildren();
    packGalleryFiles.forEach((src,i)=>{const tile=document.createElement('div');tile.className='media-thumb';const img=document.createElement('img');img.src=mediaSrc(src);img.alt='Фото упаковки '+(i+1);const btn=document.createElement('button');btn.type='button';btn.textContent='×';btn.setAttribute('aria-label','Удалить фото упаковки');btn.addEventListener('click',()=>{packGalleryFiles.splice(i,1);renderPackPhotos();previewPackaging()});tile.append(img,btn);list.append(tile)});
  }
  $('pack-extra-photos').addEventListener('change',async e=>{
    const files=Array.from(e.target.files||[]);if(files.length+packGalleryFiles.length>6){alert('Максимум 6 дополнительных фото упаковки');e.target.value='';return}
    for(const file of files){if(!file.type.startsWith('image/'))continue;try{packGalleryFiles.push(await fileToImage(file))}catch(_){alert('Не удалось обработать '+file.name)}}
    e.target.value='';renderPackPhotos();previewPackaging();
  });
  ['pack-title','pack-price','pack-description','pack-gallery'].forEach(id=>$(id).addEventListener('input',previewPackaging));
  async function fileToImage(file, maxSide = 1000, quality = .82) {
    const bitmap = await createImageBitmap(file);
    try {
      const scale = Math.min(1,maxSide / Math.max(bitmap.width,bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1,Math.round(bitmap.width * scale));
      canvas.height = Math.max(1,Math.round(bitmap.height * scale));
      canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
      return canvas.toDataURL('image/webp',quality);
    } finally { bitmap.close(); }
  }

  function status(text){$('status').textContent=text}
  function safeStore(){
    try {localStorage.setItem(KEY,JSON.stringify(list));status('Черновик сохранён');return true}
    catch(_) {status('Не удалось сохранить черновик: мало памяти. Скачайте резервную копию.');return false}
  }
  function uniqueId(base){let v=base,i=2;while(activeList().some(p=>p.id===v)){v=base+'-'+i++;}return v;}
  function getCurrent(){return activeList().find(p=>p.id===current)||null}
  function renderList(){
    showHits();
    const q=$('search').value.toLowerCase().trim();
    const source=activeList();
    const matches=source.filter(p=>p.title.toLowerCase().includes(q) || p.id.includes(q));
    $('product-count').textContent=`${matches.length} из ${source.length} записей · ${source.filter(p=>p.active!==false).length} видны на сайте`;
    $('product-list').replaceChildren();
    matches.sort((a,b)=>(a.rank??100)-(b.rank??100)).forEach(p=>{
      const btn=document.createElement('button');btn.type='button';btn.className='list-item'+(current===p.id?' active':'');
      const img=document.createElement('img');img.src=fileImage(p.image);img.alt='';
      const body=document.createElement('div');const name=document.createElement('b');name.textContent=p.title;
      const meta=document.createElement('span');meta.textContent=rub(p.price_rub)+(p.active===false?' · скрыт':'');
      body.append(name,meta);btn.append(img,body);btn.addEventListener('click',()=>select(p.id));$('product-list').append(btn);
    });
  }
  function select(id){
    current=id;previousId=id;
    const p=getCurrent();if(!p)return;
    $('form-title').textContent='Редактирование · '+p.title;
    $('title').value=p.title||'';$('slug').value=p.id||'';$('category').value=p.category||'mugs';
    $('price').value=p.price_rub??'';$('old-price').value=p.old_price_rub??'';
    $('kind').value=p.kind||'';$('rank').value=p.rank??100;
    $('stock').value=p.stock||'';
    $('frame').value=p.frame||'';$('shadow').value=p.shadow||'';$('inner').value=p.inner||'';
    $('active').checked=p.active!==false;$('new').checked=Boolean(p.new);$('hit').checked=p.status==='Хит продаж';$('featured').checked=Boolean(p.featured);$('scents').checked=Boolean(p.scents);
    $('description').value=p.description||'';$('long').value=p.long||'';
    $('specs').value=labelPairs(p.specifications);$('variants').value=variantPairs(p.variants);
    const d=p.dimensions||{};for(const [id,key] of [['dim-height','height_cm'],['dim-length','length_cm'],['dim-width','width_cm'],['dim-weight','weight_g']])$(id).value=d[key]??'';
    imageValue=p.image||'';extraPhotos=Array.isArray(p.gallery)?p.gallery.slice():[];productVideo=p.video||'';$('gallery-urls').value='';$('product-video').value=/^https?:/.test(productVideo)?productVideo:'';$('form-photo').src=fileImage(imageValue);renderExtraPhotos();renderList();preview();
  }
  function fromForm(){
    if(!$('editor-form').checkValidity()){$('editor-form').reportValidity();return null}
    const title=$('title').value.trim();const id=$('slug').value.trim();
    if(!title||!id)return null;
    if(activeList().some(p=>p.id===id && p.id!==previousId)){alert('Артикул уже существует. Введите другой.');return null}
    const old=getCurrent()||{};
    const specs=parsePairs($('specs').value).filter(x=>x.length>=2).map(([name,...value])=>({name,value:value.join(' | ')}));
    // Keep existing cart selections when editing a card's appearance or price.
    const previous = [...(old.variants || [])];
    const reserved = new Set(previous.map(v => v.id));
    const variants = parsePairs($('variants').value).filter(x=>x.length>=2).map(([name,price],i) => {
      const index = previous.findIndex(v => (v.title || v.name) === name);
      let variantId = index < 0 ? null : previous.splice(index,1)[0].id;
      if (!variantId) {
        let n = i + 1;
        do { variantId = slugify(name) + '-' + n++; } while (reserved.has(variantId));
        reserved.add(variantId);
      }
      return {id:variantId,title:name,price_rub:Math.max(0,Number(price)||0)};
    });
    const dimensions={height_cm:numField('dim-height'),length_cm:numField('dim-length'),width_cm:numField('dim-width'),weight_g:numField('dim-weight')};
    const price=$('price').value.trim()===''?null:Number($('price').value);
    const oldPrice=$('old-price').value.trim()===''?null:Number($('old-price').value);
    return {...old,...(mode==="products"?{stock:$("stock").value,frame:$("frame").value,shadow:$("shadow").value,inner:$("inner").value}:{}),id,title,subtitle:old.subtitle||$('kind').value.trim(),kind:$('kind').value.trim(),category:mode==='courses'?'courses':$('category').value,
      price_rub:price,old_price_rub:oldPrice,rank:Number($('rank').value)||100,
      active:$('active').checked,new:$('new').checked,status:$('hit').checked?'Хит продаж':$('new').checked?'Новинка':'Авторская работа',
      scents:$('scents').checked,featured:$('featured').checked,description:$('description').value.trim(),long:$('long').value.trim(),
      image:imageValue||'placeholder-product.svg',editorial:imageValue||'placeholder-product.svg',gallery:[...extraPhotos,...$('gallery-urls').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean)],video:productVideo||$('product-video').value.trim(),dimensions,specifications:specs,variants};
  }
  function save(){
    const data=fromForm();if(!data)return false;
    const target=activeList();const idx=target.findIndex(x=>x.id===previousId);
    if(idx<0)target.push(data);else target[idx]=data;
    current=data.id;previousId=data.id;if(mode==='courses')saveExtra();else safeStore();renderList();preview();return true;
  }
  function add(){
    current=null;previousId=null;imageValue='';extraPhotos=[];productVideo='';$('editor-form').reset();renderExtraPhotos();
    $('form-title').textContent=mode==='courses'?'Новый мастер-класс':'Новое изделие';$('slug').value='';$('rank').value=1+Math.max(0,...activeList().map(p=>p.rank||0));$('active').checked=true;
    $('form-photo').src='../assets/img/placeholder-product.svg';renderList();preview();$('title').focus();
  }
  function preview(){
    if(mode==='packaging'){previewPackaging();return}
    $('decoration').hidden=mode!=='products';
    const card=document.querySelector('.preview-card');
    for(const key of ['frame','shadow','inner']) card.dataset[key]=mode==='products'?$(key).value:'';
    $('preview-heading').textContent='ПРЕДПРОСМОТР КАРТОЧКИ';
    $('preview-image').src=imageValue?fileImage(imageValue):'../assets/img/placeholder-product.svg';
    $('preview-title').textContent=$('title').value||'Название изделия';
    $('preview-kind').textContent=$('kind').value||categories[$('category').value]||'Авторская работа';
    $('preview-description').textContent=$('description').value||'Описание появится здесь';
    $('preview-price').textContent=rub($('price').value.trim()===''?null:Number($('price').value));
    const sale = mode === 'products' && $('price').value !== '' && Number($('old-price').value) > Number($('price').value);
    $('preview-old').hidden = !sale;
    $('preview-old').textContent = sale ? rub(Number($('old-price').value)) : '';
    $('preview-stock').textContent = mode === 'products' && $('stock').value ? $('stock').selectedOptions[0].textContent : '';
    $('preview-badge').hidden=!sale&&!$('new').checked&&!$('hit').checked;
    $('preview-badge').textContent=sale?'Акция':$('hit').checked?'Хит продаж':'Новинка';
    setPreviewMedia([...extraPhotos,...$('gallery-urls').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean)],productVideo||$('product-video').value.trim());
    const vid=$('product-video-preview');vid.hidden=!productVideo;if(productVideo)vid.src=/^(data:|https?:|blob:)/.test(productVideo)?productVideo:'../'+productVideo;else vid.removeAttribute('src');
  }
  function crc32(data){let crc=0xffffffff;for(const b of data){crc^=b;for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}return (crc^0xffffffff)>>>0}
  // Small browser-native ZIP writer for catalog data and uploaded cover photos.
  function zipFiles(entries){
    const te=new TextEncoder(), chunks=[], central=[];let offset=0;
    const u16=(v)=>[v&255,(v>>8)&255], u32=(v)=>[v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255];
    for(const [name,content] of entries){
      const file=typeof content==='string'?te.encode(content):content,fn=te.encode(name),crc=crc32(file);
      const local=new Uint8Array([...u32(0x04034b50),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0),...u32(crc),...u32(file.length),...u32(file.length),...u16(fn.length),...u16(0),...fn]);
      chunks.push(local,file);
      const cen=new Uint8Array([...u32(0x02014b50),...u16(20),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0),...u32(crc),...u32(file.length),...u32(file.length),...u16(fn.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(offset),...fn]);
      central.push(cen);offset+=local.length+file.length;
    }
    const centralSize=central.reduce((sum,b)=>sum+b.length,0);
    const end=new Uint8Array([...u32(0x06054b50),...u16(0),...u16(0),...u16(entries.length),...u16(entries.length),...u32(centralSize),...u32(offset),...u16(0)]);
    return new Blob([...chunks,...central,end],{type:'application/zip'});
  }
  function download(filename,content,type){
    const blob=new Blob([content],{type});const url=URL.createObjectURL(blob);
    const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  const numField=id=>{const raw=$(id).value.trim();return raw===''?null:Math.max(0,Number(raw)||0)};
  function renderExtraPhotos(){
    const list=$('extra-photo-list');list.replaceChildren();
    extraPhotos.forEach((src,i)=>{const tile=document.createElement('div');tile.className='media-thumb';const img=document.createElement('img');img.src=mediaSrc(src);img.alt='Фото '+(i+2);const btn=document.createElement('button');btn.type='button';btn.textContent='×';btn.setAttribute('aria-label','Удалить фото '+(i+2));btn.addEventListener('click',()=>{extraPhotos.splice(i,1);renderExtraPhotos();preview()});tile.append(img,btn);list.append(tile)});
  }
  ['dim-height','dim-length','dim-width','dim-weight'].forEach(id=>$(id).addEventListener('input',preview));
  $('extra-photos').addEventListener('change',async e=>{
    const files=Array.from(e.target.files||[]);if(files.length+extraPhotos.length>6){alert('Максимум 6 дополнительных фото');e.target.value='';return}
    for(const file of files){if(!file.type.startsWith('image/'))continue;try{extraPhotos.push(await fileToImage(file))}catch(_){alert('Не удалось обработать '+file.name)}}
    e.target.value='';renderExtraPhotos();preview();status('Дополнительные фото готовы, сохраните карточку');
  });
  $('product-video').addEventListener('input',e=>{productVideo=e.target.value.trim();preview()});
  $('product-video-file').addEventListener('change',async e=>{
    const file=e.target.files?.[0];if(!file)return;
    if(!/^video\/(mp4|webm)$/.test(file.type)||file.size>1500000){alert('Поддерживаются MP4/WEBM до 1,5 МБ. Для большого видео используйте ссылку.');e.target.value='';return}
    productVideo=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file)});
    $('product-video').value='';preview();status('Видео готово, сохраните карточку');
  });
  $('product-video-clear').addEventListener('click',()=>{productVideo='';$('product-video').value='';$('product-video-file').value='';preview()});
  async function processFile(file){
    if(!file.type.startsWith('image/')){alert('Выберите фотографию JPG, PNG или WEBP');return}
    try {
      const bitmap=await createImageBitmap(file);
      const max=1280, scale=Math.min(1,max/Math.max(bitmap.width,bitmap.height));
      const canvas=document.createElement('canvas');canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
      const ctx=canvas.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close?.();
      let result=canvas.toDataURL('image/webp',0.83);
      if(!result.startsWith('data:image/webp'))result=canvas.toDataURL('image/jpeg',0.84);
      imageValue=result;$('form-photo').src=result;preview();status('Фото готово, сохраните карточку');
    } catch(e){alert('Не удалось обработать фото. Используйте JPG, PNG или WEBP.')}
  }
  $('editor-form').addEventListener('submit',e=>{e.preventDefault();save()});
  $('add-product').addEventListener('click',()=>mode==='packaging'?addPack():add());
  $('search').addEventListener('input',()=>mode==='packaging'?renderPackaging():renderList());
  $('title').addEventListener('blur',()=>{if(!previousId&&!$('slug').value)$('slug').value=uniqueId(slugify($('title').value))});
  $('photo').addEventListener('change',e=>{const f=e.target.files?.[0];if(f)processFile(f)});
  $('gallery-urls').addEventListener('input',preview);
  $('clear-photo').addEventListener('click',()=>{imageValue='';$('form-photo').src='../assets/img/placeholder-product.svg';preview()});
  $fields.forEach(f=>{$(f)?.addEventListener('input',preview)});
  $('delete-product').addEventListener('click',()=>{
    const p=getCurrent();if(!p)return;
    if(!confirm('Удалить «'+p.title+'» из редактируемого каталога?'))return;
    if(mode==='courses'){courses=courses.filter(x=>x.id!==p.id);saveExtra()}else{list=list.filter(x=>x.id!==p.id);safeStore()}if(activeList().length)select(activeList()[0].id);else add();
  });
  $('clone-product').addEventListener('click',()=>{
    if(!save())return;
    const p=clone(getCurrent());p.id=uniqueId(p.id+'-copy');p.title=p.title+' — копия';p.rank=Math.max(0,...list.map(x=>x.rank||0))+1;
    activeList().push(p);if(mode==='courses')saveExtra();else safeStore();select(p.id);
  });
  $('export-backup').addEventListener('click',()=>{if(mode!=='packaging'&&!save())return;download('artmimishka-catalog-backup.json',JSON.stringify({products:list,courses,packaging,cover:cover.value,hits,coverPhotos},null,2),'application/json;charset=utf-8')});
  function coverFiles() {
    const files = [];
    const photoPaths = {};
    for (const [season,source] of Object.entries(coverPhotos)) {
      if (uploadedPhoto(source)) {
        const bytes = Uint8Array.from(atob(source.split(',')[1]), c => c.charCodeAt(0));
        const version = crc32(bytes).toString(16).padStart(8,'0');
        const path = `assets/img/covers/${season}-${version}.webp`;
        files.push([path,bytes]);
        photoPaths[season] = path;
      } else {
        photoPaths[season] = source;
      }
    }
    const coverData = [
      'window.ART_MIMISHKA_COVER = '+JSON.stringify(cover.value)+';',
      'window.ART_MIMISHKA_HITS = '+JSON.stringify(hits)+';',
      'window.ART_MIMISHKA_COVER_PHOTOS = '+JSON.stringify(photoPaths)+';',
      ''
    ].join('\n');
    return [['assets/data/cover.js',coverData], ...files];
  }
  $('export-cover').addEventListener('click', () => {
    download('artmimishka-oblozhki.zip',zipFiles(coverFiles()),'application/zip');
    status('Скачан ZIP с обложками и настройками бестселлеров');
  });
  $('export-publish').addEventListener('click',()=>{
    if(mode!=='packaging'&&!save())return;
    const js='/* ART MIMISHKA: файл каталога, созданный в редакторе */\nwindow.ART_MIMISHKA_CATALOG = '+JSON.stringify(list,null,2)+';\n';
    const files = [
      ['assets/data/catalog.js',js],
      ['assets/data/courses.js','window.ART_MIMISHKA_COURSES = '+JSON.stringify(courses,null,2)+';\n'],
      ['assets/data/packaging.js','window.ART_MIMISHKA_PACKAGING = '+JSON.stringify(packaging,null,2)+';\n'],
      ...coverFiles()
    ];
    download('artmimishka-dannye-dlya-github.zip',zipFiles(files),'application/zip');
    status('Скачан ZIP с данными и загруженными фотографиями');
  });
  $('import-backup').addEventListener('change',async e=>{
    const file=e.target.files?.[0];if(!file)return;
    try {const data=JSON.parse(await file.text());const products=Array.isArray(data)?data:data.products;if(!Array.isArray(products)||!products.every(p=>typeof p.id==='string'&&typeof p.title==='string'))throw Error('bad');
      if(!confirm(`Заменить текущие черновики каталогом из ${products.length} товаров?`))return;
      if (data.hits) setHits(data.hits,true);
      if (validCover(data.cover)) setCover(data.cover,true);
      if (data.coverPhotos) {
        coverPhotos = normalizePhotos(data.coverPhotos,true);
        saveCoverPhotos();
      }
      list=products;if(!Array.isArray(data)){courses=Array.isArray(data.courses)?data.courses:courses;packaging=Array.isArray(data.packaging)?data.packaging:packaging;saveExtra()}safeStore();chooseTab('products');showHits();
    } catch(_) {alert('Это не резервная копия каталога ART MIMISHKA в формате JSON')}e.target.value='';
  });
  $('restore-published').addEventListener('click',()=>{
    if(!confirm('Отменить локальные изменения и вернуть опубликованный каталог?'))return;
    setCover(publishedCover,true);
    coverPhotos = {...publishedPhotos};
    saveCoverPhotos();
    setHits(publishedHits,true);
    list=clone(published);courses=clone(publishedCourses);packaging=clone(publishedPackaging);saveExtra();safeStore();chooseTab('products');showHits();
  });
  if(list.length)select(list[0].id);else add();
})();
