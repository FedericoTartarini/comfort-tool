/** Where the brand files are served from, `public/brand-media/`. */
const BRAND_MEDIA = `${import.meta.env.BASE_URL}brand-media/`;

/**
 * The marks the bands carry (ADR-0002 decision 99), white for the brand's
 * blue, each its owner's file under its owner's name, with the file's own
 * size, so the page keeps a mark's room before the image arrives. Sources:
 * `sydney`, https://www.sydney.edu.au/content/dam/icons/logos/logo-usyd-white.svg;
 * `berkeley`, https://brand.berkeley.edu/wp-content/themes/gallantry/dist/imgs/logo-uc-berkeley.svg;
 * `cbe`, `assets/media/CBE-logo-2019-white.png` of
 * https://github.com/CenterForTheBuiltEnvironment/comfort-dash.
 */
export const marks = {
  sydney: { src: `${BRAND_MEDIA}logo-usyd-white.svg`, width: 168, height: 64 },
  berkeley: { src: `${BRAND_MEDIA}logo-uc-berkeley.svg`, width: 225, height: 42 },
  cbe: { src: `${BRAND_MEDIA}CBE-logo-2019-white.png`, width: 1598, height: 554 },
} as const;
