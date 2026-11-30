"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import useWebsite from "../hooks/useWebsite";
import styles from "./WebsiteIntro.module.css";

const introDuration = 2500;
const revealDuration = 0.5;
const ease = [0.22, 1, 0.36, 1];
const logoSlices = [0, 1, 2, 3, 4];

export default function WebsiteIntro({ children }) {
  const { site } = useWebsite();
  const [visible, setVisible] = useState(true);
  const content = useRef(null);
  const reducedMotion = useReducedMotion();
  const brand = site?.brand;
  const logo = brand?.logoUrl || "/dealbhaiya-saathi-logo.png";

  useEffect(() => {
    if (!visible) return;
    const element = content.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    element.inert = true;
    const timer = setTimeout(() => setVisible(false), introDuration);
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      element.inert = false;
    };
  }, [visible]);

  return (
    <>
      <noscript>
        <style>{".website-intro { display: none !important; }"}</style>
      </noscript>
      <AnimatePresence>
        {visible && (
          <motion.div
            key="website-intro"
            className={`website-intro ${styles.screen}`}
            role="status"
            aria-label={`Welcome to ${brand?.name || "DealBhaiya"}. Loading website.`}
            initial={{ clipPath: "circle(150% at 50% 50%)", opacity: 1 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { clipPath: "circle(0% at 50% 50%)" }
            }
            transition={{ duration: revealDuration, ease: [0.76, 0, 0.24, 1] }}
          >
            <motion.div
              className={styles.light}
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={
                reducedMotion
                  ? { opacity: 1 }
                  : { opacity: [0, 0.8, 0.5], x: ["-18%", "18%"] }
              }
              transition={{ duration: 2.5, ease: "easeInOut" }}
            />
            <div className={styles.topline} aria-hidden="true">
              <span>{brand?.name || "DealBhaiya"}</span>
              <span>A NEW CHAPTER</span>
            </div>
            <motion.div
              className={styles.center}
              exit={{ opacity: 0, ...(reducedMotion ? {} : { scale: 0.96 }) }}
              transition={{ duration: 0.2 }}
            >
              <motion.div
                className={styles.seal}
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <svg viewBox="0 0 56 56" fill="none">
                  <circle
                    cx="28"
                    cy="28"
                    r="25"
                    stroke="#c8b48d"
                    strokeOpacity="0.25"
                  />
                  <motion.circle
                    cx="28"
                    cy="28"
                    r="25"
                    stroke="#a68145"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{
                      duration: introDuration / 1000,
                      ease: "easeInOut",
                    }}
                    style={{ rotate: -90, transformOrigin: "center" }}
                  />
                  <motion.path
                    d="M20 28h16M28 20v16"
                    stroke="#a68145"
                    strokeWidth="1"
                    initial={{ opacity: 0 }}
                    animate={{
                      opacity: 1,
                      ...(reducedMotion ? {} : { rotate: 90 }),
                    }}
                    transition={{ delay: 0.2, duration: 1.7, ease }}
                  />
                </svg>
              </motion.div>
              <motion.p
                className={styles.eyebrow}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.5 }}
              >
                YOUR NEXT CHAPTER, BEAUTIFULLY CONNECTED
              </motion.p>
              <div
                className={styles.logo}
                role="img"
                aria-label={brand?.name || "DealBhaiya"}
              >
                {logoSlices.map((slice) => (
                  <motion.div
                    key={slice}
                    className={styles.slice}
                    style={{
                      clipPath: `inset(0 ${80 - slice * 20}% 0 ${slice * 20}%)`,
                    }}
                    initial={
                      reducedMotion
                        ? { opacity: 0 }
                        : {
                            opacity: 0,
                            y: slice % 2 ? -22 : 22,
                            filter: "blur(5px)",
                          }
                    }
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{
                      delay: 0.28 + slice * 0.075,
                      duration: 0.8,
                      ease,
                    }}
                  >
                    <img
                      src={logo}
                      alt=""
                      aria-hidden="true"
                      width="2172"
                      height="724"
                      fetchPriority={slice === 0 ? "high" : "auto"}
                    />
                  </motion.div>
                ))}
                {!reducedMotion && (
                  <motion.span
                    className={styles.shine}
                    aria-hidden="true"
                    initial={{ x: "-150%" }}
                    animate={{ x: "440%" }}
                    transition={{
                      delay: 1.15,
                      duration: 0.8,
                      ease: "easeInOut",
                    }}
                  />
                )}
              </div>
              <motion.p
                className={styles.tagline}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9, duration: 0.6, ease }}
              >
                {(brand?.tagline || "HAR DEAL KA SAATHI")
                  .replace(/\bsathi\b/gi, "saathi")
                  .toUpperCase()}
              </motion.p>
              <motion.div
                className={styles.rule}
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 1.15, duration: 0.7, ease }}
              />
              <motion.p
                className={styles.caption}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.3, duration: 0.5 }}
              >
                Preparing your property journey
              </motion.p>
            </motion.div>
            <div className={styles.footer}>
              {["Discover", "Connect", "Belong"].map((word, index) => (
                <motion.span
                  key={word}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.65 + index * 0.15, duration: 0.5 }}
                >
                  {word}
                </motion.span>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div ref={content}>{children}</div>
    </>
  );
}
