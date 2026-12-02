// Each page uses a JPEG of the composed lesson canvas, including its ink.
export function makePdf(jpegs) {
  const enc = new TextEncoder(),
    parts = [],
    offsets = [0];
  let size = 0;
  const put = value => {
    const bytes = typeof value === 'string' ? enc.encode(value) : value;
    parts.push(bytes);
    size += bytes.length;
  };
  const object = (id, ...data) => {
    offsets[id] = size;
    put(id + ' 0 obj\n');
    for (const part of data) put(part);
    put('\nendobj\n');
  };
  put('%PDF-1.4\n');
  object(1, '<< /Type /Catalog /Pages 2 0 R >>');
  object(2, '<< /Type /Pages /Count ' + jpegs.length + ' /Kids [' + jpegs.map((_, i) => 3 + i * 3 + ' 0 R').join(' ') + '] >>');
  jpegs.forEach((bytes, i) => {
    const id = 3 + i * 3,
      draw = 'q 700 0 0 394 0 0 cm /Slide Do Q\n';
    object(id, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 700 394] /Resources << /XObject << /Slide ' + (id + 1) + ' 0 R >> >> /Contents ' + (id + 2) + ' 0 R >>');
    object(id + 1, '<< /Type /XObject /Subtype /Image /Width 1400 /Height 788 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + bytes.length + ' >>\nstream\n', bytes, '\nendstream');
    object(id + 2, '<< /Length ' + draw.length + ' >>\nstream\n' + draw + 'endstream');
  });
  const xref = size;
  put('xref\n0 ' + offsets.length + '\n0000000000 65535 f \n');
  for (const offset of offsets.slice(1)) put(String(offset).padStart(10, '0') + ' 00000 n \n');
  put('trailer\n<< /Size ' + offsets.length + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
  return new Blob(parts, {
    type: 'application/pdf'
  });
}
