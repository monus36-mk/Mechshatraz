"use client";

import { useEffect, useRef, useState } from "react";

export default function ConfettiPopper() {
  const canvasRef = useRef(null);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particles = [];
    const colors = ["#00f3ff", "#ff007f", "#b92ffc", "#ffd700", "#39ff14"];

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    class ConfettiParticle {
      constructor(x, y, angle, speed) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 8 + 6;
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.rotation = Math.random() * 360;
        this.rotationSpeed = (Math.random() - 0.5) * 8;
        this.gravity = 0.4;
        this.drag = 0.97;
        this.alpha = 1;
        this.decay = Math.random() * 0.004 + 0.004;
        this.shape = Math.floor(Math.random() * 3);
      }

      update() {
        this.vy += this.gravity;
        this.vx *= this.drag;
        this.vy *= this.drag;
        this.x += this.vx;
        this.y += this.vy;
        this.rotation += this.rotationSpeed;
        this.alpha -= this.decay;
      }

      draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.translate(this.x, this.y);
        ctx.rotate((this.rotation * Math.PI) / 180);
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 6;
        ctx.shadowColor = this.color;

        ctx.beginPath();
        if (this.shape === 0) {
          ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        } else if (this.shape === 1) {
          ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.moveTo(0, -this.size / 2);
          ctx.lineTo(this.size / 2, this.size / 2);
          ctx.lineTo(-this.size / 2, this.size / 2);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
    }

    const launchConfetti = () => {
      const count = 120;
      
      for (let i = 0; i < count; i++) {
        const angle = (-30 - Math.random() * 45) * (Math.PI / 180);
        const speed = Math.random() * 22 + 12;
        particles.push(new ConfettiParticle(-10, height - 10, angle, speed));
      }

      for (let i = 0; i < count; i++) {
        const angle = (-150 + Math.random() * 45) * (Math.PI / 180);
        const speed = Math.random() * 22 + 12;
        particles.push(new ConfettiParticle(width + 10, height - 10, angle, speed));
      }
    };

    launchConfetti();

    let animationFrameId;
    let framesActive = 0;

    const loop = () => {
      ctx.clearRect(0, 0, width, height);

      let activeParticles = 0;

      for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        if (particles[i].alpha <= 0 || particles[i].y > height + 20) {
          particles.splice(i, 1);
        } else {
          particles[i].draw();
          activeParticles++;
        }
      }

      framesActive++;

      if (activeParticles === 0 && framesActive > 60) {
        setIsActive(false);
      } else {
        animationFrameId = requestAnimationFrame(loop);
      }
    };

    loop();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  if (!isActive) return null;

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        pointerEvents: "none",
        zIndex: 99999,
      }}
    />
  );
}
