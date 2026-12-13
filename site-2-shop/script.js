'use strict';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const price = n => new Intl.NumberFormat('ru-RU').format(n) + ' ₽';
const icon = name => '<svg class="i" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
let toastTimer;
function notify(message = 'Заявка принята! В демо-версии данные не отправляются') {
  const box = $('#toast');
  $('span', box).textContent = message;
  box.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove('show'), 3700);
}
function openDialog(id) {
  const el = $(id);
  if (!el.open) el.showModal();
  el.scrollTop = 0;
}
document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-open]');
  if (trigger) openDialog(trigger.dataset.open);
  if (event.target.closest('.close, #menu a')) event.target.closest('dialog').close();
  if (event.target.matches('dialog')) {
    const rect = event.target.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) event.target.close();
  }
});
$$('form').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  form.closest('dialog')?.close();
  form.reset();
  notify();
}));
const motion = new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) {
    entry.target.classList.add('seen');
    motion.unobserve(entry.target);
  }
}, {rootMargin:'0px 0px -24px'});
$$('[data-reveal]').forEach(node => {
  if (node.getBoundingClientRect().top > innerHeight) {
    node.classList.add('fade');
    motion.observe(node);
  }
});

// Карточка товара: фото, название, категория, цена, описание, отметка.
const catalog = [
  [29,'Ваза «Форма»','Декор',2490,'Матовая керамика с тёплым молочным оттенком. Высота 28 см. Подходит для сухоцветов и свежих букетов.','Новинка'],
  [20,'Подвес «Люмен»','Освещение',5490,'Металлический плафон с латунным покрытием. Диаметр 24 см. Высоту подвеса можно регулировать. Цена за один светильник.'],
  [23,'Тарелки «Берег»','Кухня',3290,'Четыре керамические тарелки диаметром 22 см. Реактивная глазурь создаёт индивидуальный рисунок на каждой тарелке.','Хит'],
  [22,'Плед «Туман»','Текстиль',4190,'Мягкий плед с бахромой из хлопка и шерсти. Размер 140 × 200 см. Рекомендуем бережную стирку.'],
  [27,'Кружка «Молоко»','Кухня',890,'Белый фарфор и округлая ручка. Объём 320 мл. Можно мыть в посудомоечной машине.'],
  [17,'Чехол «Залив»','Текстиль',1390,'Бирюзовый чехол для диванной подушки. Хлопок, потайная молния, размер 45 × 45 см. Без наполнителя.'],
  [14,'Торшер «Линия»','Освещение',7990,'Графитовый торшер для уголка чтения. Поворотный металлический плафон, высота 148 см.'],
  [15,'Постер «Ритм»','Декор',1890,'Графическая композиция на матовой бумаге в тонкой чёрной раме. Размер 40 × 50 см.'],
  [28,'Стакан «Лёд»','Кухня',690,'Стеклянный стакан для кофе со льдом и прохладных напитков. Объём 350 мл.'],
  [18,'Светильник «Снег»','Освещение',3590,'Лаконичный подвес из окрашенного алюминия. Диаметр 30 см. Рассеянный свет для обеденной зоны.','Новинка'],
  [30,'Подушка «Облако»','Текстиль',2190,'Воздушный наполнитель из микроволокна и съёмный хлопковый чехол. Размер 50 × 70 см.'],
  [24,'Корзина «Ива»','Декор',2690,'Плетёная корзина для хранения пледов и журналов. Диаметр 38 см. Каждую корзину плетут вручную.']
];
const banners = [
  [22,'Коллекция 2026','Тепло в деталях','Текстиль, свет и керамика для уютного дома','Все','#eee9e2'],
  [10,'Декор','Свои акценты','Вазы, графика и плетёные корзины','Декор','#ece6dc'],
  [13,'Текстиль','Мягкое утро','Пледы и подушки в природных оттенках','Текстиль','#edece5']
];
let banner = 0, category = 'Все', favoritesOnly = false;
function showBanner(index) {
  banner = (index + banners.length) % banners.length;
  const [image,label,title,desc,cat,tone] = banners[banner];
  $('#photo').src = 'assets/'+image+'.webp';
  $('#photo').alt = title;
  $('#tagline').textContent = label;
  $('#headline').textContent = title;
  $('#subtitle').textContent = desc;
  $('.campaign').style.setProperty('--tone',tone);
  $$('.dots button').forEach((el,i) => el.setAttribute('aria-pressed',i===banner));
}
$('#next').onclick = () => showBanner(banner+1);
$('#prev').onclick = () => showBanner(banner-1);
$$('.dots button').forEach((el,i) => el.onclick = () => showBanner(i));
showBanner(0);
let cart = {}, favorites = new Set();
try {
  const values = JSON.parse(localStorage.getItem('uyut-demo-v1'));
  if (values) catalog.forEach(([id]) => {
    const qty = values.cart[id];
    if (Number.isSafeInteger(qty) && qty > 0) cart[id] = qty;
    if (values.favorites.includes(id)) favorites.add(id);
  });
} catch { /* Хранилище может быть отключено в приватном режиме. */ }
function save() {
  try { localStorage.setItem('uyut-demo-v1',JSON.stringify({cart,favorites:[...favorites]})); } catch {}
}
const normalize = str => str.toLowerCase().replaceAll('ё','е').replace(/[«»"]/g,'').trim();
function filter() {
  const term = normalize($('#search').value);
  const items = catalog.filter(([id,name,cat]) => (!favoritesOnly || favorites.has(id)) &&
    (category==='Все' || cat===category) && normalize(name).includes(term));
  const order = Number($('#order').value);
  if (order) items.sort((a,b) => order*(a[3]-b[3]));
  $('#heading').textContent = favoritesOnly ? 'Избранное' : 'Каталог';
  $('#saved').setAttribute('aria-pressed',favoritesOnly);
  $('#found').textContent = items.length;
  $$('.filters button').forEach(el => el.setAttribute('aria-pressed',category===el.textContent));
  $('#empty').hidden = items.length!==0;
  $('#empty h3').textContent = favoritesOnly && !favorites.size ? 'Нажмите на сердечко, чтобы сохранить товар' : 'Ничего не найдено';
  $('#grid').innerHTML = items.map(([id,name,cat,cost,desc,tag]) =>
    `<article class="tile" data-id="${id}">
      <button data-view><figure><img src="assets/${id}.webp" alt="" loading="lazy">${tag ? '<small>'+tag+'</small>' : ''}</figure><span class="label">${name}</span></button>
      <button class="round favorite" aria-label="В избранное — ${name}" aria-pressed="${favorites.has(id)}">${icon('heart')}</button>
      <div class="bar">${price(cost)}<button class="round add" aria-label="Добавить в корзину — ${name}">${icon('bag')}</button></div>
    </article>`).join('');
}
function browse(cat='Все',saved=false) {
  $('.campaign').hidden = false;
  favoritesOnly = saved;
  category = cat;
  $('#search').value = '';
  $('#order').value = '0';
  filter();
  $('#catalog').scrollIntoView();
}
$('#reset').onclick = () => browse();
$('#browse').onclick = () => browse(banners[banner][4]);
$('#saved').onclick = () => browse('Все',!favoritesOnly);
$('#search').oninput = () => {
  filter();
  $('.campaign').hidden = !!normalize($('#search').value);
};
$('#search').onkeydown = event => {
  if (event.key==='Enter') $('#catalog').scrollIntoView();
};
$$('.filters button').forEach(button => button.onclick = () => {
  category = button.textContent;
  filter();
});
$('#order').onchange = filter;
$('#grid').onclick = event => {
  const tile = event.target.closest('.tile');
  if (!tile) return;
  const id = Number(tile.dataset.id);
  if (event.target.closest('.favorite')) {
    if (favorites.has(id)) favorites.delete(id); else favorites.add(id);
    save();
    if (favoritesOnly) filter();
    else $('.favorite',tile).setAttribute('aria-pressed',favorites.has(id));
  } else if (event.target.closest('.add')) add(id);
  else if (event.target.closest('[data-view]')) {
    const [,name,cat,cost,desc] = catalog.find(item => item[0]===id);
    $('#preview').src = 'assets/'+id+'.webp';
    $('#preview').alt = name;
    $('#productName').textContent = name;
    $('#about').textContent = desc;
    $('#buy').textContent = 'В корзину · '+price(cost);
    $('#buy').onclick = () => { $('#product').close(); add(id); };
    openDialog('#product');
  }
};
function add(id) {
  cart[id] = (cart[id] || 0) + 1;
  save();
  drawCart();
  openDialog('#drawer');
}
function drawCart() {
  let qty = 0, total = 0;
  $('#bagList').innerHTML = catalog.filter(([id]) => cart[id]).map(([id,name,cat,cost]) => {
    qty += cart[id];
    total += cart[id]*cost;
    return `<div class="line" data-id="${id}"><img src="assets/${id}.webp" alt="">
      <div><div class="bar">${name}<button class="round" data-change="0" aria-label="Удалить ${name}">${icon('bin')}</button></div>
      <div class="row"><div class="qty">
      <button data-change="-1" class="round" aria-label="Уменьшить">${icon('minus')}</button>${cart[id]}
      <button data-change="1" class="round" aria-label="Увеличить">${icon('plus')}</button>
      </div><b>${price(cost*cart[id])}</b></div></div></div>`;
  }).join('');
  $('#quantity').textContent = qty;
  $('#basket').setAttribute('aria-label','Корзина, товаров: '+qty);
  $('#bagEmpty').hidden = !!qty;
  $('#totals').hidden = !qty;
  const shipping = total >= 5000 || !qty ? 0 : 390;
  $('#subtotal').textContent = price(total);
  $('#shipping').textContent = shipping ? price(shipping) : 'Бесплатно';
  $('#sum').textContent = price(total + shipping);
}
$('#bagList').onclick = event => {
  const button = event.target.closest('[data-change]');
  if (!button) return;
  const id = button.closest('.line').dataset.id;
  const delta = Number(button.dataset.change);
  if (!delta || cart[id]+delta===0) delete cart[id]; else cart[id]+=delta;
  save();
  drawCart();
};
function checkout(on) {
  $('#bagList').hidden = $('#checkout').hidden = on;
  $('#confirm').hidden = $('#payment').hidden = !on;
  $('#basketTitle').textContent = on ? 'Оформление' : 'Корзина';
  $('#drawer').scrollTop = 0;
  paymentInfo();
}
function paymentInfo() {
  $('#hint').textContent = $('[name=method]:checked').value==='card' ?
    'Демонстрация оплаты картой. Данные карты не нужны, списания не будет.' :
    'В демо-версии курьер не выезжает, платить ничего не нужно.';
}
$('#payment').onchange = paymentInfo;
$('#checkout').onclick = () => checkout(true);
$('#goBack').onclick = () => checkout(false);
$('#goShop').onclick = () => { $('#drawer').close(); browse(); };
$('#drawer').onclose = () => checkout(false);
$('#payment').addEventListener('submit',() => {
  cart = {};
  save();
  drawCart();
  checkout(false);
});
$$('footer nav a').forEach(a => a.onclick = () => {
  if (a.hash==='#catalog') browse(); else $(a.hash).open = true;
});
filter();
drawCart();
