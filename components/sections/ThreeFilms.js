"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { Arrow } from "@/components/ui/Button";
import { Bleed, EXPO, SETTLE, Words } from "@/components/motion/Motion";

const LENGTH = 12;

/* Each film has its own colour, its own cast member and its own way of setting type.
   Line times follow what the buddy does on screen. */
const FILMS = [
  {
    id: "find-work",
    name: "Find work",
    beat: "First, the search.",
    stage: "#8FB0EE",
    about: "Giggy, white with a blue hard hat, walks in, waves, searches through a magnifying glass and hops beside a ticked calendar.",
    link: { href: "/jobs", label: "Ask Giggy what’s open" },
    lines: [
      { from: 0, to: 2.9, text: "Find\nwork" },
      { from: 3, to: 4.7, text: "Meet your\nagent." },
      { from: 4.8, to: 7.5, text: "It looks\nhigh and low." },
      { from: 7.7, to: 9.8, text: "One tap\nto apply." },
      { from: 10, to: LENGTH + 1, brand: true, text: "Work that fits you." },
    ],
    // Focus pull: words sharpen the way they do through a lens.
    type: {
      initial: { opacity: 0, filter: "blur(18px)", scale: 1.18 },
      animate: { opacity: 1, filter: "blur(0px)", scale: 1 },
      exit: { opacity: 0, filter: "blur(12px)", scale: 0.94 },
      step: 0.09,
      ease: SETTLE,
    },
  },
  {
    id: "clock-in",
    name: "Clock in",
    beat: "Then, the shift.",
    stage: "#F4A56E",
    about: "The orange buddy hurries in, trips, taps a clock on tiptoe, stands proud and salutes.",
    link: { href: "/jobs?agent=clokky", label: "Ask Clokky for a shift" },
    lines: [
      { from: 0, to: 0.8, text: "Clock\nin" },
      { from: 0.9, to: 3.5, text: "On the way,\nright on time." },
      { from: 4, to: 7.4, text: "Clock in\nwith a tap." },
      { from: 7.6, to: 9.7, text: "Every hour\ncounted." },
      { from: 10, to: LENGTH + 1, brand: true, text: "Show up. It counts." },
    ],
    // Second hand: words tick into place one at a time.
    type: {
      initial: { opacity: 0, rotate: -24, y: 26 },
      animate: { opacity: 1, rotate: 0, y: 0 },
      exit: { opacity: 0, rotate: 10, y: -18 },
      step: 0.13,
      ease: [0.3, 1.7, 0.5, 1],
    },
  },
  {
    id: "get-paid",
    name: "Get paid",
    beat: "Then, the money.",
    stage: "#F5C542",
    about: "The white buddy yawns, a gold coin bounces off its hat, it catches the coin and dances in confetti.",
    link: { href: "/#workers", label: "Work out your pay" },
    lines: [
      { from: 0, to: 2.8, text: "Get\npaid" },
      { from: 3, to: 5.7, text: "Pay you can\nsee coming." },
      { from: 6.2, to: 9.6, text: "Shift done.\nGet paid." },
      { from: 10, to: LENGTH + 1, brand: true, text: "Hours in. Money out." },
    ],
    // Coin drop: words fall and bounce.
    type: {
      initial: { opacity: 0, y: -90 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: 50 },
      step: 0.08,
      ease: [0.3, 1.6, 0.6, 1],
    },
  },
];

const wrap = (n) => (n + FILMS.length) % FILMS.length;

