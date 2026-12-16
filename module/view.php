<?php
declare(strict_types=1);

$stilfinderCsrfToken = isset($stilfinderCsrfToken) ? (string) $stilfinderCsrfToken : '';
$stilfinderAssetBase = isset($stilfinderAssetBase) ? rtrim((string) $stilfinderAssetBase, '/') . '/' : './';
$stilfinderInline = isset($stilfinderInline) ? (bool) $stilfinderInline : false;
// Trusted markup from the embedding page (award, reviews); the module itself stays site-independent.
$stilfinderProofHtml = isset($stilfinderProofHtml) ? (string) $stilfinderProofHtml : '';
?>
<div class="kk-stilfinder<?= $stilfinderInline ? ' kk-stilfinder--inline' : '' ?>" data-kuechen-stilfinder><div class="app-shell">
    <header class="topbar">
        <a class="brand" href="/" aria-label="Küchen-Kompass Startseite">
            <span class="brand-mark">K</span>
            <span><strong>Küchen-Kompass</strong><small>von Klas Küchen</small></span>
        </a>
        <button class="quiet-button" id="restartButton" type="button">Neu starten</button>
    </header>

    <nav class="journey" id="journey" aria-label="Deine Küchenreise"></nav>

    <div id="app" class="main" aria-live="polite">
        <section class="intro panel" data-view="intro">
            <div class="intro-copy">
                <span class="eyebrow">Stilfinder · 5 Bildfragen</span>
                <h<?= $stilfinderInline ? '3' : '1' ?>>Klick an, was dir gefällt. <em>Erklären</em> musst du nichts.</h<?= $stilfinderInline ? '3' : '1' ?>>
                <p>Nach fünf Bildfragen siehst du deine erste Stilrichtung. Raum, Alltag und Technik ergänzt du danach, wenn du möchtest.</p>
                <div class="intro-actions">
                    <button class="primary-button" id="startButton" type="button">5 Bildfragen starten</button>
                    <span>Kein Stilwissen nötig</span>
                </div>
                <ul class="trust-list">
                    <li>Keine starren Stil-Schubladen</li>
                    <li>Konkrete Hinweise zu Farben und Materialien</li>
                    <?php if (!$stilfinderInline): ?>
                        <li>Keine Analyse- oder Marketingdienste</li>
                    <?php endif; ?>
                </ul>
            </div>
            <div class="intro-visual" aria-hidden="true">
                <img src="<?= htmlspecialchars($stilfinderAssetBase . 'assets/images/hero-kitchen.webp', ENT_QUOTES, 'UTF-8') ?>" alt="Helle, ruhig geplante Küche als Einstieg in den Küchen-Stilfinder" width="1000" height="1000" fetchpriority="high">
            </div>
        </section>

        <section class="quiz panel hidden" data-view="quiz">
            <div class="question-meta">
                <button class="back-arrow" id="backButtonTop" type="button" aria-label="Zurück zur vorherigen Frage">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>
                </button>
                <span id="sectionLabel" class="eyebrow"></span>
                <span id="questionCounter"></span>
            </div>
            <h2 id="questionTitle" tabindex="-1">Deine Fragen zum Küchenstil</h2>
            <span id="multipleHint" class="multiple-hint hidden">Mehrfachauswahl möglich</span>
            <p id="questionHelp" class="question-help"></p>
            <p id="selectionMessage" class="selection-message" role="status" aria-live="polite"></p>
            <div id="answers" class="answer-grid"></div>
            <div class="quiz-footer">
                <button class="text-button" id="skipButton" type="button">Später beantworten</button>
                <button class="primary-button" id="nextButton" type="button">Weiter</button>
            </div>
        </section>

        <section class="result panel hidden" data-view="result">
            <div id="hardGate" class="hard-gate hidden">
                <div id="hardGateTeaser" class="hard-gate__teaser" aria-hidden="true"></div>
                <span class="eyebrow" id="hardGateEyebrow">Deine Stilrichtung ist bereit</span>
                <h2 id="hardGateTitle" tabindex="-1">Wir haben dein Stilprofil ermittelt.</h2>
                <p id="hardGateLead">Aber nur den Stil, noch nicht deine Wünsche: Raum, Licht, Budget und Alltag fehlen.</p>
                <div class="gate-choice">
                    <button class="primary-button" id="gateContinueButton" type="button">Weitermachen – Wünsche ergänzen</button>
                    <button class="secondary-button" id="gateRevealButton" type="button">Stil jetzt anzeigen</button>
                </div>
                <div id="saveOfferGateSlot">
                    <details id="saveOffer" class="save-offer">
                        <summary>Mit E-Mail kannst du zwischenspeichern und erhältst vier Mails mit Tipps zu deinem Stil.</summary>
                        <form id="hardGateForm" class="profile-save__form" novalidate>
                            <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($stilfinderCsrfToken, ENT_QUOTES, 'UTF-8') ?>">
                            <div class="honeypot" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
                            <label for="hardGateEmail">E-Mail-Adresse</label>
                            <input id="hardGateEmail" name="email" type="email" required placeholder="deine@email.de" autocomplete="email" inputmode="email" autocapitalize="none" autocorrect="off" spellcheck="false" aria-describedby="hardGateEmailHint" data-matomo-mask>
                            <p id="hardGateEmailHint" class="form-error hard-gate__hint" aria-live="polite"></p>
                            <label class="check-label" id="hardGateConsentLabel"><input name="marketing_consent" type="checkbox" required aria-describedby="hardGateConsentHint"> <span>Mit dem Speichern meines Stilprofils willige ich ein, dass Klas Küchen® mir einen persönlichen Link zum Weitermachen sowie Informationen, Planungstipps und Angebote rund um Küchen und Küchenplanung per E-Mail zusendet: nach meiner Bestätigung bis zu vier E-Mails zu meinem Stilprofil innerhalb von sieben Tagen, ausgewählt nach meinen Stilfinder-Angaben (Stil, Zeitraum, Budget), danach den Newsletter in unregelmäßigen Abständen. Ich kann mich jederzeit über den Abmeldelink in jeder E-Mail wieder abmelden. Weitere Hinweise finde ich in der <a href="https://kuechen-klas.de/datenschutz/" target="_blank" rel="noopener noreferrer">Datenschutzerklärung</a>.</span></label>
                            <p id="hardGateConsentHint" class="form-error hard-gate__hint" aria-live="polite"></p>
                            <button class="primary-button" id="hardGateSubmit" type="submit">Zwischenspeichern</button>
                            <p id="hardGateError" class="form-error" role="alert"></p>
                        </form>
                        <p class="hard-gate__note">Freiwillig – dein Ergebnis siehst du auch ohne E-Mail. Den Link zum Weitermachen und die Tipps zu deinem Stil schicken wir dir, sobald du deine Adresse in unserer E-Mail bestätigt hast.</p>
                    </details>
                </div>
            </div>
            <div id="resultContent" class="hidden">
                <section class="profile-save hidden" id="profileSave">
                    <div id="saveOfferResultSlot"></div>
                    <p id="profileSaveSuccess" class="profile-save__success" role="status">Gespeichert. Bitte bestätige noch deine Adresse in der E-Mail, die wir dir gerade geschickt haben. Danach bekommst du den Link zum Weitermachen.</p>
                </section>
                <div class="result-header">
                    <div>
                        <span class="eyebrow" id="resultEyebrow">Deine erste Stilrichtung</span>
                        <h2 id="resultTitle">Dein Stilprofil</h2>
                        <p id="resultDescription"></p>
                    </div>
                    <div class="result-seal"><strong id="profileProgress">0%</strong><span>Profil</span></div>
                </div>
                <div id="resultImage" class="result-image" role="img"></div>
                <section class="decision-card" id="decisionCard" tabindex="-1">
                    <div id="decisionPaths">
                        <div class="decision-card__intro">
                            <span class="eyebrow">Dein nächster Schritt</span>
                            <h3>Passt dieser Stil zu deinem Raum und Alltag?</h3>
                        </div>
                        <div class="decision-progress">
                            <div class="decision-progress__track" role="progressbar" aria-labelledby="decisionProgressText" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="decisionProgressBar"><span id="decisionProgressFill"></span></div>
                            <p id="decisionProgressText"></p>
                        </div>
                        <div class="decision-teaser" aria-hidden="true">
                            <div id="teaserBars" class="style-bars"></div>
                            <span class="decision-teaser__lock">Im vollständigen Profil</span>
                        </div>
                        <button class="primary-button decision-card__primary" id="continuePlanningButton" type="button">Profil für meinen Raum verfeinern</button>
                        <p class="decision-card__value">Danach siehst du dein vollständiges Profil mit Stilanteilen, Farb- und Materialwelt, konkreten Stilhinweisen und deinen Planungsangaben.</p>
                        <div class="decision-card__minor">
                            <button class="text-button" id="openContactButton" type="button">Du planst schon konkret? Projekt direkt einordnen lassen</button>
                        </div>
                    </div>
                </section>
                <div id="resultFull">
                <div class="style-mix-heading"><strong>Deine Stilanteile</strong><span>Orientierungswerte aus deinen Antworten – keine Messwerte.</span></div>
                <div id="styleBars" class="style-bars"></div>
                <section class="result-guidance" aria-label="Konkrete Stilhinweise">
                    <div>
                        <span class="eyebrow">So wird der Stil stimmig</span>
                        <ul id="resultPrinciples"></ul>
                    </div>
                    <aside>
                        <span class="eyebrow">Darauf achten</span>
                        <p id="resultWatchout"></p>
                    </aside>
                </section>
                <section class="result-reading hidden" id="resultReading" aria-labelledby="resultReadingTitle">
                    <span class="eyebrow">Mehr zu deiner Stilwelt</span>
                    <h3 id="resultReadingTitle">Weiterlesen und vergleichen</h3>
                    <ul id="resultReadingList"></ul>
                    <p class="result-reading__note">Die Seiten öffnen sich in einem neuen Tab – dein Profil bleibt hier erhalten.</p>
                </section>
                <div class="result-layout">
                    <div>
                        <h3>Deine Material- und Farbwelt</h3>
                        <div id="moodboard" class="moodboard"></div>
                    </div>
                    <aside class="insight-card">
                        <span class="eyebrow">Planungshinweis</span>
                        <p id="resultInsight"></p>
                    </aside>
                </div>
                <div id="planningSummary" class="planning-summary hidden">
                    <h3>Deine Planungsangaben</h3>
                    <div id="planningGrid" class="planning-grid"></div>
                </div>
                </div>
                <div class="result-consult-bar hidden" id="consultBar">
                    <button class="primary-button" id="consultJumpButton" type="button">Stilprofil besprechen</button>
                    <span>Kostenlos · 15 Min. · Telefon oder Video</span>
                </div>
                <section class="decision-card consult-card hidden" id="consultCard" tabindex="-1">
                    <div id="budgetNote" class="intent-card budget-note hidden">
                        <span class="eyebrow">Dein Budgetrahmen</span>
                        <h3>Bis 15.000 € ist eine persönliche Planung meist nicht der passende Weg</h3>
                        <p>Ehrlich gesagt: Die Küchen, die Daniel Klas plant und montiert, liegen meist zwischen 20.000 und 40.000 €. Mit einem kleineren Rahmen kommt es vor allem auf klare Prioritäten an – und dabei hilft dir dein Stilprofil oben. Nimm Stilrichtung, Materialwelt und Planungsangaben mit in jedes Angebotsgespräch.</p>
                        <p id="budgetNoteMail">Planungstipps dazu bekommst du per E-Mail, sobald du deine Adresse über den Link in der Bestätigungsmail bestätigt hast.</p>
                        <button class="text-button" id="changeBudgetButton" type="button">Dein Budget ist doch flexibler? Angabe ändern</button>
                    </div>
                    <div id="intentCard" class="intent-card hidden">
                        <div class="contact-layout">
                            <div>
                                <span class="eyebrow">Kostenloses Erstgespräch · 15 Minuten</span>
                                <h3>Besprich dein Stilprofil mit dem Tischlermeister</h3>
                                <p>Ein Stil ist ein Anfang. Ob er funktioniert, entscheiden Raum, Licht, Abläufe und Stauraum. Daniel Klas sagt dir auch, was in deinem Raum nicht funktioniert – bevor du dafür bezahlst.</p>
                                <p class="consult-list__title"><strong>Im Gespräch klären wir:</strong></p>
                                <ul class="consult-list">
                                    <li>wie deine Stilrichtung zu Raum und Licht passt</li>
                                    <li>deine Sonderwünsche, vom Backofen auf Augenhöhe bis zum festen Platz für die Küchenmaschine</li>
                                    <li>welcher Budgetrahmen realistisch ist</li>
                                    <li>den sinnvollen nächsten Schritt</li>
                                </ul>
                                <p class="consult-stance">Der Rabatt ist schnell vergessen. Eine schlecht geplante Küche nicht.</p>
                                <?php if ($stilfinderProofHtml !== ''): ?>
                                    <div class="consult-proof"><?= $stilfinderProofHtml ?></div>
                                <?php endif; ?>
                                <div id="contactSummary" class="contact-summary"></div>
                            </div>
                            <form id="leadForm" novalidate>
                                <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($stilfinderCsrfToken, ENT_QUOTES, 'UTF-8') ?>">
                                <div class="honeypot" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
                                <p class="form-required-note"><span aria-hidden="true">*</span> Pflichtfeld</p>
                                <label><span class="field-name">Dein Name <abbr class="required-mark" title="Pflichtfeld">*</abbr></span><input name="name" required aria-required="true" autocomplete="name" data-matomo-mask></label>
                                <label><span class="field-name">E-Mail-Adresse <abbr class="required-mark" title="Pflichtfeld">*</abbr></span><input name="email" type="email" required aria-required="true" autocomplete="email" data-matomo-mask></label>
                                <label><span class="field-name">Telefon <abbr class="required-mark" title="Pflichtfeld">*</abbr></span><span>für deinen persönlichen Rückruf</span><input name="phone" type="tel" required aria-required="true" autocomplete="tel" inputmode="tel" maxlength="60" data-matomo-mask></label>
                                <label><span class="field-name">Postleitzahl <abbr class="required-mark" title="Pflichtfeld">*</abbr></span><span>des Projekts</span><input name="postal_code" required aria-required="true" pattern="\d{5}" inputmode="numeric" autocomplete="postal-code" maxlength="5" data-matomo-mask></label>
                                <label class="check-label"><input name="consent" type="checkbox" required aria-required="true"> <span>Ich bin einverstanden, dass Klas Küchen® meine Angaben zur Bearbeitung meiner Anfrage und für passende Informationen und Angebote rund um Küchen und Küchenplanung verarbeitet und Daniel Klas mich per E-Mail und telefonisch zu meinem Küchenprojekt sowie zu passenden Leistungen und Angeboten kontaktiert. Diese Einwilligung kann ich jederzeit mit Wirkung für die Zukunft widerrufen, zum Beispiel per E-Mail an kontakt@kuechen-klas.de. Weitere Hinweise in der <a href="https://kuechen-klas.de/datenschutz/" target="_blank" rel="noopener noreferrer">Datenschutzerklärung</a>. <abbr class="required-mark" title="Pflichtfeld">*</abbr></span></label>
                                <p id="formError" class="form-error" role="alert"></p>
                                <div class="consult-actions">
                                    <button class="primary-button" type="submit">Stilprofil mit dem Tischlermeister besprechen</button>
                                    <a class="secondary-button hidden" id="consultAppointment" href="/termin/" target="_blank" rel="noopener" data-track="stilfinder_consult_appointment">Termin direkt wählen</a>
                                </div>
                                <p class="consult-after">Kostenlos, 15 Minuten am Telefon oder gern per Videocall. Daniel Klas ruft dich persönlich an und stimmt mit dir ab, ob Stil, Raum und Budget zusammenpassen und was der sinnvolle nächste Schritt ist.</p>
                            </form>
                        </div>
                    </div>
                </section>
            </div>
        </section>

        <section class="success panel hidden" data-view="success">
            <div class="success-mark">✓</div>
            <span class="eyebrow" id="successEyebrow">Sicher übermittelt</span>
            <h2 id="successTitle">Dein Stilprofil ist angekommen.</h2>
            <p id="successMessage">Du kannst dein Ergebnis weiterhin ansehen oder deine Antworten noch einmal durchgehen.</p>
            <div class="success-actions">
                <a class="primary-button hidden" id="successAppointment" href="#" target="_blank" rel="noopener" data-track="stilfinder_appointment">Termin direkt wählen</a>
                <button class="secondary-button" id="successResultButton" type="button">Ergebnis ansehen</button>
            </div>
        </section>
    </div>

    <dialog id="saveDialog" class="save-dialog" aria-labelledby="saveDialogTitle">
        <div class="save-dialog__head">
            <h2 id="saveDialogTitle">Stilprofil zwischenspeichern</h2>
            <button class="save-dialog__close" id="saveDialogClose" type="button" aria-label="Fenster schließen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
        </div>
        <p class="save-dialog__lead">Du bekommst einen Link, mit dem du genau hier weitermachst, und vier Mails mit Tipps zu deinem Stil.</p>
        <div id="saveOfferDialogSlot"></div>
        <div id="saveDialogDone" class="hidden">
            <p class="profile-save__success" role="status">Gespeichert. Bitte bestätige noch deine Adresse in der E-Mail, die wir dir gerade geschickt haben. Danach bekommst du den Link zum Weitermachen.</p>
            <button class="primary-button" id="saveDialogContinue" type="button">Weiter</button>
        </div>
    </dialog>

    <footer class="site-footer">
        <div>
            <strong>Klas Küchen</strong>
            <span>Daniel Klas · Hauptstraße 31A · 55487 Sohren</span>
        </div>
        <div class="footer-links">
            <a href="tel:+4967635189970">06763 5189970</a>
            <a href="mailto:kontakt@kuechen-klas.de">kontakt@kuechen-klas.de</a>
            <a href="https://kuechen-klas.de/impressum/">Impressum</a>
            <a href="https://kuechen-klas.de/datenschutz/">Datenschutz</a>
        </div>
    </footer>
</div>
</div>
