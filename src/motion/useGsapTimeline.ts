import gsap from "gsap";
import { useLayoutEffect, useRef, type RefObject } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

/**
 * Deterministic GSAP for Remotion.
 *
 * The timeline is built PAUSED inside a gsap.context scoped to `scope`, then
 * seeked to `frame / fps` on every render. GSAP's ticker never drives it, so the
 * same frame always yields the same pixels — regardless of render concurrency.
 *
 *   const root = useRef<HTMLDivElement>(null);
 *   useGsapTimeline(root, (tl) => {
 *     tl.from(".panel", { y: 40, opacity: 0, stagger: 0.08, duration: 0.8, ease: "expo.out" });
 *   });
 */
export const useGsapTimeline = (
  scope: RefObject<HTMLElement | null>,
  build: (tl: gsap.core.Timeline) => void,
): void => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const buildRef = useRef(build);
  buildRef.current = build;

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });
      buildRef.current(tl);
      tlRef.current = tl;
    }, scope);
    return () => ctx.revert();
  }, [scope]);

  useLayoutEffect(() => {
    // suppressEvents=false so onUpdate-driven styling stays in sync while seeking.
    tlRef.current?.seek(frame / fps, false);
  }, [frame, fps]);
};
