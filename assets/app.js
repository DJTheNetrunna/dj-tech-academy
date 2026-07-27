
const menuBtn=document.querySelector('.menu-btn'),navLinks=document.querySelector('.nav-links');
if(menuBtn)menuBtn.addEventListener('click',()=>navLinks.classList.toggle('open'));
document.querySelectorAll('.copy-btn').forEach(btn=>btn.addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText(btn.dataset.copy);btn.textContent='Copied';btn.classList.add('copied');setTimeout(()=>{btn.textContent='Copy';btn.classList.remove('copied')},1300)}
 catch{btn.textContent='Select code'}
}));
document.querySelectorAll('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());

const search=document.querySelector('#commandSearch');
if(search){
 const cards=[...document.querySelectorAll('.command-card')];
 const category=document.querySelector('#categoryFilter'),difficulty=document.querySelector('#difficultyFilter'),count=document.querySelector('#resultCount');
 const filter=()=>{
  const q=search.value.trim().toLowerCase(),cat=category.value,diff=difficulty.value;let shown=0;
  cards.forEach(card=>{
   const ok=card.dataset.search.includes(q)&&(!cat||card.dataset.category===cat)&&(!diff||card.dataset.difficulty===diff);
   card.classList.toggle('hidden',!ok);if(ok)shown++;
  });count.textContent=`${shown} commands`;
 };
 [search,category,difficulty].forEach(el=>el.addEventListener('input',filter));filter();
}
const contactForm=document.querySelector('#contactForm');
if(contactForm)contactForm.addEventListener('submit',e=>{
 e.preventDefault();
 const data=new FormData(contactForm);
 const subject=encodeURIComponent(`DJ Tech Academy: ${data.get('topic')}`);
 const body=encodeURIComponent(`Name: ${data.get('name')}\nEmail: ${data.get('email')}\n\n${data.get('message')}`);
 window.location.href=`mailto:austinejones37@gmail.com?subject=${subject}&body=${body}`;
});
document.querySelectorAll('.quiz-check').forEach(btn=>btn.addEventListener('click',()=>{
 const box=btn.closest('.quiz-question'),answer=box.dataset.answer,checked=box.querySelector('input:checked'),result=box.querySelector('.quiz-result');
 if(!checked){result.textContent='Choose an answer first.';return}
 result.textContent=checked.value===answer?'Correct.':'Not yet. Review the lesson and try again.';
 result.style.color=checked.value===answer?'var(--brand)':'var(--warn)';
}));
