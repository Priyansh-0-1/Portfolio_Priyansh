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

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', layout);
  window.addEventListener('load', layout);
  layout();
})();
