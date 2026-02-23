// ── Helpers ────────────────────────────────────────────────
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// ── Year in footer ──────────────────────────────────────────
const yearEl = $("#year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ── Mobile nav ─────────────────────────────────────────────
const nav    = $("[data-nav]");
const toggle = $("[data-nav-toggle]");

if (nav && toggle) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  $$(".nav__link", nav).forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

// ── WhatsApp ────────────────────────────────────────────────
const WHATSAPP_NUMBER = "221778156992";
const DEFAULT_TEXT    = "Bonjour XELCOM, j'aimerais un devis s'il vous plaît.";

$$("[data-wa]").forEach(a => {
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(DEFAULT_TEXT)}`;
  a.setAttribute("href", url);
  a.setAttribute("target", "_blank");
  a.setAttribute("rel", "noopener noreferrer");
});

// ── Portfolio filter ────────────────────────────────────────
function initFilter() {
  const gallery = $("[data-gallery]");
  const chips   = $$(".chip");
  if (!gallery || !chips.length) return;

  const items = $$(".realItem", gallery);

  chips.forEach(chip => {
    chip.addEventListener("click", () => {
      chips.forEach(c => c.classList.remove("is-active"));
      chip.classList.add("is-active");

      const filter = chip.dataset.filter;
      items.forEach(item => {
        const cat  = item.dataset.cat;
        const show = filter === "all" || cat === filter;
        // On utilise visibility + width/height pour garder la grille intacte
        item.style.opacity  = show ? "1"    : "0";
        item.style.display  = show ? ""     : "none";
      });
    });
  });
}

// Initialiser après le chargement complet du DOM
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initFilter);
} else {
  initFilter();
}

// ── Contact form — EmailJS ───────────────────────────────────
// ⚙️  Remplace les 2 valeurs ci-dessous par tes IDs EmailJS
const EMAILJS_SERVICE_ID  = "YOUR_SERVICE_ID";   // ex: "service_abc123"
const EMAILJS_TEMPLATE_ID = "YOUR_TEMPLATE_ID";  // ex: "template_xyz789"

const form     = $("#contactForm");
const submitBtn = $("#submitBtn");

if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Vérification que les clés ont été configurées
    if (EMAILJS_SERVICE_ID === "YOUR_SERVICE_ID") {
      showToast("⚠️ Configure tes clés EmailJS dans main.js");
      return;
    }

    // État de chargement
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Envoi en cours…";
    }

    const params = {
      from_name:    form.querySelector("[name=name]")?.value    || "",
      from_email:   form.querySelector("[name=email]")?.value   || "",
      service:      form.querySelector("[name=service]")?.value || "",
      message:      form.querySelector("[name=message]")?.value || "",
      reply_to:     form.querySelector("[name=email]")?.value   || "",
    };

    try {
      await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, params);
      showToast("✅ Message envoyé ! On te répond très vite.");
      form.reset();
    } catch (err) {
      console.error("EmailJS error:", err);
      showToast("❌ Erreur d'envoi. Contacte-nous sur WhatsApp.");
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Envoyer le message";
      }
    }
  });
}

// ── Toast notification ──────────────────────────────────────
function showToast(msg) {
  let toast = $(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add("is-visible");
  setTimeout(() => toast.classList.remove("is-visible"), 3800);
}

// ── Lightbox ────────────────────────────────────────────────
// BUG FIX : déclaration unique
function ensureLightbox() {
  let lb = $(".lightbox");
  if (lb) return lb;

  lb = document.createElement("div");
  lb.className = "lightbox";
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-modal", "true");
  lb.innerHTML = `
    <button class="lightbox__close" type="button" aria-label="Fermer">✕</button>
    <div class="lightbox__dialog">
      <img class="lightbox__img" alt="" />
    </div>
  `;
  document.body.appendChild(lb);

  const close = () => {
    lb.classList.remove("is-open");
    document.body.style.overflow = "";
  };
  lb.addEventListener("click", e => { if (e.target === lb) close(); });
  lb.querySelector(".lightbox__close").addEventListener("click", close);
  document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  return lb;
}

document.addEventListener("click", e => {
  const a = e.target.closest("a[data-lightbox]");
  if (!a) return;
  const href = a.getAttribute("href");
  if (!href || !href.match(/\.(jpg|jpeg|png|webp|gif)$/i)) return;
  e.preventDefault();
  const lb  = ensureLightbox();
  const img = lb.querySelector(".lightbox__img");
  img.src   = href;
  img.alt   = a.querySelector("img")?.alt || "Image";
  lb.classList.add("is-open");
  document.body.style.overflow = "hidden";
});

// ── Scroll reveal ────────────────────────────────────────────
const revealEls = $$("[data-reveal]");
if (revealEls.length) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  revealEls.forEach(el => observer.observe(el));
}

// ── Header scroll shadow ─────────────────────────────────────
const header = $(".header");
if (header) {
  window.addEventListener("scroll", () => {
    header.classList.toggle("is-scrolled", window.scrollY > 10);
  }, { passive: true });
}

// ── WhatsApp flottant — injecté via JS pour éviter tout problème de stacking ──
(function() {
  // Supprimer tous les waFloat existants dans le HTML
  document.querySelectorAll('.waFloat').forEach(el => el.remove());

  // Créer et injecter directement sur document.body
  const wa = document.createElement('a');
  wa.className = 'waFloat';
  wa.setAttribute('aria-label', 'Contacter sur WhatsApp');
  wa.textContent = '💬';
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(DEFAULT_TEXT)}`;
  wa.href = url;
  wa.target = '_blank';
  wa.rel = 'noopener noreferrer';
  document.body.appendChild(wa);
})();
// ── Theme Toggle ─────────────────────────────────────────────
(function() {
  const root    = document.documentElement;
  const saved   = localStorage.getItem("xelcom-theme");
  const initial = saved || "dark";

  if (initial === "light") root.setAttribute("data-theme", "light");

  // Inject toggle button in header after navToggle
  function injectToggle() {
    const navToggle = document.querySelector("[data-nav-toggle]");
    if (!navToggle) return;

    const btn = document.createElement("button");
    btn.className = "themeToggle";
    btn.setAttribute("aria-label", "Changer le thème");
    btn.setAttribute("data-theme-toggle", "");
    btn.textContent = initial === "light" ? "🌙" : "☀️";

    navToggle.insertAdjacentElement("beforebegin", btn);

    btn.addEventListener("click", () => {
      const isLight = root.getAttribute("data-theme") === "light";
      if (isLight) {
        root.removeAttribute("data-theme");
        localStorage.setItem("xelcom-theme", "dark");
        btn.textContent = "☀️";
      } else {
        root.setAttribute("data-theme", "light");
        localStorage.setItem("xelcom-theme", "light");
        btn.textContent = "🌙";
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", injectToggle);
  } else {
    injectToggle();
  }
})();
