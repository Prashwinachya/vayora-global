import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** Registers ScrollTrigger once — ES modules evaluate a file only once. */
gsap.registerPlugin(ScrollTrigger);

/** The shared "whip" easing used for every scroll-driven transition. */
export const WHIP = 'power4.out';
export const WHIP_DURATION = 0.45;

export { gsap, ScrollTrigger };
