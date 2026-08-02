document.addEventListener('DOMContentLoaded', () => {
  // Mobile navigation
  const menuBtn = document.querySelector('.menu-btn');
  const navLinks = document.querySelector('.nav-links');

  const closeMenu = () => {
    if (!menuBtn || !navLinks) return);

    navLinks.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
  };

  if (menuBtn && navLinks) {
    menuBtn.setAttribute('aria-expanded', 'false');

    menuBtn.addEventListener('click', (event) => {
      event.stopPropagation();

      const isOpen = navLinks.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.addEventListener('click', (event) => {
      event.stopPropagation();
    });

    document.addEventListener('click', closeMenu);

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeMenu();
        menuBtn.focus();
      }
    });
  }

  // Clipboard fallback
  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';

    document.body.appendChild(textarea);
    textarea.select();

    const copied = document.execCommand('copy');
    textarea.remove();

    if (!copied) {
      throw new Error('Clipboard copy failed');
    }
  };

  // Copy buttons
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    const defaultText = btn.textContent || 'Copy';
    let resetTimer;

    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy || '';

      if (!text) {
        btn.textContent = 'Nothing to copy';
        return;
      }

      clearTimeout(resetTimer);

      try {
        await copyText(text);

        btn.textContent = '✓ Copied';
        btn.classList.add('copied');
      } catch (error) {
        console.error(error);
        btn.textContent = 'Select code';
        btn.classList.remove('copied');
      }

      resetTimer = window.setTimeout(() => {
        btn.textContent = defaultText;
        btn.classList.remove('copied');
      }, 1300);
    });
  });

  // Current year
  document.querySelectorAll('[data-year]').forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });

  // Command search and filtering
  const search = document.querySelector('#commandSearch');
  const category = document.querySelector('#categoryFilter');
  const difficulty = document.querySelector('#difficultyFilter');
  const count = document.querySelector('#resultCount');
  const cards = [...document.querySelectorAll('.command-card')];

  if (search && cards.length > 0) {
    let debounceTimer;

    const filterCards = () => {
      const query = search.value.trim().toLowerCase();
      const selectedCategory = category?.value || '';
      const selectedDifficulty = difficulty?.value || '';
      let shown = 0;

      cards.forEach((card) => {
        const searchableText = (
          card.dataset.search ||
          card.textContent ||
          ''
        ).toLowerCase();

        const cardCategory = card.dataset.category || '';
        const cardDifficulty = card.dataset.difficulty || '';

        const matchesSearch = searchableText.includes(query);
        const matchesCategory =
          !selectedCategory || cardCategory === selectedCategory;
        const matchesDifficulty =
          !selectedDifficulty || cardDifficulty === selectedDifficulty;

        const visible =
          matchesSearch && matchesCategory && matchesDifficulty;

        card.classList.toggle('hidden', !visible);
        card.setAttribute('aria-hidden', String(!visible));

        if (visible) shown += 1;
      });

      if (count) {
        count.textContent = `${shown} command${shown === 1 ? '' : 's'}`;
      }
    };

    const scheduleFilter = () => {
      window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(filterCards, 150);
    };

    search.addEventListener('input', scheduleFilter);
    category?.addEventListener('change', filterCards);
    difficulty?.addEventListener('change', filterCards);

    document.addEventListener('keydown', (event) => {
      const activeTag = document.activeElement?.tagName;

      if (
        event.key === '/' &&
        activeTag !== 'INPUT' &&
        activeTag !== 'TEXTAREA' &&
        activeTag !== 'SELECT'
      ) {
        event.preventDefault();
        search.focus();
      }

      if (event.key === 'Escape' && document.activeElement === search) {
        search.value = '';
        filterCards();
        search.blur();
      }
    });

    filterCards();
  }

  // Contact form
  const contactForm = document.querySelector('#contactForm');

  if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();

      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }

      const data = new FormData(contactForm);

      const name = String(data.get('name') || '').trim();
      const email = String(data.get('email') || '').trim();
      const topic = String(data.get('topic') || 'General inquiry').trim();
      const message = String(data.get('message') || '').trim();

      const subject = encodeURIComponent(`DJ Tech Academy: ${topic}`);
      const body = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\n\n${message}`
      );

      window.location.href =
        `mailto:austinejones37@gmail.com?subject=${subject}&body=${body}`;
    });
  }

  // Quiz checking
  document.querySelectorAll('.quiz-check').forEach((btn) => {
    btn.addEventListener('click', () => {
      const box = btn.closest('.quiz-question');

      if (!box) return;

      const correctAnswer = box.dataset.answer;
      const checked = box.querySelector('input[type="radio"]:checked');
      const result = box.querySelector('.quiz-result');

      if (!result) return;

      result.setAttribute('aria-live', 'polite');
      result.classList.remove('correct', 'incorrect', 'warning');

      if (!checked) {
        result.textContent = 'Choose an answer first.';
        result.classList.add('warning');
        return;
      }

      const isCorrect = checked.value === correctAnswer;

      result.textContent = isCorrect
        ? '✓ Correct.'
        : 'Not yet. Review the lesson and try again.';

      result.classList.add(isCorrect ? 'correct' : 'incorrect');

      if (isCorrect) {
        btn.disabled = true;

        box.querySelectorAll('input[type="radio"]').forEach((input) => {
          input.disabled = true;
        });
      }
    });
  });
});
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
