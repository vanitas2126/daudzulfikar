import type { Easing, Variants } from 'framer-motion';
import { EASE } from '../ui';

/**
 * Varian animasi untuk ilustrasi SVG.
 *
 * Pemicu "whileInView" dipasang pada elemen <svg> induk, bukan pada tiap
 * bagian: bagian yang Initially tersembunyi (tergeser keluar layar / terpotong
 * clipPath) tidak akan pernah terdeteksi sebagai "sedang terlihat".
 */
export const DIAGRAM_VIEWPORT = { once: true, margin: '-12% 0px -8% 0px' };

export const rise = (delay = 0, y = 18, duration = 0.8): Variants => ({
  hidden: { opacity: 0, y },
  visible: { opacity: 1, y: 0, transition: { duration, delay, ease: EASE } },
});

export const fade = (delay = 0, duration = 0.8): Variants => ({
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration, delay } },
});

export const draw = (delay = 0, duration = 1.4, ease: Easing = EASE): Variants => ({
  hidden: { pathLength: 0 },
  visible: { pathLength: 1, transition: { duration, delay, ease } },
});

export const pop = (delay = 0): Variants => ({
  hidden: { scale: 0 },
  visible: { scale: 1, transition: { type: 'spring', stiffness: 380, damping: 20, delay } },
});
