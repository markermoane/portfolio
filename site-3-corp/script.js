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

const industries = [
  [35,'Поставки точно к открытию','Свяжите распределительный центр с магазинами. Диспетчер видит остатки, доступность разгрузочных зон и время прибытия каждой машины.','Автоматическое пополнение запасов','Контроль временных окон поставок'],
  [34,'От покупки до двери','Передавайте заказы со всех витрин на ближайший склад с доступным остатком. Покупатель сразу увидит ожидаемый срок доставки.','Единая очередь сборки','Уведомления о движении заказа'],
  [38,'Материалы к началу смены','Согласуйте график поставщиков с планом производства. Если комплектующие задерживаются, система предупредит руководителя смены.','Планирование въезда на территорию','Учёт сырья по партиям'],
  [36,'Весь автопарк на одном экране','Сравнивайте загрузку машин и рентабельность рейсов. Подбирайте обратные заказы, чтобы сократить пробег без груза.','Планирование смен водителей','Мониторинг рейсов по GPS']
];
const tabs = $$('[role=tab]');
function selectTab(index) {
  tabs.forEach((tab,i) => {
    tab.setAttribute('aria-selected',i===index);
    tab.tabIndex = i===index ? 0 : -1;
    tab.setAttribute('aria-controls','panel');
  });
  const [img,title,desc,...points] = industries[index];
  $('#panel').setAttribute('aria-labelledby',tabs[index].id);
  $('#industry').src = 'assets/'+img+'.webp';
  $('#industry').alt = tabs[index].textContent;
  $('#solutionTitle').textContent = title;
  $('#solutionCopy').textContent = desc;
  $('#benefits').innerHTML = points.map(t => '<li>'+icon('check')+t+'</li>').join('');
}
tabs.forEach((tab,i) => {
  tab.onclick = () => selectTab(i);
  tab.onkeydown = event => {
    const next = {ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1}[event.key];
    if (next===undefined) return;
    event.preventDefault();
    selectTab(next);
    tabs[next].focus();
  };
});
selectTab(0);
$$('[data-open="#consult"]').forEach(button => button.onclick = () => {
  $('#topic').value = button.closest('#panel') ? $('[aria-selected=true]').textContent : 'Общая консультация';
});
const reviews = [
  ['Раньше диспетчер собирал утренние рейсы до обеда. Сейчас к началу смены есть план, и мы успеваем проверить сложные адреса до выезда водителей.','Олег Миронов · Руководитель логистики, «Северный ряд»'],
  ['Запустили одну зону и сравнили её с остальным складом. Когда сотрудники увидели, сколько времени экономит новый маршрут, сами попросили расширить пилот.','Анна Волкова · Операционный директор, «Линия»'],
  ['Самое полезное для нас — история каждой поставки. Менеджер видит причину задержки в карточке рейса и сразу отвечает клиенту.','Илья Серов · Директор по перевозкам, «Меридиан»']
];
let review = 0;
function showReview(step) {
  review = (review+step+reviews.length)%reviews.length;
  $('#quote').textContent = '«'+reviews[review][0]+'»';
  $('#author').textContent = reviews[review][1];
}
$('#previous').onclick = () => showReview(-1);
$('#following').onclick = () => showReview(1);
showReview(0);
