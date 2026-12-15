// Shared navigation, footer and order dialogs. Loaded before the cart.
(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const base = document.body.dataset.root || '';
  const home = base ? base + 'index.html' : '';
  document.body.insertAdjacentHTML('afterbegin',`
<svg aria-hidden="true" width="0" height="0" style="position:absolute">
  <symbol id="heart" viewBox="0 0 24 24"><path d="M12 21 3.4 12.5C-3 5.3 6-1.6 12 5.6 18-1.6 27 5.3 20.6 12.5Z"/></symbol>
  <symbol id="bag" viewBox="0 0 24 24"><path d="M4.6 7.5h14.8l1.5 12q.2 2-1.9 2H5q-2.1 0-1.9-2Z"/><path d="M8.2 9V6a3.8 3.8 0 0 1 7.6 0v3"/></symbol>
  <symbol id="search" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7.5"/><path d="m16 16 6 6"/></symbol>
  <symbol id="arrow" viewBox="0 0 32 22"><path d="M1 11h29m-9-9 9 9-9 9"/></symbol>
  <symbol id="hamburger" viewBox="0 0 24 24"><path d="M2 5h20M2 12h20M2 19h20"/></symbol>
</svg>
<header>
  <div class="shell mast">
    <a class="wordmark" href="${home}#top"><img src="${base}assets/img/logo-bear-clean.png" alt="">ART.MIMISHKA</a>
    <nav id="links" aria-label="Основное меню">
      <a href="${home}#catalog">Каталог</a><a href="${home}#lessons">Мастер-классы</a><a href="${home}#olga">О мастерской</a>
    </nav>
    <div class="actions">
      <button id="find" aria-label="Поиск"><svg><use href="#search"/></svg></button>
      <button id="wishes" aria-label="Избранное" aria-pressed="false"><svg><use href="#heart"/></svg></button>
      <button data-open-cart aria-label="Корзина"><svg><use href="#bag"/></svg><span data-cart-count>0</span></button>
      <button id="toggle" aria-controls="links" aria-expanded="false" aria-label="Меню"><svg><use href="#hamburger"/></svg></button>
    </div>
  </div>
</header>
`);
  document.body.insertAdjacentHTML('beforeend',`<footer id="contacts">
  <div class="shell">
    <a class="wordmark" href="${home}#top"><img src="${base}assets/img/logo-bear-clean.png" alt="">ART.MIMISHKA</a>
    <nav aria-label="Связаться с мастерской">
      <a href="https://t.me/olmimishka">Telegram</a>
      <a href="https://max.ru/u/f9LHodD0cOJTmZSXC2xDiFKOupGok4hs0EyRTp6BvPzztb1ugJhLJU4sZng">MAX</a>
      <a href="https://vk.com/art.mimishka">ВКонтакте</a>
    </nav>
  </div>
  <div class="shell legal">
    <span>Самозанятая Медведева О. С. · ИНН 772511962439</span>
    <a data-document="privacy" href="${base}privacy/">Политика конфиденциальности</a>
    <a data-document="oferta" href="${base}oferta/">Условия заказа</a>
  </div>
</footer>

<div class="scrim" hidden="" id="scrim">
</div>
<aside aria-labelledby="cart-heading" aria-modal="true" class="cart-drawer" hidden="" id="cart-drawer" role="dialog">
<div class="drawer-top">
<div>
<span class="eyebrow">Ваши находки</span>
<h2 id="cart-heading">Корзина <span data-cart-count="">0</span>
</h2>
</div>
<button aria-label="Закрыть корзину" class="icon-close" data-close-cart="" type="button">×</button>
</div>
<p class="drawer-lead">Выберите несколько изделий и отправьте один запрос в мастерскую.</p>
<div class="cart-items" id="cart-items">
</div>
<div class="cart-empty" hidden="" id="cart-empty">Здесь пока пусто. Добавьте понравившиеся изделия — они останутся в корзине.</div>
<div class="drawer-bottom">
<p aria-live="polite" class="cart-total" id="cart-total">Итого: 0 ₽</p>
<p>Наличие, итоговая стоимость и доставка подтверждаются в переписке. Оплаты на сайте нет.</p>
<button class="pill pill-wine full" data-checkout="" type="button">Оформить заказ</button>
<button class="pill pill-outline full" data-close-cart="" type="button">Продолжить выбирать</button>
</div>
</aside>
<div class="scrim" hidden="" id="success-scrim">
</div>
<section aria-labelledby="success-heading" aria-modal="true" class="cart-success" hidden="" id="cart-success" role="dialog">
<button aria-label="Закрыть" class="icon-close" data-close-success="" type="button">×</button>
<div class="success-symbol">✓</div>
<span class="eyebrow">ART MIMISHKA</span>
<h2 id="success-heading">Товар добавлен в корзину</h2>
<p id="success-product">
</p>
<div aria-live="polite" class="a16-success-items" id="success-items">
</div>
<p class="a16-success-total" id="success-total">
</p>
<div class="success-actions">
<button class="pill pill-wine full" data-checkout="" type="button">Оформить заказ</button>
<button class="pill pill-outline full" data-close-success="" type="button">Продолжить выбирать</button>
<button class="pill pill-outline full a16-view-cart" data-open-cart="" type="button">Посмотреть корзину и товары</button>
</div>
</section>
<div class="scrim" hidden="" id="checkout-scrim">
</div>
<section aria-labelledby="checkout-heading" aria-modal="true" class="checkout-dialog" hidden="" id="checkout-dialog" role="dialog">
<button aria-label="Закрыть оформление" class="icon-close" data-close-checkout="" type="button">×</button>
<span class="eyebrow">Последний шаг</span>
<h2 id="checkout-heading">Оформление заказа</h2>
<p>Мы подготовили сообщение со списком изделий. Скопируйте его и отправьте в Telegram или MAX — мастерская уточнит наличие и итоговую стоимость.</p>
<textarea aria-label="Текст заказа" id="checkout-text" readonly="" rows="7">
</textarea>
<button class="pill pill-outline full" id="copy-order" type="button">Скопировать список заказа</button>
<div class="checkout-links">
<a class="pill pill-wine" data-track="checkout_telegram" href="https://t.me/olmimishka" rel="noopener noreferrer" target="_blank">Открыть Telegram</a>
<a class="pill pill-max" data-track="checkout_max" href="https://max.ru/u/f9LHodD0cOJTmZSXC2xDiFKOupGok4hs0EyRTp6BvPzztb1ugJhLJU4sZng" rel="noopener noreferrer" target="_blank">Открыть MAX</a>
</div>
<p class="helper" id="copy-status" role="status">
</p>
</section>
<div class="scrim" hidden="" id="config-scrim">
</div>
<section aria-labelledby="config-heading" aria-modal="true" class="config-dialog" hidden="" id="product-config" role="dialog">
<button aria-label="Закрыть выбор" class="icon-close" data-close-config="" type="button">×</button>
<span class="eyebrow">Настройка заказа</span>
<h2 id="config-heading">Выберите вариант</h2>
<p id="config-item-name">
</p>
<div class="config-field" hidden="" id="variant-field">
<label for="variant-select">Вариант изделия</label>
<select id="variant-select">
</select>
</div>
<div class="config-field" hidden="" id="scent-field">
<label for="scent-select">Аромат свечи</label>
<select id="scent-select">
</select>
<p class="scent-notice">Наличие аромата уточняется при оформлении заказа. Если он закончился, мастерская предложит замену.</p>
</div>
<div aria-live="polite" class="config-price" id="config-price">
</div>
<button class="pill pill-wine full" id="config-add" type="button">Добавить в корзину</button>
</section>
`);
  if (base) {
    $('#find').onclick = () => location.assign(home + '#find-items');
    $('#wishes').onclick = () => location.assign(home + '#wishlist');
  }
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
})();
