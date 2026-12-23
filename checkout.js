/* ==========================================================================
   indus-aicoder — Subscription Checkout Configuration & Runtime
   --------------------------------------------------------------------------
   TO CONNECT STRIPE OR DODO PAYMENTS LATER:
   1. Option A (Payment Links, no backend needed):
      - Paste your real hosted URLs inside `paymentLinks.stripe` or `.dodo`
      - Set `mode: "link"`
   2. Option B (Checkout API + Webhooks on Vercel):
      - Deploy `/api/checkout` returning `{ checkout_url: "https://..." }`
      - Set `mode: "api"` and `apiEndpoint: "/api/checkout"`
   ========================================================================== */

window.INDUS_CHECKOUT_CONFIG = {
  mode: "preview", // "preview" | "link" | "api"
  defaultProvider: "stripe", // "stripe" | "dodo"
  defaultCurrency: "USD", // "USD" | "INR"
  apiEndpoint: "/api/checkout",
  yearlyDiscountPct: 20,

  paymentLinks: {
    stripe: {
      insider: { monthly: "", yearly: "" },
      pro:     { monthly: "", yearly: "" },
      studio:  { monthly: "", yearly: "" },
    },
    dodo: {
      insider: { monthly: "", yearly: "" },
      pro:     { monthly: "", yearly: "" },
      studio:  { monthly: "", yearly: "" },
    },
  },

  plans: [
    {
      id: "insider",
      name: "Insider",
      tagline: "Follow every build note, release drop, and experiment.",
      badge: "",
      priceMonthly: { USD: 9, INR: 499 },
      perks: [
        "Private build logs & architecture notes from Om",
        "Early access to indus-aicoder UI components",
        "Monthly AI workflow teardown & prompt pack",
      ],
    },
    {
      id: "pro",
      name: "Pro",
      tagline: "Full blueprint library, agent recipes, and priority drops.",
      badge: "Popular",
      priceMonthly: { USD: 29, INR: 1999 },
      perks: [
        "Everything in Insider",
        "Full access to all Lab blueprints & starter kits",
        "Production AI automation & agent workflow templates",
        "Priority async Q&A access",
      ],
    },
    {
      id: "studio",
      name: "Studio",
      tagline: "Direct technical guidance & custom system reviews.",
      badge: "",
      priceMonthly: { USD: 99, INR: 6999 },
      perks: [
        "Everything in Pro",
        "Monthly 1:1 architecture or code review slot",
        "Custom automation & deployment roadmap audit",
        "Priority turnaround on build requests",
      ],
    },
  ],
};

