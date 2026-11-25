import { useEffect, useRef, useState } from "react";
import {
  BoxGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NoToneMapping,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  ShadowMaterial,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
  type Material,
  type Object3D,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useI18n } from "@/lib/i18n";
import { COLORWAYS, PAD_KEYS, onPadPress, type PadKeyDef, type PadKeyId, type PadTarget } from "@/lib/pad";
import { INK } from "@/lib/palette";
import type { Point, Theme } from "@/lib/theme";
import { cn } from "@/utils/cn";

/**
 * The home page's 3D macro pad. Plain three.js inside one effect: the scene is
 * tiny, and owning the render loop makes it easy to pause when the canvas is
 * off-screen or the tab is hidden.
 */

interface MacroPadProps {
  theme: Theme;
  /** Index into COLORWAYS. */
  colorway: number;
  onAction: (target: PadTarget, origin?: Point) => void;
  className?: string;
}

interface PadApi {
  setTheme: (theme: Theme) => void;
  setColorway: (index: number) => void;
  setLabels: (labels: Record<PadKeyId, string>, themeLabel: string) => void;
}

interface KeyState {
  def: PadKeyDef;
  holder: Group;
  material: MeshStandardMaterial;
  canvas: HTMLCanvasElement;
  texture: CanvasTexture;
  label: string;
  target: Color;
  y: number;
  v: number;
  intro: number;
  delay: number;
  pulseFrom: number;
  pulseUntil: number;
}

const GAP = 0.13;
const CAP_H = 0.44;
const REST_Y = 0.33;
const TRAVEL = 0.1;
const BASE_YAW = -0.48;
const MONO = '"DM Mono", ui-monospace, monospace';
const CASE: Record<Theme, string> = { light: "#3B3351", dark: "#51466C" };

function easeOutBack(x: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2;
}

/** Rounded box with its top pulled inward — the sculpted keycap taper. */
function keycapGeometry(w: number, d: number): RoundedBoxGeometry {
  const geometry = new RoundedBoxGeometry(w, CAP_H, d, 5, 0.085);
  const position = geometry.attributes.position;
  const inset = 0.075;
  for (let i = 0; i < position.count; i++) {
    const t = (position.getY(i) + CAP_H / 2) / CAP_H;
    position.setX(i, position.getX(i) * (1 - (2 * inset * t) / w));
    position.setZ(i, position.getZ(i) * (1 - (2 * inset * t) / d));
  }
  position.needsUpdate = true;
  return geometry;
}

/** Legends are drawn with the 2D canvas so they share the site's typeface. */
function drawLegend(canvas: HTMLCanvasElement, def: PadKeyDef, label: string) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);
  ctx.globalAlpha = 0.92;
  ctx.fillStyle = INK;
  ctx.strokeStyle = INK;
  ctx.textBaseline = "alphabetic";

  if (def.id === "enter") {
    ctx.lineWidth = 13;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(150, 50);
    ctx.lineTo(150, 98);
    ctx.lineTo(46, 98);
    ctx.moveTo(80, 64);
    ctx.lineTo(46, 98);
    ctx.lineTo(80, 132);
    ctx.stroke();
  } else {
    ctx.font = `500 112px ${MONO}`;
    ctx.fillText(def.legend, 28, 118);
  }

  const spacing = 4;
  const maxWidth = width - 60;
  let size = 42;
  const measure = () => {
    ctx.font = `500 ${size}px ${MONO}`;
    return ctx.measureText(label).width + spacing * (label.length - 1);
  };
  while (measure() > maxWidth && size > 16) size -= 1;

  let x = 32;
  for (const char of label) {
    ctx.fillText(char, x, height - 36);
    x += ctx.measureText(char).width + spacing;
  }
  ctx.globalAlpha = 1;
}

