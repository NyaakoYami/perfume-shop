import { useEffect, useRef, useState } from "react";
import { createFlake, flakeCount, stepFlake } from "../../utils/snowfall";

const STORAGE_KEY = "yami-snow";

const readEnabled = () => {
  try { return window.localStorage.getItem(STORAGE_KEY) !== "off"; } catch { return true; }
};

// Bông tuyết dựng sẵn một lần: lõi trắng, viền xanh nhạt để vẫn thấy trên nền sáng.
const makeSprite = (radius, ratio) => {
  const size = Math.ceil((radius + 2) * 2 * ratio);
  const sprite = document.createElement("canvas");
  sprite.width = size;
  sprite.height = size;
  const context = sprite.getContext("2d");
  const center = size / 2;
  const gradient = context.createRadialGradient(center, center, 0, center, center, center);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.55, "rgba(255,255,255,0.95)");
  gradient.addColorStop(0.8, "rgba(196,214,236,0.55)");
  gradient.addColorStop(1, "rgba(196,214,236,0)");
  context.fillStyle = gradient;
  context.beginPath();
  context.arc(center, center, center, 0, Math.PI * 2);
  context.fill();
  return sprite;
};

// Tuyết rơi phủ toàn trang, không chặn thao tác, tự dừng khi tab ẩn hoặc khi người dùng giảm chuyển động.
const SnowFall = () => {
  const canvasRef = useRef(null);
  const [enabled, setEnabled] = useState(readEnabled);
  const [reduced, setReduced] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!enabled || reduced) return undefined;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const sprites = new Map();
    let width = 0;
    let height = 0;
    let flakes = [];
    let frame = 0;
    let last = 0;
    let time = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      const wanted = flakeCount(width);
      while (flakes.length < wanted) flakes.push(createFlake(width, height));
      flakes.length = Math.min(flakes.length, wanted);
    };

    const spriteFor = (radius) => {
      const key = Math.round(radius * 2);
      if (!sprites.has(key)) sprites.set(key, makeSprite(key / 2, ratio));
      return sprites.get(key);
    };

    const draw = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      time += dt;
      context.clearRect(0, 0, canvas.width, canvas.height);
      flakes.forEach((flake, index) => {
        if (stepFlake(flake, dt, time, width, height)) {
          flakes[index] = createFlake(width, height, Math.random, false);
          return;
        }
        const sprite = spriteFor(flake.radius);
        const size = sprite.width;
        context.globalAlpha = flake.alpha;
        context.drawImage(sprite, flake.x * ratio - size / 2, flake.y * ratio - size / 2);
      });
      context.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      frame = requestAnimationFrame(draw);
    };
    const onVisibility = () => (document.hidden ? cancelAnimationFrame(frame) : start());

    resize();
    start();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [enabled, reduced]);

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    try { window.localStorage.setItem(STORAGE_KEY, next ? "on" : "off"); } catch { /* bỏ qua */ }
  };

  return (
    <>
      {enabled && !reduced && <canvas ref={canvasRef} className="snowfall" aria-hidden="true" />}
      {!reduced && (
        <button type="button" className="snow-toggle" onClick={toggle} aria-pressed={enabled}>
          {enabled ? "Tắt tuyết rơi" : "Bật tuyết rơi"}
        </button>
      )}
    </>
  );
};

export default SnowFall;
