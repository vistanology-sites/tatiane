/* Camadas da abertura. O desenho pausa fora da tela. */
(() => {
  const cover = document.querySelector('.cover');
  const field = cover?.querySelector('canvas');
  const context = field?.getContext('2d');
  if (!context) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const compact = matchMedia('(max-width: 700px)');
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  const dust = Array.from({ length: 64 }, (_, index) => ({
    x: Math.random(),
    y: Math.random(),
    phase: Math.random() * Math.PI * 2,
    depth: .24 + Math.random() * .76,
    size: index % 7 === 0 ? 6 + Math.random() * 10 : .55 + Math.random() * 1.45,
    tint: index % 3
  }));
  const tints = ['229, 202, 140', '235, 234, 180', '162, 204, 156'];
  const softDots = tints.map(tint => {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 40;
    const brush = sprite.getContext('2d');
    const glow = brush.createRadialGradient(20, 20, 0, 20, 20, 20);
    glow.addColorStop(0, 'rgba(' + tint + ',.38)');
    glow.addColorStop(.35, 'rgba(' + tint + ',.14)');
    glow.addColorStop(1, 'rgba(' + tint + ',0)');
    brush.fillStyle = glow;
    brush.fillRect(0, 0, 40, 40);
    return sprite;
  });

  let width = 0;
  let height = 0;
  let ticket = 0;
  let previous = 0;
  let elapsed = 0;
  let visible = true;

  function paint() {
    if (!width || !height) return;
    context.clearRect(0, 0, width, height);
    const narrow = compact.matches;
    const time = elapsed / 1000;
    const start = width * (narrow ? -.17 : .31);
    const end = width * 1.08;
    const baseline = height * (narrow ? .54 : .79);
    const lineColor = context.createLinearGradient(start, 0, end, 0);
    lineColor.addColorStop(0, 'rgba(210,205,149,0)');
    lineColor.addColorStop(.36, 'rgba(213,221,169,.12)');
    lineColor.addColorStop(.74, narrow ? 'rgba(255,220,145,.22)' : 'rgba(255,220,145,.32)');
    lineColor.addColorStop(1, 'rgba(235,214,161,.035)');
    context.strokeStyle = lineColor;

    for (let band = 0; band < (narrow ? 4 : 7); band++) {
      context.beginPath();
      context.lineWidth = band % 3 === 0 ? 1.12 : .72;
      for (let step = 0; step <= 58; step++) {
        const ratio = step / 58;
        const spread = Math.sin(Math.PI * ratio);
        const x = start + (end - start) * ratio;
        const phase = ratio * Math.PI * 2.8 - time * .26 + band * .20;
        const y = baseline - ratio * height * .16
          + Math.sin(phase) * height * .095 * spread
          + Math.sin(phase * 1.75 + 1.1) * height * .024 * spread
          + band * (narrow ? 8 : 12)
          + pointer.y * spread * (7 + 1.15 * band);
        if (step === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.stroke();
    }

    const count = narrow ? 24 : dust.length;
    for (let index = 0; index < count; index++) {
      const dot = dust[index];
      const x = width * (narrow ? dot.x : .30 + dot.x * .70)
        + Math.sin(time * .21 + dot.phase) * 15 * dot.depth + pointer.x * dot.depth * 25;
      const y = height * (.17 + dot.y * .73)
        + Math.sin(time * .32 + dot.phase) * 19 * dot.depth + pointer.y * dot.depth * 17;
      const pulse = .52 + .35 * Math.sin(time * .65 + dot.phase);
      const lit = narrow ? .73 : 1;
      if (dot.size > 5) {
        context.globalAlpha = pulse * lit;
        const diameter = dot.size * 2.8;
        context.drawImage(softDots[dot.tint], x - diameter / 2, y - diameter / 2, diameter, diameter);
      } else {
        context.globalAlpha = pulse * dot.depth * lit;
        context.fillStyle = 'rgb(' + tints[dot.tint] + ')';
        context.beginPath();
        context.arc(x, y, dot.size, 0, 2 * Math.PI);
        context.fill();
      }
    }
    context.globalAlpha = 1;
  }

  function tick(now) {
    ticket = 0;
    if (reduced.matches || !visible || document.hidden) return;
    if (!previous || now - previous >= 30) {
      elapsed += previous ? Math.min(now - previous, 65) : 0;
      previous = now;
      pointer.x += (pointer.targetX - pointer.x) * .085;
      pointer.y += (pointer.targetY - pointer.y) * .085;
      if (!compact.matches && finePointer.matches) {
        cover.style.setProperty('--light-x', (74 + pointer.x * 13).toFixed(2) + '%');
        cover.style.setProperty('--light-y', (27 + pointer.y * 14).toFixed(2) + '%');
        cover.style.setProperty('--parallax-x', (-pointer.x * 9).toFixed(2) + 'px');
        cover.style.setProperty('--parallax-y', (-pointer.y * 7).toFixed(2) + 'px');
      }
      paint();
    }
    ticket = requestAnimationFrame(tick);
  }

  function sync() {
    if (ticket) cancelAnimationFrame(ticket);
    ticket = 0;
    previous = 0;
    if (reduced.matches) paint();
    else if (visible && !document.hidden) ticket = requestAnimationFrame(tick);
  }

  function resize() {
    width = cover.clientWidth;
    height = cover.clientHeight;
    const density = Math.min(devicePixelRatio || 1, compact.matches ? 1 : 1.35);
    field.width = Math.round(width * density);
    field.height = Math.round(height * density);
    context.setTransform(density, 0, 0, density, 0, 0);
    paint();
  }

  cover.addEventListener('pointermove', event => {
    if (!finePointer.matches || reduced.matches || event.pointerType === 'touch') return;
    const bounds = cover.getBoundingClientRect();
    pointer.targetX = 2 * (event.clientX - bounds.left) / bounds.width - 1;
    pointer.targetY = 2 * (event.clientY - bounds.top) / bounds.height - 1;
  }, { passive: true });
  cover.addEventListener('pointerleave', () => {
    pointer.targetX = 0;
    pointer.targetY = 0;
  });
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      Object.assign(pointer, { x: 0, y: 0, targetX: 0, targetY: 0 });
      for (const property of ['--light-x', '--light-y', '--parallax-x', '--parallax-y']) {
        cover.style.removeProperty(property);
      }
    }
    sync();
  });

  new ResizeObserver(resize).observe(cover);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    cover.classList.toggle('cover-offscreen', !visible);
    sync();
  }).observe(cover);
  cover.classList.add('cover-sensorial');
  resize();
  sync();
})();

