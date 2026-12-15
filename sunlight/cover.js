// The storefront takes only the published mode. The draft belongs to the editor.
window.ArtCover = (() => {
  const names = {winter:'у заснеженной ели',spring:'в цветущей сирени',summer:'в летнем саду',autumn:'среди хвойных ветвей'};
  const valid = mode => mode === 'auto' || Object.hasOwn(names,mode);
  const published = valid(window.ART_MIMISHKA_COVER) ? window.ART_MIMISHKA_COVER : 'auto';
  function paint(element,mode=published) {
    const season = mode === 'auto' ? Object.keys(names)[Math.floor(((new Date().getMonth()+1)%12)/3)] : mode;
    (element.closest('.sun') || element).dataset.season = season;
    element.setAttribute('aria-label','Ольга с подарками ART.MIMISHKA '+names[season]);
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
  return {published,valid,paint,hits,normalizeHits,highlight};
})();
