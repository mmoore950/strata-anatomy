// Bounds are available before geometry downloads. Project each part separately:
// a rotated union box includes empty corners between distant structures.
export function projectedBounds(parts, axes, section) {
  const lo = [Infinity, Infinity, Infinity],
    hi = [-Infinity, -Infinity, -Infinity];
  const cut = section?.findIndex((v, i) => i < 3 && v !== 0) ?? -1;
  for (const part of parts) {
    let [min,max] = part.bounds || [part.min,part.max];
    if (cut >= 0) {
      const limit = -section[3] / section[cut];
      if (section[cut] > 0) {
        if (min[cut] >= limit) continue;
        max = max.slice();
        max[cut] = Math.min(max[cut], limit);
      } else {
        if (max[cut] <= limit) continue;
        min = min.slice();
        min[cut] = Math.max(min[cut], limit);
      }
    }
    for (let i = 0; i < 3; i++) {
      const a = axes[i];
      let start = 0,
        end = 0;
      for (let k = 0; k < 3; k++) {
        const u = a[k] * min[k],
          v = a[k] * max[k];
        start += Math.min(u, v);
        end += Math.max(u, v);
      }
      lo[i] = Math.min(lo[i], start);
      hi[i] = Math.max(hi[i], end);
    }
  }
  return Number.isFinite(lo[0]) ? { lo, hi } : null;
}

// Enumerate unobstructed horizontal spans for each possible pair of top and
// bottom edges. Prefer a centered image when a corner offers little extra room.
export function placement({ lo, hi }, width, height, blocks) {
  const dx = Math.max(0.00001, hi[0] - lo[0]),
    dy = Math.max(0.00001, hi[1] - lo[1]);
  const top = [0],
    bottom = [height];
  blocks = [...blocks].sort((a, b) => a.left - b.left);
  for (const b of blocks) {
    if (b.bottom < height) top.push(b.bottom);
    if (b.top > 0) bottom.push(b.top);
  }
  let best = null,
    score = 0;
  function consider(l, t, r, b) {
    const pad = Math.max(5, Math.min(14, Math.min(r - l, b - t) * 0.04));
    const scale = Math.min(
      (r - l - 2 * pad) / dx,
      (b - t - 2 * pad) / dy,
      height * 170,
    );
    if (scale <= 0) return;
    const mx = pad + (dx * scale) / 2,
      my = pad + (dy * scale) / 2;
    const x = Math.max(l + mx, Math.min(width / 2, r - mx)),
      y = Math.max(t + my, Math.min(height / 2, b - my));
    const rank =
      scale * (1 - 0.45 * Math.hypot(x / width - 0.5, y / height - 0.5));
    if (rank <= score) return;
    score = rank;
    best = { x, y, scale };
  }
  for (const t of top)
    for (const b of bottom) {
      if (b - t < 11) continue;
      let l = 0;
      for (const block of blocks) {
        if (block.bottom <= t || block.top >= b) continue;
        consider(l, t, block.left, b);
        l = Math.max(l, block.right);
      }
      consider(l, t, width, b);
    }
  return best;
}

export function screenFrame(parts, axes, section, width, height, blocks) {
  const bounds = projectedBounds(parts, axes, section);
  if (!bounds) return null;
  const area = placement(bounds, width, height, blocks);
  if (!area) return null;
  const { x, y, scale } = area;
  const center = bounds.lo.map((v, i) => (v + bounds.hi[i]) / 2);
  const orbit = [0,1,2].map(k => axes.reduce((sum,a,i)=>sum+a[k]*center[i],0));
  center[0] += (width / 2 - x) / scale;
  center[1] += (y - height / 2) / scale;
  const target = [0, 1, 2].map((k) =>
    axes.reduce((sum, a, i) => sum + a[k] * center[i], 0),
  );
  return { target, orbit, x, y, height: height / scale };
}

export function screenControls(stage) {
  const view = stage.getBoundingClientRect(),
    blocks = [];
  for (const el of document.querySelectorAll(
    ".corner, .zoom, #dock, #nerve-bar, #open-studies, #study-bar, #restore button, #coach, #inspector, #system-info",
  )) {
    const r = el.getBoundingClientRect();
    if (
      !r.width ||
      !r.height ||
      r.left >= view.right ||
      r.right <= view.left ||
      r.top >= view.bottom ||
      r.bottom <= view.top
    )
      continue;
    blocks.push({
      left: r.left - view.left,
      top: r.top - view.top,
      right: r.right - view.left,
      bottom: r.bottom - view.top,
    });
  }
  return blocks;
}
