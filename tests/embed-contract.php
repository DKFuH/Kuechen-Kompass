<?php
declare(strict_types=1);

$root = dirname(__DIR__);
$failures = [];
$check = static function (bool $condition, string $message) use (&$failures): void {
    if (!$condition) $failures[] = $message;
};

$embed = (string) file_get_contents($root . '/assets/embed.js');
$app = (string) file_get_contents($root . '/assets/app.js');
$analytics = (string) file_get_contents($root . '/assets/analytics.js');
$imageLoader = (string) file_get_contents($root . '/assets/image-loader.js');
$submit = (string) file_get_contents($root . '/api/submit.php');
$css = (string) file_get_contents($root . '/assets/app.css');
$moduleApp = (string) file_get_contents($root . '/module/assets/app.js');
$moduleCss = (string) file_get_contents($root . '/module/assets/app.css');
$moduleView = (string) file_get_contents($root . '/module/view.php');
$htaccess = (string) file_get_contents($root . '/.htaccess');

$check(str_contains($embed, "kuechen-kompass:event"), 'Embed bridge does not forward funnel events.');
$check(str_contains($embed, "'utm_source'"), 'Embed bridge does not pass campaign context.');
$check(str_contains($embed, 'dataset.analyticsProfile'), 'Embed bridge does not accept an analytics profile slug.');
$check(str_contains($embed, "acceptedProviders.includes('matomo')"), 'Embed bridge does not derive analytics permission from Matomo consent.');
$check(str_contains($embed, 'let iframeReady = false;'), 'Embed bridge does not track whether the iframe is ready for postMessage.');
$check(str_contains($embed, 'if (!iframeReady || !iframe.contentWindow) return;'), 'Embed bridge may post context before the iframe reaches its target origin.');
$loadHandlerPosition = strpos($embed, "iframe.addEventListener('load'");
$iframeInsertionPosition = strpos($embed, 'container.replaceChildren(iframe)');
$check(
    $loadHandlerPosition !== false
        && $iframeInsertionPosition !== false
        && $loadHandlerPosition < $iframeInsertionPosition,
    'Embed bridge inserts the iframe before registering its load handler.'
);
$check(str_contains($analytics, "containerId: '1ZzpGfcK'"), 'Stilfinder analytics profile is not mapped to the Matomo Tag Manager container.');
$check(str_contains($analytics, "baseUrl: 'https://analytics.kuechen-klas.de/'"), 'Matomo base URL is missing from the allowlisted profile.');
$check(!str_contains($analytics, "['disableCookies']"), 'Embedded MTM tracker must use the container cookie configuration.');
$check(str_contains($analytics, "event: 'klas.consent_ready'"), 'Embedded MTM container is not consent-gated.');
$check(str_contains($analytics, "consent_providers: 'matomo'"), 'Embedded MTM container may receive consent for unrelated providers.');
$check(str_contains($analytics, "event: 'mtm.Start'"), 'Embedded MTM container is not started.');
$check(str_contains($analytics, 'container_${encodeURIComponent(config.containerId)}.js'), 'Embedded MTM container script is not loaded safely.');
$check(!str_contains($analytics, 'matomo.js'), 'Embedded tracker must be provided by MTM instead of loading matomo.js directly.');
$check(!str_contains($analytics, "['setTrackerUrl'"), 'Embedded tracker still configures Matomo directly.');
$check(!str_contains($analytics, "['setSiteId'"), 'Embedded tracker still assigns a Matomo site directly.');
$check(!str_contains($analytics, "['trackPageView'"), 'Embedded tracker still sends a direct Matomo page view.');
$check(str_contains($analytics, 'HeatmapSessionRecording::enable'), 'Heatmap recording is not enabled after consent.');
$check(str_contains($analytics, 'HeatmapSessionRecording::disable'), 'Heatmap recording is not disabled after consent withdrawal.');
$check(str_contains($analytics, 'mtmConsentGranted'), 'Embedded MTM loader does not deduplicate repeated consent context.');
$check(str_contains($analytics, 'kuechen-kompass:analytics-status'), 'Embedded tracker does not report its status to the parent.');
$check(str_contains($index = (string) file_get_contents($root . '/index.php'), 'assets/image-loader.js'), 'Resilient image loader is not included.');
$check(str_contains($app, 'KuechenKompassImages.load'), 'Dynamic option and result images do not use the resilient loader.');
$check(str_contains($css, '.answer-card.has-image .answer-swatch'), 'Image fallback must reserve the final card height while loading.');
$check(str_contains($imageLoader, "searchParams.set('kk_retry'"), 'Image retries do not bypass a cached transient failure.');
$check(str_contains($htaccess, "script-src 'self' https://analytics.kuechen-klas.de"), 'CSP blocks the consent-gated Matomo tracker script.');
$check(str_contains($htaccess, "connect-src 'self' https://analytics.kuechen-klas.de"), 'CSP blocks Matomo tracking and heatmap requests.');
$check(str_contains($htaccess, "img-src 'self' data: https://analytics.kuechen-klas.de"), 'CSP blocks the Matomo tracking image fallback.');
$check(str_contains($app, "reportEmbedEvent('start'"), 'Start event is missing.');
$check(str_contains($app, "reportEmbedEvent('style_result'"), 'Style result event is missing.');
$check(str_contains($app, "reportEmbedEvent('project_questions_start'"), 'Planning start event is missing.');
$check(str_contains($app, "reportEmbedEvent('lead'"), 'Successful lead event is missing.');
$check(str_contains($moduleApp, "if (state.current === questions.length - 1) state.planningFinished = true;"), 'Reaching the final question must complete the profile even when earlier sections have gaps.');
$check(str_contains($moduleApp, "state.planningFinished = state.current === questions.length - 1 || planningComplete();"), 'A completed profile must remain complete after resuming from the final question.');
$check(str_contains($moduleApp, 'const planningSectionIds ='), 'Planning resume and completion must share one section definition.');
$check(str_contains($moduleCss, '#resultContent.is-preview > .result-image'), 'The mobile preview must show its style image before the decision card.');
$check(str_contains($moduleCss, '.decision-card__value') && str_contains($moduleView, 'class="decision-card__value"'), 'The preview must explain the value of completing the project questions.');
$check(str_contains($moduleApp, "option('playful'") && str_contains($moduleApp, "option('colorful'") && str_contains($moduleApp, 'dopamine: {') && is_file($root . '/module/assets/images/style-dopamine.webp') && is_file($root . '/module/assets/images/tiles/feeling-playful-colorful.webp') && is_file($root . '/module/assets/images/tiles/palette-colorful-bold.webp'), 'The Dopamine profile needs its answers, result image and answer tiles.');
$check(str_contains($moduleView, 'id="consultJumpButton"') && str_contains($moduleApp, 'jumpToConsultationForm') && strpos($moduleView, 'id="resultFull"') < strpos($moduleView, 'id="consultCard"'), 'The full profile must come first and keep a jump button to the consultation form.');
$check(str_contains($moduleView, 'Deine Stilrichtung ist bereit') && str_contains($moduleView, 'id="gateContinueButton"') && str_contains($moduleView, 'id="gateRevealButton"'), 'The choice screen must offer continue and reveal without e-mail (2026-12-16).');
$check(str_contains($moduleView, 'Ohne Häkchen bekommst du nur diese eine Mail.') && str_contains($moduleView, 'nach meiner Bestätigung bis zu vier E-Mails') && !str_contains($moduleView, 'type="checkbox" required aria-describedby="hardGateConsentHint"'), 'The PDF offer must separate the single PDF mail from the optional, DOI-confirmed tip mails (variant A, 2026-12-16).');
$check(preg_match('/<input name="phone"[^>]*required[^>]*aria-required="true"/', $moduleView) === 1, 'The source module must preserve the required callback phone field.');
$check(str_contains($moduleView, 'per E-Mail und telefonisch zu meinem Küchenprojekt sowie zu passenden Leistungen und Angeboten kontaktiert'), 'The source module must preserve the current combined consultation consent.');
$check(str_contains($moduleApp, 'syncCompletedProgress();') && str_contains($moduleApp, 'update_only: true'), 'Completing the profile must update the server-side resume record automatically.');
$check(str_contains($moduleApp, 'settings.initialState && (profileComplete() || resumedAtGate())') && str_contains($moduleApp, 'function resumedAtGate()') && str_contains($moduleApp, 'showResult();'), 'A resume link must open the result (full or intermediate after the gate) instead of the last saved question.');
$check(str_contains($moduleCss, '.is-preview .result-seal { display: none; }'), 'The preview must not expose the full-profile percentage seal.');
$check(str_contains($app, 'event_id: body.submission_id'), 'Successful lead does not expose the stable submission ID to the parent tracking bridge.');
$check(str_contains($app, 'campaign: state.campaign'), 'Campaign context is not included in the lead payload.');
$check(str_contains($submit, "'campaign' => normalize_campaign"), 'Server does not normalize campaign context.');
$check(str_contains($css, '.embed-mode .intro-visual { display: none; }'), 'Mobile embed does not prioritize the start action.');
$check(!str_contains($index, 'Optionale Analyse nur mit Ihrer Einwilligung'), 'Embedded intro must not advertise optional analytics.');
$check(!str_contains($index, 'intro-visual-badge'), 'Hero must not contain an AI label overlay.');
$check(!str_contains($index, 'class="compass"'), 'Hero must not contain the compass overlay.');

