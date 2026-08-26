"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./official-intro.module.css";

const DESKTOP_INTRO_VIDEO = "/intro/bamarouf-studio-intro-desktop.mp4";
const MOBILE_INTRO_VIDEO = "/intro/bamarouf-studio-intro-mobile.mp4";
const SKIP_EXIT_MS = 260;
const REDUCED_SKIP_EXIT_MS = 80;
const REDUCED_INTRO_MS = 1200;
const INTRO_FALLBACK_MS = 11200;

export function OfficialIntro({
  active,
  label,
  skipLabel,
  onComplete,
}: {
  active: boolean;
  label: string;
  skipLabel: string;
  onComplete: () => void;
}) {
  const [exiting, setExiting] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const completeCalledRef = useRef(false);
  const exitingRef = useRef(false);
  const introTimerRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);

  const finishIntro = useCallback(() => {
    if (completeCalledRef.current) return;
    completeCalledRef.current = true;
    onComplete();
  }, [onComplete]);

  const beginExit = useCallback((duration = SKIP_EXIT_MS) => {
    if (!active || exitingRef.current || completeCalledRef.current) return;

    exitingRef.current = true;

    if (introTimerRef.current) {
      window.clearTimeout(introTimerRef.current);
      introTimerRef.current = null;
    }

    setExiting(true);
    exitTimerRef.current = window.setTimeout(finishIntro, duration);
  }, [active, finishIntro]);

  const skipIntro = useCallback(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    beginExit(reducedMotion ? REDUCED_SKIP_EXIT_MS : SKIP_EXIT_MS);
  }, [beginExit]);

  const handleVideoEnded = useCallback(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    beginExit(reducedMotion ? REDUCED_SKIP_EXIT_MS : SKIP_EXIT_MS);
  }, [beginExit]);

  const handleLoadedMetadata = useCallback(() => {
    if (!active || completeCalledRef.current) return;

    const video = videoRef.current;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!video) return;

    if (video.videoWidth > 0 && video.videoHeight > 0) {
      video.style.setProperty("--intro-video-ratio", String(video.videoWidth / video.videoHeight));
    }

    if (reducedMotion || !Number.isFinite(video.duration)) return;

    if (introTimerRef.current) window.clearTimeout(introTimerRef.current);
    introTimerRef.current = window.setTimeout(
      () => beginExit(SKIP_EXIT_MS),
      Math.ceil(video.duration * 1000) + 600,
    );
  }, [active, beginExit]);

  useEffect(() => {
    if (!active) return;

    completeCalledRef.current = false;
    exitingRef.current = false;
    const resetFrame = window.requestAnimationFrame(() => {
      setExiting(false);
    });
    document.body.classList.add("official-intro-open");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    introTimerRef.current = window.setTimeout(
      () => beginExit(reducedMotion ? REDUCED_SKIP_EXIT_MS : SKIP_EXIT_MS),
      reducedMotion ? REDUCED_INTRO_MS : INTRO_FALLBACK_MS,
    );
    if (videoRef.current && !reducedMotion) {
      void videoRef.current.play().catch(() => {});
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") skipIntro();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(resetFrame);
      if (introTimerRef.current) window.clearTimeout(introTimerRef.current);
      if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
      introTimerRef.current = null;
      exitTimerRef.current = null;
      exitingRef.current = false;
      window.removeEventListener("keydown", handleKeyDown);
      document.body.classList.remove("official-intro-open");
    };
  }, [active, beginExit, skipIntro]);

  if (!active) return null;

  return (
    <div
      className={`${styles.intro} ${exiting ? styles.introSkipping : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={label}
    >
      <div className={styles.scene} aria-hidden="true">
        <video
          aria-hidden="true"
          autoPlay
          className={styles.video}
          controls={false}
          muted
          onEnded={handleVideoEnded}
          onLoadedMetadata={handleLoadedMetadata}
          playsInline
          preload="auto"
          ref={videoRef}
        >
          <source media="(max-width: 767px)" src={MOBILE_INTRO_VIDEO} type="video/mp4" />
          <source media="(min-width: 768px)" src={DESKTOP_INTRO_VIDEO} type="video/mp4" />
        </video>
      </div>
      <button
        aria-label={skipLabel}
        className={styles.skipButton}
        onClick={skipIntro}
        type="button"
      >
        {skipLabel}
      </button>
    </div>
  );
}
