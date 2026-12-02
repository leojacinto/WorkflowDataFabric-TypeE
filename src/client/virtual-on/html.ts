/*
 * virtual-on: HTML shell, copied verbatim from the AIUX app's
 * public/virtual-on/wide.html (via pages/home/virtual-on-embed.js).
 *
 * The instance's static-asset host only serves image/font files from public/,
 * so wide.html / wide.css / scene.js cannot be fetched at runtime and must be
 * inlined. wide.css and scene.js are stripped from the <head> here and
 * re-injected by buildVirtualOnDoc().
 */
export const VIRTUAL_ON_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#080b0e">
  <title>Virtuality — A Line Study — Wide</title>
  <link rel="icon" href="data:,">
  <link rel="stylesheet" href="wide.css">
  <script>window.PURE_LIGHT = true;</script>
  <script src="scene.js" defer></script>
</head>
<body>
  <main id="app" data-theme="light">
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="lv" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="linear" slope="3" intercept="-1.95"/><feFuncG type="linear" slope="3" intercept="-1.95"/><feFuncB type="linear" slope="3" intercept="-1.95"/></feComponentTransfer></filter></svg>
    <canvas id="scene" data-layout="square" aria-label="Animated line-art study of seven numbered Virtuaroids"></canvas>
    <div class="vignette" aria-hidden="true"></div>
    <button id="theme-toggle" aria-pressed="true">DARK</button>
    <button id="pause-toggle" aria-pressed="false">PAUSE</button>
    <section class="intro">
      <h1 id="scene-heading"></h1>
      <p id="scene-caption"></p>
    </section>
    <div id="runtime" hidden inert aria-hidden="true">
      <span id="header-title"></span>
      <span id="header-subtitle"></span>
      <span id="unit-eyebrow"></span>
      <span id="unit-name"></span>
      <span id="unit-model"></span>
      <span id="unit-profile"></span>
      <span id="unit-assembly"></span>
      <span id="unit-status"></span>
      <span id="energy-label"></span>
      <span id="energy-value"></span>
      <i id="energy-bar"></i>
      <span id="shot-label"></span>
      <span id="time"></span>
      <span id="duration"></span>
      <div class="chapters"></div>
      <div class="ticks"></div>
      <button id="play" aria-label="Pause animation"><svg viewBox="0 0 20 20"><path id="play-icon" d="M6 4v12M14 4v12"/></svg></button>
      <button id="restart" aria-label="Restart animation"></button>
      <button id="speed" aria-label="Playback speed"></button>
      <button id="loop" aria-label="Loop animation" aria-pressed="true"></button>
      <button id="lines" aria-label="Monochrome" aria-pressed="false"></button>
      <button id="fullscreen" aria-label="Enter fullscreen"></button>
      <input id="seek" type="range" min="0" max="43" step="0.01" value="0" aria-label="Animation time">
    </div>
  </main>
  <script>
    document.getElementById('theme-toggle').addEventListener('click', event => {
      const light = document.getElementById('app').dataset.theme !== 'light';
      document.getElementById('app').dataset.theme = light ? 'light' : 'dark';
      event.currentTarget.textContent = light ? 'DARK' : 'LIGHT';
      event.currentTarget.setAttribute('aria-pressed', String(light));
    });
    (() => {
      const pause = document.getElementById('pause-toggle');
      const play = document.getElementById('play');
      const sync = () => {
        const paused = play.getAttribute('aria-label') === 'Play animation';
        pause.textContent = paused ? 'PLAY' : 'PAUSE';
        pause.setAttribute('aria-pressed', String(paused));
      };
      pause.addEventListener('click', () => { play.click(); sync(); });
      new MutationObserver(sync).observe(play, { attributes: true, attributeFilter: ['aria-label'] });
      sync();
    })();
  </script>
</body>
</html>
`
