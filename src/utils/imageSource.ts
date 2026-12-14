/** Convert filesystem-style public paths to browser URLs without renaming files. */
export function normalizeImageSource(value: string): string {
  const source = value.trim();
  const url = source.startsWith('public/assets/')
    ? source.slice('public'.length)
    : source.startsWith('/public/assets/')
      ? source.slice('/public'.length)
      : source.startsWith('assets/')
        ? `/${source}`
        : source;
  // Keep existing collections working after the same photo files were renamed.
  const renamedAssets: Record<string, string> = {
    '/assets/stripe.jpg': '/assets/stirpe.jpg',
    '/assets/Fur-lined jacket.jpg': '/assets/Furjacket.jpg',
    '/assets/Ailegogo Streetwear Women Retro Loose Short Pu Faux Leather Jacket Spring Autumn Female Zipper Coat.jpg':
      '/assets/Ailegogo.jpg',
    '/assets/Material_ Made from 100% polyester; the faux fur….jpg': '/assets/Material_gray.jpg',
    '/assets/<3 juicy couture bag <3.jpg': '/assets/juicycouture.jpg',
  };
  const resolved = renamedAssets[url] ?? url;
  // Git stores accented macOS filenames as NFC; Pages serves files case-sensitively on Linux.
  return resolved.startsWith('/assets/') ? resolved.normalize('NFC') : resolved;
}

/** Keep stored paths portable and add the deployment directory only when rendering. */
export function resolveImageSource(value: string, base = import.meta.env.BASE_URL): string {
  const source = normalizeImageSource(value);
  return source.startsWith('/assets/') ? `${base.replace(/\/$/, '')}${source}` : source;
}

/** Spaces and Unicode filenames are valid. Traversal, query strings and controls are not. */
export function isLocalAssetImage(value: string): boolean {
  try {
    const source = decodeURIComponent(normalizeImageSource(value));
    if (!source.startsWith('/assets/')) return false;
    const path = source.slice('/assets/'.length);
    if (/[\\\u0000-\u001f\u007f?#]/.test(path)) return false;
    if (!path.split('/').every((part) => part.length > 0 && part !== '.' && part !== '..'))
      return false;
    return /\.(svg|png|jpe?g|webp)$/i.test(path);
  } catch {
    return false;
  }
}
