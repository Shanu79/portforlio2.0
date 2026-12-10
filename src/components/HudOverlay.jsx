import { useSyncExternalStore } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';

// Live clock, read only in the browser so the server HTML stays stable.
const subscribeClock = (cb) => {
  const id = setInterval(cb, 1000);
  return () => clearInterval(id);
};
const clockNow = () => new Date().toTimeString().slice(0, 8);
const clockServer = () => '--:--:--';

/** Fixed HUD chrome: background grid, scanlines, viewport brackets, progress and readouts. */
export default function HudOverlay({ label }) {
  const time = useSyncExternalStore(subscribeClock, clockNow, clockServer);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const pct = useTransform(scrollYProgress, (v) => String(Math.round(v * 100)).padStart(3, '0'));

  return (
    <>
      <div className="hud-bg" aria-hidden="true" />
      <div className="scanlines" aria-hidden="true" />
      <div className="vignette" aria-hidden="true" />
      <motion.div className="progress" style={{ scaleX: progress }} aria-hidden="true" />
      <div className="hud-frame" aria-hidden="true">
        <span className="hud-frame__c hud-frame__c--tl" />
        <span className="hud-frame__c hud-frame__c--tr" />
        <span className="hud-frame__c hud-frame__c--bl" />
        <span className="hud-frame__c hud-frame__c--br" />
        <div className="hud-read hud-read--l">
          <span className="hud-read__live" />
          <span>SYS.TIME {time}</span>
          <span>LOC {label}</span>
        </div>
        <div className="hud-read hud-read--r">
          <span>SIGNAL ▮▮▮▮▯</span>
          <span>
            SYNC <motion.span>{pct}</motion.span>%
          </span>
        </div>
      </div>
    </>
  );
}
