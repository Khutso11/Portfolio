(function () {
  const nav = document.querySelector(".nav");
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.querySelector(".nav-links");

  const setScrolled = () => {
    nav.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  setScrolled();
  window.addEventListener("scroll", setScrolled, { passive: true });

  const closeMenu = () => {
    menu.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("nav-open");
  };

  toggle.addEventListener("click", () => {
    const open = menu.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("nav-open", open);
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!motion && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px 40px 0px" }
    );
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
  } else {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in"));
  }

  const portrait = document.querySelector(".hero-visual");
  if (portrait && !motion) {
    portrait.addEventListener("pointermove", (event) => {
      const rect = portrait.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      portrait.style.transform = `rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg)`;
    });
    portrait.addEventListener("pointerleave", () => {
      portrait.style.transform = "";
    });
  }

  document.querySelectorAll("[data-dialog]").forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      const dialog = document.getElementById(trigger.dataset.dialog);
      if (!dialog || typeof dialog.showModal !== "function") return;
      event.preventDefault();
      dialog.showModal();
    });
  });

  document.querySelectorAll("dialog.case").forEach((dialog) => {
    dialog.querySelectorAll("[data-close]").forEach((button) => {
      button.addEventListener("click", () => dialog.close());
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  });

  const form = document.querySelector(".brief");
  const note = document.querySelector(".form-note");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const org = String(data.get("org") || "").trim();
    const need = String(data.get("need") || "").trim();
    const when = String(data.get("when") || "").trim();
    const message = String(data.get("message") || "").trim();

    if (!name || !email || !message) {
      note.textContent = "Name, email, and a short note are required.";
      return;
    }

    const subject = `Studio brief from ${name}`;
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Organization: ${org || "—"}`,
      `Need: ${need}`,
      `Timing: ${when}`,
      "",
      message,
    ].join("\n");

    note.textContent = "Opening your mail app with this brief. If nothing opens, write to hello@mtcx.studio.";
    window.location.href = `mailto:hello@mtcx.studio?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

  const canvas = document.querySelector(".orbit");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let pointer = null;
    let rotX = 0.35;
    let rotY = -0.5;
    let spin = 0;
    let scan = 0;
    let size = { w: 440, h: 280 };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, rect.width) * dpr;
      canvas.height = Math.max(1, rect.height) * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      size = { w: rect.width, h: rect.height };
    };

    const project = (x, y, z) => {
      const cy = Math.cos(rotY);
      const sy = Math.sin(rotY);
      const cx = Math.cos(rotX);
      const sx = Math.sin(rotX);
      const x1 = x * cy - z * sy;
      const z1 = x * sy + z * cy;
      const y1 = y * cx - z1 * sx;
      const z2 = y * sx + z1 * cx;
      const p = 340 / (340 + z2);
      return {
        x: size.w * 0.46 + x1 * p,
        y: size.h * 0.5 + y1 * p,
        z: z2,
      };
    };

    const strokeLoop = (points, color, width) => {
      ctx.beginPath();
      points.forEach((point, index) => {
        if (index === 0) ctx.moveTo(point.x, point.y);
        else ctx.lineTo(point.x, point.y);
      });
      ctx.closePath();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    };

    const ring = (radius, tilt, twist, color, width) => {
      const points = [];
      for (let i = 0; i <= 72; i += 1) {
        const a = (i / 72) * Math.PI * 2;
        const x = Math.cos(a) * radius;
        const y = Math.sin(a) * radius;
        const ct = Math.cos(tilt);
        const st = Math.sin(tilt);
        const cw = Math.cos(twist);
        const sw = Math.sin(twist);
        const y1 = y * ct;
        const z1 = y * st;
        points.push(project(x * cw - y1 * sw, x * sw + y1 * cw, z1));
      }
      strokeLoop(points, color, width);
      return points;
    };

    const draw = () => {
      const targetX = pointer ? (pointer.y / size.h - 0.5) * 1.15 : 0.42;
      const targetY = pointer ? (pointer.x / size.w - 0.5) * 1.7 : spin * 0.35;
      rotX += (targetX - rotX) * (motion ? 1 : 0.08);
      rotY += (targetY - rotY) * (motion ? 1 : 0.08);
      if (!motion) spin += 0.004;
      if (scan > 0) scan -= 0.012;

      ctx.clearRect(0, 0, size.w, size.h);
      const radius = Math.min(size.w, size.h) * 0.34;

      ctx.strokeStyle = "rgba(155, 231, 255, 0.16)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI;
        const points = [];
        for (let t = 0; t <= 48; t += 1) {
          const b = (t / 48) * Math.PI * 2;
          points.push(project(
            Math.sin(b) * Math.cos(a) * radius,
            Math.cos(b) * radius,
            Math.sin(b) * Math.sin(a) * radius
          ));
        }
        ctx.beginPath();
        points.forEach((point, index) => {
          if (index === 0) ctx.moveTo(point.x, point.y);
          else ctx.lineTo(point.x, point.y);
        });
        ctx.stroke();
      }

      for (let lat = -2; lat <= 2; lat += 1) {
        const y = Math.sin((lat / 3) * Math.PI * 0.5) * radius;
        const r = Math.cos((lat / 3) * Math.PI * 0.5) * radius;
        const points = [];
        for (let i = 0; i <= 48; i += 1) {
          const a = (i / 48) * Math.PI * 2;
          points.push(project(Math.cos(a) * r, y, Math.sin(a) * r));
        }
        strokeLoop(points, "rgba(215, 238, 248, 0.28)", 1);
      }

      ring(radius * 1.22, 1.15, spin, "rgba(155, 231, 255, 0.85)", 1.4);
      ring(radius * 1.38, 0.35, -spin * 0.7, "rgba(215, 238, 248, 0.45)", 1);

      const satAngle = spin * 2.2;
      const satRadius = radius * 1.22;
      const satY = Math.sin(satAngle) * satRadius;
      const satTilt = 1.15;
      const satY1 = satY * Math.cos(satTilt);
      const satZ = satY * Math.sin(satTilt);
      const satX = Math.cos(satAngle) * satRadius;
      const sat = project(
        satX * Math.cos(spin) - satY1 * Math.sin(spin),
        satX * Math.sin(spin) + satY1 * Math.cos(spin),
        satZ
      );
      ctx.beginPath();
      ctx.arc(sat.x, sat.y, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = "#9be7ff";
      ctx.fill();

      const core = project(0, 0, 0);
      ctx.beginPath();
      ctx.arc(core.x, core.y, 5, 0, Math.PI * 2);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(core.x - 14, core.y);
      ctx.lineTo(core.x + 14, core.y);
      ctx.moveTo(core.x, core.y - 14);
      ctx.lineTo(core.x, core.y + 14);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
      ctx.stroke();

      if (scan > 0) {
        const sweep = [];
        const reach = radius * (1.5 - scan);
        for (let i = 0; i <= 28; i += 1) {
          const a = scan * Math.PI * 2 + (i / 28) * 0.7;
          sweep.push(project(Math.cos(a) * reach, Math.sin(a) * reach * 0.35, Math.sin(a) * reach));
        }
        ctx.beginPath();
        ctx.moveTo(core.x, core.y);
        sweep.forEach((point) => ctx.lineTo(point.x, point.y));
        ctx.closePath();
        ctx.fillStyle = `rgba(155, 231, 255, ${scan * 0.22})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(155, 231, 255, ${scan})`;
        ctx.stroke();
      }

      if (pointer) {
        ctx.strokeStyle = "rgba(155, 231, 255, 0.7)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pointer.x - 10, pointer.y);
        ctx.lineTo(pointer.x - 3, pointer.y);
        ctx.moveTo(pointer.x + 3, pointer.y);
        ctx.lineTo(pointer.x + 10, pointer.y);
        ctx.moveTo(pointer.x, pointer.y - 10);
        ctx.lineTo(pointer.x, pointer.y - 3);
        ctx.moveTo(pointer.x, pointer.y + 3);
        ctx.lineTo(pointer.x, pointer.y + 10);
        ctx.stroke();
      }
    };

    const loop = () => {
      draw();
      if (!motion) requestAnimationFrame(loop);
    };

    canvas.addEventListener("pointermove", (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      if (motion) draw();
    });
    canvas.addEventListener("pointerleave", () => {
      pointer = null;
    });
    canvas.addEventListener("pointerdown", (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      scan = 1;
      if (motion) draw();
    });

    resize();
    window.addEventListener("resize", resize);
    loop();
  }
})();
