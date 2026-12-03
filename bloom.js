(() => {
  const panel = document.querySelector('.message details');
  const artwork = document.querySelector('.fallback');
  const canvas = document.getElementById('bloom');
  const ctx = canvas.getContext('2d');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!ctx) return;

  let generation = 0;
  let frame;
  let bouquet;

  function sampleArtwork() {
    const sample = document.createElement('canvas');
    sample.width = 176;
    sample.height = 192;
    const source = sample.getContext('2d');
    source.drawImage(artwork, 0, 0, sample.width, sample.height);
    const { data } = source.getImageData(0, 0, sample.width, sample.height);
    const points = [];

    for (let y = 0; y < sample.height; y += 2) {
      for (let x = 0; x < sample.width; x += 2) {
        const offset = (y * sample.width + x) * 4;
        const [r, g, b, alpha] = data.subarray(offset, offset + 4);
        if (alpha < 110 || Math.max(r, g, b) < 70 || Math.random() > .68) continue;

        const vertical = y / sample.height;
        points.push({
          x: x / sample.width,
          y: vertical,
          color: `rgb(${Math.min(255, r + 65)} ${Math.min(255, g + 35)} ${Math.min(255, b + 52)})`,
          spread: (Math.random() - .5) * 1.25,
          delay: (1 - vertical) * .31 + Math.random() * .23,
          sway: (Math.random() - .5) * .32,
          radius: .75 + Math.random() * 1.65,
        });
      }
    }

    return points;
  }

  async function play() {
    const run = ++generation;
    cancelAnimationFrame(frame);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!panel.open || reducedMotion.matches) return;

    try {
      await artwork.decode();
    } catch {
      return;
    }
    if (run !== generation) return;
    bouquet ??= sampleArtwork();

    let started;
    function draw(timestamp) {
      const elapsed = timestamp - (started ??= timestamp);
      const time = Math.min(elapsed / 2650, 1);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      const pixelWidth = Math.round(width * ratio);
      const pixelHeight = Math.round(height * ratio);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const fit = Math.min(width / artwork.naturalWidth, height / artwork.naturalHeight);
      const pictureWidth = artwork.naturalWidth * fit;
      const pictureHeight = artwork.naturalHeight * fit;
      const left = (width - pictureWidth) / 2;
      const top = (height - pictureHeight) / 2;
      const fade = Math.min(1, (1 - time) * 5);
      ctx.globalCompositeOperation = 'lighter';

      for (const point of bouquet) {
        const progress = (time - point.delay) / .43;
        if (progress <= 0) continue;
        const travel = 1 - (1 - Math.min(progress, 1)) ** 3;
        const arc = Math.sin(travel * Math.PI) * point.sway;
        const targetX = left + point.x * pictureWidth;
        const targetY = top + point.y * pictureHeight;
        const startX = width / 2 + point.spread * pictureWidth * .6;
        const startY = top + pictureHeight * 1.07;
        const x = startX + (targetX - startX) * travel + arc * pictureWidth;
        const y = startY + (targetY - startY) * travel;
        const radius = point.radius * (.85 + .25 * Math.sin(progress * 16));
        ctx.fillStyle = point.color;
        ctx.globalAlpha = fade * .17;
        ctx.beginPath();
        ctx.arc(x, y, radius * 2.45, 0, 2 * Math.PI);
        ctx.fill();
        ctx.globalAlpha = fade * .79;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, 2 * Math.PI);
        ctx.fill();
      }

      if (time < 1) frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
  }

  panel.addEventListener('toggle', play);
  reducedMotion.addEventListener('change', play);
})();
