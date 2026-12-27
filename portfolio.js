'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
$('#year').textContent = new Date().getFullYear();
const menu = $('#menu'), toggle = $('#toggle');
function setMenu(open) {
  menu.classList.toggle('open',open);
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open ? 'Close navigation' : 'Open navigation');
}
toggle.onclick = () => setMenu(!menu.classList.contains('open'));
document.addEventListener('click', e => {if (!toggle.contains(e.target)) setMenu(false)});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('open')) {setMenu(false);toggle.focus()}
});
const nav = all('nav a');
function updateNav() {
  const active = nav.filter(a => $(a.hash).getBoundingClientRect().top < 130).pop();
  nav.forEach(a=>a===active ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
}
window.addEventListener('scroll', updateNav, {passive:true});
updateNav();
function filter(kind) {
  all('[data-filter]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.filter===kind)));
  all('[data-kind]').forEach(card => card.hidden = kind !== 'all' && card.dataset.kind !== kind);
}
all('[data-filter]').forEach(b => b.onclick = () => filter(b.dataset.filter));
window.addEventListener('hashchange',()=>{if(location.hash==='#assistant')filter('all')});
all('dialog').forEach(d=>{
  const close = document.createElement('button');
  close.className='close';close.setAttribute('aria-label','Close');close.textContent='×';
  close.onclick = () => d.close();d.prepend(close);
  d.addEventListener('click', e=>{
    const rect = d.getBoundingClientRect();
    if(e.target===d && (e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom)) d.close();
  });
});
all('[data-dialog]').forEach(b=>b.onclick=()=>document.getElementById(b.dataset.dialog).showModal());
const people=all('#roster button');
function recount(){ $('#count').textContent = people.filter(b=>b.disabled).length+' of '+people.length+' checked in' }
people.forEach(b=>b.onclick=()=>{b.disabled=true;recount()});
$('#reset').onclick=()=>{people.forEach(b=>b.disabled=false);recount()};
$('form').addEventListener('input', e=>{
  if(e.target.matches('textarea,input[name="name"]')) e.target.setCustomValidity(e.target.value.trim() ? '' : 'Please enter some text.');
});

