import { useEffect, useLayoutEffect, useRef, useState } from "react";

const STORAGE_KEY = "dm-intro-seen";
const NAME_IN_MS = 1000;

function isBot() {
  const ua = navigator.userAgent || "";
  return /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegram|lighthouse|headless|prerender|gptbot|chatgpt|claudebot|perplexity/i.test(ua);
}

function shouldPlay() {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  if (path !== "/") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (isBot()) return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get("intro") === "1") return true;
  try {
    return sessionStorage.getItem(STORAGE_KEY) !== "1";
  } catch {
    return true;
  }
}

function releaseHero() {
  const root = document.documentElement;
  root.classList.remove("hero-hold");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  root.classList.add("hero-go");
  window.setTimeout(() => root.classList.remove("hero-go"), 1800);
}

function nameElapsed() {
  const readyAt = window.__dmIntroReady;
  if (!readyAt) return 0;
  return Date.now() - readyAt;
}

export default function Intro() {
  const [phase, setPhase] = useState(() => {
    if (typeof window === "undefined") return "gone";
    return shouldPlay() ? "in" : "gone";
  });
  const [nameReady, setNameReady] = useState(() => {
    if (typeof window === "undefined") return false;
    return Boolean(window.__dmIntroReady);
  });
  const play = useRef(phase === "in");
  const delayMs = useRef(null);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!play.current || reduce) {
      root.classList.remove("show-intro", "hero-hold", "intro-ready");
      return undefined;
    }
    root.classList.remove("show-intro");
    root.classList.add("hero-hold");
    return undefined;
  }, []);

  useEffect(() => {
    if (!play.current) return undefined;
    if (window.__dmIntroReady) {
      setNameReady(true);
      return undefined;
    }
    const onReady = () => setNameReady(true);
    window.addEventListener("dm-intro-ready", onReady);
    const fallback = window.setTimeout(onReady, 900);
    return () => {
      window.removeEventListener("dm-intro-ready", onReady);
      window.clearTimeout(fallback);
    };
  }, []);

  useEffect(() => {
    if (!play.current || !nameReady) return undefined;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const started = window.__dmIntroStart || Date.now();
    const readyAt = window.__dmIntroReady || Date.now();
    const fade = reduce ? 0 : 700;
    const leaveAt = Math.max(0, Math.max(started + 2200, readyAt + 1500) - Date.now());
    const leaveTimer = window.setTimeout(() => setPhase("out"), leaveAt);
    const doneTimer = window.setTimeout(() => {
      try {
        sessionStorage.setItem(STORAGE_KEY, "1");
      } catch {
        /* private browsing */
      }
      setPhase("gone");
      document.documentElement.classList.remove("intro-ready");
      releaseHero();
    }, leaveAt + fade);
    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(doneTimer);
    };
  }, [nameReady]);

  if (phase === "gone") return null;

  if (nameReady && delayMs.current === null && typeof window !== "undefined") {
    delayMs.current = -Math.min(nameElapsed(), NAME_IN_MS);
  }
  const settled = nameReady && delayMs.current !== null && delayMs.current <= -NAME_IN_MS;
  const nameStyle = nameReady && !settled && delayMs.current !== null
    ? { animationDelay: `${delayMs.current}ms` }
    : undefined;

  return (
    <div className={`intro${phase === "out" ? " out" : ""}`} aria-hidden={phase === "out"}>
      <p
        className={`intro-name${nameReady ? " in" : ""}${settled ? " settled" : ""}`}
        style={nameStyle}
      >
        Driftmates
      </p>
    </div>
  );
}
