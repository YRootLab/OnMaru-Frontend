export function normalizeStampApiBase(value: string): string {
  const url = new URL(value);
  const path = url.pathname.replace(/\/+$/, '')
    .replace(/\/api\/proxy$/, '')
    .replace(/\/api\/v1$/, '');
  url.pathname = path;
  url.search = '';
  url.hash = '';
  return url.toString().replace(/\/$/, '');
}

export function selectStampServerApiBase(env: {
  internal?: string;
  public?: string;
}): string {
  const internal = env.internal?.trim().replace(/^"|"$/g, '');
  if (internal && /^https?:\/\//.test(internal)) return normalizeStampApiBase(internal);
  const publicBase = env.public?.trim().replace(/^"|"$/g, '');
  if (publicBase && /^https?:\/\//.test(publicBase) && !/\/api\/proxy\/?$/.test(publicBase)) {
    return normalizeStampApiBase(publicBase);
  }
  throw new Error('Absolute stamp server API base is not configured');
}
