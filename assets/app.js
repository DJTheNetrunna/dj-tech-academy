document.addEventListener('DOMContentLoaded', () => {
  // Mobile navigation
  const menuBtn = document.querySelector('.menu-btn');
  const navLinks = document.querySelector('.nav-links');

  const closeMenu = () => {
    if (!menuBtn || !navLinks) return;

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

  // Local-first course progress
  const progressKey = 'dj-tech-academy-progress';
  const completionButtons = [
    ...document.querySelectorAll('[data-course-complete]'),
  ];
  const courseCards = [...document.querySelectorAll('[data-course-id]')];
  const progressSummary = document.querySelector('[data-progress-summary]');
  const progressFill = document.querySelector('[data-progress-fill]');
  const resetProgress = document.querySelector('[data-reset-progress]');
  const progressStorageNote = document.querySelector(
    '[data-progress-storage-note]'
  );
  let memoryProgress = {};
  let storageAvailable = true;

  const showTemporaryProgressNotice = () => {
    if (progressStorageNote) {
      progressStorageNote.textContent =
        'Browser storage is unavailable. Progress is temporary on this page.';
    }
  };

  const readProgress = () => {
    if (!storageAvailable) return { ...memoryProgress };

    try {
      const saved = window.localStorage.getItem(progressKey);
      const parsed = saved ? JSON.parse(saved) : {};
      memoryProgress =
        parsed && typeof parsed === 'object' ? parsed : {};
      return { ...memoryProgress };
    } catch (error) {
      storageAvailable = false;
      showTemporaryProgressNotice();
      console.warn('Course progress could not be read.', error);
      return { ...memoryProgress };
    }
  };

  const writeProgress = (progress) => {
    memoryProgress = { ...progress };

    try {
      window.localStorage.setItem(progressKey, JSON.stringify(progress));
      storageAvailable = true;
      return true;
    } catch (error) {
      storageAvailable = false;
      showTemporaryProgressNotice();
      console.warn('Course progress could not be saved.', error);
      return false;
    }
  };

  const renderProgress = () => {
    const progress = readProgress();

    completionButtons.forEach((button) => {
      const courseId = button.dataset.courseComplete;
      const complete = Boolean(progress[courseId]);
      button.setAttribute('aria-pressed', String(complete));
      button.classList.toggle('completed', complete);
      button.textContent = complete
        ? '✓ Course complete — undo'
        : 'Mark course complete';
    });

    courseCards.forEach((card) => {
      const complete = Boolean(progress[card.dataset.courseId]);
      const status = card.querySelector('[data-course-status]');
      card.classList.toggle('completed', complete);
      if (status) status.textContent = complete ? '✓ Complete' : 'Not complete';
    });

    if (progressSummary || progressFill) {
      const total = courseCards.length || 8;
      const completed = courseCards.filter((card) =>
        Boolean(progress[card.dataset.courseId])
      ).length;
      if (progressSummary) {
        progressSummary.textContent =
          `${completed} of ${total} courses complete`;
      }
      if (progressFill) {
        progressFill.style.width = `${(completed / total) * 100}%`;
      }
    }
  };

  completionButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const courseId = button.dataset.courseComplete;
      const progress = readProgress();
      progress[courseId] = !progress[courseId];
      writeProgress(progress);
      renderProgress();
    });
  });

  resetProgress?.addEventListener('click', () => {
    writeProgress({});
    renderProgress();
    resetProgress.textContent = 'Progress reset';
    window.setTimeout(() => {
      resetProgress.textContent = 'Reset progress';
    }, 1400);
  });

  renderProgress();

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
