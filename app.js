/* WE ARE THE WEATHER · An independent, privacy-first interactive field guide.
   No framework, database, analytics, cookies, or runtime API keys. */
(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(pointer: fine)');
  const KEYS = { plan: 'weather_action_plan_v1', notes: 'weather_field_notes_v1' };

  const safeStorage = {
    read(key) {
      try { return JSON.parse(window.localStorage.getItem(key) || 'null'); }
      catch (_) { return null; }
    },
    write(key, data) {
      try { window.localStorage.setItem(key, JSON.stringify(data)); return true; }
      catch (_) { return false; }
    }
  };

  function initNavigation() {
    const header = $('#site-header');
    const toggle = $('#menu-toggle');
    const mobile = $('#mobile-nav');
    const progress = $('#progress-bar');
    let scheduled = false;
    const scrollUpdate = () => {
      scheduled = false;
      const y = window.scrollY || window.pageYOffset || 0;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      header.classList.toggle('scrolled', y > 32);
      progress.style.width = `${Math.min(100, Math.max(0, y / max * 100)).toFixed(2)}%`;
    };
    window.addEventListener('scroll', () => {
      if (!scheduled) { scheduled = true; window.requestAnimationFrame(scrollUpdate); }
    }, { passive: true });
    window.addEventListener('resize', () => {
      if (!scheduled) { scheduled = true; window.requestAnimationFrame(scrollUpdate); }
    }, { passive: true });
    scrollUpdate();

    const setMenu = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      mobile.hidden = !open;
      header.classList.toggle('menu-open', open);
      if (open) mobile.querySelector('a')?.focus();
      else if (document.activeElement && mobile.contains(document.activeElement)) toggle.focus();
    };
    toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
    $$('#mobile-nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !mobile.hidden) setMenu(false); });
    window.addEventListener('resize', debounce(() => { if (window.innerWidth > 900 && !mobile.hidden) setMenu(false); }, 120));
  }

  function debounce(fn, delay) {
    let handle;
    return (...args) => { window.clearTimeout(handle); handle = window.setTimeout(() => fn(...args), delay); };
  }

  function initStreet() {
    const slider = $('#scene-range');
    const wrap = $('#scene-wrapper');
    if (!slider || !wrap) return;
    const refresh = () => wrap.style.setProperty('--split', `${Number(slider.value)}%`);
    slider.addEventListener('input', refresh);
    refresh();

    const details = Object.freeze({
      trees: 'Trees create shade and help cool outdoor spaces. Local councils and schools can prioritise tree canopy where people walk, learn and wait.',
      water: 'Rain gardens and permeable planting areas can help manage stormwater while supporting greener streets. The best designs respond to local conditions.',
      movement: 'Safe paths for walking, cycling and public transport can give communities practical alternatives to some car trips. Better street design supports healthier travel.'
    });
    const output = $('#detail-copy');
    $$('.detail-item').forEach((button) => button.addEventListener('click', () => {
      const key = button.dataset.detail;
      if (!Object.hasOwn(details, key)) return;
      $$('.detail-item').forEach((b) => { b.classList.remove('is-selected'); b.setAttribute('aria-pressed', 'false'); });
      button.classList.add('is-selected');
      button.setAttribute('aria-pressed', 'true');
      output.textContent = details[key]; // textContent prevents interpreted markup.
    }));
  }

  const MISSIONS = Object.freeze({
    school: {
      number: '01', kicker: 'YOUR FIRST MOVE / SCHOOL', title: 'MAP THE HOT SPOTS.',
      description: 'Walk your school grounds with permission and record where shade is missing at lunch. Use your observations to ask staff about a practical shade or tree-canopy improvement.',
      time: 'START THIS WEEK', impact: 'LOCAL ADAPTATION', plan: 'Map hot spots around school and share one shade proposal.'
    },
    street: {
      number: '02', kicker: 'YOUR FIRST MOVE / STREET', title: 'NOTICE THE GAPS.',
      description: 'On a familiar route, notice where there is little shade, nowhere to refill water, or an unsafe walking connection. Ask your council how local street improvements are planned.',
      time: 'ONE AFTERNOON', impact: 'COMMUNITY VOICE', plan: 'Identify a street improvement and ask the council about it.'
    },
    online: {
      number: '03', kicker: 'YOUR FIRST MOVE / ONLINE', title: 'SHARE THE EVIDENCE.',
      description: 'Find a clear, trustworthy climate fact from the Bureau of Meteorology or the IPCC. Create a short post that links to the source and invites a useful question rather than an argument.',
      time: '20 MINUTES', impact: 'DIGITAL ADVOCACY', plan: 'Publish one sourced climate fact with a useful question.'
    }
  });

  function initMissions() {
    const tabs = $$('.console-tab');
    const add = $('#add-mission');
    const panel = $('#mission-panel');
    const items = $('#plan-items');
    const count = $('#plan-count');
    const feedback = $('#plan-feedback');
    let current = 'school';
    const stored = safeStorage.read(KEYS.plan);
    let plan = Array.isArray(stored)
      ? [...new Set(stored.filter((id) => typeof id === 'string' && Object.hasOwn(MISSIONS, id)))].slice(0, 3)
      : [];

    function updateMission() {
      const mission = MISSIONS[current];
      $('#mission-number').textContent = mission.number;
      $('#mission-kicker').textContent = mission.kicker;
      $('#mission-title').textContent = mission.title;
      $('#mission-description').textContent = mission.description;
      $('#mission-time').textContent = mission.time;
      $('#mission-impact').textContent = mission.impact;
      const included = plan.includes(current);
      add.disabled = included || plan.length >= 3;
      add.firstChild.textContent = included ? 'ADDED TO MY PLAN ' : plan.length >= 3 ? 'PLAN FULL ' : 'ADD TO MY PLAN ';
      tabs.forEach((tab) => {
        const active = tab.dataset.category === current;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
        tab.classList.toggle('is-active', active);
        if (active) panel.setAttribute('aria-labelledby', tab.id);
      });
    }

    function renderPlan() {
      items.replaceChildren();
      if (!plan.length) {
        const empty = document.createElement('li');
        empty.className = 'plan-empty';
        empty.textContent = 'No actions yet. Choose your first move above.';
        items.append(empty);
      }
      plan.forEach((key, index) => {
        const li = document.createElement('li');
        const num = document.createElement('span');
        num.className = 'plan-item-num';
        num.textContent = `ACTION 0${index + 1}`;
        const title = document.createElement('strong');
        title.className = 'plan-item-name';
        title.textContent = MISSIONS[key].plan;
        const footer = document.createElement('div');
        footer.className = 'plan-item-footer';
        const tag = document.createElement('span');
        tag.className = 'plan-item-num';
        tag.textContent = key.toUpperCase();
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.textContent = 'Remove';
        remove.setAttribute('aria-label', `Remove ${MISSIONS[key].plan}`);
        remove.addEventListener('click', () => {
          plan = plan.filter((entry) => entry !== key);
          saveAndRender();
          feedback.textContent = 'Action removed.';
        });
        footer.append(tag, remove); li.append(num, title, footer); items.append(li);
      });
      count.textContent = String(plan.length).padStart(2, '0');
      updateMission();
    }
    function saveAndRender() {
      safeStorage.write(KEYS.plan, plan);
      renderPlan();
    }
    function selectCategory(key, focus = false) {
      if (!Object.hasOwn(MISSIONS, key)) return;
      current = key;
      updateMission();
      feedback.textContent = '';
      if (focus) tabs.find((tab) => tab.dataset.category === key)?.focus();
    }
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => selectCategory(tab.dataset.category));
      tab.addEventListener('keydown', (e) => {
        if (['ArrowRight','ArrowLeft','Home','End'].includes(e.key)) {
          e.preventDefault();
          const nextIndex = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1
            : (index + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
          selectCategory(tabs[nextIndex].dataset.category, true);
        }
      });
    });
    add.addEventListener('click', () => {
      if (plan.includes(current) || plan.length >= 3) return;
      plan.push(current);
      saveAndRender();
      feedback.textContent = 'Added. Keep going — you can choose up to three actions.';
    });
    $('#clear-plan').addEventListener('click', () => {
      if (!plan.length) { feedback.textContent = 'Your plan is already clear.'; return; }
      plan = []; saveAndRender(); feedback.textContent = 'Plan cleared on this device.';
    });
    $('#copy-plan').addEventListener('click', async () => {
      if (!plan.length) { feedback.textContent = 'Add at least one action before copying.'; return; }
      const text = 'MY CLIMATE ACTION PLAN — WE ARE THE WEATHER\n' + plan.map((key, i) => `${i + 1}. ${MISSIONS[key].plan}`).join('\n') + '\nLearn more: https://www.bom.gov.au/climate/current/annual/aus/2025/';
      try {
        if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(text);
        feedback.textContent = 'Copied! Your plan is ready to share.';
      } catch (_) {
        feedback.textContent = 'Copy unavailable in this browser. Your plan is saved and displayed above.';
      }
    });
    renderPlan();
  }

  const QUIZ = Object.freeze([
    { question: '“Climate change only affects polar regions and distant places.”', correct: false,
      explanation: 'False. Australia is already warming, and climate change affects heat, rainfall, oceans and ecosystems here too. Source: Bureau of Meteorology.' },
    { question: '“Street trees can help reduce heat exposure in built-up areas.”', correct: true,
      explanation: 'True. Shade and vegetation can help cool streets. Local design, tree health and site conditions still matter. Source: CRC for Water Sensitive Cities.' },
    { question: '“If individuals recycle, governments and businesses do not need to act.”', correct: false,
      explanation: 'False. Individual choices matter, but wider transport, energy, land-use and policy changes are also essential. Source: IPCC AR6 Synthesis Report.' }
  ]);
  function initQuiz() {
    const question = $('#quiz-question');
    const options = $$('#quiz-options button');
    const answer = $('#quiz-answer');
    const next = $('#quiz-next');
    const label = $('#quiz-progress-label');
    const fill = $('#quiz-progress-fill');
    let index = 0, score = 0, answered = false;
    function render() {
      answered = false;
      if (index < QUIZ.length) {
        const item = QUIZ[index];
        question.textContent = item.question;
        label.textContent = `QUESTION ${String(index + 1).padStart(2, '0')} / 03`;
        fill.style.width = `${(index + 1) / QUIZ.length * 100}%`;
        options.forEach((button) => { button.disabled = false; button.classList.remove('is-selected'); button.hidden = false; });
        answer.textContent = ''; next.hidden = true;
      } else {
        question.textContent = `YOU GOT ${score} OUT OF 3.`;
        label.textContent = 'REALITY CHECK / COMPLETE'; fill.style.width = '100%';
        options.forEach((button) => { button.hidden = true; });
        answer.textContent = 'The point is not perfection. The point is checking the evidence before you share it.';
        next.firstChild.textContent = 'TRY AGAIN '; next.hidden = false;
      }
    }
    options.forEach((button) => button.addEventListener('click', () => {
      if (answered || index >= QUIZ.length) return;
      answered = true;
      const picked = button.dataset.answer === 'true';
      const correct = picked === QUIZ[index].correct;
      if (correct) score += 1;
      button.classList.add('is-selected');
      options.forEach((b) => { b.disabled = true; });
      answer.textContent = `${correct ? 'CORRECT. ' : 'NOT QUITE. '}${QUIZ[index].explanation}`;
      next.firstChild.textContent = index === QUIZ.length - 1 ? 'SEE MY RESULT ' : 'NEXT CLAIM ';
      next.hidden = false;
    }));
    next.addEventListener('click', () => {
      if (index === QUIZ.length) { index = 0; score = 0; } else index++;
      render();
    });
    render();
  }

  function initNotes() {
    const form = $('#note-form');
    const field = $('#note-input');
    const list = $('#note-list');
    const feedback = $('#note-feedback');
    const count = $('#char-count');
    const saved = safeStorage.read(KEYS.notes);
    let notes = Array.isArray(saved) ? saved.filter((note) =>
      note && typeof note.id === 'string' && typeof note.body === 'string' && note.body.length <= 220
    ).slice(0, 8) : [];
    function render() {
      list.replaceChildren();
      $('#note-total').textContent = `${String(notes.length).padStart(2, '0')} ${notes.length === 1 ? 'ENTRY' : 'ENTRIES'}`;
      if (!notes.length) {
        const empty = document.createElement('p');
        empty.className = 'notes-empty';
        empty.textContent = 'Your board is empty. Start with one sentence.';
        list.append(empty);
        return;
      }
      notes.forEach((note) => {
        const card = document.createElement('article');
        card.className = 'saved-note';
        const p = document.createElement('p');
        p.textContent = note.body; // NEVER parse visitor content as HTML.
        const bottom = document.createElement('div');
        bottom.className = 'saved-note-bottom';
        const when = document.createElement('span');
        when.textContent = 'PERSONAL FIELD NOTE';
        const remove = document.createElement('button');
        remove.type = 'button'; remove.textContent = 'Delete';
        remove.setAttribute('aria-label', 'Delete note');
        remove.addEventListener('click', () => {
          notes = notes.filter((entry) => entry.id !== note.id);
          safeStorage.write(KEYS.notes, notes);
          render(); feedback.textContent = 'Note deleted from this browser.';
        });
        bottom.append(when, remove); card.append(p, bottom); list.append(card);
      });
    }
    field.addEventListener('input', () => { count.textContent = `${field.value.length} / 220`; feedback.textContent = ''; });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const body = field.value.replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
      if (!body) { feedback.textContent = 'Write a short note first.'; field.focus(); return; }
      if (body.length > 220) { feedback.textContent = 'Keep your note under 220 characters.'; return; }
      if (notes.length >= 8) { feedback.textContent = 'Your board holds eight notes. Delete one to add another.'; return; }
      const id = (window.crypto && typeof window.crypto.randomUUID === 'function')
        ? window.crypto.randomUUID() : `local-${Date.now()}-${Math.round(Math.random() * 1e6)}`;
      notes.unshift({ id, body });
      const wrote = safeStorage.write(KEYS.notes, notes);
      field.value = ''; count.textContent = '0 / 220';
      render();
      feedback.textContent = wrote ? 'Pinned. Your note stays in this browser.' : 'Note added for this session. Browser storage is unavailable.';
    });
    render();
  }

  function initAudio() {
    const button = $('#audio-toggle');
    const text = $('#audio-text');
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      button.disabled = true;
      text.textContent = 'AUDIO NOT SUPPORTED';
      button.title = 'Read the manifesto text above';
      return;
    }
    const synthesizer = window.speechSynthesis;
    let playing = false;
    let currentUtterance = null;
    function reset() {
      playing = false; currentUtterance = null;
      button.setAttribute('aria-pressed', 'false');
      button.classList.remove('is-playing');
      text.textContent = 'LISTEN TO THE MANIFESTO';
    }
    button.addEventListener('click', () => {
      try {
        if (playing) { synthesizer.cancel(); reset(); return; }
        synthesizer.cancel();
        currentUtterance = new window.SpeechSynthesisUtterance(
          'You don’t need to be an expert. You need to start somewhere. Ask better questions. Bring a friend. Make the next good decision easier for the people around you. The future is local — and the next move is yours.'
        );
        currentUtterance.lang = 'en-AU';
        currentUtterance.rate = .91;
        currentUtterance.pitch = 1;
        const voices = synthesizer.getVoices();
        currentUtterance.voice = voices.find((voice) => voice.lang === 'en-AU') || voices.find((voice) => voice.lang.startsWith('en-')) || null;
        currentUtterance.onend = reset;
        currentUtterance.onerror = reset;
        synthesizer.speak(currentUtterance);
        playing = true;
        button.classList.add('is-playing');
        button.setAttribute('aria-pressed', 'true');
        text.textContent = 'STOP AUDIO';
      } catch (_) { reset(); text.textContent = 'AUDIO UNAVAILABLE'; }
    });
    window.addEventListener('pagehide', () => { try { synthesizer.cancel(); } catch (_) { /* harmless */ } });
  }

  function initReveals() {
    const entries = $$('.reveal');
    if (!entries.length || reduceMotion.matches || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((observations) => {
      observations.forEach((observation) => {
        if (observation.isIntersecting) {
          observation.target.classList.add('is-in-view');
          observer.unobserve(observation.target);
        }
      });
    }, { threshold: .12, rootMargin: '0px 0px -20px 0px' });
    document.documentElement.classList.add('motion-enabled');
    entries.forEach((element) => observer.observe(element));
  }

  function initMagneticHover() {
    if (!finePointer.matches || reduceMotion.matches) return;
    $$('.magnetic').forEach((element) => {
      let raf = null, dx = 0, dy = 0;
      function move(e) {
        const b = element.getBoundingClientRect();
        dx = (e.clientX - (b.left + b.width / 2)) * .15;
        dy = (e.clientY - (b.top + b.height / 2)) * .15;
        if (!raf) raf = window.requestAnimationFrame(() => {
          element.style.transform = `translate3d(${dx.toFixed(2)}px,${dy.toFixed(2)}px,0)`;
          raf = null;
        });
      }
      element.addEventListener('pointermove', move, { passive: true });
      element.addEventListener('pointerleave', () => {
        if (raf) window.cancelAnimationFrame(raf);
        raf = null;
        element.style.transform = '';
      });
    });
  }

  // Optional runtime enhancements from the exact upstream projects GSAP and Lenis.
  // Core site requires neither, and remains fully functional when CDN access fails.
  function loadScript(url, onLoad) {
    try {
      const script = document.createElement('script');
      script.src = url;
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.onload = () => { try { onLoad(); } catch (err) { console.warn('Enhancement unavailable:', err); } };
      script.onerror = () => script.remove();
      document.head.append(script);
    } catch (err) { console.warn('Enhancement blocked:', err); }
  }
  function initOptionalEnhancements() {
    if (reduceMotion.matches || !finePointer.matches) return;
    loadScript('https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js', () => {
      if (!window.gsap || window.scrollY > 400) return;
      try {
        window.gsap.fromTo('.hero-title-line', { y: 35, opacity: .55 },
          { y: 0, opacity: 1, duration: 1.15, ease: 'expo.out', stagger: .12, clearProps: 'transform,opacity' });
        window.gsap.fromTo('.hero-visual', { rotate: -4, opacity: .45 },
          { rotate: 0, opacity: 1, duration: 1.6, ease: 'power3.out', clearProps: 'transform,opacity' });
      } catch (err) { console.warn('GSAP fallback active:', err); }
    });
    loadScript('https://cdn.jsdelivr.net/npm/lenis@1.3.27/dist/lenis.min.js', () => {
      if (!window.Lenis) return;
      try {
        const lenis = new window.Lenis({ duration: 1.05, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), anchors: true, smoothWheel: true });
        let frame = 0;
        const tick = (time) => { lenis.raf(time); frame = window.requestAnimationFrame(tick); };
        frame = window.requestAnimationFrame(tick);
        document.addEventListener('visibilitychange', () => { if (document.hidden) lenis.stop(); else lenis.start(); });
        reduceMotion.addEventListener('change', (event) => { if (event.matches) { lenis.destroy(); window.cancelAnimationFrame(frame); } }, { once: true });
      } catch (err) { console.warn('Lenis fallback active:', err); }
    });
  }

  function boot() {
    try { initNavigation(); } catch (err) { console.error('Navigation initialization:', err); }
    try { initStreet(); } catch (err) { console.error('Street initialization:', err); }
    try { initMissions(); } catch (err) { console.error('Action planner initialization:', err); }
    try { initQuiz(); } catch (err) { console.error('Reality check initialization:', err); }
    try { initNotes(); } catch (err) { console.error('Field notes initialization:', err); }
    try { initAudio(); } catch (err) { console.error('Audio initialization:', err); }
    try { initReveals(); initMagneticHover(); } catch (err) { console.warn('Motion fallback:', err); }
    // The external projects are non-critical. Native HTML and CSS are the baseline.
    if ('requestIdleCallback' in window) window.requestIdleCallback(initOptionalEnhancements, { timeout: 1700 });
    else window.setTimeout(initOptionalEnhancements, 400);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
