export const headers = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
  'Content-Security-Policy': "frame-ancestors 'none'; form-action 'self'; base-uri 'none'"
};

export async function readForm(request, maxBytes = 4096) {
  const host = request.headers.get('host');
  const url = new URL(request.url);
  const protocol = process.env.VERCEL === '1' ? 'https:' : url.protocol;
  const origin = host ? `${protocol}//${host}` : url.origin;
  if (request.headers.get('Origin') !== origin ||
      !request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded')) {
    return null;
  }
  const reader = request.body?.getReader();
  if (!reader) return null;
  const bytes = new Uint8Array(maxBytes);
  let offset = 0;
  while (true) {
    const {value, done} = await reader.read();
    if (done) break;
    if (offset + value.length > bytes.length) {
      await reader.cancel();
      return null;
    }
    bytes.set(value, offset);
    offset += value.length;
  }
  return new URLSearchParams(new TextDecoder().decode(bytes.subarray(0, offset)));
}
