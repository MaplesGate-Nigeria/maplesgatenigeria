// Shared pause/resume for looping motion, used by MotionGovernor (off-screen) and ScrollStack (covered cards).
// · Loops: only infinite animations are touched, through the Web Animations API, and only ones paused here are
//   resumed, so one-shot animations (windows switching on) never replay. No DOM attributes are written.
// · Framed SVG documents (<iframe data-live-svg>, same-origin): SMIL via pauseAnimations(), CSS via an injected rule.
// · A card covered by the ScrollStack carries data-stack-covered="true"; nothing inside it may be resumed until it's
//   uncovered (the stack resumes it itself).

const held = new WeakSet<Animation>();
const PAUSE_ID = "motion-pause-rule";

/** True when the element sits inside a ScrollStack card that another card currently covers. */
export const isCovered = (el: Element) => !!el.closest('[data-stack-covered="true"]');

/** Pause (pause = true) or resume the infinite animations inside `el`. */
export function pauseLoops(el: Element, pause: boolean) {
  el.getAnimations({ subtree: true }).forEach((a) => {
    if (a.effect?.getTiming().iterations !== Infinity) return;
    if (!pause) {
      if (held.has(a)) {
        held.delete(a);
        a.play();
      }
    } else if (a.playState === "running") {
      held.add(a);
      a.pause();
    }
  });
}

/** Pause (pause = true) or resume an animated SVG document framed in an iframe. No-op until it has loaded. */
export function pauseFrame(f: HTMLIFrameElement, pause: boolean) {
  const doc = f.contentDocument;
  const svg = doc?.documentElement as (Element & { pauseAnimations?: () => void; unpauseAnimations?: () => void }) | undefined;
  if (!doc || !svg?.pauseAnimations) return;
  const rule = doc.getElementById(PAUSE_ID);
  if (!pause) {
    rule?.remove();
    svg.unpauseAnimations?.();
  } else {
    if (!rule) {
      const st = doc.createElementNS("http://www.w3.org/2000/svg", "style");
      st.id = PAUSE_ID;
      st.textContent = "*{animation-play-state:paused!important}";
      svg.appendChild(st);
    }
    svg.pauseAnimations();
  }
}
