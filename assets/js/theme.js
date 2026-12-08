/**
* Theme switch (light / dark)
* Loaded in <head> so the stored or preferred theme is applied before the first paint.
*/

(function () {
  "use strict";

  var STORAGE_KEY = 'portfolio-theme';
  var root = document.documentElement;
  var media = window.matchMedia('(prefers-color-scheme: dark)');
  var isFrench = (root.lang || 'fr').toLowerCase().indexOf('fr') === 0;

  var LABELS = {
    fr: { toDark: 'Activer le mode sombre', toLight: 'Activer le mode clair' },
    en: { toDark: 'Turn on dark mode', toLight: 'Turn on light mode' }
  };
  var labels = isFrench ? LABELS.fr : LABELS.en;

  function storedTheme() {
    try {
      return window.localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return null;
    }
  }

  function syncToggle(theme) {
    var button = document.getElementById('theme-toggle');
    if (!button) return;

    var dark = theme === 'dark';
    var label = dark ? labels.toLight : labels.toDark;

    button.setAttribute('aria-pressed', String(dark));
    button.setAttribute('aria-label', label);
    button.setAttribute('title', label);

    var icon = button.querySelector('i');
    if (icon) {
      icon.className = 'bi ' + (dark ? 'bi-sun' : 'bi-moon-stars');
    }
  }

  /**
  * The Spotify embed follows the page theme: Spotify serves its dark player when
  * the embed URL carries theme=0, and its light player otherwise.
  */
  function syncEmbeds(theme) {
    var embeds = document.querySelectorAll('.footer__embed[data-embed-src]');

    for (var i = 0; i < embeds.length; i += 1) {
      var embed = embeds[i];
      var base = embed.getAttribute('data-embed-src');
      var src = theme === 'dark' ? base + '&theme=0' : base;

      // Only rewrite when the theme changed, so playback is not restarted needlessly.
      if (embed.getAttribute('src') !== src) {
        embed.setAttribute('src', src);
      }
    }
  }

  function applyTheme(theme, persist) {
    root.setAttribute('data-theme', theme);

    if (persist) {
      try {
        window.localStorage.setItem(STORAGE_KEY, theme);
      } catch (error) {
        // Storage can be blocked (private mode): the theme still applies for this page.
      }
    }

    syncToggle(theme);
    syncEmbeds(theme);
  }

  applyTheme(storedTheme() || (media.matches ? 'dark' : 'light'), false);

  document.addEventListener('DOMContentLoaded', function () {
    syncEmbeds(root.getAttribute('data-theme'));

    var button = document.getElementById('theme-toggle');
    if (!button) return;

    button.addEventListener('click', function () {
      applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
    });

    syncToggle(root.getAttribute('data-theme'));
  });

  function followSystemTheme(event) {
    if (!storedTheme()) {
      applyTheme(event.matches ? 'dark' : 'light', false);
    }
  }

  if (typeof media.addEventListener === 'function') {
    media.addEventListener('change', followSystemTheme);
  } else if (typeof media.addListener === 'function') {
    media.addListener(followSystemTheme);
  }
})();
