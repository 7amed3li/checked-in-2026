# Animation and design library research, Checked-in-2026 v6

Date: 1 January 2027. Versions, release dates and licenses checked on the npm registry.
Sizes marked measured were bundled in this repo with esbuild, minified, gzip level 9,
React external. Other sizes are from the cited comparisons and are labelled as such.

## Candidates

| Library | Latest on npm | License | Size gzip | What it adds here | Verdict |
|---|---|---|---|---|---|
| GSAP core | 3.15.1, 4 Nov 2026 | Standard no-charge, not MIT or open source | 27,684 B measured | Timelines, stagger, elastic and back easing, precise sequencing | Chosen |
| GSAP ScrollTrigger | ships with GSAP 3.15.1 | Same as GSAP | core plus ScrollTrigger 45,272 B measured | Scroll batch reveals, scrub parallax, once triggers | Chosen |
| GSAP SplitText | ships with GSAP 3.15.1 | Same as GSAP | core plus ScrollTrigger plus SplitText 48,417 B measured | Character split for the 2026 year headline | Chosen |
| Motion | 15.1.0, 31 Dec 2026 | MIT | mini about 3.1 KB, scroll build about 26.6 KB in Motion's own comparison | React springs, layout, gestures | Removed. A second engine beside GSAP duplicates work |
| Lenis | 1.3.32, 18 Dec 2026 | MIT | 6,972 B measured | Smooth wheel scroll synced to GSAP ticker, native touch kept | Chosen |
| AOS | 2.3.4, 3 Oct 2018 | MIT | about 6.7 KB JS plus CSS in comparisons | Data attribute reveals only | Rejected, no release in eight years |
| Swiper | 14.6.0, 30 Dec 2026 | MIT | core about 20.7 KB, full about 44.7 KB in comparisons | Full slider UI, effects, virtual slides | Rejected, far heavier than the marquee needs |
| Embla Carousel plus AutoScroll | 8.6.0, 4 Apr 2025 | MIT | 8,899 B measured together | Headless marquee physics, drag, auto scroll, pause on hover | Kept |
| Lottie, lottie-web | 5.13.0, 21 May 2025 | MIT | about 46 to 114 KB depending on build in comparisons | Plays After Effects JSON | Rejected, no authored Lottie asset exists |
| dotLottie web | 0.86.0, 28 Dec 2026 | MIT | WASM runtime about 492 KB gzip in comparisons | Compressed Lottie with state machines | Rejected, runtime cost unjustified |
| Rive canvas-lite | 2.61.0, 17 Dec 2026 | MIT runtime | JS plus WASM about 499 KB gzip in comparisons | Interactive state machine vector animation | Rejected, runtime cost unjustified, no .riv asset |
| anime.js | 5.1.0, 16 Dec 2026 | MIT | animate about 13.2 KB, with timeline and scroll about 19.1 KB in comparisons | Modular tween engine, SVG tools, scroll observer | Strong runner-up. Rejected because GSAP timelines plus ScrollTrigger plus SplitText cover the choreography in one API |
| Splitting.js | 1.1.0, 31 May 2024 | MIT | about 1.5 KB in comparisons | Splits words and chars for CSS | Rejected, SplitText does it inside the chosen engine |
| Vanilla Tilt | 1.8.1, 15 Aug 2023 | MIT | about 8.5 KB minified, not gzip, in its README | Pointer tilt with glare | Rejected, dormant since 2023 and glare breaks the flat design rule. Tilt is implemented with GSAP instead |
| Lucide | lucide-react 1.98.0, 31 Dec 2026 | ISC | per-icon imports | Interface icons | Kept |

## Chosen stack and why

GSAP with ScrollTrigger and SplitText, Lenis, Embla with AutoScroll, Lucide.
One animation engine, one smooth scroll layer, one marquee engine, one icon set.
GSAP is free for commercial use since 3.13 including plugins, but its license is a
proprietary standard no-charge license, not MIT. That is acceptable for this personal
archive site. It would need re-checking before reuse inside a visual animation builder
product, which the license excludes.

Measured cost in this repo: GSAP plus ScrollTrigger plus SplitText 48,417 B gzip,
Lenis 6,972 B gzip, Embla plus AutoScroll 8,899 B gzip.
Production bundle after v6: JS 460.86 KB, 157.49 KB gzip. Before v6 it was
315.94 KB, 103.49 KB gzip. The increase buys the full choreography below.

## Motion implemented in v6

- Hero timeline: file line stagger, SplitText character rise for 2026, masked
  headline word reveal, CHECKED IN stamp slam with boarding pass shake, lede rise,
  route stops pop and dashed legs draw, boarding pass entrance.
- Scroll parallax: year drifts down, boarding pass rises and tilts, scrubbed.
- Section heads reveal with staggered children.
- Project cards batch reveal with stagger and rotation settle, pointer tilt with
  image counter-parallax on fine pointers, elastic reset on leave.
- Certificate cards batch reveal with back easing.
- Timeline dots pop per entry. Counters count to the exact figures with GSAP.
- Capsule seal stamps in on entry, then rotates with scroll scrub.
- Language switch replays masked headline words and section fade rise.
- Marquee auto scrolls, pauses on hover, focus and touch, resumes after drag.
- Lenis smooths wheel scroll only. Touch scrolling stays native.
- prefers-reduced-motion: no Lenis, no GSAP choreography, no marquee autoplay,
  all content visible immediately.

## Sources

- Motion comparison of GSAP and Motion sizes and licensing: https://motion.dev/docs/gsap-vs-motion
- GSAP measured sizes: https://www.crayont.com/journal/gsap-website-animations-fast-2027/
- Lenis and GSAP stack notes: https://adamarant.com/en/blog/immersive-web-stack-in-2026-lenis-gsap-and-what-to-skip
- AOS release history: https://portalzine.de/latest-scrollreveal-solutions-in-javascript/
- Swiper and Embla sizes: https://www.pkgpulse.com/guides/embla-carousel-vs-swiper-vs-splide-2026
- Lottie and Rive runtime weights: http://artofstyleframe.com/blog/lottie-vs-rive-2026/
- anime.js v4 modules and sizes: https://x-apps.dev/anime-js-what-it-is-version-4
- Splitting.js: https://github.com/shshaw/Splitting
- Vanilla Tilt: https://npm.io/package/vanilla-tilt
