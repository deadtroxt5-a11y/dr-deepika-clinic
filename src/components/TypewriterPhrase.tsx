"use client";
import { useEffect, useState } from "react";

const PHRASES = [
  "feeling genuinely heard.",
  "unhurried conversations.",
  "steady, real change.",
];

export default function TypewriterPhrase() {
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState(PHRASES[0]);
  const [deleting, setDeleting] = useState(false);
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (reduced) {
      setText(PHRASES[0]);
      return;
    }
    const target = PHRASES[idx];
    let delay = deleting ? 36 : 64;

    if (!deleting && text === target) {
      delay = 2200;
    } else if (deleting && text === "") {
      setDeleting(false);
      setIdx((i) => (i + 1) % PHRASES.length);
      return;
    }

    const timer = setTimeout(() => {
      if (!deleting && text === target) {
        setDeleting(true);
      } else if (deleting) {
        setText(target.slice(0, text.length - 1));
      } else {
        setText(target.slice(0, text.length + 1));
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [text, deleting, idx, reduced]);

  return (
    <span className="inline">
      <span className="text-terracotta">{text}</span>
      <span
        aria-hidden="true"
        className="caret-blink ml-0.5 inline-block h-[0.95em] w-[2px] translate-y-[0.12em] bg-terracotta"
      />
    </span>
  );
}
