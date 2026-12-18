import * as T from "three";
// Neighboring, opaque parts can share a submission when they have the same motion.
// Keep the individual meshes for picking, independent hiding, opacity and HD detail.
export function batches(scene, vertex, fragment) {
  const groups = [];
  function build(rows) {
    if (rows.length < 4) return;
    let n = 0,
      c = 0;
    for (const a of rows) {
      n += a.n;
      c += a.count;
    }
    const pos = new Float32Array(n * 3),
      norm = new rows[0].mesh.geometry.attributes.normal.array.constructor(n * 3),
      surface = new Uint8Array(n * 2),
      tint = new Uint8Array(n * 4),
      flow = new Int8Array(n * 3),
      idx = n < 65536 ? new Uint16Array(c) : new Uint32Array(c);
    let offset = 0,
      start = 0;
    const entries = rows.map((a) => {
      const mesh = a.mesh,
        geo = mesh.geometry,
        u = mesh.material.uniforms,
        color = u.base.value,
        axis = u.grain.value;
      const grain = u.fibers.value;
      for (let i = offset; i < offset + a.n; i++) {
        flow[i * 3] = Math.round(axis.x * 127);
        flow[i * 3 + 1] = Math.round(axis.y * 127);
        flow[i * 3 + 2] = Math.round(axis.z * 127);
      }
      pos.set(geo.attributes.position.array, offset * 3);
      norm.set(geo.attributes.normal.array, offset * 3);
      surface.set(geo.attributes.surface.array, offset * 2);
      // The base vertex streams are immutable. Keep each part as a view into
      // the batch for picking, HD swaps and unbatched draws.
      geo.attributes.position.array = pos.subarray(
        offset * 3,
        (offset + a.n) * 3,
      );
      geo.attributes.normal.array = norm.subarray(
        offset * 3,
        (offset + a.n) * 3,
      );
      geo.attributes.surface.array = surface.subarray(
        offset * 2,
        (offset + a.n) * 2,
      );
      const rgb = color.toArray().map((x) => Math.round(255 * x));
      for (let k = 4 * offset; k < 4 * (offset + a.n); k += 4) {
        tint[k] = rgb[0];
        tint[k + 1] = rgb[1];
        tint[k + 2] = rgb[2];
        tint[k + 3] = grain;
      }
      const faces = geo.index.array;
      for (let k = 0; k < faces.length; k++) idx[start++] = faces[k] + offset;
      offset += a.n;
      return { mesh, geo, u };
    });
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(pos, 3));
    g.setAttribute("surface", new T.BufferAttribute(surface, 2, true));
    g.setAttribute("normal", new T.BufferAttribute(norm, 3, norm instanceof Int16Array));
    g.setAttribute("tint", new T.BufferAttribute(tint, 4));
    g.setAttribute("flow", new T.BufferAttribute(flow, 3, true));
    g.setIndex(new T.BufferAttribute(idx, 1));
    g.computeBoundingSphere();
    const mat = new T.ShaderMaterial({
      defines: { BATCHED_PARTS: 1 },
      vertexShader: vertex,
      fragmentShader: fragment,
      side: T.DoubleSide,
      uniforms: entries[0].u,
    });
    const mesh = new T.Mesh(g, mat);
    mesh.visible = false;
    scene.add(mesh);
    groups.push({ mesh, entries, active: false });
  }
  function add(rows) {
    const begin = groups.length;
    const sorted = rows
      .slice()
      .sort(
        (a, b) =>
          a.region.localeCompare(b.region) ||
          (a.side || "").localeCompare(b.side || "") ||
          b.center.y - a.center.y,
      );
    let chunk = [],
      size = 0;
    for (const a of sorted) {
      if (
        chunk.length &&
        (a.region !== chunk[0].region ||
          a.side !== chunk[0].side ||
          chunk.length >= 32 ||
          size + a.n > 56000)
      ) {
        build(chunk);
        chunk = [];
        size = 0;
      }
      chunk.push(a);
      size += a.n;
    }
    build(chunk);
    const owned = new Set(groups.slice(begin));
    return () => {
      for (let i = groups.length - 1; i >= 0; i--)
        if (owned.has(groups[i])) {
          const { mesh } = groups.splice(i, 1)[0];
          scene.remove(mesh);
          mesh.material.dispose();
          mesh.geometry.dispose();
        }
    };
  }
  function prepare(motion) {
    for (const g of groups) {
      const u = g.entries[0].u;
      const use = g.entries.every(
        (e) =>
          e.mesh.visible &&
          e.mesh.geometry === e.geo &&
          e.u.opacity.value === 1 &&
          !e.u.cut.value &&
          e.u.organ.value.x === 0 &&
          e.u.highlighted.value === 0 && !e.u.organPick.value &&
          (!motion ||
            (e.u.folded.value===u.folded.value && e.u.rigid.value === u.rigid.value && e.u.flex.value === 0 && (u.rigid.value===0 || motion.joint!=="fingers"))),
      );
      if (!use) continue;
      g.active = g.mesh.visible = true;
      g.mesh.frustumCulled = !motion;
      for (const e of g.entries) e.mesh.visible = false;
    }
  }
  function restore() {
    for (const g of groups)
      if (g.active) {
        g.active = g.mesh.visible = false;
        for (const e of g.entries) e.mesh.visible = true;
      }
  }
  return { add, prepare, restore };
}