export function MacroPad({ theme, colorway, onAction, className }: MacroPadProps) {
  const { content } = useI18n();
  const labels = content.macroPad.keyLabels;
  const themeWord = theme === "dark" ? content.macroPad.themeToLight : content.macroPad.themeToDark;
  const mountRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<PadApi | null>(null);
  const actionRef = useRef(onAction);
  const themeRef = useRef(theme);
  const colorwayRef = useRef(colorway);
  const labelsRef = useRef(labels);
  const themeWordRef = useRef(themeWord);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    actionRef.current = onAction;
  }, [onAction]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setFailed(true);
      return;
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = NoToneMapping;
    renderer.shadowMap.enabled = true;

    const canvas = renderer.domElement;
    canvas.style.cssText = "display:block;width:100%;height:100%;touch-action:pan-y;outline:none;";
    canvas.setAttribute("aria-hidden", "true");
    mount.appendChild(canvas);

    /* ---------- scene ---------- */
    const scene = new Scene();
    const camera = new PerspectiveCamera(28, 1, 0.1, 60);
    const rig = new Group();
    scene.add(rig);

    const hemi = new HemisphereLight(0xffffff, 0xb9a8d6, themeRef.current === "dark" ? 1.3 : 1.55);
    scene.add(hemi);

    const sun = new DirectionalLight(0xffffff, 2.1);
    sun.position.set(-4, 8, 5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -5;
    sun.shadow.camera.right = 5;
    sun.shadow.camera.top = 5;
    sun.shadow.camera.bottom = -5;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 24;
    sun.shadow.radius = 5;
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.03;
    scene.add(sun);

    const groundMaterial = new ShadowMaterial({
      color: 0x1c1626,
      opacity: themeRef.current === "dark" ? 0.4 : 0.2,
    });
    const ground = new Mesh(new PlaneGeometry(18, 18), groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.62;
    ground.receiveShadow = true;
    scene.add(ground);

    const caseMaterial = new MeshStandardMaterial({ color: CASE[themeRef.current], roughness: 0.78 });
    const caseTarget = new Color(CASE[themeRef.current]);
    const plate = new Mesh(new RoundedBoxGeometry(3.62, 0.4, 3.62, 5, 0.18), caseMaterial);
    plate.position.y = -0.2;
    plate.castShadow = true;
    plate.receiveShadow = true;
    rig.add(plate);

    /* ---------- keys ---------- */
    const initial = COLORWAYS[colorwayRef.current % COLORWAYS.length];
    const targets: Object3D[] = [];

    const keys: KeyState[] = PAD_KEYS.map((def, index) => {
      const w = def.w - GAP;
      const d = 1 - GAP;

      const material = new MeshStandardMaterial({ color: initial.keys[def.id], roughness: 0.6 });
      const cap = new Mesh(keycapGeometry(w, d), material);
      cap.castShadow = true;
      cap.receiveShadow = true;
      cap.userData.id = def.id;
      targets.push(cap);

      const planeW = w - 0.2;
      const planeD = d - 0.2;
      const legendCanvas = document.createElement("canvas");
      legendCanvas.width = Math.round(256 * (planeW / planeD));
      legendCanvas.height = 256;
      const label = def.id === "theme" ? themeWordRef.current : labelsRef.current[def.id];
      drawLegend(legendCanvas, def, label);

      const texture = new CanvasTexture(legendCanvas);
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = 4;
      const legend = new Mesh(
        new PlaneGeometry(planeW, planeD),
        new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false })
      );
      legend.rotation.x = -Math.PI / 2;
      legend.position.y = CAP_H / 2 + 0.004;

      const holder = new Group();
      holder.position.set(def.col + def.w / 2 - 1.5, REST_Y, def.row - 1);
      holder.add(cap, legend);
      rig.add(holder);

      return {
        def,
        holder,
        material,
        canvas: legendCanvas,
        texture,
        label,
        target: new Color(initial.keys[def.id]),
        y: 0,
        v: 0,
        intro: reduce ? 1 : 0,
        delay: 0.25 + index * 0.07,
        pulseFrom: 0,
        pulseUntil: 0,
      };
    });

    /* ---------- knob (turns with page scroll) ---------- */
    const knobMaterial = new MeshStandardMaterial({ color: initial.knob, roughness: 0.5 });
    const knobTarget = new Color(initial.knob);
    const knob = new Group();
    knob.position.set(1, 0, 1);
    const knobBody = new Mesh(new CylinderGeometry(0.33, 0.37, 0.5, 48), knobMaterial);
    knobBody.position.y = 0.3;
    knobBody.castShadow = true;
    knobBody.userData.id = "knob";
    targets.push(knobBody);
    const knobCollar = new Mesh(
      new CylinderGeometry(0.43, 0.43, 0.06, 48),
      new MeshStandardMaterial({ color: 0x241e32, roughness: 0.8 })
    );
    knobCollar.position.y = 0.03;
    const notch = new Mesh(new BoxGeometry(0.07, 0.02, 0.2), new MeshBasicMaterial({ color: INK }));
    notch.position.set(0, 0.56, -0.17);
    knob.add(knobCollar, knobBody, notch);
    rig.add(knob);

    /* ---------- state ---------- */
    let hovered: PadTarget | null = null;
    let down: PadTarget | null = null;
    let tiltX = 0;
    let tiltY = 0;
    let yaw = BASE_YAW;
    let pitch = 0;
    let knobAngle = 0;
    let knobY = 0;
    let knobPulseUntil = 0;
    let clock = 0;
    let last = performance.now();
    let raf = 0;
    let inView = true;
    let disposed = false;

    const pointer = new Vector2();
    const raycaster = new Raycaster();

    const pick = (e: PointerEvent): PadTarget | null => {
      const rect = canvas.getBoundingClientRect();
      pointer.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(targets, false)[0];
      return hit ? (hit.object.userData.id as PadTarget) : null;
    };

    const setHovered = (next: PadTarget | null) => {
      if (next === hovered) return;
      hovered = next;
      mount.dataset.cursor = next ? "key" : "";
      canvas.style.cursor = next ? "pointer" : "";
    };

    const onCanvasMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") setHovered(pick(e));
    };
    const onCanvasDown = (e: PointerEvent) => {
      down = pick(e);
    };
    const onCanvasUp = (e: PointerEvent) => {
      const released = pick(e);
      if (down && released === down) actionRef.current(down, { x: e.clientX, y: e.clientY });
      down = null;
    };
    const onCanvasLeave = () => {
      down = null;
      setHovered(null);
    };

    const onWindowMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = mount.getBoundingClientRect();
      tiltX = Math.max(-1, Math.min(1, (e.clientX - (rect.left + rect.width / 2)) / (window.innerWidth / 2)));
      tiltY = Math.max(-1, Math.min(1, (e.clientY - (rect.top + rect.height / 2)) / (window.innerHeight / 2)));
    };

    canvas.addEventListener("pointermove", onCanvasMove);
    canvas.addEventListener("pointerdown", onCanvasDown);
    canvas.addEventListener("pointerup", onCanvasUp);
    canvas.addEventListener("pointerleave", onCanvasLeave);
    canvas.addEventListener("pointercancel", onCanvasLeave);
    if (!reduce) window.addEventListener("pointermove", onWindowMove, { passive: true });

    const offPadPress = onPadPress((id) => {
      const now = performance.now();
      if (id === "knob") {
        knobPulseUntil = now + 160;
        return;
      }
      const key = keys.find((k) => k.def.id === id);
      if (key) {
        key.pulseFrom = now;
        key.pulseUntil = now + 160;
      }
    });

    /* ---------- sizing ---------- */
    const resize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const fit = camera.aspect < 1.05 ? 1.05 / camera.aspect : 1;
      const distance = 10.5 * fit;
      camera.position.set(0, distance * 0.68, distance * 0.733);
      camera.lookAt(0, -0.05, 0.15);
      camera.updateProjectionMatrix();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);
    resize();

    /* ---------- loop ---------- */
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      clock += dt;
      const ease = (rate: number) => 1 - Math.exp(-dt * rate);

      for (const key of keys) {
        if (key.intro < 1) key.intro = Math.min(1, Math.max(0, (clock - key.delay) / 0.6));
        const pop = easeOutBack(key.intro);

        const pressed = down === key.def.id || (now >= key.pulseFrom && now < key.pulseUntil);
        const targetY = pressed ? -TRAVEL : 0;
        const h = dt / 2;
        for (let step = 0; step < 2; step++) {
          key.v += ((targetY - key.y) * 620 - key.v * 30) * h;
          key.y += key.v * h;
        }

        key.holder.position.y = REST_Y + key.y + (1 - pop) * 0.7;
        key.holder.scale.setScalar(Math.max(0.0001, pop));
        key.material.color.lerp(key.target, ease(9));
        key.material.emissive.copy(key.material.color);
        key.material.emissiveIntensity +=
          ((hovered === key.def.id ? 0.14 : 0) - key.material.emissiveIntensity) * ease(14);
      }

      knobMaterial.color.lerp(knobTarget, ease(9));
      knobMaterial.emissive.copy(knobMaterial.color);
      knobMaterial.emissiveIntensity +=
        ((hovered === "knob" ? 0.14 : 0) - knobMaterial.emissiveIntensity) * ease(14);
      caseMaterial.color.lerp(caseTarget, ease(8));
      knobAngle += (-window.scrollY * 0.01 - knobAngle) * ease(10);
      knob.rotation.y = knobAngle;
      const knobPressed = down === "knob" || now < knobPulseUntil;
      knobY += ((knobPressed ? -0.05 : 0) - knobY) * ease(22);
      knob.position.y = knobY;

      const float = reduce ? 0 : 1;
      yaw += (BASE_YAW + tiltX * 0.2 + Math.sin(clock * 0.55) * 0.035 * float - yaw) * ease(5);
      pitch += (tiltY * 0.12 + Math.cos(clock * 0.45) * 0.015 * float - pitch) * ease(5);
      rig.rotation.set(pitch, yaw, 0);
      rig.position.y = Math.sin(clock * 0.9) * 0.05 * float;

      renderer.render(scene, camera);
    };

    const start = () => {
      if (raf || !inView || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const intersection = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) start();
      else stop();
    });
    intersection.observe(mount);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);
    start();

    // Redraw legends once the mono face has loaded.
    document.fonts
      ?.load(`500 64px ${MONO}`)
      .then(() => {
        if (disposed) return;
        keys.forEach((key) => {
          drawLegend(key.canvas, key.def, key.label);
          key.texture.needsUpdate = true;
        });
      })
      .catch(() => undefined);

    /* ---------- imperative API for prop changes ---------- */
    apiRef.current = {
      setTheme(next) {
        caseTarget.set(CASE[next]);
        hemi.intensity = next === "dark" ? 1.3 : 1.55;
        groundMaterial.opacity = next === "dark" ? 0.4 : 0.2;
        const key = keys.find((k) => k.def.id === "theme");
        if (key) {
          key.label = themeWordRef.current;
          drawLegend(key.canvas, key.def, key.label);
          key.texture.needsUpdate = true;
        }
      },
      setLabels(nextLabels, nextThemeLabel) {
        keys.forEach((key) => {
          key.label = key.def.id === "theme" ? nextThemeLabel : nextLabels[key.def.id];
          drawLegend(key.canvas, key.def, key.label);
          key.texture.needsUpdate = true;
        });
      },
      setColorway(index) {
        const next = COLORWAYS[index % COLORWAYS.length];
        const now = performance.now();
        keys.forEach((key, i) => {
          key.target.set(next.keys[key.def.id]);
          if (!reduce && key.def.id !== "swap") {
            key.pulseFrom = now + 60 + i * 45;
            key.pulseUntil = key.pulseFrom + 130;
          }
        });
        knobTarget.set(next.knob);
      },
    };

    return () => {
      disposed = true;
      apiRef.current = null;
      stop();
      offPadPress();
      intersection.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onWindowMove);
      canvas.removeEventListener("pointermove", onCanvasMove);
      canvas.removeEventListener("pointerdown", onCanvasDown);
      canvas.removeEventListener("pointerup", onCanvasUp);
      canvas.removeEventListener("pointerleave", onCanvasLeave);
      canvas.removeEventListener("pointercancel", onCanvasLeave);
      keys.forEach((key) => key.texture.dispose());
      scene.traverse((object) => {
        const mesh = object as Mesh;
        mesh.geometry?.dispose();
        const material = mesh.material as Material | Material[] | undefined;
        if (Array.isArray(material)) material.forEach((m) => m.dispose());
        else material?.dispose();
      });
      renderer.dispose();
      canvas.remove();
      delete mount.dataset.cursor;
    };
  }, []);

  useEffect(() => {
    labelsRef.current = labels;
    themeWordRef.current = themeWord;
    apiRef.current?.setLabels(labels, themeWord);
  }, [labels, themeWord]);

  useEffect(() => {
    if (themeRef.current === theme) return;
    themeRef.current = theme;
    apiRef.current?.setTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (colorwayRef.current === colorway) return;
    colorwayRef.current = colorway;
    apiRef.current?.setColorway(colorway);
  }, [colorway]);

  // No WebGL: the same keys as plain, fully working buttons.
  if (failed) {
    return (
      <div className={cn("grid h-full w-full place-items-center", className)}>
        <div className="grid w-full max-w-sm grid-cols-3 gap-3 rounded-[1.75rem] bg-on-accent p-5">
          {PAD_KEYS.map((key) => (
            <button
              key={key.id}
              type="button"
              onClick={() => onAction(key.id)}
              className={cn(
                "key h-20 flex-col items-start justify-between gap-0 p-3 text-[0.68rem]",
                key.w === 2 && "col-span-2"
              )}
              style={{
                ["--key-bg" as string]: COLORWAYS[colorway % COLORWAYS.length].keys[key.id],
                ["--key-edge" as string]: "rgb(0 0 0 / 0.45)",
                ["--key-fg" as string]: INK,
              }}
            >
              <span className="text-xl">{key.legend || "↵"}</span>
              <span>{key.id === "theme" ? themeWord : labels[key.id]}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className={cn("h-full w-full", className)}
      role="img"
      aria-label={content.macroPad.aria}
    />
  );
}