export default function ThreeFilms() {
  const [[index, direction], setSlide] = useState([0, 1]);
  const [paused, setPaused] = useState(false);
  const [line, setLine] = useState(0);
  // Counts film changes. Each one sends a title card across the stage.
  const [cut, setCut] = useState(0);
  const stage = useRef(null);
  // Keyed by film: during a change two slides are mounted, and the one leaving must not clear the other's.
  const videos = useRef({});
  const bars = useRef([]);
  const clock = useRef(null);
  const opened = useRef(false);
  const drag = useRef(null);
  const still = useReducedMotion();
  const visible = useInView(stage, { amount: 0.4 });
  const near = useInView(stage, { margin: "600px", once: true });
  const [started, setStarted] = useState(false);
  const film = FILMS[index];
  // With reduced motion a film only runs once someone presses play.
  const playing = visible && !paused && (!still || started);

  const keepVideo = useCallback((id, el) => {
    videos.current[id] = el;
  }, []);

  const go = useCallback(
    (next, way) => {
      if (wrap(next) === index) return;
      setSlide([wrap(next), way]);
      setLine(0);
      setCut((n) => n + 1);
    },
    [index],
  );

  useEffect(() => {
    const el = videos.current[FILMS[index].id];
    if (!el) return;
    if (playing) el.play().catch(() => {});
    else el.pause();
  }, [playing, index, near]);

  // One loop reads the film's clock and drives both the captions and the progress bar.
  useEffect(() => {
    let frame;
    const tick = () => {
      const t = videos.current[FILMS[index].id]?.currentTime ?? 0;
      bars.current.forEach((bar, i) => {
        if (bar) bar.style.transform = `scaleX(${i === index ? Math.min(t / LENGTH, 1) : 0})`;
      });
      if (clock.current) clock.current.textContent = `00:${String(Math.min(Math.floor(t), LENGTH)).padStart(2, "0")}`;
      const now = FILMS[index].lines.findLastIndex((l) => t >= l.from);
      setLine((was) => (was === now ? was : now));
      frame = requestAnimationFrame(tick);
    };
    if (playing) frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [index, playing]);

  // The first time the stage comes into view, the first film gets its title card too.
  useEffect(() => {
    if (!visible || opened.current || still) return;
    opened.current = true;
    setCut((n) => n || 1);
  }, [visible, still]);

  const toggle = () => {
    if (playing) setPaused(true);
    else {
      setPaused(false);
      setStarted(true);
    }
  };

  return (
    <Bleed aria-labelledby="films-title" className="bg-ink pt-20 text-white lg:pt-32">
      <div className="shell on-ink flex flex-wrap items-end justify-between gap-x-10 gap-y-6 pb-10 lg:pb-16">
        <div>
          <p className="kicker pb-5 text-sun">Now showing</p>
          <Words id="films-title" text={"Three films.\nOne shift."} className="text-display font-bold" />
        </div>
        <p className="max-w-[25rem] text-lead text-line-strong">
          Finding it, showing up, getting paid. Twelve seconds each. Swipe, or let them run.
        </p>
      </div>

      <div
        ref={stage}
        role="group"
        aria-roledescription="carousel"
        aria-label="Three films"
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") go(index + 1, 1);
          if (event.key === "ArrowLeft") go(index - 1, -1);
        }}
        onPointerDown={(event) => {
          if (event.isPrimary && !event.target.closest("a, button")) drag.current = event.clientX;
        }}
        onPointerUp={(event) => {
          if (drag.current === null) return;
          const moved = event.clientX - drag.current;
          drag.current = null;
          if (Math.abs(moved) > 48) go(index + (moved < 0 ? 1 : -1), moved < 0 ? 1 : -1);
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        className="on-light relative h-[min(54rem,calc(100svh-4.5rem))] min-h-[38rem] cursor-grab touch-pan-y select-none overflow-hidden text-ink active:cursor-grabbing"
        style={{ backgroundColor: film.stage }}
      >
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={film.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`Film ${index + 1} of 3: ${film.name}`}
            // The films swap while the title card covers the stage.
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0, delay: still ? 0 : CUT * 0.48 }}
            className="absolute inset-0"
            style={{ backgroundColor: film.stage }}
          >
            <Slide
              film={film}
              line={line}
              onVideo={keepVideo}
              load={near}
              direction={direction}
              onEnded={() => go(index + 1, 1)}
            />
          </motion.div>
        </AnimatePresence>

        {cut > 0 && !still && <TitleCard key={cut} film={film} number={index + 1} way={direction} />}

        <div className="pointer-events-none absolute inset-x-0 top-0 z-10">
          <div className="shell flex items-center justify-between gap-4 pt-5 sm:pt-7">
            <p className="kicker whitespace-nowrap">
              <span className="max-sm:hidden">Giggy presents ·</span> Film 0{index + 1}
            </p>
            <p aria-hidden="true" className="tabular whitespace-nowrap font-mono text-xs font-semibold tracking-[0.08em]">
              <span ref={clock}>00:00</span> / 00:{LENGTH}
            </p>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 z-10">
          <div className="shell flex items-end gap-3 pb-5 sm:gap-6 sm:pb-8">
            <div role="group" aria-label="Choose a film" className="grid flex-1 grid-cols-3 gap-2 sm:gap-4">
              {FILMS.map((f, i) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={i === index}
                  onClick={() => {
                    go(i, i >= index ? 1 : -1);
                    const same = i === index && videos.current[f.id];
                    if (same) same.currentTime = 0;
                  }}
                  className={`display flex min-h-11 flex-col justify-end gap-2 whitespace-nowrap text-left text-lg leading-none transition-opacity sm:text-[1.75rem] ${
                    i === index ? "" : "opacity-60 hover:opacity-100"
                  }`}
                >
                  <span>
                    <span className="pr-2 font-mono text-[0.5em] font-semibold tracking-normal max-sm:hidden">0{i + 1}</span>
                    {f.name}
                  </span>
                  <span aria-hidden="true" className="block h-1 w-full overflow-hidden bg-ink/20">
                    <span
                      ref={(el) => {
                        bars.current[i] = el;
                      }}
                      className="block h-full origin-left bg-ink"
                      style={{ transform: "scaleX(0)" }}
                    />
                  </span>
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <Control label="Previous film" onClick={() => go(index - 1, -1)} className="max-sm:hidden">
                <ArrowLeft className="size-5" />
              </Control>
              <Control label={playing ? "Pause film" : "Play film"} onClick={toggle}>
                {playing ? <Pause className="size-5" fill="currentColor" /> : <Play className="size-5" fill="currentColor" />}
              </Control>
              <Control label="Next film" onClick={() => go(index + 1, 1)} className="max-sm:hidden">
                <ArrowRight className="size-5" />
              </Control>
            </div>
          </div>
        </div>
      </div>
    </Bleed>
  );
}

const CUT = 1.5;

/** The cut between films: an ink card crosses the stage carrying the next film's name. */
function TitleCard({ film, number, way }) {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ x: `${way * 100}%` }}
      animate={{ x: [`${way * 100}%`, "0%", "0%", `${way * -100}%`] }}
      transition={{ duration: CUT, times: [0, 0.36, 0.6, 1], ease: [[0.7, 0, 0.2, 1], "linear", [0.7, 0, 0.2, 1]] }}
      className="pointer-events-none absolute inset-0 z-20 flex items-center bg-ink"
      style={{ color: film.stage }}
    >
      <div className="shell">
        <p className="kicker pb-4 text-white">Film 0{number} of 03 · {film.beat}</p>
        <p className="display overflow-hidden text-[clamp(5rem,2rem+17vw,22rem)] leading-[0.82]">
          <motion.span className="block" initial={{ y: "105%" }} animate={{ y: "0%" }} transition={{ duration: 0.7, delay: CUT * 0.2, ease: EXPO }}>
            {film.name}
          </motion.span>
        </p>
        <span className="mt-8 block h-0.5 overflow-hidden bg-white/20">
          <motion.span className="block h-full origin-left bg-current" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: CUT * 0.7, delay: CUT * 0.15, ease: "linear" }} />
        </span>
      </div>
    </motion.div>
  );
}