(() => {
  const cfg = window.INDUS_CHECKOUT_CONFIG;
  const html = document.documentElement;
  const params = new URLSearchParams(window.location.search);

  /* Theme persistence */
  const validThemes = ["volt", "ice", "ember"];
  function setTheme(theme, notify = true) {
    const next = validThemes.includes(theme) ? theme : "volt";
    html.setAttribute("data-theme", next);
    try { localStorage.setItem("indus_theme", next); } catch (_) {}
    document.querySelectorAll("[data-set-theme]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-set-theme") === next);
    });
    if (notify) showToast(`accent → ${next.toUpperCase()}`);
  }
  const savedTheme = (() => { try { return localStorage.getItem("indus_theme"); } catch (_) { return null; } })();
  if (savedTheme && validThemes.includes(savedTheme)) setTheme(savedTheme, false);
  document.querySelectorAll("[data-set-theme]").forEach((btn) => {
    btn.addEventListener("click", () => setTheme(btn.getAttribute("data-set-theme")));
  });

  /* Toast */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
  }

  /* IST Clock */
  const istClock = document.getElementById("istClock");
  function tickClock() {
    if (!istClock) return;
    try {
      const f = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(new Date());
      istClock.textContent = `IST ${f}`;
    } catch (_) { istClock.textContent = "IST LIVE"; }
  }
  tickClock();
  setInterval(tickClock, 1000);

  /* Specular hover on summary card */
  document.querySelectorAll(".spotlight").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  /* Initial state from URL params or defaults */
  const planIds = cfg.plans.map((p) => p.id);
  const state = {
    planId: planIds.includes(params.get("plan")) ? params.get("plan") : "pro",
    billing: params.get("billing") === "yearly" ? "yearly" : "monthly",
    currency: ["USD", "INR"].includes((params.get("currency") || "").toUpperCase())
      ? params.get("currency").toUpperCase()
      : cfg.defaultCurrency,
    provider: ["stripe", "dodo"].includes(params.get("provider"))
      ? params.get("provider")
      : cfg.defaultProvider,
  };

  function money(amount, currency, showDecimals = true) {
    const locale = currency === "INR" ? "en-IN" : "en-US";
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: showDecimals && currency === "USD" ? 2 : 0,
      maximumFractionDigits: showDecimals && currency === "USD" ? 2 : 0,
    }).format(amount);
  }

  function calcPricing(plan, billing, currency) {
    const baseMonthly = plan.priceMonthly[currency] ?? plan.priceMonthly.USD;
    const rawYearly = baseMonthly * 12;
    if (billing === "yearly") {
      const total = Math.round(rawYearly * (1 - cfg.yearlyDiscountPct / 100));
      const equivMonthly = Math.round(total / 12);
      const savings = rawYearly - total;
      return { baseMonthly, rawYearly, equivMonthly, total, savings };
    }
    return { baseMonthly, rawYearly, equivMonthly: baseMonthly, total: baseMonthly, savings: 0 };
  }

  function isProviderLinked(provider, planId, billing) {
    if (cfg.mode === "api" && cfg.apiEndpoint) return true;
    if (cfg.mode === "link") {
      return Boolean(cfg.paymentLinks?.[provider]?.[planId]?.[billing]);
    }
    return false;
  }

  const planListEl = document.getElementById("planList");
  const modeBadge = document.getElementById("modeBadge");
  const sampleNote = document.getElementById("sampleNote");
  const previewBanner = document.getElementById("previewBanner");
  const statusStripe = document.getElementById("statusStripe");
  const statusDodo = document.getElementById("statusDodo");

  function renderPlans() {
    if (!planListEl) return;
    planListEl.innerHTML = "";
    cfg.plans.forEach((plan) => {
      const p = calcPricing(plan, state.billing, state.currency);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "plan-option" + (plan.id === state.planId ? " selected" : "");
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", String(plan.id === state.planId));
      const badgeHtml = plan.badge ? `<span class="plan-badge">${plan.badge}</span>` : "";
      const perLabel = state.billing === "yearly"
        ? `/mo · ${money(p.total, state.currency, false)}/yr`
        : `/month`;
      btn.innerHTML = `
        <span class="plan-radio" aria-hidden="true"></span>
        <div class="plan-main">
          <div class="plan-title-row">
            <span class="plan-name">${plan.name}</span>
            ${badgeHtml}
          </div>
          <p class="plan-desc">${plan.tagline}</p>
        </div>
        <div class="plan-price-col">
          <span class="plan-price-val">${money(p.equivMonthly, state.currency, false)}</span>
          <span class="plan-price-per">${perLabel}</span>
        </div>
      `;
      btn.addEventListener("click", () => {
        state.planId = plan.id;
        syncURL();
        renderAll();
      });
      planListEl.appendChild(btn);
    });
  }

  function renderSummary() {
    const plan = cfg.plans.find((p) => p.id === state.planId) || cfg.plans[0];
    const p = calcPricing(plan, state.billing, state.currency);
    const providerLabel = state.provider === "dodo" ? "Dodo Payments" : "Stripe";

    document.getElementById("sumBadge").textContent = state.billing === "yearly" ? "YEARLY · -20%" : "MONTHLY";
    document.getElementById("sumPlanName").textContent = plan.name;
    document.getElementById("sumPlanTagline").textContent = plan.tagline;
    document.getElementById("sumUnitPrice").textContent = money(p.equivMonthly, state.currency, false);
    document.getElementById("sumPerks").innerHTML = plan.perks.map((x) => `<li>${x}</li>`).join("");

    document.getElementById("sumCycleLabel").textContent =
      state.billing === "yearly" ? "Subtotal (12 months)" : "Subtotal (billed monthly)";
    document.getElementById("sumSubtotal").textContent =
      money(state.billing === "yearly" ? p.rawYearly : p.baseMonthly, state.currency, true);

    const savingsRow = document.getElementById("savingsRow");
    if (state.billing === "yearly") {
      savingsRow.hidden = false;
      document.getElementById("sumSavings").textContent = `-${money(p.savings, state.currency, true)}`;
    } else {
      savingsRow.hidden = true;
    }

    document.getElementById("sumTotal").textContent = money(p.total, state.currency, true);
    document.getElementById("payBtnLabel").textContent = `Continue to ${providerLabel}`;

    const stripeLinked = isProviderLinked("stripe", state.planId, state.billing);
    const dodoLinked = isProviderLinked("dodo", state.planId, state.billing);

    statusStripe.textContent = stripeLinked ? "Ready" : "Not linked";
    statusStripe.classList.toggle("live", stripeLinked);
    statusDodo.textContent = dodoLinked ? "Ready" : "Not linked";
    statusDodo.classList.toggle("live", dodoLinked);

    const activeLinked = isProviderLinked(state.provider, state.planId, state.billing);
    if (previewBanner) previewBanner.hidden = activeLinked;
    if (modeBadge) modeBadge.textContent = activeLinked ? `${providerLabel} Ready` : "Preview Mode · Backend Ready";
    if (sampleNote) sampleNote.hidden = cfg.mode !== "preview";
  }

  function renderControls() {
    document.querySelectorAll("[data-billing]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-billing") === state.billing);
    });
    document.querySelectorAll("[data-currency]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-currency") === state.currency);
    });
    document.querySelectorAll("[data-provider]").forEach((btn) => {
      const active = btn.getAttribute("data-provider") === state.provider;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-checked", String(active));
    });
  }

  function syncURL() {
    try {
      const u = new URL(window.location.href);
      u.searchParams.set("plan", state.planId);
      u.searchParams.set("billing", state.billing);
      u.searchParams.set("currency", state.currency);
      u.searchParams.set("provider", state.provider);
      window.history.replaceState({}, "", u.toString());
    } catch (_) {}
  }

  function renderAll() {
    renderControls();
    renderPlans();
    renderSummary();
  }

  document.querySelectorAll("[data-billing]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.billing = btn.getAttribute("data-billing");
      syncURL();
      renderAll();
    });
  });

  document.querySelectorAll("[data-currency]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.currency = btn.getAttribute("data-currency");
      syncURL();
      renderAll();
    });
  });

  document.querySelectorAll("[data-provider]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.provider = btn.getAttribute("data-provider");
      syncURL();
      renderAll();
    });
  });

  /* Form Submit & Provider Dispatch */
  const form = document.getElementById("checkoutForm");
  const subName = document.getElementById("subName");
  const subEmail = document.getElementById("subEmail");
  const subHandle = document.getElementById("subHandle");
  const errName = document.getElementById("errName");
  const errEmail = document.getElementById("errEmail");
  const payBtn = document.getElementById("payBtn");

  const previewModal = document.getElementById("previewModal");
  const pmClose = document.getElementById("pmClose");
  const pmDoneBtn = document.getElementById("pmDoneBtn");
  const pmProviderName = document.getElementById("pmProviderName");
  const pmPayload = document.getElementById("pmPayload");
  const copyConfigBtn = document.getElementById("copyConfigBtn");

  function openPreview(payload) {
    pmProviderName.textContent = state.provider === "dodo" ? "Dodo Payments" : "Stripe";
    pmPayload.textContent = JSON.stringify(payload, null, 2);
    previewModal.hidden = false;
    previewModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    pmClose?.focus();
  }

  function closePreview() {
    if (!previewModal || previewModal.hidden) return;
    previewModal.hidden = true;
    previewModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  pmClose?.addEventListener("click", closePreview);
  pmDoneBtn?.addEventListener("click", closePreview);
  previewModal?.addEventListener("click", (e) => {
    if (e.target === previewModal) closePreview();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closePreview();
  });

  copyConfigBtn?.addEventListener("click", async () => {
    const snippet = `// Inside checkout.js -> window.INDUS_CHECKOUT_CONFIG\nmode: "link",\npaymentLinks: {\n  ${state.provider}: {\n    ${state.planId}: { ${state.billing}: "PASTE_HOSTED_CHECKOUT_URL_HERE" }\n  }\n}`;
    try {
      await navigator.clipboard.writeText(snippet);
      showToast("copied config snippet");
    } catch (_) {
      showToast("copy failed — see checkout.js");
    }
  });

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = subName.value.trim();
    const email = subEmail.value.trim();
    const handle = subHandle.value.trim();

    let valid = true;
    if (!name) {
      errName.textContent = "Please enter your name.";
      subName.classList.add("invalid");
      valid = false;
    } else {
      errName.textContent = "";
      subName.classList.remove("invalid");
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errEmail.textContent = "Please enter a valid email address.";
      subEmail.classList.add("invalid");
      valid = false;
    } else {
      errEmail.textContent = "";
      subEmail.classList.remove("invalid");
    }

    if (!valid) {
      (!name ? subName : subEmail).focus();
      return;
    }

    const plan = cfg.plans.find((p) => p.id === state.planId);
    const pricing = calcPricing(plan, state.billing, state.currency);
    const payload = {
      planId: plan.id,
      planName: plan.name,
      billing: state.billing,
      currency: state.currency,
      amountDue: pricing.total,
      provider: state.provider,
      customer: { name, email, ...(handle ? { handle } : {}) },
    };

    /* Option A: Direct hosted Payment Link */
    if (cfg.mode === "link") {
      const link = cfg.paymentLinks?.[state.provider]?.[state.planId]?.[state.billing];
      if (link) {
        try {
          const url = new URL(link);
          if (state.provider === "stripe") url.searchParams.set("prefilled_email", email);
          if (state.provider === "dodo") {
            url.searchParams.set("email", email);
            url.searchParams.set("fullName", name);
          }
          window.location.href = url.toString();
          return;
        } catch (_) {
          window.location.href = link;
          return;
        }
      }
    }

    /* Option B: Server-side Checkout Session endpoint */
    if (cfg.mode === "api" && cfg.apiEndpoint) {
      const origLabel = document.getElementById("payBtnLabel").textContent;
      payBtn.disabled = true;
      document.getElementById("payBtnLabel").textContent = "Redirecting…";
      try {
        const res = await fetch(cfg.apiEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        const redirectUrl = data.checkout_url || data.url;
        if (res.ok && redirectUrl) {
          window.location.href = redirectUrl;
          return;
        }
        showToast(data.error || "Checkout endpoint returned an error");
      } catch (_) {
        showToast("Could not reach checkout endpoint");
      } finally {
        payBtn.disabled = false;
        document.getElementById("payBtnLabel").textContent = origLabel;
      }
      return;
    }

    /* Preview mode: honest confirmation showing captured payload & wiring snippet */
    openPreview(payload);
  });

  renderAll();
})();
