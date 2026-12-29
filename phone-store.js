// Matches a phone to its app store: the header shows only that store's badge (styles.css reads data-phone-os), and
// "Get started free" opens that store instead of the web app. Tablets and computers get no attribute and no changes.
// Loaded in <head> without `defer`, so the header is right the first time it's drawn.
(function () {
  var agent = navigator.userAgent;
  var os = /iPhone|iPod/.test(agent) ? 'ios' : /Android/.test(agent) && /Mobile/.test(agent) ? 'android' : null;
  if (!os) return;
  document.documentElement.setAttribute('data-phone-os', os);

  document.addEventListener('DOMContentLoaded', function () {
    var store = os === 'ios' ? 'https://apps.apple.com/' : 'https://play.google.com/';
    var badge = document.querySelector('.nav-actions a[href^="' + store + '"]');
    if (!badge) return;
    document.querySelectorAll('a[href*="cta=enter"]').forEach(function (link) {
      link.href = badge.href;
    });
  });
})();
