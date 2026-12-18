// A reversible layout for quantized position, surface and triangle streams.
// Split the low and high bytes into separate planes so repeated deltas compress.
export function transformGeometry(src, rows, encode = false) {
  // Optional trailing octahedral normals are already compact byte data.
  const out = new Uint8Array(src);
  function planes(start, count, stride) {
    for (let axis = 0; axis < stride; axis++) {
      let prev = 0,
        k = start + axis * count * 2;
      for (let j = start + axis * 2, i = 0; i < count; i++, j += stride * 2, k++) {
        if (encode) {
          const v = src[j] | (src[j + 1] << 8);
          const d = ((v - prev) << 16) >> 16;
          const z = (d << 1) ^ (d >> 15);
          out[k] = z;
          out[k + count] = z >>> 8;
          prev = v;
        } else {
          const z = src[k] | (src[k + count] << 8);
          prev = (prev + ((z >>> 1) ^ -(z & 1))) & 65535;
          out[j] = prev;
          out[j + 1] = prev >>> 8;
        }
      }
    }
  }
  if (!rows) {
    const header = new DataView(src.buffer, src.byteOffset, src.length);
    let p = 0;
    for (let i = 0; i < 3; i++) {
      const n = header.getUint32(p, true),
        count = header.getUint32(p + 4, true);
      p += 8;
      planes(p, n, 8);
      p += n * 16;
      planes(p, count, 2);
      p += count * 4;
    }
    while (p < src.length) {
      const count = header.getUint32(p, true);
      planes(p + 4, count, 2);
      p += 4 + count * 4;
    }
    return out;
  }
  for (const a of rows) {
    planes(a.off, a.n, 4);
    planes(a.off + a.n * 8, a.count / 3, a.n > 65535 ? 6 : 3);
  }
  return out;
}
