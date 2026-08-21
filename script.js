// ── CURSOR ────────────────────────────────────────────────────────────────
if (window.matchMedia("(pointer: fine)").matches) {
  document.body.classList.add("custom-cursor-active");
}

const glow = document.getElementById("cursorGlow");
const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;

// Sobre fundos dourados (mesmo dentro de seções escuras) o cursor precisa
// inverter as cores pra não sumir; sobre seções escuras "puras" ele fica
// sólido em dourado, como o cursor colorido do site antes do re-skin.
const goldTargets =
  ".btn-primary, .hero-card-badge, .about-badge, .lb-nav";
const darkSections =
  "#hero, .stats-bar, #servicos, #sobre, #contato, nav, .mobile-menu, .lightbox";

if (!isTouch) {
  let mx = 0,
    my = 0,
    gx = 0,
    gy = 0;
  document.addEventListener("mousemove", (e) => {
    mx = e.clientX;
    my = e.clientY;
    const onGold = !!e.target.closest(goldTargets);
    const onDark = !onGold && !!e.target.closest(darkSections);
    glow.classList.toggle("solid", onDark);
  });
  document.addEventListener("mouseover", (e) => {
    if (e.target.closest("a, button, .portfolio-card, .tag, .skill-item")) {
      glow.classList.add("active");
    }
  });
  document.addEventListener("mouseout", (e) => {
    if (e.target.closest("a, button, .portfolio-card, .tag, .skill-item")) {
      glow.classList.remove("active");
    }
  });
  (function animGlow() {
    gx += (mx - gx) * 0.15;
    gy += (my - gy) * 0.15;
    glow.style.left = gx + "px";
    glow.style.top = gy + "px";
    requestAnimationFrame(animGlow);
  })();
} else {
  glow.style.display = "none";
}

// ── NAV SCROLL ───────────────────────────────────────────────────────────
const nav = document.getElementById("mainNav");
window.addEventListener("scroll", () => {
  nav.classList.toggle("scrolled", window.scrollY > 60);
});

// ── HAMBURGER ────────────────────────────────────────────────────────────
const hamburger = document.getElementById("hamburger");
const mobileMenu = document.getElementById("mobileMenu");
hamburger.addEventListener("click", () => {
  hamburger.classList.toggle("open");
  mobileMenu.classList.toggle("open");
});
mobileMenu.querySelectorAll("a").forEach((a) => {
  a.addEventListener("click", () => {
    hamburger.classList.remove("open");
    mobileMenu.classList.remove("open");
  });
});

// ── SCROLL REVEAL ────────────────────────────────────────────────────────
const fadeEls = document.querySelectorAll(".fade-in");
const revealObs = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) e.target.classList.add("visible");
    });
  },
  { threshold: 0.1 },
);
fadeEls.forEach((el) => revealObs.observe(el));

// ── HERO CARD REVEAL ─────────────────────────────────────────────────────
setTimeout(() => {
  document.getElementById("heroCard").classList.add("visible");
}, 1100);

// ── COUNTERS ─────────────────────────────────────────────────────────────
const counterObs = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = el.dataset.target;
      const suffix = el.dataset.suffix || "";
      if (isNaN(parseInt(target))) {
        el.textContent = target + suffix;
        return;
      }
      const end = parseInt(target);
      const step = Math.ceil(end / (1200 / 16));
      let cur = 0;
      const t = setInterval(() => {
        cur = Math.min(cur + step, end);
        el.textContent = cur + suffix;
        if (cur >= end) clearInterval(t);
      }, 16);
      counterObs.unobserve(el);
    });
  },
  { threshold: 0.5 },
);
document
  .querySelectorAll(".stat-num")
  .forEach((el) => counterObs.observe(el));

