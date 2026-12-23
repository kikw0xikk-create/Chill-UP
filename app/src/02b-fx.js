const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
/* ───────── эффекты и анимации ───────── */

const EASE = {
  lin: (t) => t,
  out3: (t) => 1 - Math.pow(1 - t, 3),
  out5: (t) => 1 - Math.pow(1 - t, 5),
  io: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  back: (t) => {
    const c = 1.70158;
    return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
  },
  el: (t) => (t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * 2.0944) + 1),
};
// анимация по кадрам; возвращает функцию остановки. Игровые твины гасятся при выходе из игры.
function tween(o) {
  if (reduceMotion.matches) {
    o.step(1, 1);
    o.done && o.done();
    return () => {};
  }
  const t0 = performance.now();
  let id = 0,
    off = false;
  const f = (now) => {
    if (off) return;
    const t = Math.min(1, (now - t0) / o.dur);
    o.step((o.ease || EASE.out3)(t), t);
    if (t < 1) id = requestAnimationFrame(f);
    else o.done && o.done();
  };
  id = requestAnimationFrame(f);
  return () => {
    off = true;
    cancelAnimationFrame(id);
  };
}

let stopReel = null;
function enterModel(el, direction) {
  stopReel?.();
  if (!el || reduceMotion.matches) return;
  stopReel = tween({
    dur: 325,
    ease: EASE.out3,
    step(f) {
      el.style.transform =
        "translateX(" + Math.sign(direction) * (1 - f) * 49 + "px) scale(" + (0.72 + 0.28 * f) + ")";
      el.style.opacity = String(0.3 + 0.7 * f);
    },
    done() {
      el.removeAttribute("style");
      stopReel = null;
    },
  });
}
