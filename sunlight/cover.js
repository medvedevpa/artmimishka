// The storefront takes only the published mode. The draft belongs to the editor.
window.ArtCover = (() => {
  const names = {winter:'у заснеженной ели',spring:'в цветущей сирени',summer:'в летнем саду',autumn:'среди хвойных ветвей'};
  const seasons = Object.keys(names);
  const valid = mode => mode === 'auto' || Object.hasOwn(names,mode);
  const published = valid(window.ART_MIMISHKA_COVER) ? window.ART_MIMISHKA_COVER : 'auto';
  const currentSeason = mode => mode === 'auto' ? seasons[Math.floor(((new Date().getMonth()+1)%12)/3)] : mode;
  const uploadedPhoto = source => typeof source === 'string' && /^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(source);
  function normalizePhotos(value, allowUploads = false) {
    const photos = {};
    for (const season of seasons) {
      const source = value?.[season];
      const isPublishedFile = typeof source === 'string'
        && new RegExp(`^assets/img/covers/${season}-[a-f0-9]{8}\\.webp$`).test(source);
      if (isPublishedFile || (allowUploads && uploadedPhoto(source))) photos[season] = source;
    }
    return photos;
  }
  const photos = normalizePhotos(window.ART_MIMISHKA_COVER_PHOTOS);
  function paint(element, mode = published, images = photos) {
    const season = currentSeason(mode);
    const container = element.closest('.sun') || element;
    const source = images[season];
    container.dataset.season = season;
    container.classList.toggle('custom-cover', Boolean(source));
    if (source) {
      const url = uploadedPhoto(source)
        ? source
        : new URL((document.body.dataset.root || '') + source, document.baseURI).href;
      container.style.setProperty('--photo', `url("${url}")`);
    } else {
      container.style.removeProperty('--photo');
    }
    element.setAttribute('aria-label', source ? 'Фотография мастерской ART.MIMISHKA' : 'Ольга с подарками ART.MIMISHKA '+names[season]);
  }
  function normalizeHits(settings) {
    return {
      tint:['plain','blush','lilac','honey'].includes(settings?.tint) ? settings.tint : 'blush',
      glow:Number.isFinite(settings?.glow) ? Math.min(100,Math.max(0,settings.glow)) : 46
    };
  }
  const hits = normalizeHits(window.ART_MIMISHKA_HITS);
  function highlight(element,settings=hits) {
    element.dataset.tint = settings.tint;
    element.style.setProperty('--glow',settings.glow / 100);
  }
  return {published,valid,paint,currentSeason,photos,normalizePhotos,uploadedPhoto,hits,normalizeHits,highlight};
})();
