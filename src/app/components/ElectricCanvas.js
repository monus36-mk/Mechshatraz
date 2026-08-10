"use client";

import { useEffect, useRef } from "react";

export default function ElectricCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const sparks = [];
    const bolts = [];

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener("resize", handleResize);

    class Spark {
      constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 8;
        this.vy = (Math.random() - 0.5) * 8 - Math.random() * 3;
        this.size = Math.random() * 2 + 1;
        this.alpha = 1;
        this.decay = Math.random() * 0.03 + 0.015;
        this.color = Math.random() > 0.5 ? "#00a2ff" : "#ff6a00";
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.1;
        this.vx *= 0.98;
        this.alpha -= this.decay;
      }

      draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.shadowBlur = this.size * 3;
        ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    class Bolt {
      constructor(x1, y1, x2, y2) {
        this.x1 = x1;
        this.y1 = y1;
        this.x2 = x2;
        this.y2 = y2;
        this.life = 10;
        this.maxLife = 10;
        this.points = [];
        this.color = Math.random() > 0.3 ? "#00a2ff" : "#ff6a00";
        this.generatePoints();
      }

      generatePoints() {
        const segments = 6;
        const dx = this.x2 - this.x1;
        const dy = this.y2 - this.y1;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        this.points = [{ x: this.x1, y: this.y1 }];
        
        for (let i = 1; i < segments; i++) {
          const t = i / segments;
          let px = this.x1 + dx * t;
          let py = this.y1 + dy * t;
          
          const offset = (Math.random() - 0.5) * (distance * 0.12);
          const nx = -dy / distance;
          const ny = dx / distance;
          
          px += nx * offset;
          py += ny * offset;
          
          this.points.push({ x: px, y: py });
        }
        
        this.points.push({ x: this.x2, y: this.y2 });
      }

      update() {
        this.life--;
        if (Math.random() > 0.5) {
          this.generatePoints();
        }
      }

      draw() {
        if (this.points.length === 0) return;
        ctx.save();
        ctx.globalAlpha = this.life / this.maxLife;
        ctx.strokeStyle = this.color;
        ctx.lineWidth = Math.random() * 2 + 1;
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        
        ctx.beginPath();
        ctx.moveTo(this.points[0].x, this.points[0].y);
        for (let i = 1; i < this.points.length; i++) {
          ctx.lineTo(this.points[i].x, this.points[i].y);
        }
        ctx.stroke();
        ctx.restore();
      }
    }

    const loop = () => {
      ctx.clearRect(0, 0, width, height);

      if (Math.random() > 0.45) {
        const startX = Math.random() * width;
        const startY = Math.random() * (height * 0.6);
        for (let i = 0; i < 5; i++) {
          sparks.push(new Spark(startX, startY));
        }
      }

      if (Math.random() < 0.03 && sparks.length > 0) {
        const x1 = Math.random() * width;
        const y1 = Math.random() * (height * 0.5);
        const x2 = x1 + (Math.random() - 0.5) * 300;
        const y2 = y1 + Math.random() * 200 + 50;
        bolts.push(new Bolt(x1, y1, x2, y2));
        
        for (let i = 0; i < 8; i++) {
          sparks.push(new Spark(x2, y2));
          sparks.push(new Spark(x1, y1));
        }
      }

      for (let i = bolts.length - 1; i >= 0; i--) {
        bolts[i].update();
        if (bolts[i].life <= 0) {
          bolts.splice(i, 1);
        } else {
          bolts[i].draw();
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        sparks[i].update();
        if (sparks[i].alpha <= 0) {
          sparks.splice(i, 1);
        } else {
          sparks[i].draw();
        }
      }

      animationFrameId = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 0,
        opacity: 0.85
      }}
    />
  );
}
