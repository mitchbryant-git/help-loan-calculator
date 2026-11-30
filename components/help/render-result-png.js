const ROOT_WIDTH = 1000;

function paintType(ctx, root, box) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.data.trim()) continue;
    const css = getComputedStyle(node.parentElement);
    ctx.font = `${css.fontStyle} ${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
    ctx.fillStyle = css.color;
    ctx.textBaseline = 'alphabetic';
    ctx.fontKerning = 'normal';
    if ('letterSpacing' in ctx) ctx.letterSpacing = css.letterSpacing === 'normal' ? '0px' : css.letterSpacing;
    const size = parseFloat(css.fontSize);
    const metrics = ctx.measureText('Mg');
    // DOM text ranges are centred on the font's ascent/descent box.
    const ascent = metrics.fontBoundingBoxAscent ?? size * .8;
    const descent = metrics.fontBoundingBoxDescent ?? size * .2;
    let lineStart = 0;
    let currentTop;
    const draw = (end) => {
      range.setStart(node, lineStart);
      range.setEnd(node, end);
      const rect = range.getBoundingClientRect();
      const raw = node.data.slice(lineStart, end);
      const text = css.textTransform === 'uppercase' ? raw.toUpperCase() : raw;
      ctx.fillText(text, rect.left - box.left, rect.top - box.top + (rect.height - ascent - descent) / 2 + ascent);
    };
    // Preserve the exact breaks taken by the browser, including the long-event list.
    for (let i = 0; i < node.length; i++) {
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const rect = range.getBoundingClientRect();
      if (!rect.height) continue;
      if (currentTop !== undefined && Math.abs(rect.top - currentTop) > 1) {
        draw(i);
        lineStart = i;
      }
      currentTop = rect.top;
    }
    draw(node.length);
  }
}

export async function renderResultPng(card, fitCard) {
  const copy = card.cloneNode(true);
  const stage = document.createElement('div');
  stage.setAttribute('aria-hidden', 'true');
  Object.assign(stage.style, { position: 'fixed', left: '-12000px', top: '0', width: `${ROOT_WIDTH}px`, pointerEvents: 'none' });
  stage.append(copy);
  document.body.append(stage);
  try {
    await document.fonts.ready;
    const face = copy.querySelector('.hecs-result-face');
    const shell = face.querySelector('img');
    await shell.decode();
    fitCard(face);
    const box = copy.getBoundingClientRect();
    const faceBox = face.getBoundingClientRect();
    const canvas = document.createElement('canvas');
    canvas.width = ROOT_WIDTH;
    canvas.height = Math.ceil(box.height);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not create canvas');
    ctx.fillStyle = '#E8D8D0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(shell, 0, 0, faceBox.width, faceBox.height);
    for (const item of face.querySelectorAll('.divider, .status i, .fy hr, .scenario-divider')) {
      const rect = item.getBoundingClientRect();
      ctx.fillStyle = getComputedStyle(item).backgroundColor;
      const x = rect.left - box.left;
      const y = rect.top - box.top;
      if (item.tagName === 'I') {
        ctx.beginPath();
        ctx.ellipse(x + rect.width / 2, y + rect.height / 2, rect.width / 2, rect.height / 2, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(x, y, rect.width, rect.height);
      }
    }
    paintType(ctx, copy, box);
    for (const item of copy.querySelectorAll('.hecs-result-events li')) {
      const rect = item.getBoundingClientRect();
      ctx.fillStyle = '#111411';
      ctx.beginPath();
      ctx.arc(rect.left - box.left - 9, rect.top - box.top + 8, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('Image export failed');
    return blob;
  } finally {
    stage.remove();
  }
}