$shapeAssets = [
    'single_row' => 'shape-single-row.webp',
    'double_row' => 'shape-double-row.webp',
    'u_shape' => 'shape-u-form.webp',
    'l_shape' => 'shape-l-form.webp',
    'island' => 'shape-island.webp',
    'unknown' => 'shape-unknown.webp',
];
foreach ($shapeAssets as $option => $filename) {
    $relativePath = 'assets/images/' . $filename;
    $check(is_file($root . '/' . $relativePath), 'Missing kitchen-shape image: ' . $relativePath);
    $check(
        str_contains($app, $option . ": '" . $relativePath . "'"),
        'Kitchen-shape option is not mapped to its image: ' . $option
    );
}

// Sonderwünsche werden seit 2026-10-15 im Beratungsgespräch geklärt, nicht mehr im Quiz.
$check(!str_contains($moduleApp, "id: 'special_wishes'"), 'Special wishes belong in the consultation card, not in the quiz.');
foreach (['cooking', 'storage'] as $removedQuestion) {
    $check(!str_contains($moduleApp, "id: '$removedQuestion'"), "The removed question '$removedQuestion' is back in the quiz.");
}

// Antwortkarten laden kleine Kachelvarianten und die nächste Frage wird vorgeladen (Ladezeit, 2026-11-06).
$check(str_contains($moduleApp, "'assets/images/tiles/'"), 'Answer cards must use the small tile image variants.');
$check(str_contains($moduleApp, 'preloadQuestionImages(state.current + 1)'), 'The next question images must be preloaded.');
preg_match_all("/'assets\/images\/([a-z0-9-]+\.webp)'/", $moduleApp, $optionImageMatches);
foreach (array_unique($optionImageMatches[1]) as $filename) {
    if (str_starts_with($filename, 'style-')) continue;
    $check(is_file($root . '/module/assets/images/tiles/' . $filename), 'Missing tile image variant: ' . $filename);
}

if ($failures !== []) {
    fwrite(STDERR, implode(PHP_EOL, $failures) . PHP_EOL);
    exit(1);
}

echo "Embed contract tests passed.\n";
