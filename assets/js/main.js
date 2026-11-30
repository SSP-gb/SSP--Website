/* Saltwater Strategy & Projects: tiny helper script (menu, active link, year, visit counter). No cookies. */
(function () {
  'use strict';

  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    nav.classList.toggle('is-open', open);
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    // Close the menu after choosing a link, or with the Escape key
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });
    // Reset if the window is widened past the mobile breakpoint
    window.addEventListener('resize', function () {
      if (window.innerWidth > 820) setMenu(false);
    });
  }

  // Mark the nav link for the section currently in view
  var links = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[href^="#"]'));
  var sections = links
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) {
          if (a.getAttribute('href') === '#' + entry.target.id) {
            a.setAttribute('aria-current', 'true');
          } else {
            a.removeAttribute('aria-current');
          }
        });
      });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
    sections.forEach(function (s) { observer.observe(s); });
  }

  // Keep the copyright year current
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Visit counter (GoatCounter): counts visits and shows the total beside the copyright line.
  // It stays switched off until your GoatCounter site code is typed between the quotes below
  // (for https://example.goatcounter.com the code is example). Runs on the live site only.
  var GOATCOUNTER_CODE = '<script data-goatcounter="https://saltwater-sp.goatcounter.com/count"
        async src="//gc.zgo.at/count.js"></script>';
  var LIVE_HOSTS = ['saltwater-sp.com.au', 'www.saltwater-sp.com.au'];

  if (GOATCOUNTER_CODE && LIVE_HOSTS.indexOf(window.location.hostname) !== -1) {
    var base = 'https://' + GOATCOUNTER_CODE + '.goatcounter.com';

    // Record this visit
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://gc.zgo.at/count.js';
    script.setAttribute('data-goatcounter', base + '/count');
    document.body.appendChild(script);

    // Show the site total. The number stays hidden if it cannot be fetched.
    var box = document.getElementById('visit-count');
    var number = document.getElementById('visit-number');
    if (box && number && window.fetch) {
      fetch(base + '/counter/TOTAL.json')
        .then(function (response) { return response.ok ? response.json() : null; })
        .then(function (data) {
          var digits = data ? String(data.count).replace(/\D/g, '') : '';
          if (!digits) return;
          number.textContent = Number(digits).toLocaleString('en-AU');
          box.hidden = false;
        })
        .catch(function () { /* blocked or offline: leave hidden */ });
    }
  }
})();
