"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Cloud, renderSimpleIcon } from "react-icon-cloud";
import { CLOUD_ICONS } from "@/data/cloudIcons";

const BG_HEX = "#080808";
const ICON_SIZE = 40;

const AMBIENT = {
  yawSpeed: 0,
  pitchFreq: 0,
  pitchAmp: 0,
};

const TAG_OPTIONS = {
  bgColour: "#0000",
  bgOutline: "#0000",
  outlineColour: "#0000",
  outlineMethod: "none",
  dragControl: false,
  wheelZoom: false,
  zoom: 1,
  zoomMin: 1,
  zoomMax: 1,
  maxSpeed: 0.35,
  minSpeed: 0,
  depth: 0.9,
  radius: 300,
  shuffle: true,
  frontSelect: false,
  reverse: true,
  imageScale: 2,
  transDur: 400,
};

const CONTAINER_STYLE = {
  display: "flex",
  justifyContent: "center",
  width: "100%",
};

const CANVAS_PROPS = {
  width: 1000,
  height: 1000,
  style: { width: "100%", height: "auto", maxWidth: "100%" },
};

/**
 * Interactive 3D tag cloud of the tech stack (react-icon-cloud + TagCanvas).
 * Rendered client-side only — TagCanvas needs a real canvas.
 *
 * TagCanvas has no idle spin of its own: with `dragControl` it only rotates
 * while dragging, and with mouse-follow it only tilts on hover. This component
 * drives an ambient rotation and hands control back to the pointer on hover.
 */
export default function TechCloud() {
  const [mounted, setMounted] = useState(false);
  const rootRef = useRef(null);
  const pointerOverRef = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return undefined;

    const canvas = rootRef.current?.querySelector("canvas");
    if (!canvas) return undefined;

    const enter = () => {
      pointerOverRef.current = true;
    };
    const leave = () => {
      pointerOverRef.current = false;
    };

    canvas.addEventListener("pointerenter", enter);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("touchend", leave);

    return () => {
      canvas.removeEventListener("pointerenter", enter);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("touchend", leave);
    };
  }, [mounted]);

  useEffect(() => {
    if (!mounted) return undefined;
    if (AMBIENT.yawSpeed === 0 && AMBIENT.pitchAmp === 0) return undefined;

    let frame = 0;
    let blend = 0;
    let fromYaw = 0;
    let fromPitch = 0;
    let yawPhase = 0;
    let pitchPhase = 0;
    const startedAt = performance.now();

    const tick = (now) => {
      const canvas = rootRef.current?.querySelector("canvas");
      const tc = canvas && window.TagCanvas?.tc?.[canvas.id];

      if (tc && !tc.paused) {
        const t = (now - startedAt) / 1000;

        if (pointerOverRef.current) {
          blend = 0;
        } else {
          if (blend === 0) {
            fromYaw = tc.yaw;
            fromPitch = tc.pitch;
            yawPhase = fromYaw - t * AMBIENT.yawSpeed;
            const scaled =
              AMBIENT.pitchAmp === 0
                ? 0
                : Math.max(-1, Math.min(1, fromPitch / AMBIENT.pitchAmp));
            pitchPhase =
              AMBIENT.pitchAmp === 0
                ? 0
                : Math.asin(scaled) - t * AMBIENT.pitchFreq;
          }
          blend = Math.min(1, blend + 0.02);

          const targetYaw = yawPhase + t * AMBIENT.yawSpeed;
          const targetPitch =
            Math.sin(t * AMBIENT.pitchFreq + pitchPhase) * AMBIENT.pitchAmp;
          const rest = 1 - blend;

          tc.initial = [0, 0];
          tc.yaw = fromYaw * rest + targetYaw * blend;
          tc.pitch = fromPitch * rest + targetPitch * blend;
        }
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [mounted]);

  const tags = useMemo(
    () =>
      CLOUD_ICONS.map((icon) =>
        renderSimpleIcon({
          icon,
          size: ICON_SIZE,
          bgHex: BG_HEX,
          fallbackHex: "#F5F5F5",
          minContrastRatio: 1.4,
          aProps: {
            tabIndex: -1,
            "aria-hidden": true,
            onClick: (e) => e.preventDefault(),
          },
        })
      ),
    []
  );

  if (!mounted) {
    return <div className="w-full aspect-square" aria-hidden="true" />;
  }

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label="Technologies I work with"
      className="w-full"
    >
      <Cloud
        id="about-tech-cloud"
        options={TAG_OPTIONS}
        containerProps={{ style: CONTAINER_STYLE }}
        canvasProps={CANVAS_PROPS}
      >
        {tags}
      </Cloud>
    </div>
  );
}
