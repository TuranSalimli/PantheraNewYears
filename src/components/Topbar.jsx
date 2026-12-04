import { useEffect, useRef } from 'react';
import { WHATSAPP, INSTAGRAM } from '../config.js';

// Yuxarıdakı nazik zolaqda yavaş yağan qar: yeganə bayram detalı.
function SnowBand() {
  const ref = useRef(null);

  useEffect(() => {
    const c = ref.current;
    const ctx = c.getContext('2d');
    let W, H;
    let raf = 0;
    const resize = () => {
      W = c.width = c.parentElement.clientWidth;
      H = c.height = c.parentElement.clientHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const flakes = Array.from({ length: 34 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.4 + 0.6,
      s: Math.random() * 0.35 + 0.15,
      d: Math.random() * Math.PI * 2,
    }));

    const frame = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      flakes.forEach((f) => {
        f.y += f.s;
        f.d += 0.012;
        f.x += Math.sin(f.d) * 0.25;
        if (f.y > H + 3) {
          f.y = -3;
          f.x = Math.random() * W;
        }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      });
    };
    const loop = () => {
      frame();
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    // Hərəkəti azaltmaq istəyən istifadəçilər üçün qar animasiyasız, statik çəkilir
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let io;
    if (reduce) {
      frame();
      window.addEventListener('resize', frame);
    } else {
      // Zolaq ekrandan çıxanda (aşağı sürüşdürəndə) animasiya dayanır, CPU boşa işləmir
      io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
      io.observe(c);
    }

    return () => {
      stop();
      io?.disconnect();
      window.removeEventListener('resize', frame);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={ref} className="snow" />;
}

export default function Topbar() {
  return (
    <header>
      <div className="band">
        <SnowBand />
        <span>Yeni il kolleksiyası</span>
      </div>
      <div className="container bar">
        <a href="#/" className="logo">
          Panthera<small>Floral Studio</small>
        </a>
        <nav className="links">
          <a href={`https://instagram.com/${INSTAGRAM}`} target="_blank" rel="noreferrer">Instagram</a>
          <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">WhatsApp</a>
        </nav>
      </div>
    </header>
  );
}
