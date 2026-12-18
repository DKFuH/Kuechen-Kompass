(() => {
  'use strict';

  const mounted = new WeakMap();

  function mount(root, config = {}) {
    const appRoot = typeof root === 'string' ? document.querySelector(root) : root;
    if (!(appRoot instanceof Element)) throw new TypeError('KuechenStilfinder.mount requires a root element.');
    if (mounted.has(appRoot)) return mounted.get(appRoot);

    const settings = Object.freeze({
      submitUrl: String(config.submitUrl || 'api/submit.php'),
      progressSaveUrl: String(config.progressSaveUrl || 'api/stilfinder_progress.php'),
      csrfToken: String(config.csrfToken || ''),
      assetBase: new URL(String(config.assetBase || './'), document.baseURI).href,
      source: String(config.source || 'kuechen-kompass'),
      campaign: config.campaign && typeof config.campaign === 'object' ? config.campaign : null,
      visitorId: String(config.visitorId || ''),
      initialState: config.initialState && typeof config.initialState === 'object' ? config.initialState : null,
      styleLinks: normalizeStyleLinks(config.styleLinks),
      appointmentUrl: normalizeSitePath(config.appointmentUrl)
    });
    const byId = id => appRoot.querySelector(`#${id}`);

  const sections = [
    { id: 'inspiration', label: 'Wohngefühl' },
    { id: 'style', label: 'Stil' },
    { id: 'materials', label: 'Material' },
    { id: 'space', label: 'Raum' },
    { id: 'everyday', label: 'Alltag' },
    { id: 'technik', label: 'Technik' },
    { id: 'framework', label: 'Rahmen' },
    { id: 'result', label: 'Ergebnis' }
  ];

  const questions = [
    {
      id: 'feeling', section: 'inspiration', title: 'Wie soll sich deine neue Küche anfühlen?',
      help: 'Wähle spontan. Mehrere Antworten sind möglich.', multiple: true, required: true,
      options: [
        option('calm', 'Ruhig und klar', 'Weniger Reize, harmonische Flächen', '#c6beb0', { japandi: 3, minimal: 2 }),
        option('warm', 'Warm und wohnlich', 'Holz, Textur und weiche Kontraste', '#a77d5b', { natural: 3, japandi: 1, classic: 1 }),
        option('bold', 'Markant und charaktervoll', 'Kontraste und starke Materialien', '#56504c', { urban: 3, minimal: 1 }),
        option('elegant', 'Elegant und zeitlos', 'Ruhige Wertigkeit ohne Modedruck', '#b3a48f', { classic: 3, minimal: 1 }),
        option('playful', 'Farbenfroh und persönlich', 'Mut zu Farbe, Mustern und Lieblingsstücken', '#d9775a', { dopamine: 3, natural: 1 })
      ]
    },
    {
      id: 'visual_language', section: 'style', title: 'Welche Formensprache zieht dich an?',
      help: 'Denk noch nicht darüber nach, was praktisch ist – wähle nur, was dir gefällt.', multiple: false, required: true,
      options: [
        option('flat', 'Geradlinig', 'Flächenbündig, reduziert, präzise', '#c9c4ba', { minimal: 3, urban: 1 }),
        option('soft', 'Weich und natürlich', 'Rundungen, Holz und sanfte Übergänge', '#b89976', { natural: 3, japandi: 2, dopamine: 1 }),
        option('framed', 'Rahmen und Details', 'Klassische Gliederung modern interpretiert', '#d6c7b1', { classic: 3, natural: 1 }),
        option('architectural', 'Architektonisch', 'Monolithisch, dunkel und konsequent', '#4f4b48', { urban: 3, minimal: 1 })
      ]
    },
    {
      id: 'palette', section: 'style', title: 'In welcher Farbwelt fühlst du dich zu Hause?',
      help: 'Du kannst zwei Farbwelten kombinieren.', multiple: true, max: 2, required: true,
      options: [
        option('sand', 'Sand und Greige', 'Warm, ruhig und wandelbar', '#c9b79f', { japandi: 3, natural: 2, minimal: 1 }),
        option('light', 'Hell und klar', 'Cremeweiß bis helles Grau', '#e6e2d8', { minimal: 3, japandi: 1 }),
        option('earth', 'Erdig und satt', 'Ton, Olive und warmes Braun', '#89715d', { natural: 3, classic: 1 }),
        option('dark', 'Dunkel und kontrastreich', 'Graphit, Schwarz und Rauchglas', '#4a4846', { urban: 3, classic: 1 }),
        option('colorful', 'Farbig und mutig', 'Petrol, Koralle, Senf – kräftig kombiniert', '#2f6b6a', { dopamine: 3 })
      ]
    },
    {
      id: 'materials', section: 'materials', title: 'Welche Materialien möchtest du täglich berühren?',
      help: 'Bis zu drei Favoriten auswählen.', multiple: true, max: 3, required: true,
      options: [
        option('wood', 'Echtes Holzgefühl', 'Lebendige Maserung und Wärme', 'repeating-linear-gradient(95deg,#967152 0 9px,#815f46 10px 17px)', { natural: 3, japandi: 2 }),
        option('stone', 'Stein und Mineralik', 'Ruhig, massiv und dauerhaft', 'linear-gradient(145deg,#c8c2b8,#8f8b85)', { japandi: 3, minimal: 2, urban: 1 }),
        option('lacquer', 'Samtmatte Flächen', 'Weiche Haptik, homogene Farbe', '#8e887f', { minimal: 3, dopamine: 2, classic: 1 }),
        option('metal', 'Metallische Akzente', 'Dunkler Stahl, Messing oder Bronze', 'linear-gradient(135deg,#9a8465,#4f4942)', { urban: 3, classic: 1 }),
        option('glass', 'Glas und Transparenz', 'Leichtigkeit und inszenierte Details', 'linear-gradient(145deg,#bdc6c5,#6f7776)', { classic: 3, urban: 1 })
      ]
    },
    {
      id: 'handles', section: 'materials', title: 'Wie möchtest du Schränke öffnen?',
      help: 'Diese Entscheidung prägt die Wirkung stärker, als man zunächst denkt.', multiple: false, required: true,
      options: [
        option('handleless', 'Grifflos', 'Ruhige, durchgängige Flächen', '#b8ada0', { japandi: 3, minimal: 2 }),
        option('edge', 'Dezente Griffkante', 'Reduziert, aber direkt greifbar', '#8f8175', { minimal: 3, urban: 1 }),
        option('handle', 'Charaktervolle Griffe', 'Ein bewusstes Detail in der Fläche', '#716355', { classic: 3, natural: 2, dopamine: 1 })
      ]
    },
    {
      id: 'room_concept', section: 'space', title: 'Offene Wohnküche oder eigener Küchenraum?',
      help: 'Diese Entscheidung prägt Grundriss und Materialwahl stärker als jedes Detail.', multiple: false,
      options: [
        option('open', 'Offene Wohnküche', 'Küche, Ess- und Wohnbereich gehen ineinander über', '#c9a17c', {}),
        option('separate', 'Küche im separaten Raum', 'Ein eigener, klar abgegrenzter Raum', '#8c6a4f', {}),
        option('unsure', 'Noch offen', 'Abhängig von der weiteren Planung', '#e3d5c3', {})
      ]
    },
    {
      id: 'kitchen_shape', section: 'space', title: 'Welche Anordnung wünschst du dir im Moment am ehesten?',
      help: 'Es geht um deine aktuelle Wunschrichtung, nicht um eine fertige Grundrissentscheidung. Die passende Form wird später anhand des Raums geprüft.', multiple: false,
      options: [
        option('single_row', 'Einzeilige Küche', 'Eine durchgehende Zeile an einer Wand', '#c9a17c', {}),
        option('double_row', 'Zweizeilige Küche', 'Zwei parallele Zeilen mit Mittelgang', '#b9a48c', {}),
        option('u_shape', 'U-Form', 'Drei Seiten, viel Stauraum und Arbeitsfläche', '#a98a67', {}),
        option('l_shape', 'L-Form', 'Zwei Seiten im rechten Winkel', '#8c6a4f', {}),
        option('island', 'Insel als Mittelpunkt', 'Eine Insel oder Halbinsel soll die Planung prägen', '#d8c3a5', {}),
        option('unknown', 'Noch unsicher', 'Die Form soll sich aus der Planung ergeben', '#e3d5c3', {})
      ]
    },
    {
      id: 'household', section: 'everyday', title: 'Wer nutzt die Küche im Alltag?',
      help: 'Wähle die Personen aus, für die die Küche im Alltag wirklich funktionieren muss.', multiple: true,
      options: [
        option('solo', 'Meist eine Person', 'Klare persönliche Abläufe', '#c7b9a5', {}),
        option('couple', 'Gemeinsam zu zweit', 'Zwei Arbeitsbereiche mit Bewegungsfreiheit', '#b8a081', {}),
        option('family', 'Familie', 'Robust, zugänglich und stauraumstark', '#a98a67', {}),
        option('guests', 'Oft mit Gästen', 'Kommunikation und gemeinsames Zubereiten', '#836d5a', {})
      ]
    },
    {
      id: 'appliances', section: 'technik', title: 'Welche Elektrogeräte sind dir wichtig?',
      help: 'Wähle nur Geräte, die für deine Planung wirklich gesetzt oder besonders wichtig sind.', multiple: true,
      options: [
        option('oven', 'Heißluftbackofen', 'Gleichmäßige Hitze für Braten und Backen', '#c9a17c', {}),
        option('steamer', 'Dampfgarer', 'Schonendes Garen mit Feuchtigkeit', '#b9a48c', {}),
        option('hob', 'Kochfeld', 'Induktion, Ceran oder Gas nach Wahl', '#a98a67', {}),
        option('fridge', 'Kühlschrank', 'Einzelgerät für kompakte Grundrisse', '#8c6a4f', {}),
        option('fridge_freezer', 'Kühl-Gefrierkombination', 'Kühlen und Gefrieren in einem Gerät', '#d8c3a5', {}),
        option('dishwasher', 'Geschirrspüler', 'Vollintegriert oder teilintegriert', '#e3d5c3', {}),
        option('microwave', 'Mikrowelle', 'Kombigerät oder separate Einheit', '#c49a7a', {})
      ]
    },
    {
      id: 'lighting', section: 'technik', title: 'Welche Beleuchtung wünschst du dir?',
      help: 'Wähle die Lichtideen, die den Alltag oder die Atmosphäre deiner Küche wirklich verbessern würden.', multiple: true,
      options: [
        option('niche', 'Nischenbeleuchtung', 'Licht entlang der Arbeitsfläche', '#c9a17c', {}),
        option('cabinet_light', 'Vitrinenbeleuchtung', 'Effektlicht in Glasfronten', '#b9a48c', {}),
        option('drawer_light', 'Auszugsbeleuchtung', 'Geht beim Öffnen automatisch an', '#a98a67', {}),
        option('plinth_light', 'Sockelspotlights', 'Indirektes Licht am Boden der Küche', '#8c6a4f', {}),
        option('ceiling_spots', 'Deckenspots vorhanden', 'Bestehende Deckenbeleuchtung einplanen', '#e3d5c3', {})
      ]
    },
    {
      id: 'project_time', section: 'framework', title: 'Wann soll deine neue Küche Wirklichkeit werden?',
      help: 'Eine grobe Einordnung reicht.', multiple: false,
      options: [
        option('0_3', 'In den nächsten 3 Monaten', 'Das Projekt ist bereits konkret', '#876d59', {}),
        option('3_6', 'In 3 bis 6 Monaten', 'Genug Zeit für eine fundierte Planung', '#a68d75', {}),
        option('6_12', 'In 6 bis 12 Monaten', 'Orientierung und Vorbereitung stehen an', '#c0ad98', {}),
        option('ideas', 'Erst einmal inspirieren', 'Noch ohne festen Termin', '#d4cabd', {})
      ]
    },
    {
      id: 'budget', section: 'framework', title: 'Welches Küchenbudget möchtest du einplanen?',
      help: 'Gemeint ist der Rahmen für Küchenmöbel, Geräte, Arbeitsplatte und Montage. Bauliche Zusatzarbeiten werden später separat geklärt.', multiple: false,
      options: [
        option('under_15', 'Bis 15.000 €', 'Je nach Raum und Ausstattung nur mit klarer Priorisierung', '#d3c6b7', {}),
        option('15_25', '15.000 bis 25.000 €', 'Solide Ausstattung mit individuellen Akzenten', '#bea98f', {}),
        option('25_40', '25.000 bis 40.000 €', 'Hohe Individualität bei Material und Funktion', '#a28a71', {}),
        option('over_40', 'Über 40.000 €', 'Konsequentes Raum- und Materialkonzept', '#765f4d', {}),
        option('unknown', 'Noch nicht festgelegt', 'Der passende Rahmen soll sich aus der Planung ergeben', '#ded7cc', {})
      ]
    }
  ];

  function option(id, label, description, swatch, scores) {
    return { id, label, description, swatch, scores };
  }

  const styleCopy = {
    minimal: {
      label: 'Warm Minimal',
      description: 'Klare Linien, ruhige Flächen und eine warme Grundstimmung bilden deine ideale Küchenwelt.',
      image: 'assets/images/style-warm-minimal.webp',
      principles: ['wenige, durchgängige Frontlinien', 'warme Neutraltöne statt hartem Reinweiß', 'Licht und Funktion möglichst ruhig integrieren'],
      watchout: 'Zu viele Einzelmaterialien oder sichtbare Technik nehmen diesem Stil schnell seine Ruhe.'
    },
    natural: {
      label: 'Natürlich Wohnlich',
      description: 'Authentische Materialien und eine wohnliche Atmosphäre stehen bei dir im Mittelpunkt.',
      image: 'assets/images/style-natural-living.webp',
      principles: ['Holz oder Holzstruktur gezielt fühlbar einsetzen', 'matte, erdige Oberflächen kombinieren', 'Küche und Wohnraum über wiederkehrende Materialien verbinden'],
      watchout: 'Zu viele unterschiedliche Holzdekore wirken schnell unruhig – besser wenige Materialien konsequent wiederholen.'
    },
    japandi: {
      label: 'Soft Japandi',
      description: 'Reduktion, handwerkliche Details und natürliche Ruhe prägen deine persönliche Stilwelt.',
      image: 'assets/images/style-soft-japandi.webp',
      principles: ['helle Hölzer mit warmen Naturtönen verbinden', 'klare Flächen durch feine handwerkliche Details ergänzen', 'Stauraum geschlossen und visuell ruhig organisieren'],
      watchout: 'Der Stil lebt von Zurückhaltung. Dekoration und Kontraste sollten bewusst dosiert werden.'
    },
    urban: {
      label: 'Urban Architecture',
      description: 'Starke Materialien, klare Architektur und bewusste Kontraste geben deiner Küche Charakter.',
      image: 'assets/images/style-urban-architecture.webp',
      principles: ['dunkle oder mineralische Flächen klar gliedern', 'Metall und Glas als gezielte Akzente nutzen', 'Licht zur Betonung von Architektur statt nur zur Ausleuchtung einsetzen'],
      watchout: 'Große dunkle Flächen brauchen ausreichend Licht und warme Gegengewichte, damit der Raum nicht schwer wirkt.'
    },
    classic: {
      label: 'Modern Classic',
      description: 'Zeitlose Eleganz trifft bei dir auf feine Details und moderne Funktion.',
      image: 'assets/images/style-modern-classic.webp',
      principles: ['klassische Details mit ruhigen modernen Flächen verbinden', 'Griffe, Glas und Metall als wiederkehrende Akzente einsetzen', 'Farben eher zeitlos als trendgetrieben wählen'],
      watchout: 'Zu viele dekorative Details können die moderne Wirkung überlagern – ein klares Grundraster hält den Stil zeitgemäß.'
    },
    // Seit 2026-11-15 (Entscheidung Daniel): sechstes Profil, Bild aus der Dopamine-Stilseite.
    dopamine: {
      label: 'Dopamine Style',
      description: 'Kräftige Farben, besondere Formen und persönliche Lieblingsstücke dürfen bei dir zusammenspielen – geplant statt zufällig.',
      image: 'assets/images/style-dopamine.webp',
      principles: ['die Hauptfarbe aus dem ableiten, was dir dauerhaft gefällt', 'dauerhafte Flächen ruhig halten, Farbe über Insel, Leuchten und Akzente setzen', 'wiederkehrende Farbtöne und ein durchgehender Boden verbinden mehrere Farben'],
      watchout: 'Je mehr Farben und Muster sichtbar sind, desto wichtiger werden freie Arbeitsflächen und geschlossener Stauraum – sonst wirkt der Raum schnell unruhig.'
    }
  };
  const styleQuestionIds = ['feeling', 'visual_language', 'palette', 'materials', 'handles'];
  const planningSectionIds = ['space', 'everyday', 'technik', 'framework'];

  const state = {
    started: false,
    current: 0,
    answers: {},
    details: {},
    skipped: [],
    submitted: false,
    deliveryPending: false,
    visitorId: '',
    source: 'kuechen-kompass',
    campaign: {},
    resultUnlocked: false,
    planningFinished: false,
    pendingResult: null,
    gateEmail: '',
    marketingRequested: false,
    pdfPartial: false,
    pdfResent: false,
    serviceArea: '',
    callbackRequested: false,
    choiceMade: false
  };

  state.visitorId = /^[A-Za-z0-9._:-]{8,128}$/.test(String(settings.visitorId || '')) ? String(settings.visitorId) : '';
  state.source = /^[A-Za-z0-9._:-]{1,80}$/.test(String(settings.source || '')) ? String(settings.source) : 'kuechen-kompass';
  state.campaign = normalizeCampaign(settings.campaign || campaignFromLocation());
  if (settings.initialState) applyInitialState(settings.initialState);

  function applyInitialState(raw) {
    const validQuestionIds = new Set(questions.map(q => q.id));
    const answers = {};
    if (raw.answers && typeof raw.answers === 'object') {
      Object.entries(raw.answers).forEach(([id, values]) => {
        if (!validQuestionIds.has(id) || !Array.isArray(values)) return;
        answers[id] = values.filter(v => typeof v === 'string').slice(0, 20);
      });
    }
    const details = raw.details && typeof raw.details === 'object' ? raw.details : {};
    const skipped = Array.isArray(raw.skipped) ? raw.skipped.filter(id => validQuestionIds.has(id)) : [];
    const resumeIndex = questions.findIndex(q => q.id === raw.current_step);
    state.answers = answers;
    state.details = details;
    state.skipped = skipped;
    state.started = true;
    state.resultUnlocked = true;
    state.current = resumeIndex >= 0 ? resumeIndex : 0;
    state.planningFinished = state.current === questions.length - 1 || planningComplete();
  }

  const views = [...appRoot.querySelectorAll('[data-view]')];
  const journey = byId('journey');
  const answersEl = byId('answers');
  const nextButton = byId('nextButton');
  const selectionMessage = byId('selectionMessage');
  let autoAdvanceTimer = null;
  let completedProgressSyncInFlight = false;
  let completedProgressSynced = false;
  const reportedEmbedEvents = new Set();
  const csrfField = byId('leadForm')?.elements?.csrf_token;
  if (csrfField && settings.csrfToken) csrfField.value = settings.csrfToken;
  window.addEventListener('kuechen-kompass:set-context', event => {
    const visitorId = String(event.detail?.visitor_id || '').trim();
    if (/^[A-Za-z0-9._:-]{8,128}$/.test(visitorId)) state.visitorId = visitorId;
  });

  bind();
  renderJourney();
  showView(state.started ? (state.submitted ? 'success' : 'quiz') : 'intro');
  if (state.submitted) renderSuccess(state.deliveryPending);
  if (state.started && !state.submitted) {
    // Fortsetzungslink: Das Gate ist mit der gespeicherten E-Mail bestanden. Steht der Stand noch beim
    // Gate (letzte Bildfrage, alle Bildfragen beantwortet), direkt das Zwischenergebnis zeigen statt
    // die letzte Bildfrage erneut; in den Projektfragen geht es an der gespeicherten Frage weiter.
    if (settings.initialState && (profileComplete() || resumedAtGate())) showResult();
    else renderQuestion();
  }
  // Startbildschirm: erste Frage erst nach dem Seitenaufbau vorladen, um LCP nicht zu bremsen.
  if (!state.started) {
    if (document.readyState === 'complete') preloadQuestionImages(0);
    else window.addEventListener('load', () => preloadQuestionImages(0), { once: true });
  }
  reportEmbedEvent('view');

  function bind() {
    window.KuechenKompassImages?.bindElement?.(appRoot.querySelector('.intro-visual img'));
    byId('startButton').addEventListener('click', start);
    byId('changeBudgetButton')?.addEventListener('click', changeBudget);
    if ('IntersectionObserver' in window) {
      const consultBar = byId('consultBar');
      new IntersectionObserver(entries => {
        entries.forEach(entry => consultBar.classList.toggle('is-form-visible', entry.isIntersecting));
      }, { threshold: 0.15 }).observe(byId('intentCard'));
    }
    byId('restartButton').addEventListener('click', restart);
    byId('backButtonTop').addEventListener('click', back);
    byId('skipButton').addEventListener('click', skip);
    nextButton.addEventListener('click', next);
    byId('continuePlanningButton').addEventListener('click', continuePlanning);
    byId('openContactButton').addEventListener('click', previewConsult);
    byId('consultJumpButton').addEventListener('click', jumpToConsultationForm);
    byId('successResultButton').addEventListener('click', showResult);
    byId('leadForm').addEventListener('submit', submitLead);
    /* Termin-Knopf neben der Anfrage (Entscheidung Daniel 2026-12-16): gleich groß, eigener Weg
       in den Kalender; die Anfrage mit Rückruf bleibt unverändert. */
    const consultAppointment = byId('consultAppointment');
    if (settings.appointmentUrl) {
      consultAppointment.href = appointmentLink();
      consultAppointment.classList.remove('hidden');
      consultAppointment.addEventListener('click', () => {
        handOverProfileToAppointment();
        reportEmbedEvent('step', { tool_id: 'stilfinder', step: 'consult_appointment_click' }, 'step_consult_appointment_click');
      });
    }
    byId('leadForm').elements.name.addEventListener('focus', () => reportEmbedEvent('contact_open'));
    byId('gateContinueButton').addEventListener('click', chooseContinue);
    byId('gateRevealButton').addEventListener('click', chooseReveal);
    byId('saveDialogClose').addEventListener('click', () => byId('saveDialog').close());
    byId('saveDialogContinue').addEventListener('click', () => byId('saveDialog').close());
    byId('saveDialog').addEventListener('close', restoreSaveOffer);
    window.addEventListener('kuechen-kompass:open-save', openSaveDialog);
    // Im Ergebnis steht das PDF-Angebot fest aufgeklappt (Daniel 18.12.): die Zeile ist dort Überschrift, kein Schalter.
    byId('saveOffer').querySelector('summary').addEventListener('click', event => {
      if (byId('saveOffer').parentElement === byId('saveOfferResultSlot')) event.preventDefault();
    });
    byId('saveOffer').addEventListener('toggle', event => {
      // Nur das Aufklappen am Auswahl-Bildschirm ist eine Besucherhandlung; im Ergebnis öffnet das Skript.
      if (!event.currentTarget.open || byId('saveDialog').open) return;
      if (event.currentTarget.parentElement !== byId('saveOfferGateSlot')) return;
      reportEmbedEvent('step', { tool_id: 'stilfinder', step: 'save_offer_open' }, 'step_save_offer_open');
    });
    const gateForm = byId('hardGateForm');
    gateForm.addEventListener('submit', submitHardGate);
    /* Gate funnel micro-steps: each fires once per session so Matomo shows where visitors stop. */
    gateForm.elements.email.addEventListener('focus', () => {
      reportEmbedEvent('step', { tool_id: 'stilfinder', step: 'result_gate_email_focus' }, 'step_result_gate_email_focus');
    });
    /* Hinweise verschwinden, sobald das Feld passt. */
    gateForm.elements.email.addEventListener('input', event => {
      const email = event.currentTarget;
      if (!email.classList.contains('is-invalid') || !email.value.trim() || !email.validity.valid) return;
      setGateHint(email, 'hardGateEmailHint', '');
      byId('hardGateError').textContent = '';
    });
    /* Das Häkchen für die Tipp-Mails ist freiwillig (Variante A, Daniel 2026-12-16); gemessen wird nur, wer es setzt. */
    gateForm.elements.marketing_consent.addEventListener('change', event => {
      if (!event.currentTarget.checked) return;
      reportEmbedEvent('step', { tool_id: 'stilfinder', step: 'result_gate_consent_checked' }, 'step_result_gate_consent_checked');
    });
    byId('profileResendButton').addEventListener('click', resendCompleteProfile);
  }

  function normalizeSitePath(value) {
    const path = typeof value === 'string' ? value.trim() : '';
    return /^\/(?!\/)[A-Za-z0-9._~\/-]*$/.test(path) ? path : '';
  }

  /* Links come from the embedding page; only same-site paths are accepted. */
  function normalizeStyleLinks(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value).map(([styleId, links]) => [
      styleId,
      (Array.isArray(links) ? links : []).filter(link => link
        && typeof link.href === 'string' && /^\/(?!\/)[A-Za-z0-9._~\/-]*$/.test(link.href)
        && typeof link.label === 'string' && link.label.trim() !== ''
      ).slice(0, 4).map(link => ({ href: link.href, label: link.label.trim().slice(0, 120) }))
    ]));
  }

  function normalizeCampaign(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    const allowed = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id'];
    const campaign = Object.fromEntries(allowed.flatMap(key => {
      const entry = String(value[key] || '').normalize('NFC').trim();
      if (entry === '' || entry.length > 80 || /[\r\n\0]/.test(entry)) return [];
      return [[key, entry]];
    }));
    // Meta click ID for server-side conversion reporting; URL-safe only.
    const fbclid = String(value.fbclid || '').trim();
    if (/^[A-Za-z0-9_-]{8,500}$/.test(fbclid)) campaign.fbclid = fbclid;
    return campaign;
  }

  function campaignFromLocation() {
    const query = new URLSearchParams(window.location.search);
    return normalizeCampaign(Object.fromEntries(
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id', 'fbclid']
        .filter(key => query.has(key))
        .map(key => [key, query.get(key)])
    ));
  }

  function reportEmbedEvent(name, properties = {}, dedupeKey = name) {
    const allowed = new Set(['view', 'start', 'style_result', 'project_questions_start', 'contact_open', 'lead', 'step', 'progress_save']);
    if (!allowed.has(name) || reportedEmbedEvents.has(dedupeKey)) return;
    reportedEmbedEvents.add(dedupeKey);
    window.dispatchEvent(new CustomEvent('kuechen-kompass:event', {
      detail: { name, properties }
    }));
  }

  function assetUrl(path) {
    return new URL(String(path || ''), settings.assetBase).href;
  }

  function scrollToModule() {
    appRoot.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function start() {
    state.started = true;
    state.current = 0;
    save();
    reportEmbedEvent('start');
    showView('quiz');
    renderQuestion();
  }

  function restart() {
    if (!confirm('Möchtest du alle bisherigen Antworten löschen und neu beginnen?')) return;
    cancelAutoAdvance();
    Object.assign(state, { started: false, current: 0, answers: {}, details: {}, skipped: [], submitted: false, deliveryPending: false, resultUnlocked: false, planningFinished: false, pendingResult: null, gateEmail: '', marketingRequested: false, pdfPartial: false, pdfResent: false, serviceArea: '', choiceMade: false });
    byId('saveOfferGateSlot').appendChild(byId('saveOffer'));
    announceSaveState();
    renderJourney();
    showView('intro');
  }

  function renderQuestion(focusOptionId = '') {
    const q = questions[state.current];
    if (!q) return showResult();
    if (state.current === questions.length - 1) state.planningFinished = true;
    reportEmbedEvent('step', { tool_id: 'stilfinder', step: q.id, step_index: state.current }, 'step_' + q.id);
    showView('quiz');
    byId('sectionLabel').textContent = sectionLabel(q.section);
    byId('questionCounter').textContent = `${state.current + 1} von ${questions.length}`;
    byId('questionTitle').textContent = q.title;
    const multipleHint = byId('multipleHint');
    multipleHint.hidden = !q.multiple;
    if (q.multiple) {
      multipleHint.textContent = q.max ? `Mehrfachauswahl möglich · bis zu ${q.max}` : 'Mehrfachauswahl möglich';
    }
    byId('questionHelp').textContent = q.help || '';
    selectionMessage.textContent = '';
    selectionMessage.classList.remove('is-confirm');
    answersEl.replaceChildren();
    answersEl.className = q.type === 'text' ? 'text-grid' : 'answer-grid';
    if (q.type === 'text') {
      renderTextField(q);
    } else {
      const selected = state.answers[q.id] || [];
      q.options.forEach(opt => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `answer-card${selected.includes(opt.id) ? ' is-selected' : ''}`;
        button.dataset.optionId = opt.id;
        button.setAttribute('aria-pressed', selected.includes(opt.id) ? 'true' : 'false');
        button.innerHTML = `<span class="answer-swatch"></span><strong>${escapeHtml(opt.label)}</strong><small>${escapeHtml(opt.description)}</small>`;
        const swatch = button.querySelector('.answer-swatch');
        const image = optionImage(q.id, opt.id);
        swatch.style.setProperty('--swatch', opt.swatch);
        if (image && window.KuechenKompassImages) {
          button.classList.add('has-image');
          window.KuechenKompassImages.load(image).then(loadedUrl => {
            if (button.isConnected) swatch.style.setProperty('--swatch', `url("${loadedUrl}") center / cover`);
          }).catch(() => { /* Keep the question-specific colour fallback visible. */ });
        } else if (image) {
          button.classList.add('has-image');
          swatch.style.setProperty('--swatch', `url("${image}") center / cover`);
        }
        button.addEventListener('click', () => choose(q, opt.id));
        answersEl.appendChild(button);
      });
    }
    byId('backButtonTop').disabled = state.current === 0;
    byId('skipButton').hidden = Boolean(q.required);
    updateNext(q);
    renderJourney();
    if (focusOptionId) {
      answersEl.querySelector(`[data-option-id="${CSS.escape(focusOptionId)}"]`)?.focus();
    } else {
      scrollToModule();
      byId('questionTitle').focus({ preventScroll: true });
    }
    preloadQuestionImages(state.current + 1);
  }

  // Lädt die Kachelbilder einer kommenden Frage im Leerlauf vor, damit sie beim
  // Weiterklicken bereits im Cache liegen. Ein Fehlschlag hier ist folgenlos:
  // renderQuestion() lädt dann regulär mit Wiederholungen nach.
  function preloadQuestionImages(index) {
    const q = questions[index];
    const loader = window.KuechenKompassImages;
    if (!q || !Array.isArray(q.options) || !loader) return;
    const schedule = window.requestIdleCallback
      ? callback => window.requestIdleCallback(callback, { timeout: 1500 })
      : callback => window.setTimeout(callback, 200);
    schedule(() => {
      q.options.forEach(opt => {
        const url = optionImage(q.id, opt.id);
        if (url && !url.startsWith('data:')) loader.load(url, { attempts: 1 }).catch(() => {});
      });
    });
  }

  function renderTextField(q) {
    const wrap = document.createElement('label');
    wrap.className = 'text-field';
    const caption = document.createElement('span');
    caption.textContent = 'Besondere Wünsche (optional)';
    const textarea = document.createElement('textarea');
    textarea.rows = 4;
    textarea.placeholder = q.placeholder || '';
    textarea.value = state.details[q.id] || '';
    textarea.addEventListener('input', () => updateText(q, textarea.value));
    wrap.appendChild(caption);
    wrap.appendChild(textarea);
    answersEl.appendChild(wrap);
  }

  function updateText(q, value) {
    state.details[q.id] = value;
    state.answers[q.id] = value.trim() ? ['filled'] : [];
    state.skipped = state.skipped.filter(id => id !== q.id);
    save();
  }

  function choose(q, optionId) {
    cancelAutoAdvance();
    let selected = state.answers[q.id] || [];
    if (q.multiple) {
      if (selected.includes(optionId)) {
        selected = selected.filter(id => id !== optionId);
      } else if (q.id === 'appliances' && ['fridge', 'fridge_freezer'].includes(optionId)) {
        selected = selected.filter(id => !['fridge', 'fridge_freezer'].includes(id));
        selected = [...selected, optionId];
      } else if (q.max && selected.length >= q.max) {
        selectionMessage.classList.remove('is-confirm');
        selectionMessage.textContent = `Du kannst höchstens ${q.max} Antworten auswählen. Entferne zuerst eine Auswahl.`;
        return;
      } else {
        selected = [...selected, optionId];
      }
      state.answers[q.id] = selected;
      state.skipped = state.skipped.filter(id => id !== q.id);
      save();
      renderQuestion(optionId);
    } else {
      selected = [optionId];
      state.answers[q.id] = selected;
      state.skipped = state.skipped.filter(id => id !== q.id);
      save();
      renderQuestion(optionId);
      scheduleAutoAdvance(q, optionId);
    }
  }

  function scheduleAutoAdvance(q, optionId) {
    const opt = q.options.find(item => item.id === optionId);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    selectionMessage.classList.add('is-confirm');
    selectionMessage.textContent = `${opt ? opt.label + ' ausgewählt. ' : ''}Weiter zur nächsten Frage.`;
    autoAdvanceTimer = window.setTimeout(() => {
      autoAdvanceTimer = null;
      next();
    }, reducedMotion ? 150 : 420);
  }

  function cancelAutoAdvance() {
    if (autoAdvanceTimer) {
      window.clearTimeout(autoAdvanceTimer);
      autoAdvanceTimer = null;
    }
  }

  function updateNext(q) {
    const hasAnswer = (state.answers[q.id] || []).length > 0;
    const isSingleSelect = !q.multiple && q.type !== 'text';
    nextButton.hidden = isSingleSelect;
    nextButton.disabled = Boolean(q.required && !hasAnswer);
    const count = (state.answers[q.id] || []).length;
    nextButton.textContent = state.current === questions.length - 1
      ? 'Ergebnis aktualisieren'
      : q.multiple && count ? `Weiter · ${count} gewählt` : 'Weiter';
    /* Einzelauswahl-Pflichtfragen springen automatisch weiter; eine leere Leiste würde nur Platz kosten. */
    const skipButton = byId('skipButton');
    skipButton.parentElement.hidden = nextButton.hidden && skipButton.hidden;
  }

  function next() {
    const currentQuestion = questions[state.current];
    const nextQuestion = questions[state.current + 1];
    if (currentQuestion?.section === 'materials' && nextQuestion?.section === 'space') {
      save();
      return showResult();
    }
    if (state.current >= questions.length - 1) {
      save();
      return showResult();
    }
    state.current += 1;
    save();
    renderQuestion();
  }

  function back() {
    cancelAutoAdvance();
    if (state.current <= 0) return;
    state.current -= 1;
    save();
    renderQuestion();
  }

  function skip() {
    cancelAutoAdvance();
    const q = questions[state.current];
    if (!state.skipped.includes(q.id)) state.skipped.push(q.id);
    next();
  }

  function continuePlanning() {
    cancelAutoAdvance();
    /* Resume at the first open project question instead of restarting the section. */
    const planning = questions.filter(q => planningSectionIds.includes(q.section));
    const open = planning.find(q => !q.optional && !(state.answers[q.id] || []).length && !state.skipped.includes(q.id));
    state.current = questions.indexOf(open || planning[0]);
    save();
    reportEmbedEvent('step', { tool_id: 'stilfinder', step: 'preview_continue' }, 'step_preview_continue');
    reportEmbedEvent('project_questions_start');
    renderQuestion();
  }

  function showResult() {
    cancelAutoAdvance();
    const result = calculateResult();
    state.pendingResult = result;
    renderJourney('result');
    showView('result');
    if (gateRequired()) {
      showHardGate();
      return;
    }
    reportEmbedEvent('style_result', { result: result.primary });
    reportEmbedEvent('step', { tool_id: 'stilfinder', step: 'result_preview' }, 'step_result_preview');
    scrollToModule();
    revealResult(result);
  }

  function resumedAtGate() {
    const lastStyleIndex = questions.findIndex(q => q.id === styleQuestionIds[styleQuestionIds.length - 1]);
    return state.current <= lastStyleIndex
      && styleQuestionIds.every(id => (state.answers[id] || []).length > 0);
  }

  /* Auswahl statt Sperre (Entscheidung Daniel 2026-12-16): Nach den fünf Bildfragen wählt der Besucher,
     ob er weitermacht oder seinen Stil sofort sieht. Die E-Mail ist nur noch ein freiwilliges Angebot
     (zwischenspeichern + Tipp-Mails). Ohne Speicher-Endpunkt entfällt die Auswahl. */
  function gateRequired() {
    return Boolean(settings.progressSaveUrl) && !state.resultUnlocked && !state.choiceMade;
  }

  function showHardGate() {
    byId('resultContent').classList.add('hidden');
    byId('saveOfferGateSlot').appendChild(byId('saveOffer'));
    // Unscharfes Stilbild als Vorschau: zeigt, dass das Ergebnis fertig ist, ohne es zu verraten.
    const teaser = byId('hardGateTeaser');
    const pending = state.pendingResult;
    if (teaser && pending && styleCopy[pending.primary]) {
      const teaserUrl = assetUrl(styleCopy[pending.primary].image);
      if (window.KuechenKompassImages) {
        window.KuechenKompassImages.load(teaserUrl).then(url => { teaser.style.backgroundImage = `url("${url}")`; }).catch(() => {});
      } else {
        teaser.style.backgroundImage = `url("${teaserUrl}")`;
      }
    }
    byId('hardGate').classList.remove('hidden');
    byId('hardGateError').textContent = '';
    reportEmbedEvent('step', { tool_id: 'stilfinder', step: 'result_gate_shown' }, 'step_result_gate_shown');
    scrollToModule();
  }

  /* Mitlaufender Speichern-Knopf in der Fokusleiste (stilfinder-focus.js): erst nach der Auswahl,
     weil dann der Stil feststeht, und nur bis gespeichert ist. */
  function saveAvailable() {
    return Boolean(settings.progressSaveUrl) && !state.resultUnlocked && state.choiceMade && !state.submitted;
  }

  function announceSaveState() {
    window.dispatchEvent(new CustomEvent('kuechen-kompass:save-state', { detail: { available: saveAvailable() } }));
  }

  function openSaveDialog() {
    const dialog = byId('saveDialog');
    if (!saveAvailable() || dialog.open) return;
    byId('saveOfferDialogSlot').appendChild(byId('saveOffer'));
    byId('saveOffer').open = true;
    byId('saveOfferDialogSlot').classList.remove('hidden');
    byId('saveDialogDone').classList.add('hidden');
    byId('hardGateError').textContent = '';
    if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
    reportEmbedEvent('step', { tool_id: 'stilfinder', step: 'save_sticky_open' }, 'step_save_sticky_open');
    byId('hardGateEmail').focus();
  }

  /* Nach dem Schließen gehört das Formular wieder an seinen Platz im Ergebnis (oder unsichtbar an die Auswahl). */
  function restoreSaveOffer() {
    byId('saveOffer').open = false;
    const resultVisible = !appRoot.querySelector('[data-view="result"]').classList.contains('hidden')
      && !byId('resultContent').classList.contains('hidden');
    if (resultVisible) renderProfileSave();
    else byId('saveOfferGateSlot').appendChild(byId('saveOffer'));
  }

  function chooseContinue() {
    state.choiceMade = true;
    announceSaveState();
    byId('hardGate').classList.add('hidden');
    reportEmbedEvent('step', { tool_id: 'stilfinder', step: 'gate_choice_continue' }, 'step_gate_choice_continue');
    showView('quiz');
    continuePlanning();
    scrollToModule();
  }

  function chooseReveal() {
    state.choiceMade = true;
    announceSaveState();
    byId('hardGate').classList.add('hidden');
    reportEmbedEvent('step', { tool_id: 'stilfinder', step: 'gate_choice_reveal' }, 'step_gate_choice_reveal');
    showResult();
  }

  /* Eigene, sichtbare Hinweise statt Browser-Fehlerblase: Im Instagram-/Facebook-
     Browser erscheint die Blase oft nicht, dann wirkte der Knopf wie ohne Funktion. */
  function setGateHint(field, hintId, message, highlight) {
    const hint = byId(hintId);
    if (hint) hint.textContent = message;
    (highlight || field).classList.toggle('is-invalid', Boolean(message));
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  function validateHardGate(form) {
    const email = form.elements.email;
    email.value = email.value.trim();
    const emailMessage = !email.value
      ? 'Bitte trag hier deine E-Mail-Adresse ein.'
      : !email.validity.valid
        ? 'Bitte prüf deine E-Mail-Adresse, zum Beispiel name@beispiel.de.'
        : '';
    setGateHint(email, 'hardGateEmailHint', emailMessage);
    if (!emailMessage) {
      byId('hardGateError').textContent = '';
      return '';
    }
    byId('hardGateError').textContent = 'Fast geschafft: Trag oben deine E-Mail-Adresse ein, dann schicken wir dir das PDF.';
    email.scrollIntoView({ block: 'center', behavior: 'smooth' });
    email.focus({ preventScroll: true });
    return 'email';
  }

  /* Stilprofil als PDF (Variante A, Daniel 2026-12-16): Der Server baut das PDF aus den Antworten und
     schickt es sofort; die Tipp-Mails starten nur mit Häkchen und erst nach dem DOI. */
  async function requestProfilePdf(email, marketingConsent, csrfToken, website) {
    const result = state.pendingResult || calculateResult();
    const response = await fetch(settings.progressSaveUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({
        csrf_token: csrfToken,
        website,
        email,
        consent: true,
        marketing_consent: marketingConsent,
        current_step: questions[state.current]?.id || '',
        answers: state.answers,
        details: state.details,
        skipped: state.skipped,
        result_primary: result.primary,
        source: state.source,
        campaign: state.campaign,
        visitor_id: state.visitorId
      })
    });
    const body = await response.json().catch(() => ({ ok: false }));
    return { ok: response.ok && body.ok && body.pdf === 'sent', body, result };
  }

  function pdfSentText(withDoi = true) {
    const address = state.gateEmail ? ` an ${state.gateEmail}` : '';
    const doi = withDoi && state.marketingRequested
      ? ' Für die Tipp-Mails kommt zusätzlich eine Bestätigungsmail. Die Tipps starten erst, wenn du dort bestätigst.'
      : '';
    return `Ist unterwegs: Dein Stilprofil kommt in den nächsten Minuten als PDF${address}. Falls nicht, schau bitte im Spam-Ordner nach.${doi}`;
  }

  async function resendCompleteProfile() {
    const button = byId('profileResendButton');
    const error = byId('profileResendError');
    error.textContent = '';
    button.disabled = true;
    try {
      const form = byId('hardGateForm');
      const { ok, body } = await requestProfilePdf(state.gateEmail, false, form.elements.csrf_token.value, '');
      if (ok) {
        state.pdfPartial = false;
        state.pdfResent = true;
        reportEmbedEvent('step', { tool_id: 'stilfinder', step: 'pdf_resend_complete' }, 'step_pdf_resend_complete');
        renderProfileSave();
      } else {
        error.textContent = body && body.message ? body.message : 'Das PDF konnte gerade nicht verschickt werden. Bitte versuch es in ein paar Minuten noch einmal.';
      }
    } catch (e) {
      error.textContent = 'Das PDF konnte gerade nicht verschickt werden. Bitte versuch es in ein paar Minuten noch einmal.';
    } finally {
      button.disabled = false;
    }
  }

  async function submitHardGate(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const error = byId('hardGateError');
    error.textContent = '';
    reportEmbedEvent('step', { tool_id: 'stilfinder', step: 'result_gate_submit' }, 'step_result_gate_submit');
    const missing = validateHardGate(form);
    if (missing) {
      reportEmbedEvent('step', { tool_id: 'stilfinder', step: `result_gate_invalid_${missing}` }, `step_result_gate_invalid_${missing}`);
      return;
    }
    if (form.elements.website.value) return;
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    const email = form.elements.email.value;
    const marketingConsent = Boolean(form.elements.marketing_consent.checked);
    try {
      const { ok, body, result } = await requestProfilePdf(email, marketingConsent, form.elements.csrf_token.value, form.elements.website.value);
      if (ok) {
        const fromDialog = byId('saveDialog').open;
        state.resultUnlocked = true;
        state.choiceMade = true;
        state.gateEmail = email;
        state.marketingRequested = marketingConsent;
        state.pdfPartial = !profileComplete();
        announceSaveState();
        reportEmbedEvent('step', { tool_id: 'stilfinder', step: 'result_gate_passed' }, 'step_result_gate_passed');
        if (marketingConsent) reportEmbedEvent('step', { tool_id: 'stilfinder', step: 'mailserie_optin' }, 'step_mailserie_optin');
        reportEmbedEvent('progress_save', { result: result.primary, event_id: body.request_id });
        if (fromDialog) {
          // Aus der Leiste angefordert: Bestätigung im Fenster, der Besucher bleibt, wo er war.
          byId('saveOfferDialogSlot').classList.add('hidden');
          byId('saveDialogDoneText').textContent = pdfSentText();
          byId('saveDialogDone').classList.remove('hidden');
          byId('saveDialogContinue').focus();
          if (!byId('resultContent').classList.contains('hidden')) revealResult(result);
        } else {
          byId('saveOffer').open = false;
          byId('hardGate').classList.add('hidden');
          revealResult(result);
          scrollToModule();
        }
      } else {
        error.textContent = body && body.message ? body.message : 'Das PDF konnte gerade nicht verschickt werden. Bitte versuch es in ein paar Minuten noch einmal.';
        reportEmbedEvent('step', { tool_id: 'stilfinder', step: 'result_save_failed' }, 'step_result_save_failed');
      }
    } catch (e) {
      error.textContent = 'Das PDF konnte gerade nicht verschickt werden. Bitte versuch es in ein paar Minuten noch einmal.';
      reportEmbedEvent('step', { tool_id: 'stilfinder', step: 'result_save_failed' }, 'step_result_save_failed');
    } finally {
      submit.disabled = false;
    }
  }

  /* Before the project questions the result is a teaser with one way forward; the full profile is the reward for finishing. */
  function revealResult(result) {
    const full = profileComplete();
    const content = byId('resultContent');
    content.classList.remove('hidden');
    content.classList.toggle('is-preview', !full);
    byId('resultFull').classList.toggle('hidden', !full);
    byId('resultEyebrow').textContent = full ? 'Dein vollständiges Stilprofil' : 'Deine erste Stilrichtung';
    byId('resultTitle').textContent = result.title;
    byId('resultDescription').textContent = result.description;
    byId('profileProgress').textContent = `${completion()}%`;
    byId('resultInsight').textContent = insight(result);
    const resultImage = byId('resultImage');
    const resultImageUrl = assetUrl(styleCopy[result.primary].image);
    resultImage.dataset.imageUrl = resultImageUrl;
    resultImage.style.backgroundImage = '';
    if (window.KuechenKompassImages) {
      window.KuechenKompassImages.load(resultImageUrl).then(loadedUrl => {
        if (resultImage.dataset.imageUrl === resultImageUrl) {
          resultImage.style.backgroundImage = `url("${loadedUrl}")`;
        }
      }).catch(() => { /* The result panel keeps its neutral background. */ });
    } else {
      resultImage.style.backgroundImage = `url("${resultImageUrl}")`;
    }
    resultImage.setAttribute('aria-label', `Beispielküche für den Stil ${result.title}`);
    renderDecision();
    renderBars(result);
    renderStyleGuidance(result);
    renderMoodboard();
    renderPlanningSummary();
    renderProfileSave();
  }

  /* Ohne PDF-Anforderung zeigt das Ergebnis das Angebot „Stilprofil als PDF per E-Mail“ (derselbe
     Formularknoten wie an der Auswahl, damit es nur ein Formular gibt). Danach nur die Bestätigung;
     wer das PDF vor den Projektfragen angefordert hat, kann das vollständige Profil nachfordern.
     Beim Fortsetzungslink (resultUnlocked ohne gateEmail) ist die Adresse schon bekannt. */
  function renderProfileSave() {
    const offer = Boolean(settings.progressSaveUrl) && !state.resultUnlocked;
    const confirmed = state.resultUnlocked && Boolean(state.gateEmail);
    const resend = confirmed && state.pdfPartial && profileComplete();
    if (offer) {
      byId('saveOfferResultSlot').appendChild(byId('saveOffer'));
      byId('saveOffer').open = true;
    }
    byId('saveOfferResultSlot').classList.toggle('hidden', !offer);
    byId('profileSaveDone').classList.toggle('hidden', !confirmed);
    byId('profileSaveSuccess').textContent = resend
      ? 'Dein Profil ist jetzt vollständig. Das PDF, das du vorhin bekommen hast, zeigt noch nur deinen Stil.'
      : confirmed ? pdfSentText(!state.pdfResent) : '';
    byId('profileResendButton').classList.toggle('hidden', !resend);
    byId('profileSave').classList.toggle('hidden', !offer && !confirmed);
    byId('budgetNoteMail').textContent = state.marketingRequested
      ? 'Planungstipps dazu bekommst du per E-Mail, sobald du deine Adresse über den Link in der Bestätigungsmail bestätigt hast.'
      : 'Planungstipps dazu bekommst du per E-Mail, wenn du beim PDF-Versand oben das Häkchen für die Tipp-Mails setzt.';
  }

  /* Bis 15.000 € bietet das Ergebnis kein Erstgespräch an (Entscheidung Daniel 2026-11-15);
     der Kontakt bleibt über die Gate-Einwilligung im Nurturing. */
  function lowBudget() {
    return (state.answers.budget || []).includes('under_15');
  }

  function changeBudget() {
    cancelAutoAdvance();
    state.current = questions.findIndex(q => q.id === 'budget');
    save();
    reportEmbedEvent('step', { tool_id: 'stilfinder', step: 'budget_change' }, 'step_budget_change');
    showView('quiz');
    renderQuestion();
  }

  /* Vollständiges Profil: erst der Gegenwert (Stilanteile, Hinweise, Materialwelt, Planungsangaben),
     dann das Erstgespräch am Ende. Eine Sprungleiste (mobil sticky am unteren Rand) hält die Handlung
     die ganze Zeit mit dem Daumen erreichbar. Bis 15.000 € ersetzt der Budgethinweis das Formular. */
  function renderDecision() {
    const complete = profileComplete();
    const noConsult = complete && lowBudget();
    byId('decisionCard').classList.toggle('hidden', complete);
    byId('decisionPaths').classList.remove('hidden');
    byId('consultCard').classList.toggle('hidden', !complete);
    byId('intentCard').classList.toggle('hidden', !complete || noConsult);
    byId('budgetNote').classList.toggle('hidden', !noConsult);
    byId('consultBar').classList.toggle('hidden', !complete || noConsult);
    if (!complete) return;
    syncCompletedProgress();
    if (noConsult) {
      reportEmbedEvent('step', { tool_id: 'stilfinder', step: 'budget_low_no_consult' }, 'step_budget_low_no_consult');
    } else {
      prepareContactForm();
      // contact_open (form_start) stays a visitor action: it fires on focus or a click, not when the card appears.
      reportEmbedEvent('step', { tool_id: 'stilfinder', step: 'intent_gate' }, 'step_intent_gate');
    }
    const header = byId('resultTitle');
    window.setTimeout(() => {
      byId('resultContent').scrollIntoView({ behavior: 'smooth', block: 'start' });
      header.setAttribute('tabindex', '-1');
      header.focus({ preventScroll: true });
    }, 60);
  }

  function previewConsult() {
    reportEmbedEvent('step', { tool_id: 'stilfinder', step: 'preview_consult' }, 'step_preview_consult');
    openContact();
  }

  /* Keep the resume link on the same record, but advance it to the completed profile. */
  async function syncCompletedProgress() {
    // Ohne gespeichertes Profil (E-Mail freiwillig) gibt es keinen Datensatz zum Aktualisieren.
    if (!settings.progressSaveUrl || !state.resultUnlocked || completedProgressSynced || completedProgressSyncInFlight) return;
    completedProgressSyncInFlight = true;
    const result = state.pendingResult || calculateResult();
    try {
      const response = await fetch(settings.progressSaveUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        credentials: 'same-origin',
        keepalive: true,
        body: JSON.stringify({
          csrf_token: settings.csrfToken,
          update_only: true,
          current_step: questions[questions.length - 1].id,
          answers: state.answers,
          details: state.details,
          skipped: state.skipped,
          result_primary: result.primary
        })
      });
      const body = await response.json().catch(() => ({ ok: false }));
      completedProgressSynced = response.ok && Boolean(body.ok);
      if (completedProgressSynced) {
        reportEmbedEvent('step', { tool_id: 'stilfinder', step: 'profile_complete_saved' }, 'step_profile_complete_saved');
      }
    } catch (e) {
      completedProgressSynced = false;
    } finally {
      completedProgressSyncInFlight = false;
    }
  }


  function calculateResult() {
    const scores = Object.fromEntries(Object.keys(styleCopy).map(id => [id, 0]));
    const strongMatches = Object.fromEntries(Object.keys(styleCopy).map(id => [id, 0]));

    styleQuestionIds.forEach(questionId => {
      const q = questions.find(item => item.id === questionId);
      const selectedIds = state.answers[questionId] || [];
      if (!q || selectedIds.length === 0) return;

      const questionScores = Object.fromEntries(Object.keys(styleCopy).map(id => [id, 0]));
      selectedIds.forEach(id => {
        const opt = q.options.find(item => item.id === id);
        if (!opt) return;
        const optionScores = opt.scores || {};
        const optionMax = Math.max(0, ...Object.values(optionScores));
        Object.entries(optionScores).forEach(([style, points]) => {
          questionScores[style] += points / 3;
          if (points === optionMax && optionMax > 0) strongMatches[style] += 1 / selectedIds.length;
        });
      });

      Object.keys(scores).forEach(style => {
        scores[style] += questionScores[style] / selectedIds.length;
      });
    });

    const total = Object.values(scores).reduce((a, b) => a + b, 0) || 1;
    // Auf 6 Stellen runden wie calculate_result() in stilfinder_submit.php:
    // sonst entscheidet bei Gleichstand ein Float-Rest, und Browser und
    // Lead-Mail nennen in ~0,5 % der Fälle verschiedene Stile.
    const round6 = value => Math.round(value * 1e6) / 1e6;
    const ranked = Object.entries(scores)
      .map(([id, score]) => ({ id, score: round6(score), strongMatches: round6(strongMatches[id]), percent: Math.round((score / total) * 100), ...styleCopy[id] }))
      .sort((a, b) => b.score - a.score || b.strongMatches - a.strongMatches || a.label.localeCompare(b.label, 'de'));

    const primary = ranked[0];
    const secondary = ranked[1];
    const isBlend = primary.score > 0 && secondary.score / primary.score >= 0.82;
    const title = isBlend ? `${primary.label} mit ${secondary.label}-Anteil` : primary.label;
    const description = isBlend
      ? `${primary.description} ${secondary.label} ergänzt dein Profil deutlich und sollte bei Material, Farbe und Details mitgedacht werden.`
      : primary.description;

    return { title, description, ranked, primary: primary.id, secondary: secondary.id, isBlend };
  }

  function svgDataUrl(svg) {
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}`;
  }

  function plannerCard(theme, artwork) {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" fill="none">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${theme.top}" />
            <stop offset="100%" stop-color="${theme.bottom}" />
          </linearGradient>
          <linearGradient id="glow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${theme.glow}" stop-opacity=".95" />
            <stop offset="100%" stop-color="${theme.glow}" stop-opacity=".2" />
          </linearGradient>
        </defs>
        <rect width="600" height="400" rx="30" fill="url(#bg)" />
        <rect x="20" y="20" width="560" height="360" rx="26" fill="${theme.panel}" />
        <rect x="20" y="20" width="560" height="360" rx="26" stroke="${theme.line}" stroke-opacity=".65" />
        <circle cx="506" cy="78" r="102" fill="url(#glow)" />
        ${artwork}
      </svg>`;
    return svgDataUrl(svg);
  }

  function plannerThemes(name) {
    return {
      sand: { top: '#efe4d7', bottom: '#d7c1ab', panel: '#f7f1ea', line: '#b89c7f', glow: '#fff5e8', ink: '#6a5543', accent: '#b2865f', strong: '#8a6a51' },
      warm: { top: '#d8b896', bottom: '#a6764f', panel: '#f5ede4', line: '#b68b66', glow: '#ffefdc', ink: '#67452f', accent: '#a96e44', strong: '#8b593a' },
      earth: { top: '#b89a7e', bottom: '#6e5748', panel: '#f3ece3', line: '#9e7d66', glow: '#f5e4cf', ink: '#564235', accent: '#7c624f', strong: '#5e493c' },
      dark: { top: '#5e5858', bottom: '#252223', panel: '#f1ece8', line: '#7e746f', glow: '#f7d9b7', ink: '#433936', accent: '#6f665f', strong: '#262223' },
      sage: { top: '#c8d0c4', bottom: '#8f9c89', panel: '#f4f5f1', line: '#95a18d', glow: '#eef5de', ink: '#4f5c4d', accent: '#78856f', strong: '#66725e' },
      stone: { top: '#dad3ca', bottom: '#b3a89b', panel: '#f7f4f0', line: '#aaa093', glow: '#fffaf4', ink: '#5c554f', accent: '#95897a', strong: '#81766b' },
      cloud: { top: '#e9ecef', bottom: '#c1c7cd', panel: '#fbfcfc', line: '#a8afb6', glow: '#ffffff', ink: '#58626a', accent: '#8c98a2', strong: '#6a767e' }
    }[name];
  }

  function roomFrame(theme) {
    return `
      <rect x="58" y="78" width="484" height="244" rx="28" fill="${theme.panel}" stroke="${theme.line}" stroke-width="10" />
      <rect x="78" y="96" width="444" height="208" rx="22" fill="none" stroke="${theme.line}" stroke-opacity=".18" stroke-width="4" />
    `;
  }

  function kitchenShapeArt(theme, shape) {
    const base = roomFrame(theme);
    const common = `stroke="${theme.strong}" stroke-width="38" stroke-linecap="round" stroke-linejoin="round"`;
    const island = `<rect x="240" y="160" width="120" height="80" rx="24" fill="${theme.accent}" opacity=".88" />`;
    const row = `<path d="M130 200h340" ${common} />`;
    const double = `<path d="M130 162h340M130 238h340" ${common} />`;
    const u = `<path d="M158 132v136h284V132" ${common} />`;
    const l = `<path d="M158 132v136h230" ${common} />`;
    const unknown = `
      <path d="M158 132v68M158 268v0M158 268h92M402 132h38M440 132v136M220 268h74" ${common} stroke-dasharray="1 54" />
      <circle cx="300" cy="200" r="30" fill="${theme.accent}" opacity=".9" />
      <path d="M288 184c3-11 12-17 24-17 15 0 26 9 26 22 0 9-5 15-16 23-9 7-11 10-11 18" stroke="${theme.panel}" stroke-width="10" stroke-linecap="round" />
      <circle cx="311" cy="248" r="6" fill="${theme.panel}" />
    `;
    return plannerCard(theme, `${base}${{
      single_row: row,
      double_row: double,
      u_shape: `${u}`,
      l_shape: `${l}`,
      island: `${row}${island}`,
      unknown
    }[shape] || row}`);
  }

  function handleArt(theme, mode) {
    const doors = `
      <rect x="92" y="92" width="126" height="236" rx="18" fill="${theme.panel}" stroke="${theme.line}" stroke-width="6" />
      <rect x="237" y="92" width="126" height="236" rx="18" fill="${theme.panel}" stroke="${theme.line}" stroke-width="6" />
      <rect x="382" y="92" width="126" height="236" rx="18" fill="${theme.panel}" stroke="${theme.line}" stroke-width="6" />
    `;
    const accents = {
      handleless: `
        <path d="M208 128h-70M353 128h-70M498 128h-70" stroke="${theme.strong}" stroke-width="10" stroke-linecap="round" opacity=".8" />
        <path d="M208 182h-70M353 182h-70M498 182h-70" stroke="${theme.line}" stroke-width="4" stroke-linecap="round" opacity=".35" />
      `,
      edge: `
        <path d="M208 140h-40M353 140h-40M498 140h-40" stroke="${theme.accent}" stroke-width="12" stroke-linecap="round" />
        <path d="M168 140v140M313 140v140M458 140v140" stroke="${theme.line}" stroke-width="4" opacity=".25" />
      `,
      handle: `
        <rect x="174" y="176" width="28" height="76" rx="14" stroke="${theme.accent}" stroke-width="10" />
        <rect x="319" y="176" width="28" height="76" rx="14" stroke="${theme.accent}" stroke-width="10" />
        <rect x="464" y="176" width="28" height="76" rx="14" stroke="${theme.accent}" stroke-width="10" />
      `
    };
    return plannerCard(theme, `${doors}${accents[mode] || accents.handleless}`);
  }

  function roomConceptArt(theme, mode) {
    const shell = roomFrame(theme);
    const open = `
      <rect x="96" y="120" width="160" height="72" rx="18" fill="${theme.accent}" opacity=".88" />
      <rect x="302" y="120" width="186" height="72" rx="20" fill="${theme.panel}" stroke="${theme.strong}" stroke-width="10" />
      <circle cx="192" cy="246" r="20" fill="${theme.strong}" opacity=".85" />
      <circle cx="244" cy="246" r="20" fill="${theme.strong}" opacity=".6" />
      <path d="M286 214h126" stroke="${theme.line}" stroke-width="8" stroke-linecap="round" />
      <path d="M286 246h92" stroke="${theme.line}" stroke-width="8" stroke-linecap="round" />
    `;
    const separate = `
      <path d="M300 96v208" stroke="${theme.strong}" stroke-width="16" stroke-linecap="round" />
      <path d="M300 174h54" stroke="${theme.strong}" stroke-width="16" stroke-linecap="round" />
      <rect x="110" y="126" width="122" height="64" rx="18" fill="${theme.accent}" opacity=".88" />
      <rect x="372" y="118" width="82" height="86" rx="20" fill="${theme.panel}" stroke="${theme.line}" stroke-width="8" />
      <rect x="364" y="238" width="98" height="30" rx="15" fill="${theme.strong}" opacity=".84" />
    `;
    const unsure = `
      <path d="M300 96v208" stroke="${theme.line}" stroke-width="14" stroke-linecap="round" stroke-dasharray="18 18" />
      <path d="M96 212h392" stroke="${theme.line}" stroke-width="14" stroke-linecap="round" stroke-dasharray="18 18" />
      <circle cx="300" cy="200" r="42" fill="${theme.accent}" opacity=".92" />
      <path d="M284 185c5-16 17-24 34-24 20 0 34 12 34 29 0 11-6 20-20 29-11 7-14 12-14 23" stroke="${theme.panel}" stroke-width="10" stroke-linecap="round" />
      <circle cx="320" cy="257" r="6" fill="${theme.panel}" />
    `;
    return plannerCard(theme, `${shell}${{ open, separate, unsure }[mode] || open}`);
  }

  function householdArt(theme, mode) {
    const table = `<rect x="130" y="144" width="340" height="112" rx="34" fill="${theme.accent}" opacity=".92" />`;
    const seat = (x, y) => `<circle cx="${x}" cy="${y}" r="20" fill="${theme.strong}" opacity=".82" />`;
    const layouts = {
      solo: `${seat(300, 290)}`,
      couple: `${seat(250, 290)}${seat(350, 290)}`,
      family: `${seat(215, 290)}${seat(300, 290)}${seat(385, 290)}${seat(170, 130)}${seat(430, 130)}`,
      guests: `${seat(190, 130)}${seat(300, 118)}${seat(410, 130)}${seat(215, 290)}${seat(300, 302)}${seat(385, 290)}`
    };
    return plannerCard(theme, `${table}${layouts[mode] || layouts.solo}`);
  }

  function applianceArt(theme, mode) {
    const shell = `<rect x="178" y="86" width="244" height="228" rx="28" fill="${theme.panel}" stroke="${theme.line}" stroke-width="10" />`;
    const icons = {
      oven: `${shell}<rect x="220" y="130" width="160" height="120" rx="18" fill="${theme.accent}" opacity=".25" stroke="${theme.strong}" stroke-width="8" /><path d="M238 116h124" stroke="${theme.line}" stroke-width="8" stroke-linecap="round" /><circle cx="252" cy="116" r="8" fill="${theme.strong}" /><circle cx="288" cy="116" r="8" fill="${theme.strong}" />`,
      steamer: `${shell}<rect x="224" y="206" width="152" height="44" rx="22" fill="${theme.accent}" opacity=".86" /><path d="M248 120c0 20 12 20 12 40M286 120c0 20 12 20 12 40M324 120c0 20 12 20 12 40" stroke="${theme.strong}" stroke-width="9" stroke-linecap="round" />`,
      hob: `<rect x="128" y="104" width="344" height="192" rx="28" fill="${theme.panel}" stroke="${theme.line}" stroke-width="10" /><circle cx="220" cy="164" r="34" stroke="${theme.strong}" stroke-width="8" /><circle cx="380" cy="164" r="34" stroke="${theme.strong}" stroke-width="8" /><circle cx="220" cy="240" r="26" stroke="${theme.accent}" stroke-width="8" /><circle cx="380" cy="240" r="26" stroke="${theme.accent}" stroke-width="8" />`,
      fridge: `${shell}<path d="M300 86v228" stroke="${theme.line}" stroke-width="8" /><path d="M340 154v40M340 218v40" stroke="${theme.strong}" stroke-width="8" stroke-linecap="round" />`,
      fridge_freezer: `${shell}<path d="M178 198h244" stroke="${theme.line}" stroke-width="8" /><path d="M338 134v42M338 228v42" stroke="${theme.strong}" stroke-width="8" stroke-linecap="round" /><path d="M218 120h88" stroke="${theme.accent}" stroke-width="6" stroke-linecap="round" opacity=".7" />`,
      dishwasher: `${shell}<rect x="218" y="144" width="164" height="96" rx="18" fill="${theme.accent}" opacity=".18" stroke="${theme.strong}" stroke-width="8" /><circle cx="264" cy="192" r="18" stroke="${theme.accent}" stroke-width="8" /><circle cx="336" cy="192" r="18" stroke="${theme.accent}" stroke-width="8" /><path d="M228 118h144" stroke="${theme.line}" stroke-width="8" stroke-linecap="round" />`,
      design_hood: `<path d="M194 120h212l-34 88H228z" fill="${theme.panel}" stroke="${theme.line}" stroke-width="10" /><path d="M298 78v40" stroke="${theme.strong}" stroke-width="12" stroke-linecap="round" /><rect x="210" y="242" width="176" height="18" rx="9" fill="${theme.accent}" opacity=".84" />`,
      microwave: `${shell}<rect x="220" y="140" width="140" height="92" rx="18" fill="${theme.accent}" opacity=".18" stroke="${theme.strong}" stroke-width="8" /><circle cx="386" cy="170" r="10" fill="${theme.strong}" /><circle cx="386" cy="204" r="10" fill="${theme.strong}" />`
    };
    return plannerCard(theme, icons[mode] || icons.oven);
  }

  function lightingArt(theme, mode) {
    const shell = `
      <rect x="112" y="104" width="376" height="188" rx="26" fill="${theme.panel}" stroke="${theme.line}" stroke-width="10" />
      <rect x="112" y="104" width="376" height="58" rx="20" fill="${theme.panel}" stroke="${theme.line}" stroke-width="6" />
    `;
    const graphics = {
      niche: `${shell}<rect x="132" y="178" width="336" height="16" rx="8" fill="${theme.accent}" opacity=".88" /><rect x="132" y="206" width="336" height="52" rx="16" fill="${theme.panel}" />`,
      cabinet_light: `${shell}<rect x="150" y="132" width="112" height="132" rx="18" fill="none" stroke="${theme.strong}" stroke-width="8" /><rect x="338" y="132" width="112" height="132" rx="18" fill="none" stroke="${theme.strong}" stroke-width="8" /><rect x="158" y="140" width="96" height="16" rx="8" fill="${theme.accent}" opacity=".9" /><rect x="346" y="140" width="96" height="16" rx="8" fill="${theme.accent}" opacity=".9" />`,
      drawer_light: `${shell}<rect x="150" y="180" width="140" height="68" rx="18" fill="${theme.panel}" stroke="${theme.strong}" stroke-width="8" /><rect x="150" y="180" width="82" height="68" rx="18" fill="${theme.accent}" opacity=".84" /><rect x="330" y="170" width="120" height="18" rx="9" fill="${theme.line}" opacity=".45" />`,
      plinth_light: `${shell}<rect x="120" y="286" width="360" height="20" rx="10" fill="${theme.accent}" opacity=".86" /><rect x="120" y="306" width="360" height="16" rx="8" fill="${theme.accent}" opacity=".32" />`,
      ceiling_spots: `${shell}<circle cx="190" cy="86" r="18" fill="${theme.accent}" opacity=".82" /><circle cx="300" cy="86" r="18" fill="${theme.accent}" opacity=".82" /><circle cx="410" cy="86" r="18" fill="${theme.accent}" opacity=".82" /><path d="M190 104v32M300 104v32M410 104v32" stroke="${theme.line}" stroke-width="6" stroke-linecap="round" />`
    };
    return plannerCard(theme, graphics[mode] || graphics.niche);
  }

  function timeArt(theme, mode) {
    const points = {
      '0_3': 160,
      '3_6': 240,
      '6_12': 340,
      ideas: 438
    };
    const x = points[mode] || 160;
    return plannerCard(theme, `
      <path d="M128 210h344" stroke="${theme.line}" stroke-width="10" stroke-linecap="round" />
      <circle cx="160" cy="210" r="18" fill="${mode === '0_3' ? theme.accent : theme.panel}" stroke="${theme.strong}" stroke-width="7" />
      <circle cx="240" cy="210" r="18" fill="${mode === '3_6' ? theme.accent : theme.panel}" stroke="${theme.strong}" stroke-width="7" />
      <circle cx="340" cy="210" r="18" fill="${mode === '6_12' ? theme.accent : theme.panel}" stroke="${theme.strong}" stroke-width="7" />
      <circle cx="438" cy="210" r="18" fill="${mode === 'ideas' ? theme.accent : theme.panel}" stroke="${theme.strong}" stroke-width="7" />
      <rect x="${x - 34}" y="110" width="68" height="54" rx="14" fill="${theme.accent}" opacity=".92" />
      <path d="M${x} 164v32" stroke="${theme.accent}" stroke-width="8" stroke-linecap="round" />
      <rect x="208" y="258" width="184" height="20" rx="10" fill="${theme.panel}" stroke="${theme.line}" stroke-width="6" />
    `);
  }

  function budgetArt(theme, mode) {
    const heights = {
      under_15: [84, 44, 24, 12],
      '15_25': [84, 70, 34, 14],
      '25_40': [84, 70, 56, 22],
      over_40: [84, 70, 56, 44],
      unknown: [50, 50, 50, 50]
    }[mode] || [84, 44, 24, 12];
    const dash = mode === 'unknown' ? 'stroke-dasharray="12 10"' : '';
    return plannerCard(theme, `
      <path d="M142 286h316" stroke="${theme.line}" stroke-width="8" stroke-linecap="round" />
      <rect x="174" y="${286 - heights[0]}" width="48" height="${heights[0]}" rx="14" fill="${theme.accent}" opacity=".9" ${dash} />
      <rect x="246" y="${286 - heights[1]}" width="48" height="${heights[1]}" rx="14" fill="${theme.strong}" opacity=".78" ${dash} />
      <rect x="318" y="${286 - heights[2]}" width="48" height="${heights[2]}" rx="14" fill="${theme.accent}" opacity=".65" ${dash} />
      <rect x="390" y="${286 - heights[3]}" width="48" height="${heights[3]}" rx="14" fill="${theme.strong}" opacity=".55" ${dash} />
      <circle cx="196" cy="120" r="16" fill="${theme.panel}" stroke="${theme.line}" stroke-width="6" />
      <circle cx="268" cy="120" r="16" fill="${theme.panel}" stroke="${theme.line}" stroke-width="6" />
      <circle cx="340" cy="120" r="16" fill="${theme.panel}" stroke="${theme.line}" stroke-width="6" />
    `);
  }

  function generatedOptionImage(questionId, optionId) {
    const themeByQuestion = {
      handles: plannerThemes('sand'),
      room_concept: plannerThemes('warm'),
      kitchen_shape: plannerThemes('stone'),
      household: plannerThemes('earth'),
      appliances: plannerThemes('stone'),
      lighting: plannerThemes('cloud'),
      project_time: plannerThemes('warm'),
      budget: plannerThemes('earth')
    };

    const generators = {
      handles: () => handleArt(themeByQuestion.handles, optionId),
      room_concept: () => roomConceptArt(themeByQuestion.room_concept, optionId),
      kitchen_shape: () => kitchenShapeArt(themeByQuestion.kitchen_shape, optionId),
      household: () => householdArt(themeByQuestion.household, optionId),
      appliances: () => applianceArt(themeByQuestion.appliances, optionId),
      lighting: () => lightingArt(themeByQuestion.lighting, optionId),
      project_time: () => timeArt(themeByQuestion.project_time, optionId),
      budget: () => budgetArt(themeByQuestion.budget, optionId)
    };

    return generators[questionId] ? generators[questionId]() : '';
  }

  function optionImage(questionId, optionId) {
    if (questionId === 'budget') return '';
    const path = {
      feeling: {
        calm: 'assets/images/feeling-calm-clear.webp',
        warm: 'assets/images/feeling-warm-homely.webp',
        bold: 'assets/images/feeling-bold-character.webp',
        elegant: 'assets/images/feeling-elegant-timeless.webp',
        playful: 'assets/images/feeling-playful-colorful.webp'
      },
      visual_language: {
        flat: 'assets/images/form-straight-lined.webp',
        soft: 'assets/images/form-soft-natural.webp',
        framed: 'assets/images/form-framed-details.webp',
        architectural: 'assets/images/form-architectural.webp'
      },
      palette: {
        sand: 'assets/images/palette-sand-greige.webp',
        light: 'assets/images/palette-light-clear.webp',
        earth: 'assets/images/palette-earth-rich.webp',
        dark: 'assets/images/palette-dark-contrast.webp',
        colorful: 'assets/images/palette-colorful-bold.webp'
      },
      materials: {
        wood: 'assets/images/material-wood-feel.webp',
        stone: 'assets/images/material-stone-mineral.webp',
        lacquer: 'assets/images/material-matte-lacquer.webp',
        metal: 'assets/images/material-metal-accents.webp',
        glass: 'assets/images/material-glass-transparency.webp'
      },
      handles: {
        handleless: 'assets/images/handle-handleless.webp',
        edge: 'assets/images/handle-edge-pull.webp',
        handle: 'assets/images/handle-character-handles.webp'
      },
      room_concept: {
        open: 'assets/images/room-open-plan.webp',
        separate: 'assets/images/room-separate-kitchen.webp',
        unsure: 'assets/images/room-concept-unsure.webp'
      },
      kitchen_shape: {
        single_row: 'assets/images/shape-single-row.webp',
        double_row: 'assets/images/shape-double-row.webp',
        u_shape: 'assets/images/shape-u-form.webp',
        l_shape: 'assets/images/shape-l-form.webp',
        island: 'assets/images/shape-island.webp',
        unknown: 'assets/images/shape-unknown.webp'
      },
      household: {
        solo: 'assets/images/household-solo.webp',
        couple: 'assets/images/household-couple.webp',
        family: 'assets/images/household-family.webp',
        guests: 'assets/images/household-guests.webp'
      },
      appliances: {
        oven: 'assets/images/appliance-oven.webp',
        steamer: 'assets/images/appliance-steamer.webp',
        hob: 'assets/images/appliance-hob.webp',
        fridge: 'assets/images/appliance-fridge.webp',
        fridge_freezer: 'assets/images/appliance-fridge-freezer.webp',
        dishwasher: 'assets/images/appliance-dishwasher.webp',
        microwave: 'assets/images/appliance-microwave.webp'
      },
      lighting: {
        niche: 'assets/images/lighting-niche.webp',
        cabinet_light: 'assets/images/lighting-cabinet-light.webp',
        drawer_light: 'assets/images/lighting-drawer-light.webp',
        plinth_light: 'assets/images/lighting-plinth-light.webp',
        ceiling_spots: 'assets/images/lighting-ceiling-spots.webp'
      },
      project_time: {
        '0_3': 'assets/images/timeframe-0-3.webp',
        '3_6': 'assets/images/timeframe-3-6.webp',
        '6_12': 'assets/images/timeframe-6-12.webp',
        ideas: 'assets/images/timeframe-ideas.webp'
      },
    }[questionId]?.[optionId] || '';
    // Karten nutzen die 640-px-Kachelvarianten (bin/build-tile-images.py), nicht die 1536-px-Originale.
    return path ? assetUrl(path.replace('assets/images/', 'assets/images/tiles/')) : generatedOptionImage(questionId, optionId);
  }

  function renderBars(result) {
    const top = result.ranked.slice(0, 3);
    byId('styleBars').innerHTML = top.map(item => {
      return `<div class="style-bar"><span>${escapeHtml(item.label)}</span><div class="style-bar-track" role="meter" aria-label="${escapeHtml(item.label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${item.percent}"><div class="style-bar-fill" style="width:${item.percent}%"></div></div><strong>${item.percent}%</strong></div>`;
    }).join('');
    renderPreviewMotivation(result);
  }

  /* Preview only: visible progress plus the blurred style shares make the missing part of the profile tangible. */
  function renderPreviewMotivation(result) {
    const teaser = byId('teaserBars');
    if (!teaser || profileComplete()) return;
    teaser.innerHTML = result.ranked.slice(0, 3).map(item => {
      return `<div class="style-bar"><span>${escapeHtml(item.label)}</span><div class="style-bar-track"><div class="style-bar-fill" style="width:${item.percent}%"></div></div><strong>${item.percent}%</strong></div>`;
    }).join('');
    const percent = completion();
    const open = questions.filter(q => planningSectionIds.includes(q.section) && !q.optional && !(state.answers[q.id] || []).length && !state.skipped.includes(q.id)).length;
    byId('decisionProgressFill').style.transform = `scaleX(${percent / 100})`;
    byId('decisionProgressBar').setAttribute('aria-valuenow', String(percent));
    byId('decisionProgressText').textContent = open > 0
      ? `Profil zu ${percent} % fertig · noch ${open} ${open === 1 ? 'kurze Frage' : 'kurze Fragen'}`
      : `Profil zu ${percent} % fertig`;
  }

  function renderStyleGuidance(result) {
    const profile = styleCopy[result.primary];
    const list = byId('resultPrinciples');
    const watchout = byId('resultWatchout');
    if (list) list.innerHTML = profile.principles.map(item => `<li>${escapeHtml(item)}</li>`).join('');
    if (watchout) watchout.textContent = profile.watchout;
    renderStyleLinks(result);
  }

  function renderStyleLinks(result) {
    const section = byId('resultReading');
    const list = byId('resultReadingList');
    if (!section || !list) return;
    const links = settings.styleLinks[result.primary] || [];
    list.innerHTML = links.map(link => `<li><a href="${escapeHtml(link.href)}" target="_blank" rel="noopener" data-track="stilfinder_style_link" data-style="${escapeHtml(result.primary)}">${escapeHtml(link.label)}</a></li>`).join('');
    section.classList.toggle('hidden', links.length === 0);
  }

  // Fester Winkel je Material (statt Zufall), damit derselbe Stil immer gleich aussieht.
  function moodTilt(id) {
    let hash = 0;
    for (const char of String(id)) hash = (hash * 31 + char.charCodeAt(0)) | 0;
    const tilt = (Math.abs(hash) % 7) - 3;
    const lift = (Math.abs(hash >> 3) % 9) - 4;
    return `--tilt:${tilt}deg;--lift:${lift}px`;
  }

  function renderMoodboard() {
    const ids = [...(state.answers.palette || []), ...(state.answers.materials || [])];
    const options = questions.flatMap(q => q.options).filter((opt, idx, all) => ids.includes(opt.id) && all.findIndex(x => x.id === opt.id) === idx);
    byId('moodboard').innerHTML = (options.length ? options : [option('base', 'Deine Auswahl', '', '#c9b79f', {})])
      .map(opt => `<div class="mood-chip" style="--chip:${opt.swatch};${moodTilt(opt.id)}"><span>${escapeHtml(opt.label)}</span></div>`).join('');
  }

  /* Übergabe an die Terminbuchung (Daniel 2026-12-16: „Profil muss auch an Termin weitergegeben
     werden“). Der Text landet vorbelegt und editierbar im Feld „Projekt / Anliegen“ des Kalenders.
     Transport über localStorage statt URL, damit das Profil weder in Server-Logs noch in Matomo-URLs
     steht; die Terminseite liest den Eintrag nur innerhalb weniger Stunden und löscht ihn nach der Buchung. */
  const APPOINTMENT_PROFILE_KEY = 'klas-termin-stilprofil';
  const appointmentLabels = {
    palette: 'Farbwelt', materials: 'Materialien', handles: 'Griffe', room_concept: 'Raum',
    kitchen_shape: 'Anordnung', household: 'Alltag', appliances: 'Geräte', lighting: 'Licht',
    project_time: 'Zeitraum', budget: 'Budget'
  };

  function appointmentLink() {
    try {
      const url = new URL(settings.appointmentUrl, window.location.href);
      const directBookingKeys = ['Erstgespraech', 'Studiotermin', 'StudioterminKurz', 'VorOrtTermin', 'OnlineTermin'];
      if (!url.searchParams.has('termin') && !directBookingKeys.some(key => url.searchParams.has(key))) {
        const existingQuery = url.search.slice(1);
        url.search = '?' + [existingQuery, 'Erstgespraech'].filter(Boolean).join('&');
      }
      return url.origin === window.location.origin ? url.pathname + url.search + url.hash : url.toString();
    } catch (_error) {
      return settings.appointmentUrl;
    }
  }

  function appointmentProfileText() {
    const lines = [];
    if (state.answers.visual_language && state.answers.visual_language.length) {
      lines.push(`Stilprofil aus dem Stilfinder: ${calculateResult().title}`);
    }
    Object.entries(appointmentLabels).forEach(([id, label]) => {
      const q = questions.find(item => item.id === id);
      if (!q) return;
      const parts = [];
      if (q.type !== 'text') {
        (state.answers[id] || []).forEach(optId => {
          const text = q.options.find(o => o.id === optId)?.label;
          if (text) parts.push(text);
        });
      }
      const detail = String(state.details[id] || '').trim();
      if (detail) parts.push(detail.slice(0, 200));
      if (parts.length) lines.push(`${label}: ${parts.join(', ')}`);
    });
    return lines.join('\n').slice(0, 1800);
  }

  function handOverProfileToAppointment() {
    const text = appointmentProfileText();
    if (!text) return;
    try {
      window.localStorage.setItem(APPOINTMENT_PROFILE_KEY, JSON.stringify({ text, ts: Date.now() }));
    } catch (_error) {
      /* Speicher gesperrt (z. B. privater Modus): Termin geht trotzdem, nur ohne Vorbelegung. */
    }
  }

  function renderPlanningSummary() {
    const ids = ['room_concept', 'kitchen_shape', 'household', 'appliances', 'lighting', 'project_time', 'budget'];
    const rows = [];
    ids.forEach(id => {
      const q = questions.find(item => item.id === id);
      if (!q) return;
      if (q.type === 'text') {
        const value = (state.details[id] || '').trim();
        if (value) rows.push([q.title, value]);
        return;
      }
      const selected = state.answers[id] || [];
      if (!selected.length) return;
      const labels = selected.map(optId => q.options.find(o => o.id === optId)?.label).filter(Boolean);
      if (labels.length) rows.push([q.title, labels.join(', ')]);
    });
    const wrapper = byId('planningSummary');
    const grid = byId('planningGrid');
    if (!rows.length) {
      wrapper.classList.add('hidden');
      return;
    }
    wrapper.classList.remove('hidden');
    grid.innerHTML = rows.map(([label, value]) => `<div class="planning-row"><span>${escapeHtml(label)}</span><span>${escapeHtml(value)}</span></div>`).join('');
  }

  function insight(result) {
    // The storage question is gone; the open-plan answer now carries the living-room hint.
    if ((state.answers.room_concept || []).includes('open')) return 'Eine Insel oder Halbinsel kann deine Stilwelt mit dem Wohnraum verbinden, ohne dass die Küche ihre klare Wirkung verliert.';
    if (result.primary === 'natural') return 'Echte Materialwirkung entsteht nicht durch möglichst viele Holzflächen, sondern durch wenige gut platzierte, fühlbare Akzente.';
    return 'Dein Stil lebt von Konsequenz. Wiederkehrende Farben und Materialien schaffen mehr Ruhe als viele einzelne Designideen.';
  }

  function prepareContactForm() {
    const result = calculateResult();
    const form = byId('leadForm');
    if (state.gateEmail && !form.elements.email.value) form.elements.email.value = state.gateEmail;
    byId('contactSummary').innerHTML = `<strong>${escapeHtml(result.title)}</strong><p>${completion()} % der Planungsfragen sind bereits beantwortet.</p>`;
  }

  function openContact() {
    prepareContactForm();
    byId('decisionCard').classList.add('hidden');
    byId('consultCard').classList.remove('hidden');
    byId('budgetNote').classList.add('hidden');
    byId('intentCard').classList.remove('hidden');
    renderJourney('result');
    showView('result');
    reportEmbedEvent('contact_open');
    byId('intentCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* Sprung aus der Leiste direkt zum Formular (mobil zum ersten Feld, nicht zum Kartenkopf). */
  function jumpToConsultationForm() {
    const form = byId('leadForm');
    const nameField = form.elements.name;
    const narrow = window.matchMedia('(max-width: 760px)').matches;
    (narrow ? form : byId('intentCard')).scrollIntoView({ behavior: 'smooth', block: 'start' });
    nameField.focus({ preventScroll: true });
    reportEmbedEvent('step', { tool_id: 'stilfinder', step: 'consult_jump' }, 'step_consult_jump');
  }

  async function submitLead(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const error = byId('formError');
    error.textContent = '';
    // Every consultation request includes a personal callback under the single combined consent.
    const phone = form.elements.phone.value.trim();
    const callbackRequested = phone !== '';
    if (callbackRequested && !/^\+?[0-9 ()/.-]{7,60}$/.test(phone)) {
      error.textContent = 'Bitte prüfe deine Telefonnummer, zum Beispiel 06543 123456. Wir brauchen sie für den persönlichen Rückruf.';
      reportEmbedEvent('step', { tool_id: 'stilfinder', step: 'lead_form_invalid_phone' }, 'step_lead_form_invalid_phone');
      form.elements.phone.focus();
      return;
    }
    if (!form.reportValidity()) {
      /* Zweites Leck (Formular angeklickt → nicht abgeschickt): welches Pflichtfeld bremst? */
      const invalid = [...form.elements].find(field => field.willValidate && !field.validity.valid);
      const name = String(invalid?.name || 'unknown').replace(/[^a-z_]/gi, '').slice(0, 20) || 'unknown';
      reportEmbedEvent('step', { tool_id: 'stilfinder', step: `lead_form_invalid_${name}` }, `step_lead_form_invalid_${name}`);
      return;
    }
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    submit.textContent = 'Wird übermittelt …';
    const data = Object.fromEntries(new FormData(form).entries());
    const result = calculateResult();
    const payload = {
      ...data,
      callback: callbackRequested,
      consent: Boolean(form.elements.consent.checked),
      answers: state.answers,
      details: state.details,
      skipped: state.skipped,
      result,
      completion: completion(),
      source: state.source,
      campaign: state.campaign,
      visitor_id: state.visitorId
    };
    try {
      const response = await fetch(settings.submitUrl, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        credentials: 'same-origin', body: JSON.stringify(payload)
      });
      const contentType = response.headers.get('content-type') || '';
      const body = contentType.includes('application/json')
        ? await response.json()
        : { ok: false, message: 'Der Server hat unerwartet geantwortet. Bitte versuche es später erneut.' };
      if (!response.ok || !body.ok) throw new Error(body.message || 'Übermittlung fehlgeschlagen.');
      state.submitted = true;
      announceSaveState();
      state.callbackRequested = callbackRequested;
      state.deliveryPending = body.delivery_pending === true;
      state.serviceArea = ['core', 'outside'].includes(body.service_area) ? body.service_area : '';
      save();
      renderJourney('result');
      renderSuccess(state.deliveryPending);
      showView('success');
      reportEmbedEvent('lead', { result: result.primary, event_id: body.submission_id, service_area: state.serviceArea });
    } catch (e) {
      error.textContent = e.message || 'Bitte versuche es später erneut.';
    } finally {
      submit.disabled = false;
      submit.textContent = 'Stilprofil mit dem Tischlermeister besprechen';
    }
  }

  function renderSuccess(deliveryPending) {
    const eyebrow = byId('successEyebrow');
    const title = byId('successTitle');
    const message = byId('successMessage');
    const appointment = byId('successAppointment');
    appointment.classList.add('hidden');
    if (deliveryPending) {
      eyebrow.textContent = 'Sicher gespeichert';
      title.textContent = 'Dein Stilprofil ist gespeichert.';
      message.textContent = 'Die interne Benachrichtigung ist noch nicht bestätigt. Deine Angaben sind gesichert; bitte sende das Formular nicht erneut.';
      return;
    }
    eyebrow.textContent = 'Sicher übermittelt';
    title.textContent = 'Danke, deine Anfrage ist da.';
    // Every valid consultation request includes the agreed personal callback.
    const channel = state.callbackRequested ? 'telefonisch' : 'per E-Mail';
    if (state.serviceArea === 'core') {
      message.textContent = `Daniel Klas sieht sich dein Stilprofil an und meldet sich ${channel}, um das Erstgespräch abzustimmen. Wenn du schneller sein möchtest, wähl direkt einen Termin.`;
      if (settings.appointmentUrl) {
        appointment.href = appointmentLink();
        appointment.onclick = handOverProfileToAppointment;
        appointment.classList.remove('hidden');
      }
      return;
    }
    if (state.serviceArea === 'outside') {
      message.textContent = `Persönliche Planung und Montage bieten wir hauptsächlich im Umkreis von etwa 70 km um Sohren an. Daniel Klas meldet sich ${channel} und sagt dir ehrlich, ob und wie er dich unterstützen kann.`;
      return;
    }
    message.textContent = `Daniel Klas sieht sich dein Stilprofil an und meldet sich ${channel} bei dir.`;
  }

  function renderJourney(forceSection) {
    if (!state.started) { journey.replaceChildren(); return; }
    const currentSection = forceSection || questions[state.current]?.section || 'result';
    const currentIndex = sections.findIndex(s => s.id === currentSection);
    journey.replaceChildren();
    sections.forEach((section, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const answered = sectionAnswered(section.id);
      const addressed = sectionAddressed(section.id);
      btn.className = `journey-step${section.id === currentSection ? ' is-current' : ''}${answered ? ' is-complete' : ''}${addressed && !answered ? ' is-skipped' : ''}`;
      btn.textContent = section.label;
      btn.disabled = index > furthestUnlockedSection();
      btn.addEventListener('click', () => jumpTo(section.id));
      journey.appendChild(btn);
    });
  }

  function jumpTo(sectionId) {
    cancelAutoAdvance();
    if (sectionId === 'result') return showResult();
    const index = questions.findIndex(q => q.section === sectionId);
    if (index < 0) return;
    state.current = index;
    save();
    renderQuestion();
  }

  function sectionAnswered(sectionId) {
    if (sectionId === 'result') return false;
    const qs = questions.filter(q => q.section === sectionId);
    return qs.length > 0 && qs.every(q => q.optional || (state.answers[q.id] || []).length > 0);
  }

  function sectionAddressed(sectionId) {
    if (sectionId === 'result') return false;
    const qs = questions.filter(q => q.section === sectionId);
    return qs.length > 0 && qs.every(q => q.optional || (state.answers[q.id] || []).length > 0 || state.skipped.includes(q.id));
  }

  function furthestUnlockedSection() {
    const currentSection = sections.findIndex(s => s.id === questions[state.current]?.section);
    let unlocked = Math.max(1, currentSection);
    for (let i = 0; i < sections.length - 1; i += 1) {
      if (sectionAddressed(sections[i].id)) unlocked = Math.max(unlocked, i + 1);
    }
    if (sectionAnswered('inspiration') && sectionAnswered('style') && sectionAnswered('materials')) {
      unlocked = sections.length - 1;
    }
    return Math.min(unlocked, sections.length - 1);
  }

  function planningComplete() {
    return planningSectionIds.every(sectionAddressed);
  }

  /* Reaching the last question counts as done, even if the progress bar jumps left a gap. */
  function profileComplete() {
    return state.planningFinished || planningComplete();
  }

  function completion() {
    const counted = questions.filter(q => !q.optional);
    const done = counted.filter(q => (state.answers[q.id] || []).length > 0).length;
    return Math.round(done / counted.length * 100);
  }

  function sectionLabel(id) { return sections.find(s => s.id === id)?.label || ''; }
  function showView(name) { views.forEach(view => view.classList.toggle('hidden', view.dataset.view !== name)); }
  // State stays in memory for the current visit. Persistent browser storage is
  // intentionally disabled until an explicit opt-in flow is implemented.
  function save() {}
  function escapeHtml(value) {
    const div = document.createElement('div');
    div.textContent = String(value ?? '');
    return div.innerHTML;
  }
    const instance = Object.freeze({ restart });
    mounted.set(appRoot, instance);
    return instance;
  }

  window.KuechenStilfinder = Object.freeze({ mount });
})();
