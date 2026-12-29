/* Tatiane Patrício — site */
(() => {
  'use strict';

  const nav = document.getElementById('nav');
  const burger = document.getElementById('burger');
  const menu = document.getElementById('menu');
  const backdrop = document.getElementById('nav-backdrop');
  const subToggle = document.querySelector('.has-sub__toggle');
  const submenu = document.getElementById('submenu');
  const mobileMenu = window.matchMedia('(max-width: 1120px)');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pageContent = document.querySelectorAll('main, .foot, .float');

  const setSubmenu = open => {
    submenu.hidden = !open;
    subToggle.setAttribute('aria-expanded', String(open));
    subToggle.setAttribute('aria-label', open ? 'Ocultar especialidades' : 'Mostrar especialidades');
  };
  const setMenu = (open, restoreFocus = false) => {
    nav.classList.toggle('nav--open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.querySelector('.nav__burger-label').textContent = open ? 'Fechar' : 'Menu';
    backdrop.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
    pageContent.forEach(node => { node.inert = open; });
    if (!open) {
      setSubmenu(false);
      if (restoreFocus) burger.focus();
    }
  };

  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  backdrop.addEventListener('click', () => setMenu(false, true));
  mobileMenu.addEventListener('change', () => setMenu(false));
  menu.addEventListener('click', e => {
    if (e.target.closest('a')) setMenu(false);
  });
  subToggle.addEventListener('click', () => setSubmenu(submenu.hidden));
  document.addEventListener('click', e => {
    if (!e.target.closest('.has-sub') && !submenu.hidden) setSubmenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!submenu.hidden) {
      setSubmenu(false);
      subToggle.focus();
    } else if (!backdrop.hidden) {
      setMenu(false, true);
    }
  });

  window.addEventListener('pageshow', event => {
    if (event.persisted) setMenu(false);
  });

  const dialog = document.getElementById('message-dialog');
  const topic = document.getElementById('message-topic');
  const continueLink = document.getElementById('message-continue');
  const messageLinks = document.querySelectorAll('a[href^="https://wa.me/"]');
  const updateTopic = () => {
    if (topic.value) continueLink.href = topic.value;
    else continueLink.removeAttribute('href');
    continueLink.setAttribute('aria-disabled', String(!topic.value));
  };

  if (typeof dialog.showModal === 'function') {
    topic.addEventListener('change', updateTopic);
    messageLinks.forEach(link => {
      if (dialog.contains(link)) return;
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', event => {
        if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        topic.value = [...topic.options].some(option => option.value === link.href) ? link.href : '';
        updateTopic();
        dialog.showModal();
        if (topic.value || link.hasAttribute('data-message-topic')) topic.focus();
      });
    });
    dialog.addEventListener('click', event => {
      if (event.target.closest('a[href]')) dialog.close();
    });
    dialog.addEventListener('keydown', event => {
      if (event.key === 'Escape') event.stopPropagation();
    });
  }

  const intro = document.querySelector('.page-loader');
  const desktopIntro = window.matchMedia('(min-width: 769px)');
  const playIntro = () => {
    if (motion.matches) return;
    if (desktopIntro.matches) {
      try {
        if (sessionStorage.getItem('tatiane-desktop-intro')) return;
        sessionStorage.setItem('tatiane-desktop-intro', 'seen');
      } catch {
        return;
      }
    } else if (!document.body.classList.contains('home')) {
      return;
    }
    intro.hidden = false;
    intro.classList.add('page-loader--first');
  };
  playIntro();
  window.addEventListener('pageshow', event => {
    if (event.persisted && !desktopIntro.matches) playIntro();
  });
  const dismissIntro = () => { intro.hidden = true; };
  window.addEventListener('pointerdown', dismissIntro, { capture: true });
  window.addEventListener('keydown', dismissIntro, { capture: true });
  intro.addEventListener('animationend', event => {
    if (event.target === intro) dismissIntro();
  });

  const composer = document.getElementById('compose-message');
  const messageText = document.getElementById('message-text');
  const composeStatus = document.getElementById('compose-status');
  composer.addEventListener('submit', event => {
    const message = messageText.value.trim();
    if (!message) {
      event.preventDefault();
      composeStatus.textContent = 'Escreva uma mensagem antes de continuar.';
      messageText.focus();
      return;
    }
    messageText.value = message;
    composeStatus.textContent = 'Revise e envie a mensagem na aba do WhatsApp.';
  });

  const faqQuery = document.getElementById('faq-query');
  if (faqQuery) {
    faqQuery.closest('.faq-search').hidden = false;
    const clearSearch = document.getElementById('faq-clear');
    clearSearch.addEventListener('click', () => {
      faqQuery.value = '';
      faqQuery.dispatchEvent(new Event('input'));
      faqQuery.focus();
    });
    const groups = [...document.querySelectorAll('.faq-group')];
    const normalize = value => value.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{M}/gu, '');
    const summaries = new Map([...document.querySelectorAll('.faq-group summary')].map(summary => [summary, summary.textContent]));
    faqQuery.addEventListener('input', () => {
      const query = normalize(faqQuery.value.trim());
      clearSearch.hidden = !faqQuery.value;
      let count = 0;
      groups.forEach(group => {
        let visible = 0;
        group.querySelectorAll('details').forEach(question => {
          const summary = question.querySelector('summary');
          const original = summaries.get(summary);
          const match = query ? normalize(original).indexOf(query) : -1;
          summary.textContent = original;
          if (match !== -1) {
            const highlight = document.createElement('mark');
            highlight.textContent = original.slice(match, match + query.length);
            const label = document.createElement('span');
            label.append(original.slice(0, match), highlight, original.slice(match + query.length));
            summary.replaceChildren(label);
          }
          question.hidden = !normalize(question.textContent).includes(query);
          if (!question.hidden) visible++;
        });
        group.hidden = visible === 0;
        count += visible;
      });
      document.getElementById('faq-status').textContent = !query ? '' : (
        count ? count + (count === 1 ? ' pergunta encontrada' : ' perguntas encontradas') : 'Nenhuma pergunta encontrada.'
      );
    });
  }

  const floralDividers = [...document.querySelectorAll('.botanical-divider')];
  const floralMobile = window.matchMedia('(max-width: 768px)');
  const floatButton = document.querySelector('.float');
  const homeCover = document.querySelector('.cover');
  const contactAreas = [...document.querySelectorAll('.reception, .contact-channels, .foot')];
  const contactInView = new Set();
  const updateFloat = () => {
    if (!floatButton) return;
    const pastIntro = homeCover
      ? homeCover.getBoundingClientRect().bottom < window.innerHeight * .34
      : window.scrollY > window.innerHeight * .66;
    const visible = pastIntro && contactInView.size === 0;
    floatButton.classList.toggle('float--on', visible);
    floatButton.tabIndex = visible ? 0 : -1;
  };
  const contactObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) contactInView.add(entry.target);
      else contactInView.delete(entry.target);
    }
    updateFloat();
  }, { threshold: .1 });
  contactAreas.forEach(area => contactObserver.observe(area));
  let readingFrame = 0;
  const updateReading = () => {
    readingFrame = 0;
    updateFloat();
    const height = document.documentElement.scrollHeight - window.innerHeight;
    const progress = height > 0 ? Math.min(1, Math.max(0, window.scrollY / height)) : 0;
    document.documentElement.style.setProperty('--reading', progress);
    if (floralMobile.matches && !motion.matches) {
      for (const separator of floralDividers) {
        const bounds = separator.getBoundingClientRect();
        const local = Math.max(-1, Math.min(1, 1 - 2 * (bounds.top + bounds.height / 2) / window.innerHeight));
        separator.style.setProperty('--floral-shift', (local * 11).toFixed(1) + 'px');
        separator.style.setProperty('--floral-turn', (local * 12).toFixed(1) + 'deg');
      }
    }
  };
  const scheduleReading = () => {
    if (!readingFrame) readingFrame = requestAnimationFrame(updateReading);
  };
  window.addEventListener('scroll', scheduleReading, { passive: true });
  window.addEventListener('resize', scheduleReading);
  window.addEventListener('pageshow', scheduleReading);
  document.addEventListener('toggle', scheduleReading, true);
  updateReading();

  const animateTab = surface => {
    if (motion.matches || !surface) return;
    surface.classList.remove('tab-loading');
    void surface.offsetWidth;
    surface.classList.add('tab-loading');
  };
  document.querySelectorAll('.sp-tabs a, .sp-hub-tabs a, .sp-rail a').forEach(link => {
    link.addEventListener('click', () => animateTab(link.closest('nav, .sp-tabs')));
  });
  const arrive = () => {
    if (!motion.matches && !document.body.classList.contains('home')) {
      document.getElementById('main').classList.add('page-arrival');
    }
  };
  if ('onpagereveal' in window) {
    window.addEventListener('pagereveal', event => {
      if (!event.viewTransition) arrive();
    }, { once: true });
  } else {
    arrive();
  }

  const animateAnchor = () => {
    if (motion.matches) return;
    let id;
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return;
    }
    const section = document.getElementById(id);
    const target = section?.querySelector('h2') ?? section;
    if (!target) return;
    target.classList.add('anchor-arrival');
    target.addEventListener('animationend', () => target.classList.remove('anchor-arrival'), { once: true });
  };
  window.addEventListener('hashchange', animateAnchor);

  if (!motion.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({isIntersecting, target}) => {
        if (!isIntersecting) return;
        if (target.getBoundingClientRect().top > 40) target.classList.add('is-in');
        observer.unobserve(target);
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(node => observer.observe(node));
  }

  /* ---------- CAA lab ---------- */
  const S = (inner) => `<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

  const CATS = [
    { id: 'nec', label: 'Necessidades', items: [
      { t: 'beber', i: S('<path d="M9 6h14l-2 20H11L9 6Z"/><path d="M8 6h16"/>') },
      { t: 'comer', i: S('<path d="M8 6v8a3 3 0 0 0 6 0V6M11 6v20"/><path d="M21 6c-3 3-3 9 0 11v9"/>') },
      { t: 'banheiro', i: S('<circle cx="16" cy="6" r="2.6"/><path d="M12 13h8l-1.5 7H13L11.5 13ZM13 20v6M19 20v6"/>') },
      { t: 'descansar', i: S('<path d="M6 20v6M26 20v6M6 22h20v-4a4 4 0 0 0-4-4h-6v6"/><circle cx="10" cy="17" r="2.6"/>') },
      { t: 'ajuda', i: S('<circle cx="16" cy="16" r="11"/><path d="M12.5 13a3.6 3.6 0 0 1 7 .8c0 2.4-3.5 2.8-3.5 5.2"/><path d="M16 23h.01"/>') },
      { t: 'dor', i: S('<path d="M16 27S5 20 5 12.5A6 6 0 0 1 16 9a6 6 0 0 1 11 3.5C27 20 16 27 16 27Z"/>') }
    ]},
    { id: 'emo', label: 'Emoções', items: [
      { t: 'feliz', i: S('<circle cx="16" cy="16" r="11"/><path d="M11.5 13h.01M20.5 13h.01M11 19c2.8 2.6 7.2 2.6 10 0"/>') },
      { t: 'triste', i: S('<circle cx="16" cy="16" r="11"/><path d="M11.5 12.5h.01M20.5 12.5h.01M11 21c2.8-2.6 7.2-2.6 10 0"/>') },
      { t: 'bravo', i: S('<circle cx="16" cy="16" r="11"/><path d="M10.5 11.5l3 1.5M21.5 11.5l-3 1.5M11.5 21.5h9"/>') },
      { t: 'cansado', i: S('<circle cx="16" cy="16" r="11"/><path d="M10.5 13.5h2.5M19 13.5h2.5M12 20h8"/>') },
      { t: 'medo', i: S('<circle cx="16" cy="16" r="11"/><path d="M11.5 12.5h.01M20.5 12.5h.01"/><path d="M12.5 19.5c1 1.6 6 1.6 7 0"/>') },
      { t: 'calmo', i: S('<circle cx="16" cy="16" r="11"/><path d="M11 14.5c.8-1 1.8-1 2.6 0M18.4 14.5c.8-1 1.8-1 2.6 0M12 19.5c2.4 1.4 5.6 1.4 8 0"/>') }
    ]},
    { id: 'ali', label: 'Alimentação', items: [
      { t: 'água', i: S('<path d="M16 4s8 9 8 14a8 8 0 0 1-16 0c0-5 8-14 8-14Z"/>') },
      { t: 'leite', i: S('<path d="M11 4h10v4l3 6v13H8V14l3-6V4Z"/><path d="M8 18h16"/>') },
      { t: 'fruta', i: S('<circle cx="16" cy="19" r="8"/><path d="M16 11c0-3 2-5 5-5 0 3-2 5-5 5Z"/><path d="M16 11V7"/>') },
      { t: 'pão', i: S('<path d="M6 21c-1-6 2-12 10-12s11 6 10 12H6Z"/><path d="M11 13v5M16 12v6M21 13v5"/>') },
      { t: 'sopa', i: S('<path d="M5 15h22a11 11 0 0 1-22 0Z"/><path d="M9 11c0-2 2-2 2-4M15 11c0-2 2-2 2-4M21 11c0-2 2-2 2-4"/>') },
      { t: 'doce', i: S('<path d="M16 6c3 0 4 2 6 3s4 2 4 5v8H6v-8c0-3 2-4 4-5s3-3 6-3Z"/><path d="M16 6V3"/>') }
    ]},
    { id: 'pes', label: 'Pessoas', items: [
      { t: 'eu', i: S('<circle cx="16" cy="11" r="5"/><path d="M6 27c1-6 5-9 10-9s9 3 10 9"/>') },
      { t: 'mamãe', i: S('<circle cx="12" cy="9" r="4"/><path d="M4 27c1-6 4-9 8-9s7 3 8 9Z"/><circle cx="22" cy="13" r="3"/><path d="M17 27c.5-4 2.5-7 5-7s4.5 3 5 7Z"/>') },
      { t: 'papai', i: S('<circle cx="16" cy="8" r="4.5"/><path d="M7 27c1-7 4-10 9-10s8 3 9 10Z"/><path d="M11 13c1.5 1.4 8.5 1.4 10 0"/>') },
      { t: 'vovó', i: S('<circle cx="16" cy="10" r="5"/><path d="M6 27c1-6 5-9 10-9s9 3 10 9"/><path d="M12.5 9.5h.01M19.5 9.5h.01M13.5 12.5c1.5 1 3.5 1 5 0"/><path d="M9 8c1-3 5-5 7-5s6 2 7 5"/>') },
      { t: 'amigo', i: S('<circle cx="11" cy="10" r="4"/><path d="M3 27c1-6 4-9 8-9s7 3 8 9Z"/><circle cx="22" cy="11" r="4"/><path d="M18 18c4 0 7 3 8 9h-9"/>') },
      { t: 'professora', i: S('<circle cx="13" cy="9" r="4"/><path d="M5 25c1-6 4-8 8-8s7 2 8 8"/><path d="M18 8l9 4-9 4v-3.5h-3"/>') }
    ]},
    { id: 'aco', label: 'Ações', items: [
      { t: 'quero', i: S('<path d="M16 27S5 20 5 12.5A6 6 0 0 1 16 9a6 6 0 0 1 11 3.5C27 20 16 27 16 27Z"/><path d="M11 16l3 3 6-6"/>') },
      { t: 'mais', i: S('<circle cx="16" cy="16" r="11"/><path d="M16 10v12M10 16h12"/>') },
      { t: 'parar', i: S('<circle cx="16" cy="16" r="11"/><rect x="11.5" y="11.5" width="9" height="9" rx="1.5"/>') },
      { t: 'ir', i: S('<path d="M6 27V13l10-7 10 7v14Z"/><path d="M13 27v-8h6v8"/><path d="M22 4h6v6"/>') },
      { t: 'brincar', i: S('<circle cx="10" cy="10" r="3.5"/><path d="M10 13.5V22a5 5 0 0 0 10 0v-3"/><circle cx="23" cy="14" r="3.5"/><path d="M19 27l2-2"/>') },
      { t: 'dormir', i: S('<path d="M25 19a10 10 0 1 1-11-13 8 8 0 0 0 11 13Z"/><path d="M20 5h4l-4 4h4M26 11h3l-3 3h3"/>') }
    ]}
  ];

  const demo = document.getElementById('caa-demo');
  if (demo) {
    const words = ['eu', 'quero', 'água', 'comer', 'ajuda', 'feliz'];
    const output = demo.querySelector('output');
    const phrase = [];
    const clear = demo.querySelector('.demo-clear');
    const renderPhrase = () => {
      output.textContent = phrase.join(' · ') || 'Toque nas palavras para começar.';
      clear.disabled = !phrase.length;
    };
    for (const word of words) {
      const pictogram = CATS.flatMap(category => category.items).find(item => item.t === word);
      const button = document.createElement('button');
      button.type = 'button';
      if (pictogram) button.innerHTML = pictogram.i;
      button.append(word);
      button.addEventListener('click', () => {
        phrase.push(word);
        renderPhrase();
      });
      demo.querySelector('.demo-tiles').append(button);
    }
    clear.addEventListener('click', () => {
      phrase.length = 0;
      renderPhrase();
    });
    renderPhrase();
    document.getElementById('caa-preview-static').hidden = true;
    demo.hidden = false;
  }

  const board = document.getElementById('board');
  if (board) {
    const tabsEl = document.getElementById('tabs');
    const gridEl = document.getElementById('picts');
    const tokensEl = document.getElementById('tokens');
    const hintEl = document.getElementById('hint');
    const speakBtn = document.getElementById('speak');
    const speechStatus = document.getElementById('speech-status');
    let currentSpeech;
    const showSpeech = (playing, message = '') => {
      speakBtn.classList.toggle('is-speaking', playing);
      speakBtn.querySelector('span').textContent = playing ? 'Parar' : 'Ouvir';
      speechStatus.textContent = message;
    };
    const stopSpeech = () => {
      if (!currentSpeech) return;
      currentSpeech = undefined;
      window.speechSynthesis.cancel();
      showSpeech(false);
    };
    const clearBtn = document.getElementById('clear');
    const contrastBtn = document.getElementById('contrast');
    const volEl = document.getElementById('vol');

    let tokens = [];
    let current = 0;

    const renderTabs = () => {
      tabsEl.innerHTML = '';
      CATS.forEach((c, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('role', 'tab');
        b.id = `tab-${c.id}`;
        b.setAttribute('aria-selected', String(idx === current));
        b.setAttribute('aria-controls', 'picts');
        b.tabIndex = idx === current ? 0 : -1;
        b.textContent = c.label;
        b.addEventListener('click', () => selectTab(idx));
        b.addEventListener('keydown', e => {
          const n = CATS.length;
          const map = { ArrowRight: (idx + 1) % n, ArrowLeft: (idx - 1 + n) % n, Home: 0, End: n - 1 };
          if (map[e.key] !== undefined) {
            e.preventDefault();
            selectTab(map[e.key]);
            tabsEl.children[map[e.key]]?.focus();
          }
        });
        tabsEl.appendChild(b);
      });
    };

    const selectTab = idx => {
      if (idx === current) return;
      current = idx;
      animateTab(gridEl);
      [...tabsEl.children].forEach((b, i) => {
        b.setAttribute('aria-selected', String(i === idx));
        b.tabIndex = i === idx ? 0 : -1;
      });
      renderGrid();
    };

    const renderGrid = () => {
      gridEl.dataset.category = CATS[current].id;
      gridEl.setAttribute('aria-labelledby', `tab-${CATS[current].id}`);
      gridEl.innerHTML = '';
      CATS[current].items.forEach(item => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'pict';
        b.innerHTML = `${item.i}<span>${item.t}</span>`;
        b.setAttribute('aria-label', `Adicionar “${item.t}” à frase`);
        b.addEventListener('click', () => {
          addToken(item.t);
          b.classList.remove('pict--flash');
          void b.offsetWidth;
          b.classList.add('pict--flash');
        });
        gridEl.appendChild(b);
      });
    };

    const renderTokens = () => {
      speakBtn.disabled = !tokens.length || !('speechSynthesis' in window);
      clearBtn.disabled = !tokens.length;
      tokensEl.innerHTML = '';
      if (!tokens.length) {
        tokensEl.appendChild(hintEl);
        return;
      }
      tokens.forEach((t, i) => {
        const chip = document.createElement('span');
        chip.className = 'token';
        chip.innerHTML = `<span></span>`;
        chip.firstChild.textContent = t;
        const x = document.createElement('button');
        x.type = 'button';
        x.setAttribute('aria-label', `Remover “${t}”`);
        x.innerHTML = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1 1l8 8M9 1L1 9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
        x.addEventListener('click', () => { stopSpeech(); tokens.splice(i, 1); renderTokens(); });
        chip.appendChild(x);
        tokensEl.appendChild(chip);
      });
    };

    const addToken = t => {
      if (!currentSpeech) showSpeech(false);
      tokens.push(t);
      renderTokens();
      tokensEl.lastElementChild?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };

    clearBtn.addEventListener('click', () => {
      tokens = [];
      renderTokens();
      stopSpeech();
      showSpeech(false);
    });

    const speak = () => {
      if (!tokens.length || !('speechSynthesis' in window)) return;
      if (currentSpeech) {
        stopSpeech();
        return;
      }
      const synth = window.speechSynthesis;
      const u = new SpeechSynthesisUtterance(tokens.join(' '));
      currentSpeech = u;
      showSpeech(true, 'Preparando leitura…');
      u.onstart = () => {
        if (currentSpeech === u) showSpeech(true, 'Lendo a frase…');
      };
      u.onend = u.onerror = event => {
        if (currentSpeech !== u) return;
        currentSpeech = undefined;
        showSpeech(false, event.type === 'error' ? 'A voz está indisponível neste dispositivo.' : 'Leitura concluída.');
      };
      u.lang = 'pt-BR';
      u.volume = Number(volEl.value);
      u.rate = 0.9;
      const voice = synth.getVoices().find(v => /pt[-_]BR/i.test(v.lang));
      if (voice) u.voice = voice;
      synth.speak(u);
    };
    speakBtn.addEventListener('click', speak);

    contrastBtn.addEventListener('click', () => {
      const on = contrastBtn.getAttribute('aria-pressed') !== 'true';
      contrastBtn.setAttribute('aria-pressed', String(on));
      board.classList.toggle('hc', on);
    });

    renderTabs();
    renderGrid();
    renderTokens();
  }


  /* ---------- preview banner ---------- */
  const bar = document.getElementById('previewbar');
  document.getElementById('previewbar-x')?.addEventListener('click', () => {
    document.documentElement.classList.remove('has-banner');
    bar?.remove();
  });


  /* ---------- navegacao interna: scrollspy das abas/trilha ---------- */
  const tabStrips = document.querySelectorAll('.sp-tabs__in, .sp-hub-tabs__in');
  tabStrips.forEach(strip => {
    const parent = strip.parentElement;
    const update = () => {
      const remaining = strip.scrollWidth - strip.clientWidth - strip.scrollLeft;
      parent.classList.toggle('tabs-more', remaining > 5);
    };
    strip.addEventListener('scroll', update, { passive: true });
    new ResizeObserver(update).observe(strip);
    document.fonts?.ready.then(update);
    update();
  });

  const spyLinks = document.querySelectorAll('.sp-rail a[href^="#"], .sp-tabs a[href^="#"], .sp-hub-tabs a[href^="#"], .privacy-index a[href^="#"]');
  if (spyLinks.length) {
    const spyIds = [...new Set([...spyLinks].map(a => a.getAttribute('href').slice(1)))];
    const spySecs = spyIds.map(id => document.getElementById(id)).filter(Boolean);
    if (spySecs.length) {
      let activeId;
      const setSpy = (id) => {
        if (id === activeId) return;
        activeId = id;
        spyLinks.forEach(a => {
          const on = a.getAttribute('href') === '#' + id;
          a.classList.toggle('is-active', on);
          if (on) {
            a.setAttribute('aria-current', 'location');
            const box = a.closest('.sp-tabs__in, .sp-hub-tabs__in');
            if (box && box.scrollWidth > box.clientWidth + 4) {
              const r = a.getBoundingClientRect(), b = box.getBoundingClientRect();
              const target = box.scrollLeft + (r.left - b.left) - (b.width - r.width) / 2;
              if (Math.abs(target - box.scrollLeft) > 8) box.scrollTo({ left: target, behavior: motion.matches ? 'auto' : 'smooth' });
            }
          } else {
            a.removeAttribute('aria-current');
          }
        });
      };
      let spyTick = false;
      const spyRun = () => {
        spyTick = false;
        const probe = Math.max(158, window.innerHeight * 0.3);
        let current = spySecs[0].id, best = -Infinity;
        spySecs.forEach(sec => {
          const t = sec.getBoundingClientRect().top;
          if (t - probe <= 0 && t > best) { best = t; current = sec.id; }
        });
        setSpy(current);
      };
      spyRun();
      window.addEventListener('hashchange', spyRun);
      window.addEventListener('scroll', () => {
        if (!spyTick) { spyTick = true; requestAnimationFrame(spyRun); }
      }, { passive: true });
      window.addEventListener('resize', spyRun);
    }
  }

})();
