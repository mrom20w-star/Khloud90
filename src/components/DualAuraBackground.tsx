import React, { useEffect, useRef } from 'react';

interface FlightStreak {
  x: number;
  y: number;
  speed: number;
  length: number;
  width: number;
  alpha: number;
  hueMix: number; // 0 = emerald, 1 = sky
}

interface PrismStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  twinkleSpeed: number;
  phase: number;
  rot: number;
  vRot: number;
  isSky: boolean;
}

interface MeshNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  isSky: boolean;
}

interface SonarPulse {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  speed: number;
  isSky: boolean;
}

export const DualAuraBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let tickCount = 0;

    let streaks: FlightStreak[] = [];
    let stars: PrismStar[] = [];
    let nodes: MeshNode[] = [];
    let pulses: SonarPulse[] = [];

    const init = () => {
      const streakCount = Math.min(34, Math.max(16, Math.floor(width / 42)));
      const starCount = Math.min(72, Math.max(32, Math.floor(width / 20)));
      const nodeCount = Math.min(32, Math.max(16, Math.floor(width / 44)));

      streaks = Array.from({ length: streakCount }, () => {
        const depth = Math.random() * 0.75 + 0.25;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          speed: (Math.random() * 2.2 + 1.4) * depth + 0.6,
          length: (Math.random() * 85 + 45) * depth,
          width: (Math.random() * 1.6 + 0.8) * depth,
          alpha: (Math.random() * 0.48 + 0.22) * depth,
          hueMix: Math.random(),
        };
      });

      stars = Array.from({ length: starCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -Math.random() * 0.42 - 0.12,
        radius: Math.random() * 2.6 + 1.0,
        alpha: Math.random() * 0.55 + 0.2,
        twinkleSpeed: Math.random() * 0.035 + 0.015,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.018,
        isSky: Math.random() > 0.5,
      }));

      nodes = Array.from({ length: nodeCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.32,
        size: Math.random() * 1.9 + 1.2,
        alpha: Math.random() * 0.4 + 0.2,
        isSky: Math.random() > 0.5,
      }));

      pulses = Array.from({ length: 4 }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: i * 32,
        maxRadius: Math.random() * 105 + 75,
        alpha: 0.24,
        speed: Math.random() * 0.45 + 0.32,
        isSky: i % 2 === 0,
      }));
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      init();
    };

    const drawAuroraRibbons = () => {
      const ribbons = [
        { yBase: height * 0.22, amp: 52, freq: 0.0026, speed: 0.012, alpha: 0.11, lw: 2.4 },
        { yBase: height * 0.48, amp: 68, freq: 0.0021, speed: -0.01, alpha: 0.09, lw: 2.0 },
        { yBase: height * 0.76, amp: 46, freq: 0.0031, speed: 0.014, alpha: 0.1, lw: 2.2 },
      ];

      ribbons.forEach((r, idx) => {
        const grad = ctx.createLinearGradient(0, r.yBase - r.amp, width, r.yBase + r.amp);
        grad.addColorStop(0, 'rgba(16, 185, 129, 0)');
        grad.addColorStop(0.28, `rgba(16, 185, 129, ${r.alpha})`);
        grad.addColorStop(0.5, `rgba(45, 212, 191, ${r.alpha * 1.45})`);
        grad.addColorStop(0.74, `rgba(56, 189, 248, ${r.alpha * 1.2})`);
        grad.addColorStop(1, 'rgba(14, 165, 233, 0)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = r.lw;
        ctx.beginPath();

        for (let x = 0; x <= width; x += 22) {
          const y =
            r.yBase +
            Math.sin(x * r.freq + tickCount * r.speed + idx * 1.7) * r.amp +
            Math.cos(x * r.freq * 0.6 - tickCount * r.speed * 0.75) * (r.amp * 0.42);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });
    };

    const drawPrism = (star: PrismStar, alpha: number) => {
      ctx.save();
      ctx.translate(star.x, star.y);
      ctx.rotate(star.rot);
      ctx.fillStyle = star.isSky
        ? `rgba(125, 211, 252, ${alpha})`
        : `rgba(110, 231, 183, ${alpha})`;
      const r = star.radius;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.9);
      ctx.lineTo(r * 0.42, -r * 0.42);
      ctx.lineTo(r * 1.9, 0);
      ctx.lineTo(r * 0.42, r * 0.42);
      ctx.lineTo(0, r * 1.9);
      ctx.lineTo(-r * 0.42, r * 0.42);
      ctx.lineTo(-r * 1.9, 0);
      ctx.lineTo(-r * 0.42, -r * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const render = (animate: boolean) => {
      ctx.clearRect(0, 0, width, height);
      if (animate) tickCount += 1;

      drawAuroraRibbons();

      // Sonar rings
      pulses.forEach((p) => {
        if (animate) {
          p.radius += p.speed;
          if (p.radius > p.maxRadius) {
            p.radius = 0;
            p.x = Math.random() * width;
            p.y = Math.random() * height;
          }
        }
        const progress = p.radius / p.maxRadius;
        const alpha = p.alpha * (1 - progress);
        if (alpha > 0.01) {
          ctx.strokeStyle = p.isSky
            ? `rgba(56, 189, 248, ${alpha})`
            : `rgba(52, 211, 153, ${alpha})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.stroke();
        }
      });

      // Constellation mesh
      nodes.forEach((node, idx) => {
        if (animate) {
          node.x += node.vx;
          node.y += node.vy;
          if (node.x < 0) node.x = width;
          if (node.x > width) node.x = 0;
          if (node.y < 0) node.y = height;
          if (node.y > height) node.y = 0;
        }
        for (let j = idx + 1; j < nodes.length; j++) {
          const other = nodes[j];
          const dx = node.x - other.x;
          const dy = node.y - other.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 140) {
            const lineAlpha = (1 - dist / 140) * 0.18;
            ctx.strokeStyle = node.isSky
              ? `rgba(56, 189, 248, ${lineAlpha})`
              : `rgba(52, 211, 153, ${lineAlpha})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(other.x, other.y);
            ctx.stroke();
          }
        }
        ctx.fillStyle = node.isSky
          ? `rgba(125, 211, 252, ${node.alpha})`
          : `rgba(110, 231, 183, ${node.alpha})`;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.size, 0, Math.PI * 2);
        ctx.fill();
      });

      // Ascending diagonal flight streaks (bottom-left -> top-right)
      const angle = -Math.PI / 4; // -45 deg (ascending right-up)
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);

      streaks.forEach((s) => {
        if (animate) {
          s.x += cosA * s.speed;
          s.y += sinA * s.speed;
          if (s.x > width + s.length || s.y < -s.length) {
            if (Math.random() > 0.5) {
              s.x = -Math.random() * 80;
              s.y = Math.random() * height + 80;
            } else {
              s.x = Math.random() * width;
              s.y = height + Math.random() * 80;
            }
          }
        }
        const tailX = s.x - cosA * s.length;
        const tailY = s.y - sinA * s.length;
        const grad = ctx.createLinearGradient(tailX, tailY, s.x, s.y);
        grad.addColorStop(0, 'rgba(16, 185, 129, 0)');
        grad.addColorStop(0.55, `rgba(16, 185, 129, ${s.alpha * 0.55})`);
        grad.addColorStop(0.88, `rgba(56, 189, 248, ${s.alpha})`);
        grad.addColorStop(1, `rgba(224, 242, 254, ${Math.min(1, s.alpha + 0.25)})`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = s.width;
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        const glowR = s.width * 3.6;
        const tipGrad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, glowR);
        tipGrad.addColorStop(0, `rgba(224, 242, 254, ${Math.min(0.95, s.alpha + 0.25)})`);
        tipGrad.addColorStop(0.45, `rgba(56, 189, 248, ${s.alpha * 0.45})`);
        tipGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
        ctx.fillStyle = tipGrad;
        ctx.beginPath();
        ctx.arc(s.x, s.y, glowR, 0, Math.PI * 2);
        ctx.fill();
      });

      // Twinkling rotating prism stars
      stars.forEach((star) => {
        if (animate) {
          star.x += star.vx;
          star.y += star.vy;
          star.phase += star.twinkleSpeed;
          star.rot += star.vRot;
          if (star.x < 0) star.x = width;
          if (star.x > width) star.x = 0;
          if (star.y < -12) {
            star.y = height + 12;
            star.x = Math.random() * width;
          }
        }
        const twinkle = 0.5 + 0.5 * Math.sin(star.phase);
        drawPrism(star, star.alpha * twinkle);
      });
    };

    const loop = () => {
      render(true);
      rafId = requestAnimationFrame(loop);
    };

    window.addEventListener('resize', resize);
    resize();

    if (reducedMotion) {
      render(false);
    } else {
      loop();
    }

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#04070e]">
      {/* Dual-tone atmospheric base */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 50% at 50% 0%, rgba(16, 185, 129, 0.16) 0%, rgba(14, 165, 233, 0.08) 45%, rgba(4, 7, 14, 0.98) 100%)',
        }}
      />

      {/* Subtle masked cyber grid */}
      <div
        className="absolute inset-0 opacity-[0.09]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(56, 189, 248, 0.45) 1px, transparent 1px), linear-gradient(90deg, rgba(16, 185, 129, 0.45) 1px, transparent 1px)',
          backgroundSize: '42px 42px',
          maskImage: 'radial-gradient(ellipse 75% 70% at 50% 45%, black 35%, transparent 90%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 75% 70% at 50% 45%, black 35%, transparent 90%)',
        }}
      />

      {/* Rotating orbital radar sweep */}
      <div className="absolute top-[22%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[680px] h-[680px] opacity-25">
        <div
          className="w-full h-full rounded-full animate-radar-slow"
          style={{
            background:
              'conic-gradient(from 0deg, rgba(16, 185, 129, 0.25), rgba(56, 189, 248, 0.14) 35deg, transparent 90deg, transparent 360deg)',
            maskImage: 'radial-gradient(circle, black 15%, transparent 68%)',
            WebkitMaskImage: 'radial-gradient(circle, black 15%, transparent 68%)',
          }}
        />
      </div>

      {/* Emerald + Sky ambient halos */}
      <div className="absolute -top-28 right-[-10%] w-[440px] h-[440px] bg-emerald-500/15 rounded-full blur-[150px]" />
      <div className="absolute -bottom-28 left-[-10%] w-[440px] h-[440px] bg-sky-500/15 rounded-full blur-[150px]" />

      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};
