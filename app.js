/* ==========================================================================
   indus-aicoder — Interactive Runtime
   Zero dependencies · 60fps canvas · keyboard-first UX
   ========================================================================== */

(() => {
  const html = document.documentElement;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Toast Notification
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
  }

  /* ------------------------------------------------------------------------
     2. Theme Accent Switcher (Volt / Ice / Ember)
     ------------------------------------------------------------------------ */
  const validThemes = ["volt", "ice", "ember"];
  function setTheme(theme, notify = true) {
    const next = validThemes.includes(theme) ? theme : "volt";
    html.setAttribute("data-theme", next);
    try { localStorage.setItem("indus_theme", next); } catch (_) {}
    document.querySelectorAll("[data-set-theme]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-set-theme") === next);
    });
    updateCanvasAccent();
    if (notify) showToast(`accent → ${next.toUpperCase()}`);
  }

  const savedTheme = (() => {
    try { return localStorage.getItem("indus_theme"); } catch (_) { return null; }
  })();
  let canvasAccent = "#c8ff2e";
  function updateCanvasAccent() {
    const style = getComputedStyle(html);
    canvasAccent = (style.getPropertyValue("--accent") || "#c8ff2e").trim();
  }
  if (savedTheme && validThemes.includes(savedTheme)) {
    setTheme(savedTheme, false);
  } else {
    updateCanvasAccent();
  }

  document.querySelectorAll("[data-set-theme]").forEach((btn) => {
    btn.addEventListener("click", () => setTheme(btn.getAttribute("data-set-theme")));
  });

  /* ------------------------------------------------------------------------
     3. Header Scroll State & Progress Bar
     ------------------------------------------------------------------------ */
  const header = document.getElementById("siteHeader");
  const progressBar = document.getElementById("scrollProgress");
  function handleScroll() {
    const y = window.scrollY;
    header?.classList.toggle("scrolled", y > 24);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    if (progressBar) progressBar.style.transform = `scaleX(${ratio})`;
  }
  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  /* ------------------------------------------------------------------------
     4. Mobile Navigation
     ------------------------------------------------------------------------ */
  const mobileBtn = document.getElementById("mobileMenuBtn");
  const mobileNav = document.getElementById("mobileNav");
  function closeMobileNav() {
    mobileBtn?.setAttribute("aria-expanded", "false");
    mobileNav?.classList.remove("open");
    mobileNav?.setAttribute("aria-hidden", "true");
  }
  mobileBtn?.addEventListener("click", () => {
    const open = mobileBtn.getAttribute("aria-expanded") === "true";
    mobileBtn.setAttribute("aria-expanded", String(!open));
    mobileNav?.classList.toggle("open", !open);
    mobileNav?.setAttribute("aria-hidden", String(open));
  });
  mobileNav?.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMobileNav));

  /* ------------------------------------------------------------------------
     5. Live IST Clock
     ------------------------------------------------------------------------ */
  const istClock = document.getElementById("istClock");
  function tickClock() {
    if (!istClock) return;
    try {
      const formatted = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(new Date());
      istClock.textContent = `IST ${formatted}`;
    } catch (_) {
      istClock.textContent = "IST LIVE";
    }
  }
  tickClock();
  setInterval(tickClock, 1000);

  /* ------------------------------------------------------------------------
     6. Scroll Reveal Observer
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in-view"));
  }

  /* ------------------------------------------------------------------------
     7. Specular Spotlight & Magnetic Buttons
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".spotlight").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  if (!prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
        const y = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
        btn.style.transform = `translate(${x}px, ${y}px)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. Hero Canvas Constellation Field
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById("heroCanvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let points = [];
    let pointer = { x: -999, y: -999 };
    let isVisible = true;

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(64, Math.max(26, Math.floor((width * height) / 22000)));
      points = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.26,
        vy: (Math.random() - 0.5) * 0.26,
        r: Math.random() * 1.4 + 0.6,
      }));
    }

    canvas.parentElement.addEventListener("pointermove", (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    });
    canvas.parentElement.addEventListener("pointerleave", () => {
      pointer.x = -999;
      pointer.y = -999;
    });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => { isVisible = entry.isIntersecting; }).observe(canvas);
    }

    function draw() {
      if (isVisible) {
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < points.length; i++) {
          const p = points[i];
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > width) p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;

          // Subtle node-to-node links
          for (let j = i + 1; j < points.length; j++) {
            const q = points[j];
            const dx = p.x - q.x;
            const dy = p.y - q.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 118) {
              ctx.strokeStyle = `rgba(255,255,255,${(1 - dist / 118) * 0.08})`;
              ctx.lineWidth = 0.8;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
            }
          }

          // Pointer tether
          const pd = Math.hypot(p.x - pointer.x, p.y - pointer.y);
          if (pd < 155) {
            ctx.strokeStyle = canvasAccent;
            ctx.globalAlpha = (1 - pd / 155) * 0.28;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }

          ctx.fillStyle = pd < 155 ? canvasAccent : "rgba(255,255,255,0.34)";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);
    draw();
  }

  /* ------------------------------------------------------------------------
     9. Blueprint Inspector Drawer
     ------------------------------------------------------------------------ */
  const blueprints = {
    operator: {
      tag: "BLUEPRINT 01 // AI ORCHESTRATION",
      title: "Autonomous Operator",
      image: "./assets/system-agents.jpg",
      alt: "Glowing smoked-glass neural constellation for autonomous AI orchestration",
      summary: "Production-ready agentic pipelines designed by Om to turn ambiguous tasks into deterministic, tool-backed execution loops with full visibility.",
      pillars: [
        "Typed tool contracts with strict input/output schema validation",
        "Checkpointed retries, fallback routes, and explicit error recovery",
        "Human-in-the-loop approval gates before external or irreversible actions",
        "Traceable step logs for fast debugging and continuous quality tuning",
      ],
      stack: ["AI SDKs", "Structured Outputs", "Function Calling", "Webhook Pipelines"],
    },
    obsidian: {
      tag: "BLUEPRINT 02 // CLOUD ARCHITECTURE",
      title: "Obsidian Stack",
      image: "./assets/system-arch.jpg",
      alt: "Stacked carbon and titanium architectural layers representing cloud stack",
      summary: "Zero-bloat web infrastructure combining clean static delivery, fast edge APIs, hardened HTTP headers, and automated GitHub-to-Vercel deployment.",
      pillars: [
        "Clean URL routing and immutable asset caching for instant repeat loads",
        "Security-first headers (nosniff, frame protection, strict referrer policy)",
        "Modular API boundaries separating UI speed from backend compute",
        "Repeatable CI/CD deployments from GitHub branches to Vercel previews",
      ],
      stack: ["Vercel Edge", "GitHub Workflows", "REST / JSON APIs", "Zero-Bloat Delivery"],
    },
    kinetic: {
      tag: "BLUEPRINT 03 // DESIGN ENGINEERING",
      title: "Kinetic Surface",
      image: "./assets/system-interface.jpg",
      alt: "Floating smoked-glass optical lenses representing kinetic web interfaces",
      summary: "High-craft dark interfaces built around cohesive design tokens, editorial typography, keyboard-first command palettes, and GPU-smooth feedback.",
      pillars: [
        "Semantic CSS token architecture enabling instant multi-theme switching",
        "Typography pairing high-impact geometric grotesk with serif italics and mono",
        "Respects prefers-reduced-motion, keyboard focus rings, and AA contrast",
        "Tactile micro-interactions: cursor spotlight, magnetic CTAs, and ⌘K navigation",
      ],
      stack: ["Design Tokens", "Modern CSS", "Canvas 2D", "Keyboard UX"],
    },
  };

  const bpModal = document.getElementById("blueprintModal");
  const bpTag = document.getElementById("bpTag");
  const bpTitle = document.getElementById("bpTitle");
  const bpImage = document.getElementById("bpImage");
  const bpSummary = document.getElementById("bpSummary");
  const bpPillars = document.getElementById("bpPillars");
  const bpStack = document.getElementById("bpStack");
  const bpClose = document.getElementById("bpClose");

  function openBlueprint(key) {
    const data = blueprints[key];
    if (!data || !bpModal) return;
    bpTag.textContent = data.tag;
    bpTitle.textContent = data.title;
    bpImage.src = data.image;
    bpImage.alt = data.alt;
    bpSummary.textContent = data.summary;
    bpPillars.innerHTML = data.pillars.map((item) => `<li>${item}</li>`).join("");
    bpStack.innerHTML = data.stack.map((item) => `<span>${item}</span>`).join("");
    bpModal.hidden = false;
    bpModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    bpClose?.focus();
  }

  function closeBlueprint() {
    if (!bpModal || bpModal.hidden) return;
    bpModal.hidden = true;
    bpModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-blueprint]").forEach((card) => {
    card.addEventListener("click", () => openBlueprint(card.getAttribute("data-blueprint")));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openBlueprint(card.getAttribute("data-blueprint"));
      }
    });
  });

  bpClose?.addEventListener("click", closeBlueprint);
  bpModal?.addEventListener("click", (e) => {
    if (e.target === bpModal) closeBlueprint();
  });

  /* ------------------------------------------------------------------------
     10. Interactive indus-aicoder Terminal Console
     ------------------------------------------------------------------------ */
  const termOut = document.getElementById("terminalOutput");
  const termForm = document.getElementById("terminalForm");
  const termInput = document.getElementById("terminalInput");
  const termClear = document.getElementById("terminalClear");

  const cmdReplies = {
    help: `Available commands:<br>
      <span class="term-accent">whoami</span> · brand &amp; builder profile<br>
      <span class="term-accent">stack</span> · core tools &amp; architecture<br>
      <span class="term-accent">principles</span> · how Om builds<br>
      <span class="term-accent">github</span> · open verified repository profile<br>
      <span class="term-accent">subscribe</span> · open membership checkout page<br>
      <span class="term-accent">theme volt | ice | ember</span> · switch live accent<br>
      <span class="term-accent">clear</span> · clear terminal output`,
    whoami: `<strong>Om</strong> — founder &amp; tech specialist behind <strong>indus-aicoder</strong>.<br>
      Obsessed with AI workflows, clean systems architecture, and interfaces that feel fast and effortless.`,
    stack: `<strong>Core Focus:</strong> TypeScript · JavaScript · Python · React / Next.js<br>
      <strong>AI &amp; Cloud:</strong> Agentic Workflows · Edge APIs · GitHub · Vercel<br>
      <strong>Craft:</strong> Modern CSS · Design Tokens · Keyboard-First UX`,
    principles: `01 / Precision over hype.<br>
      02 / Systems that ship cleanly.<br>
      03 / Craft you can feel in every millisecond.`,
    github: `Verified GitHub profile → <a href="https://github.com/indus-aicode" target="_blank" rel="noreferrer noopener">https://github.com/indus-aicode ↗</a>`,
    subscribe: `Membership checkout (Stripe / Dodo Payments ready) → <a href="./checkout">Open /checkout →</a>`,
  };

  function runTerminal(raw) {
    const clean = (raw || "").trim();
    if (!clean || !termOut) return;
    const lower = clean.toLowerCase();

    if (lower === "clear") {
      termOut.innerHTML = `<div class="term-line term-muted">console cleared · type <span class="term-accent">help</span></div>`;
      return;
    }

    const echo = document.createElement("div");
    echo.className = "term-line";
    echo.innerHTML = `<span class="term-prompt">om@indus-aicoder ~ %</span> `;
    echo.appendChild(document.createTextNode(clean));
    termOut.appendChild(echo);

    const reply = document.createElement("div");
    reply.className = "term-line term-reply";

    if (lower.startsWith("theme ")) {
      const target = lower.replace("theme ", "").trim();
      if (validThemes.includes(target)) {
        setTheme(target);
        reply.innerHTML = `Switched accent theme to <strong class="term-accent">${target.toUpperCase()}</strong>.`;
      } else {
        reply.innerHTML = `Unknown theme. Try: <span class="term-accent">theme volt</span>, <span class="term-accent">theme ice</span>, or <span class="term-accent">theme ember</span>.`;
      }
    } else if (cmdReplies[lower]) {
      reply.innerHTML = cmdReplies[lower];
    } else {
      reply.innerHTML = `Command not found: <strong>${clean.replace(/[<>]/g, "")}</strong>. Type <span class="term-accent">help</span> to see available commands.`;
    }

    termOut.appendChild(reply);
    termOut.scrollTop = termOut.scrollHeight;
  }

  termForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    runTerminal(termInput.value);
    termInput.value = "";
  });

  termClear?.addEventListener("click", () => runTerminal("clear"));

  document.querySelectorAll(".term-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      runTerminal(chip.getAttribute("data-cmd"));
      termInput?.focus({ preventScroll: true });
    });
  });

  /* ------------------------------------------------------------------------
     11. Copy Brand Handle
     ------------------------------------------------------------------------ */
  document.getElementById("copyBrandBtn")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText("indus-aicoder");
      showToast("copied → indus-aicoder");
    } catch (_) {
      showToast("brand → indus-aicoder");
    }
  });

  /* ------------------------------------------------------------------------
     12. Command Palette (⌘K / Ctrl+K)
     ------------------------------------------------------------------------ */
  const cmdModal = document.getElementById("cmdModal");
  const cmdSearch = document.getElementById("cmdSearch");
  const cmdList = document.getElementById("cmdList");

  const paletteActions = [
    { label: "Jump to Manifesto", hint: "01", run: () => location.hash = "#manifesto" },
    { label: "Jump to Craft & Stack", hint: "02", run: () => location.hash = "#craft" },
    { label: "Jump to The Lab", hint: "03", run: () => location.hash = "#lab" },
    { label: "Jump to Interactive Console", hint: "04", run: () => { location.hash = "#console"; setTimeout(() => termInput?.focus(), 200); } },
    { label: "Open Subscription Checkout", hint: "PAY", run: () => location.href = "./checkout" },
    { label: "Inspect: Autonomous Operator", hint: "LAB", run: () => openBlueprint("operator") },
    { label: "Inspect: Obsidian Stack", hint: "LAB", run: () => openBlueprint("obsidian") },
    { label: "Inspect: Kinetic Surface", hint: "LAB", run: () => openBlueprint("kinetic") },
    { label: "Theme → Volt (Acid Lime)", hint: "THEME", run: () => setTheme("volt") },
    { label: "Theme → Ice (Cyan)", hint: "THEME", run: () => setTheme("ice") },
    { label: "Theme → Ember (Amber)", hint: "THEME", run: () => setTheme("ember") },
    { label: "Copy GitHub URL (@indus-aicode)", hint: "COPY", run: async () => { try { await navigator.clipboard.writeText("https://github.com/indus-aicode"); } catch (_) {} showToast("copied → github.com/indus-aicode"); } },
    { label: "Open GitHub (@indus-aicode) ↗", hint: "EXT", run: () => window.open("https://github.com/indus-aicode", "_blank", "noopener,noreferrer") },
  ];

  let paletteMatches = [];
  let paletteIndex = 0;

  function updatePaletteSelection() {
    if (!cmdList) return;
    cmdList.querySelectorAll(".cmd-item").forEach((el, idx) => {
      el.classList.toggle("selected", idx === paletteIndex);
      if (idx === paletteIndex) el.scrollIntoView({ block: "nearest" });
    });
  }

  function renderPalette(filter = "") {
    if (!cmdList) return;
    const q = filter.trim().toLowerCase();
    paletteMatches = paletteActions.filter((a) => !q || a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q));
    paletteIndex = 0;
    cmdList.innerHTML = "";
    if (!paletteMatches.length) {
      cmdList.innerHTML = `<div class="term-muted" style="padding:1rem;font-family:var(--font-mono);font-size:0.8rem">No matching command.</div>`;
      return;
    }
    paletteMatches.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cmd-item" + (idx === 0 ? " selected" : "");
      btn.innerHTML = `<span>${item.label}</span><span>${item.hint}</span>`;
      btn.addEventListener("pointerenter", () => {
        paletteIndex = idx;
        updatePaletteSelection();
      });
      btn.addEventListener("click", () => {
        closePalette();
        item.run();
      });
      cmdList.appendChild(btn);
    });
  }

  function openPalette() {
    if (!cmdModal) return;
    closeBlueprint();
    cmdModal.hidden = false;
    cmdModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    cmdSearch.value = "";
    renderPalette("");
    setTimeout(() => cmdSearch.focus(), 20);
  }

  function closePalette() {
    if (!cmdModal || cmdModal.hidden) return;
    cmdModal.hidden = true;
    cmdModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.getElementById("cmdTrigger")?.addEventListener("click", openPalette);
  document.getElementById("openCmdFooter")?.addEventListener("click", openPalette);
  cmdSearch?.addEventListener("input", () => renderPalette(cmdSearch.value));
  cmdSearch?.addEventListener("keydown", (e) => {
    if (!paletteMatches.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      paletteIndex = (paletteIndex + 1) % paletteMatches.length;
      updatePaletteSelection();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      paletteIndex = (paletteIndex - 1 + paletteMatches.length) % paletteMatches.length;
      updatePaletteSelection();
    } else if (e.key === "Enter") {
      e.preventDefault();
      const chosen = paletteMatches[paletteIndex];
      if (chosen) {
        closePalette();
        chosen.run();
      }
    }
  });
  cmdModal?.addEventListener("click", (e) => {
    if (e.target === cmdModal) closePalette();
  });

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      cmdModal?.hidden ? openPalette() : closePalette();
    } else if (e.key === "Escape") {
      closePalette();
      closeBlueprint();
      closeMobileNav();
    }
  });
})();
