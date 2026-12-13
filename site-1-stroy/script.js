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

// Стоимость и характеристики портфолио указаны для демонстрации.
const projects = [
  [4,'Сосны',186,12600000,'Газобетон','Два этажа, три спальни и гостиная со вторым светом. Остекление во всю стену открывает вид на сад, а навес защищает террасу от дождя.'],
  [5,'Горизонт',164,11980000,'Кирпич','Семейный дом с гаражом и отдельным кабинетом. Вход в кухню из гаража упрощает разгрузку покупок.'],
  [0,'Воздух',240,18400000,'Газобетон','Просторная вилла с плоской кровлей. На первом этаже расположены кухня-гостиная и гостевая спальня с выходом к бассейну.'],
  [2,'Ривьера',215,15950000,'Кирпич','Дом с крытой лоджией и четырьмя спальнями. Глубокие свесы защищают комнаты от яркого полуденного солнца.']
];
let active = 0, selected = 0;
function slide(delta) {
  active = (active + delta + projects.length) % projects.length;
  const [img,title,size] = projects[active];
  $('#scene').src = 'assets/' + img + '.webp';
  $('#scene').alt = 'Дом «' + title + '»';
  $('#num').textContent = '0' + (active + 1);
  $('.count').style.setProperty('--pos',(active+1)*25+'%');
  $('#caption').innerHTML = `Проект «${title}»<small>${size} м²</small>`;
}
slide(0);
$('#next').onclick = () => slide(1);
$('#prev').onclick = () => slide(-1);
function detail(index) {
  selected = index;
  const [img,title,size,cost,type,description] = projects[index];
  $('#picture').src = 'assets/' + img + '.webp';
  $('#picture').alt = title;
  $('#name').textContent = 'Проект «' + title + '»';
  $('#spec').textContent = size + ' м² · ' + type + ' · ' + price(cost);
  $('#description').textContent = description;
  openDialog('#detail');
}
$('#heroProject').onclick = () => detail(active);
projects.forEach(([img,title,size,cost],index) => {
  const button = document.createElement('button');
  button.className = 'project';
  button.innerHTML = `<figure><img loading="lazy" src="assets/${img}.webp" alt="Дом ${title}"></figure>
  <span class="bar"><span><b>Проект «${title}»</b><small>${size} м² · ${price(cost)}</small></span><span class="round">${icon('up')}</span></span>`;
  button.onclick = () => detail(index);
  $('#gallery').append(button);
});
function calculate() {
  const size = Number($('#area').value);
  const type = $('[name=house]:checked');
  const items = [[type.nextElementSibling.textContent + ' · ' + size + ' м²', size * type.value]];
  if ($('#deck').checked) items.push(['Терраса',380000]);
  if ($('#finish').checked) items.push(['Отделка',14000 * size]);
  if ($('#base').checked) items.push(['Фундамент',6000 * size]);
  $('#sqm').textContent = size + ' м²';
  $('#total').textContent = price(items.reduce((sum,item) => sum + item[1],0));
  $('#breakdown').textContent = items.map(([name,value]) => name + ' — ' + price(value)).join('\n');
}
$('.options').oninput = calculate;
calculate();
$$('.estimate').forEach(button => button.onclick = () => {
  $('#subject').textContent = 'Получить смету';
  if ($('#detail').open) {
    $('#summary').textContent = $('#name').textContent + ' · ' + $('#spec').textContent;
    $('#detail').close();
  } else {
    $('#summary').textContent = $('#breakdown').textContent.split(' — ')[0] + ' · ' + $('#total').textContent;
  }
  openDialog('#request');
});
$('.call').onclick = () => {
  $('#subject').textContent = 'Обратный звонок';
  $('#summary').textContent = 'Укажите телефон для связи с инженером.';
};
