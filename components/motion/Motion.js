"use client";

import { useRef } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";

export const SETTLE = [0.2, 0.8, 0.2, 1];
/** Fast out, long settle. Used for anything large: headlines, panels, curtains. */
export const EXPO = [0.16, 1, 0.3, 1];

/** Visitors who ask for less motion get fades only. */
export const MotionRoot = ({ children }) => <MotionConfig reducedMotion="user">{children}</MotionConfig>;

/** Rises into place once, the first time it scrolls into view. */
export function Reveal({ as = "div", delay = 0, y = 40, children, ...props }) {
  const Tag = motion[as];
  return (
    <Tag
      data-reveal=""
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 1.1, delay, ease: EXPO }}
      {...props}
    >
      {children}
    </Tag>
  );
}

/** Heading that comes up word by word from behind a line. Screen readers get the plain sentence. */
export function Words({ as: Tag = "h2", text, className = "", delay = 0, now = false, ...props }) {
  const lines = text.split("\n");
  const show = { y: "0%", rotate: 0 };
  let n = 0;
  return (
    <Tag className={className} {...props}>
      <span className="sr-only">{lines.join(" ")}</span>
      <motion.span
        aria-hidden="true"
        initial="hidden"
        {...(now ? { animate: "show" } : { whileInView: "show", viewport: { once: true, margin: "0px 0px -12% 0px" } })}
      >
        {lines.map((line) => (
          <span key={line} className={lines.length > 1 ? "block" : undefined}>
            {line.split(" ").map((word, i) => (
              <span key={i}>
                <span className="-mx-[0.06em] -mb-[0.12em] -mt-[0.06em] inline-block overflow-hidden px-[0.06em] pb-[0.12em] pt-[0.06em] align-bottom">
                  <motion.span
                    data-reveal=""
                    className="inline-block origin-bottom-left"
                    variants={{ hidden: { y: "110%", rotate: 0 }, show }}
                    transition={{ duration: 1.15, delay: delay + n++ * 0.07, ease: EXPO }}
                  >
                    {word}
                  </motion.span>
                </span>{" "}
              </span>
            ))}
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}

/** Drifts against the scroll. Positive `by` lags behind, negative runs ahead. */
export function Parallax({ by = 60, children, className }) {
  const ref = useRef(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useSpring(useTransform(scrollYProgress, [0, 1], [-by, by]), { stiffness: 120, damping: 30, mass: 0.4 });
  return (
    <div ref={ref} className={className}>
      <motion.div style={still ? undefined : { y }}>{children}</motion.div>
    </div>
  );
}

/** A list whose rows glide to their new places when results are filtered or re-ranked. */
export function GlideList({ items, className }) {
  return (
    <ul className={className}>
      <AnimatePresence mode="popLayout" initial={false}>
        {items.map(({ id, node }) => (
          <motion.li
            key={id}
            layout="position"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.45, ease: SETTLE }}
          >
            {node}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

/** A full-width band that opens out from a rounded panel to the page edges as it scrolls in. */
export function Bleed({ className = "", style, children, ...props }) {
  const ref = useRef(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.4"] });
  const open = useSpring(scrollYProgress, { stiffness: 220, damping: 40, mass: 0.4 });
  // The markup is the same with or without motion, so the server and the browser always agree.
  const clipPath = useTransform(open, (v) => {
    const k = still ? 0 : 1 - v;
    return `inset(0 ${k * 3.5}% 0 ${k * 3.5}% round ${k * 44}px ${k * 44}px 0 0)`;
  });
  return (
    <motion.section ref={ref} data-reveal="" className={className} style={{ ...style, clipPath }} {...props}>
      {children}
    </motion.section>
  );
}

function ScrollWord({ progress, from, to, still, children }) {
  const opacity = useTransform(progress, [from, to], still ? [1, 1] : [0.16, 1]);
  return (
    <motion.span data-ink="" style={{ opacity }}>
      {children}
    </motion.span>
  );
}

/** A statement that inks itself in as it is read: each word darkens as the page scrolls past it. */
export function ScrollText({ parts, className = "" }) {
  const ref = useRef(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.86", "end 0.5"] });
  const total = parts.length;
  return (
    <p ref={ref} className={className}>
      {parts.map((part, i) => (
        <span key={i}>
          <ScrollWord progress={scrollYProgress} from={i / total} to={Math.min(1, (i + 3) / total)} still={still}>
            {part}
          </ScrollWord>{" "}
        </span>
      ))}
    </p>
  );
}
