/* RPS A2Z SERVICES — Recovered & CDN-hosted Product Photos (22 products, deduped) */
window.RPS_DEFAULT_ITEM_PHOTOS = {
  "pr-wedding-card": [
    "media/p-8b6afe9c97.jpg",
    "media/p-36d2fcf9b8.jpg",
    "media/p-36a6b2e871.jpg",
    "media/p-d8c6ceeaf2.jpg"
  ],
  "pr-calendar": [
    "media/p-5f33f45cc0.jpg",
    "media/p-9f91258b72.jpg",
    "media/p-4110fc64be.jpg",
    "media/p-606cca18b6.jpg"
  ],
  "pr-color-bw": [
    "media/p-3a10ff7a2d.jpg",
    "media/p-dfe9ee780e.jpg",
    "media/p-5800ba7125.jpg"
  ],
  "pr-xerox": [
    "media/p-4b4a31aa3b.jpg",
    "media/p-dfe9ee780e.jpg",
    "media/p-5800ba7125.jpg"
  ],
  "pr-photo-printing": [
    "media/p-0a58f8fbcf.jpg",
    "media/p-85adb30103.jpg"
  ],
  "pr-visiting-card": [
    "media/p-44dac8bafc.jpg",
    "media/p-683b767d30.jpg",
    "media/p-fc6ab1ee91.jpg"
  ],
  "pr-pamphlet-poster": [
    "media/p-db9ee8a1cb.jpg",
    "media/p-42aae496a0.jpg",
    "media/p-5800ba7125.jpg",
    "media/p-dfe9ee780e.jpg"
  ],
  "pr-sticker": [
    "media/p-c566c4b363.jpg",
    "media/p-d9310538f9.jpg",
    "media/p-930321b649.jpg"
  ],
  "pr-lamination": [
    "media/p-5800ba7125.jpg",
    "media/p-7f16eaacb4.jpg"
  ],
  "pr-spiral-binding": [
    "media/p-a453950419.jpg"
  ],
  "pr-banner-flex": [
    "media/p-242d23410e.jpg",
    "media/p-4a0664aab5.jpg",
    "media/p-dd32daf632.jpg"
  ],
  "fr-all-size": [
    "media/p-264729c18f.jpg",
    "media/p-7256120e2b.jpg",
    "media/p-0a58f8fbcf.jpg",
    "media/p-85adb30103.jpg"
  ],
  "fr-collage": [
    "media/p-be8c01eb9d.jpg",
    "media/p-1c6998e8e2.jpg",
    "media/p-fbd6a4fa35.jpg"
  ],
  "fr-family": [
    "media/p-8bd9791a95.jpg",
    "media/p-d235eb4c89.jpg"
  ],
  "fr-wedding": [
    "media/p-4f64cd0fd0.jpg",
    "media/p-da2a05df5f.jpg",
    "media/p-aca8f4899c.jpg",
    "media/p-e9142352f9.jpg"
  ],
  "fr-customized": [
    "media/p-c44af931e5.jpg",
    "media/p-1d2ef4b96a.jpg",
    "media/p-aec6872e13.jpg"
  ],
  "fr-glass": [
    "media/p-c44af931e5.jpg",
    "media/p-1d2ef4b96a.jpg",
    "media/p-aec6872e13.jpg",
    "media/p-56388b816f.jpg"
  ],
  "fr-wall": [
    "media/p-1d2ef4b96a.jpg",
    "media/p-c44af931e5.jpg",
    "media/p-aec6872e13.jpg",
    "media/p-56388b816f.jpg"
  ],
  "fr-acrylic": [
    "media/p-1c6998e8e2.jpg",
    "media/p-be8c01eb9d.jpg",
    "media/p-fbd6a4fa35.jpg"
  ],
  "gd-logo": [
    "media/p-59b071091c.jpg"
  ],
  "gd-banner": [
    "media/p-2af8ef2861.jpg",
    "media/p-69c93f6de7.jpg",
    "media/p-7eacc7fb0b.jpg",
    "media/p-ce67387610.jpg"
  ],
  "gd-social": [
    "media/p-86660a254e.jpg",
    "media/p-3c4aa31eb6.jpg",
    "media/p-daa21766b6.jpg",
    "media/p-ae2222603c.jpg"
  ]
};

window.mergeItemPhotos = function (storedMap) {
  const base = window.RPS_DEFAULT_ITEM_PHOTOS || {};
  const mem = window.__RPS_MEM_ITEM_PHOTOS || {};
  const out = {};
  Object.keys(base).forEach((k) => {
    out[k] = Array.isArray(base[k]) ? base[k].slice() : [];
  });
  [mem, storedMap].forEach((src) => {
    if (!src || typeof src !== 'object') return;
    Object.keys(src).forEach((k) => {
      const v = src[k];
      if (Array.isArray(v)) out[k] = v.filter(Boolean).slice(0, 4);
      else if (typeof v === 'string' && v) out[k] = [v];
    });
  });
  return out;
};