function Control({ label, className = "", children, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={`flex size-12 items-center justify-center rounded-full bg-ink text-white transition duration-200 ease-settle hover:scale-110 active:scale-95 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

function Slide({ film, line, onVideo, load, direction, onEnded }) {
  const current = film.lines[Math.max(0, Math.min(line, film.lines.length - 1))];
  const { type } = film;
  let n = 0;
  return (
    <div className="relative h-full">
      {/* The studio light falls on the buddy and fades into the stage colour. */}
      <motion.div
        initial={{ x: direction * 90, scale: 1.1 }}
        animate={{ x: 0, scale: 1 }}
        transition={{ duration: 1.6, delay: CUT * 0.5, ease: EXPO }}
        className="absolute left-0 top-0 aspect-[576/630] h-[62%] max-w-full md:h-[97%] md:max-w-[52%] 2xl:left-[5%]"
        style={{
          maskImage: "radial-gradient(ellipse 64% 62% at 40% 47%, #000 55%, transparent 100%), linear-gradient(90deg, #000 82%, transparent 99%), linear-gradient(#000 90%, transparent 100%)",
          maskComposite: "intersect",
        }}
      >
        <video
          ref={(el) => onVideo(film.id, el)}
          muted
          playsInline
          preload={load ? "auto" : "none"}
          poster={`/films/${film.id}.webp`}
          src={load ? `/films/${film.id}.mp4` : undefined}
          aria-label={film.about}
          onEnded={onEnded}
          className="pointer-events-none size-full object-cover object-left"
        />
      </motion.div>

      <div className="absolute inset-x-5 bottom-[6.75rem] flex flex-col items-start gap-4 md:inset-x-auto md:bottom-auto md:left-[48%] md:right-6 md:top-[45%] md:-translate-y-1/2 lg:gap-8">
        <p className="sr-only">
          {film.name}. {film.lines.map((l) => l.text.replace("\n", " ")).join(" ")}
        </p>
        <div aria-hidden="true" className="display flex min-h-[2lh] w-full items-end text-[clamp(3.25rem,0.6rem+7.6vw,10rem)] leading-[0.86] md:items-center">
          <AnimatePresence mode="wait">
            <motion.div key={current.from} initial="initial" animate="animate" exit="exit">
              {current.brand ? (
                <motion.div variants={{ ...type, exit: { ...type.exit, transition: { duration: 0.2 } } }} transition={{ duration: 0.6, ease: type.ease }}>
                  <span className="block whitespace-nowrap">Clock In,</span>
                  <span className="block whitespace-nowrap">Get Paid</span>
                  <span className="block pt-4 font-sans text-[max(1rem,0.2em)] font-semibold normal-case leading-tight tracking-[-0.02em] [font-stretch:100%]">Giggy. {current.text}</span>
                </motion.div>
              ) : (
                current.text.split("\n").map((row) => (
                  <span key={row} className="block whitespace-nowrap">
                    {row.split(" ").map((word) => (
                      <motion.span
                        key={word}
                        variants={{ ...type, exit: { ...type.exit, transition: { duration: 0.2 } } }}
                        transition={{ duration: 0.55, delay: n++ * type.step, ease: type.ease }}
                        className="mr-[0.2em] inline-block origin-bottom-left last:mr-0"
                      >
                        {word}
                      </motion.span>
                    ))}
                  </span>
                ))
              )}
            </motion.div>
          </AnimatePresence>
        </div>
        <Link href={film.link.href} className="group/btn flex min-h-12 items-center gap-2.5 rounded-control bg-ink px-6 text-base font-semibold text-white transition duration-200 ease-settle hover:-translate-y-0.5 hover:shadow-lift active:translate-y-0 active:scale-[0.97]">
          {film.link.label}
          <Arrow />
        </Link>
      </div>
    </div>
  );
}
