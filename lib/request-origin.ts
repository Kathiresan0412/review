/** Check browser origins against the public host when running behind a proxy. */
export function hasValidRequestOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;

  try {
    const suppliedOrigin = new URL(origin).origin;
    const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
    const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
    if (forwardedHost) {
      const protocol = forwardedProto || new URL(request.url).protocol.slice(0, -1);
      return suppliedOrigin === new URL(`${protocol}://${forwardedHost}`).origin;
    }
    return suppliedOrigin === new URL(request.url).origin;
  } catch {
    return false;
  }
}
