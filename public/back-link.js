/* Progressive enhancement for static companion docs (/reports/*, /projects/*).
 * When a reader arrives from /notes (via ?from= or same-origin referrer),
 * point the "Back" links straight back to that exact /notes route.
 * Strictly allowlists /notes paths to prevent open redirects.
 */
(function () {
  var SAFE_NOTES_PATH = /^\/notes(?:\/[a-z0-9-]+)?$/i;

  function safeNotesTarget(raw) {
    if (!raw || typeof raw !== 'string') return null;
    try {
      var parsed = new URL(raw, window.location.origin);
      if (parsed.origin !== window.location.origin) return null;
      var path = parsed.pathname.replace(/\/+$/, '');
      if (!SAFE_NOTES_PATH.test(path)) return null;
      return path;
    } catch (_err) {
      return null;
    }
  }

  var params = new URLSearchParams(window.location.search);
  var target = params.has('from')
    ? safeNotesTarget(params.get('from'))
    : safeNotesTarget(document.referrer);

  if (!target) return;

  var isArticle = target !== '/notes';
  var label = isArticle ? '← Back to note' : '← Back to notes';
  var links = document.querySelectorAll('a[data-back-link]');

  for (var i = 0; i < links.length; i++) {
    links[i].setAttribute('href', target);
    links[i].textContent = label;
  }
})();