// ── PORTFOLIO CLICKS ─────────────────────────────────────────────────────
document
  .querySelectorAll(".portfolio-card:not(.empty)")
  .forEach((card) => {
    card.addEventListener("click", () => {
      const link = card.dataset.link;
      const lb = card.dataset.lightbox;
      if (link) {
        window.open(link, "_blank", "noopener,noreferrer");
        return;
      }
      if (lb) {
        const imgs = JSON.parse(card.dataset.imgs || "[]");
        const cat =
          card.querySelector(".portfolio-cat")?.textContent || "";
        const name =
          card.querySelector(".portfolio-name")?.textContent || "";
        openLightbox(imgs, cat, name);
      }
    });
  });

// ── LIGHTBOX ─────────────────────────────────────────────────────────────
const lightbox = document.getElementById("lightbox");
const lbImg = document.getElementById("lbImg");
const lbCat = document.getElementById("lbCat");
const lbTitle = document.getElementById("lbTitle");
const lbPrev = document.getElementById("lbPrev");
const lbNext = document.getElementById("lbNext");
const lbBody = document.getElementById("lbBody");
let lbImgs = [],
  lbSlide = 0,
  lbZoom = 1;

function openLightbox(imgs, cat, name) {
  lbImgs = imgs;
  lbSlide = 0;
  lbZoom = 1;
  lbCat.textContent = cat;
  lbTitle.textContent = name;
  updateLbSlide();
  lightbox.classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeLightbox() {
  lightbox.classList.remove("open");
  document.body.style.overflow = "";
}
function updateLbSlide() {
  const item = lbImgs[lbSlide];

  // Verifica se é o formato novo (objeto com src e ig) ou o antigo (só a string)
  const imgSrc = item.src ? item.src : item;
  const igLink = item.ig ? item.ig : null;

  lbImg.src = imgSrc;
  lbImg.style.transform = `scale(${lbZoom})`;
  lbPrev.style.display = lbSlide > 0 ? "flex" : "none";
  lbNext.style.display = lbSlide < lbImgs.length - 1 ? "flex" : "none";

  // Mostra ou esconde o botão do Insta dependendo se a foto tem link
  const btnInsta = document.getElementById("lbInsta");
  if (igLink) {
    btnInsta.href = igLink;
    btnInsta.style.display = "flex";
  } else {
    btnInsta.style.display = "none";
  }
}
function setLbZoom(z) {
  lbZoom = Math.min(5, Math.max(1, z));
  lbImg.style.transform = `scale(${lbZoom})`;
  lbBody.style.cursor = lbZoom > 1 ? "grab" : "zoom-in";
}

document
  .getElementById("lbClose")
  .addEventListener("click", closeLightbox);
document
  .querySelector(".lb-zoom-in")
  .addEventListener("click", () => setLbZoom(+(lbZoom + 0.5).toFixed(1)));
document
  .querySelector(".lb-zoom-out")
  .addEventListener("click", () => setLbZoom(+(lbZoom - 0.5).toFixed(1)));
document
  .querySelector(".lb-zoom-reset")
  .addEventListener("click", () => setLbZoom(1));
lbPrev.addEventListener("click", () => {
  if (lbSlide > 0) {
    lbSlide--;
    lbZoom = 1;
    updateLbSlide();
  }
});
lbNext.addEventListener("click", () => {
  if (lbSlide < lbImgs.length - 1) {
    lbSlide++;
    lbZoom = 1;
    updateLbSlide();
  }
});
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox || e.target === lbBody) closeLightbox();
});
lbBody.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    setLbZoom(lbZoom - e.deltaY * 0.002);
  },
  { passive: false },
);
document.addEventListener("keydown", (e) => {
  if (!lightbox.classList.contains("open")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft" && lbSlide > 0) {
    lbSlide--;
    lbZoom = 1;
    updateLbSlide();
  }
  if (e.key === "ArrowRight" && lbSlide < lbImgs.length - 1) {
    lbSlide++;
    lbZoom = 1;
    updateLbSlide();
  }
});
