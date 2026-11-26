const RASTER = /\.(jpe?g|png)(\?.*)?$/i;

/** Map a static hero/menu path to its WebP sibling (DB may still store .jpg). */
export function toWebp(url: string): string {
  if (!url || /\.webp(\?.*)?$/i.test(url)) return url;
  return url.replace(RASTER, ".webp$2");
}
