/*
 * Paiz™ Corp group bar
 * ---------------------------------------------------------------
 * Rebuilds the "PAIZ™ CORP GROUP" link strip on every company page
 * from data/group.json, so adding or renaming a company is one edit.
 *
 * Usage (any page, any site):
 *   <div class="nb-links" data-paiz-group-links
 *        data-current="paizchicken" data-current-class="nb-current">
 *     ...static fallback links (shown if JS or the fetch fails)...
 *   </div>
 *   <script src="https://faizzzlol.github.io/paizcorp/assets/js/group-bar.js" defer></script>
 *
 * data-current        company id from group.json, or "parent" for the Paiz™ Corp homepage
 * data-current-class  class the page's CSS uses for the active link (default "active")
 * data-keep           put this on an extra link inside the bar to keep it at the end
 *
 * On a Bahasa Malaysia page (<html lang="ms">) links go to a company's BM
 * copy when group.json gives it an "ms_path"; other links are marked
 * hreflang="en" so readers know they lead to an English page.
 *
 * The page keeps its own look: links are plain <a> elements, styled by
 * the container's existing CSS.
 */
(function () {
  'use strict';

  var script = document.currentScript;
  var base = script && script.src ? script.src : location.href;
  var dataUrl = new URL('../../data/group.json', base).href;

  // Same-site links use the short path, so a local preview stays local.
  var onPaizcorp = location.pathname.indexOf('/paizcorp/') === 0;
  var isBM = /^ms\b/i.test(document.documentElement.lang || '');

  function href(item) {
    if (isBM && item.ms_path) return onPaizcorp ? item.ms_path : 'https://faizzzlol.github.io' + item.ms_path;
    return onPaizcorp && item.path ? item.path : item.url;
  }

  function label(name) {
    // pAIz keeps its own casing; everything else is shown in capitals.
    return name === 'pAIz' ? name : name.toUpperCase();
  }

  function link(text, url, isCurrent, currentClass) {
    var a = document.createElement('a');
    a.href = url;
    a.textContent = text;
    if (isBM && !/\/ms\//.test(url)) a.hreflang = 'en';
    if (isCurrent) {
      a.className = currentClass;
      a.setAttribute('aria-current', 'page');
    }
    return a;
  }

  function render(el, group) {
    var current = el.getAttribute('data-current') || '';
    var currentClass = el.getAttribute('data-current-class') || 'active';
    var frag = document.createDocumentFragment();

    var parent = group.parent;
    frag.appendChild(link(label(parent.name), href(parent),
      current === 'parent', currentClass));

    // Companies in division order, as listed in group.json.
    group.divisions.forEach(function (d) {
      group.companies
        .filter(function (c) { return c.division === d.id; })
        .forEach(function (c) {
          frag.appendChild(link(label(c.name), href(c), current === c.id, currentClass));
        });
    });

    (group.network || []).forEach(function (n) {
      frag.appendChild(link(label(n.name), n.url, false, currentClass));
    });

    Array.prototype.forEach.call(el.querySelectorAll('[data-keep]'), function (a) {
      frag.appendChild(a);
    });

    el.textContent = '';
    el.appendChild(frag);
  }

  function init() {
    var bars = document.querySelectorAll('[data-paiz-group-links]');
    if (!bars.length) return;
    fetch(dataUrl, { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (group) {
        window.PaizGroup = group;
        Array.prototype.forEach.call(bars, function (el) { render(el, group); });
      })
      .catch(function () { /* keep the static fallback links */ });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
