/* A fita é medida a partir dos marcos reais de cada composição. */
(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 820px)');

  document.querySelectorAll('.care-journey').forEach(section => {
    const route = section.querySelector('.care-journey__route');
    const ribbon = route.querySelector('svg');
    const [bed, thread, bloom, flow, grain] = ribbon.querySelectorAll('path');
    const toggle = section.querySelector('.care-journey__pause');
    const steps = [...route.querySelectorAll('.care-step')];
    const markers = steps.map(step => step.querySelector('.care-step__marker'));
    let stops = [];
    let points = [];
    let visible = false;
    let paused = false;
    let requested = 0;
    let previous = 0;
    let elapsed = 0;
    let active = -1;

    function highlight(index) {
      if (index === active) return;
      steps[active]?.classList.remove('care-step--lit');
      steps[index]?.classList.add('care-step--lit');
      active = index;
    }

    function updateScroll() {
      const y = innerHeight * .59 - route.getBoundingClientRect().top;
      let index = points.findIndex(point => point.y > y);
      if (index < 0) index = points.length;
      const start = points[Math.max(0, index - 1)];
      const end = points[Math.min(points.length - 1, index)];
      const a = stops[Math.max(0, index - 1)];
      const b = stops[Math.min(stops.length - 1, index)];
      const ratio = Math.max(0, Math.min(1, (y - start.y) / Math.max(1, end.y - start.y)));
      const progress = a + ratio * (b - a);
      ribbon.style.setProperty('--ribbon-position', -progress + 4);
      ribbon.style.setProperty('--ribbon-progress', progress);
      highlight(index - 1);
    }

    function animate(time) {
      requested = 0;
      if (!visible || paused || document.hidden || motion.matches || !points.length) return;
      if (narrow.matches) {
        updateScroll();
        return;
      }
      elapsed = (elapsed + (previous ? Math.min(50, time - previous) : 0)) % 16000;
      previous = time;
      const position = elapsed / 160;
      ribbon.style.setProperty('--ribbon-position', -position);
      const head = (position + 8) % 100;
      const index = stops.findIndex(stop => Math.min(Math.abs(stop - head), 100 - Math.abs(stop - head)) < 8);
      highlight(index);
      requested = requestAnimationFrame(animate);
    }

    function requestFrame() {
      if (!requested && visible && !paused && !document.hidden && !motion.matches) {
        requested = requestAnimationFrame(animate);
      }
    }

    function sync() {
      if (requested) cancelAnimationFrame(requested);
      requested = 0;
      previous = 0;
      toggle.hidden = motion.matches;
      toggle.setAttribute('aria-pressed', String(paused));
      toggle.textContent = paused ? 'Retomar animação' : 'Pausar animação';
      section.classList.toggle('care-journey--mobile', narrow.matches);
      section.classList.toggle('care-journey--moving', visible && !paused && !document.hidden && !motion.matches);
      if (motion.matches) highlight(-1);
      requestFrame();
    }

    function measure() {
      const bounds = route.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      ribbon.setAttribute('viewBox', '0 0 ' + bounds.width + ' ' + bounds.height);
      const vertical = narrow.matches;
      points = markers.map(marker => {
        const box = marker.getBoundingClientRect();
        return { x: box.left - bounds.left + box.width / 2, y: box.top - bounds.top + box.height / 2 };
      });
      const start = vertical ? { x: 7, y: 0 } : { x: 0, y: points[0].y + 24 };
      const end = vertical ? { x: 14, y: bounds.height } : { x: bounds.width, y: points.at(-1).y - 21 };
      const coordinates = [start, ...points, end];
      let d = 'M' + start.x + ',' + start.y;
      coordinates.slice(1).forEach((to, index) => {
        const from = coordinates[index];
        const mid = vertical ? (from.y + to.y) / 2 : (from.x + to.x) / 2;
        d += vertical
          ? ' C' + (from.x + (index % 2 ? 15 : -10)) + ',' + mid + ' ' + (to.x + (index % 2 ? -9 : 14)) + ',' + mid + ' ' + to.x + ',' + to.y
          : ' C' + mid + ',' + (from.y - 26) + ' ' + mid + ',' + (to.y + 24) + ' ' + to.x + ',' + to.y;
      });
      for (const path of [bed, thread, bloom, flow, grain]) path.setAttribute('d', d);
      const length = thread.getTotalLength();
      stops = points.map(point => {
        let low = 0;
        let high = length;
        const axis = vertical ? 'y' : 'x';
        for (let i = 0; i < 12; i++) {
          const mid = (low + high) / 2;
          if (thread.getPointAtLength(mid)[axis] < point[axis]) low = mid;
          else high = mid;
        }
        return 100 * (low + high) / (2 * length);
      });
      sync();
    }

    toggle.addEventListener('click', () => {
      paused = !paused;
      sync();
    });
    new ResizeObserver(measure).observe(route);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(section);
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.classList.toggle('care-step--seen', entry.isIntersecting);
    }, { threshold: .35 });
    steps.forEach(step => reveal.observe(step));
    window.addEventListener('scroll', () => { if (narrow.matches) requestFrame(); }, { passive: true });
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', sync);
    narrow.addEventListener('change', measure);
    measure();
  });
})();

