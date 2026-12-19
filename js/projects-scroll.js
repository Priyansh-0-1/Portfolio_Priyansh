// Horizontal project scroll (laptop/tablet).
// Scrolling down through the tall container slides the project strip
// sideways by exactly its overflow width, so the first project starts
// on screen, every project passes across, and the last one ends fully
// visible — no black/blank gap. On mobile (<=768px) cards stack
// vertically via CSS and this script does nothing.
// Runs after script.min.js and re-applies its transform on scroll/resize,
// overriding that file's older (broken) horizontal-scroll maths.
(function () {
  var container = document.querySelector('.horizontal-scroll-container');
  var strip = document.querySelector('.horizontal-scroll-container .all-portfolio');
  if (!container || !strip) return;

  var travel = 0;

  function layout() {
    if (window.innerWidth <= 768) {
      container.style.height = '';
      strip.style.transform = '';
      travel = 0;
      return;
    }
    travel = Math.max(0, strip.scrollWidth - window.innerWidth);
    container.style.height = (window.innerHeight + travel) + 'px';
    update();
  }

  function update() {
    if (window.innerWidth <= 768 || travel === 0) return;
    var rect = container.getBoundingClientRect();
    var progress = Math.min(1, Math.max(0, -rect.top / travel));
    strip.style.transform =
      'translate(' + (-progress * travel) + 'px, -50%)';
  }

  // Defer to next frame so we run after the template script's
  // DOMContentLoaded-registered handlers (see note below).
  var queued = false;
  function queueUpdate() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; update(); });
  }
  window.addEventListener('scroll', queueUpdate, { passive: true });
  window.addEventListener('resize', function () {
    requestAnimationFrame(layout);
  });
  window.addEventListener('load', layout);
  document.addEventListener('DOMContentLoaded', function () {
    requestAnimationFrame(layout);
  });
  layout();
})();

// Education journey: circle number must match the step on screen.
// The template script switches numbers by section-height fractions,
// which drifted out of sync with the step positions (QA step showed
// "2"). Pick the step whose centre is closest to the viewport centre.
(function () {
  var steps = Array.prototype.slice.call(
    document.querySelectorAll('.process-section .single-process'));
  var number = document.querySelector('.process-section .circle-content .number');
  if (!steps.length || !number) return;
  function syncStep() {
    if (window.innerWidth <= 768) return;
    var mid = window.innerHeight / 2, best = -1, bestDist = Infinity;
    steps.forEach(function (step, i) {
      var r = step.getBoundingClientRect();
      var dist = Math.abs(r.top + r.height / 2 - mid);
      if (dist < bestDist) { bestDist = dist; best = i; }
    });
    if (best >= 0 && bestDist < window.innerHeight) {
      number.textContent = String(best + 1);
      steps.forEach(function (step, i) {
        step.classList.toggle('current', i === best);
      });
    }
  }
  // Defer to the next frame: the template script registers its scroll
  // handler on DOMContentLoaded (after this file runs) and would
  // otherwise overwrite the number after us, lagging one step behind.
  var queued = false;
  function queueSync() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; syncStep(); });
  }
  window.addEventListener('scroll', queueSync, { passive: true });
  window.addEventListener('resize', queueSync);
  document.addEventListener('DOMContentLoaded', queueSync);
  queueSync();
})();

// Circle intro text: template script writes "Explore My Education
// Journey Now"; rename to Learning to match the heading.
(function () {
  var text = document.querySelector('.process-section .circle-content .text');
  if (!text) return;
  function rename() {
    var walker = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
    var node, changed = false;
    while ((node = walker.nextNode())) {
      if (/education/i.test(node.nodeValue)) {
        node.nodeValue = node.nodeValue.replace(/education/gi, function (m) {
          return m[0] === 'E' ? 'Learning' : 'learning';
        });
        changed = true;
      }
    }
    return changed;
  }
  if (rename()) return;
  var observer = new MutationObserver(function () {
    if (rename()) observer.disconnect();
  });
  observer.observe(text, { childList: true, characterData: true, subtree: true });
  setTimeout(function () { observer.disconnect(); }, 10000);
})();

// Experience bullets: fade/slide in one by one on scroll.
(function () {
  var items = document.querySelectorAll('.exp-fade');
  if (!items.length) return;
  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('exp-visible'); });
    return;
  }
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('exp-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });
  items.forEach(function (el, i) {
    el.style.transitionDelay = (i * 0.08) + 's';
    observer.observe(el);
  });
})();
