/* ==========================================================================
   Elemen DOM
   ========================================================================== */
const slides = [...document.querySelectorAll(".slide")];
const dots = [...document.querySelectorAll(".dot")];
const navLinks = [...document.querySelectorAll(".nav a")];

const currentLabel = document.getElementById("current");
const topbar = document.getElementById("topbar");
const nav = document.getElementById("nav");
const menuToggle = document.getElementById("menuToggle");
const prevButton = document.getElementById("prev");
const nextButton = document.getElementById("next");

/* ==========================================================================
   Konfigurasi & State
   ========================================================================== */
const SCROLLED_OFFSET = 40; // jarak scroll (px) sebelum topbar berubah gaya
const VISIBLE_RATIO = 0.42; // minimal bagian slide yang terlihat agar dianggap aktif

let activeIndex = 0;
let scrollTicking = false;

/* ==========================================================================
   Fungsi Bantu
   ========================================================================== */
function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function updateTopbar() {
  topbar.classList.toggle("scrolled", window.scrollY > SCROLLED_OFFSET);
}

/* ==========================================================================
   Menu (mobile)
   ========================================================================== */
function setMenuOpen(isOpen) {
  nav.classList.toggle("open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.textContent = isOpen ? "×" : "☰";
}

/* ==========================================================================
   Kontrol Slide
   ========================================================================== */
function updateControls(index) {
  if (currentLabel) {
    currentLabel.textContent = String(index + 1).padStart(2, "0");
  }

  dots.forEach((dot, i) => {
    dot.classList.toggle("active", i === index);
  });

  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${slides[index].id}`;
    link.classList.toggle("active", isActive);
  });

  updateTopbar();
}

function goToSlide(index) {
  const target = clamp(index, 0, slides.length - 1);

  slides[target].scrollIntoView({ behavior: "smooth", block: "start" });
  activeIndex = target;

  updateControls(target);
  setMenuOpen(false);
}

/* ==========================================================================
   Event Listener
   ========================================================================== */
if (prevButton) {
  prevButton.addEventListener("click", () => goToSlide(activeIndex - 1));
}

if (nextButton) {
  nextButton.addEventListener("click", () => goToSlide(activeIndex + 1));
}

// Titik navigasi
dots.forEach((dot) => {
  dot.addEventListener("click", () => goToSlide(Number(dot.dataset.target)));
});

// Menu hamburger
if (menuToggle) {
  menuToggle.addEventListener("click", () => {
    setMenuOpen(!nav.classList.contains("open"));
  });
}

// Tutup menu saat link diklik
navLinks.forEach((link) => {
  link.addEventListener("click", () => setMenuOpen(false));
});

// Navigasi keyboard
document.addEventListener("keydown", (event) => {
  const interactiveElements = ["INPUT", "TEXTAREA", "SELECT", "BUTTON"];
  const targetTag = document.activeElement?.tagName || "";
  const isTyping = interactiveElements.includes(targetTag);

  if (isTyping) return;

  if (["ArrowRight", "PageDown", " "].includes(event.key)) {
    event.preventDefault();
    goToSlide(activeIndex + 1);
    return;
  }

  if (["ArrowLeft", "PageUp"].includes(event.key)) {
    event.preventDefault();
    goToSlide(activeIndex - 1);
    return;
  }

  if (event.key === "Home") {
    event.preventDefault();
    goToSlide(0);
    return;
  }

  if (event.key === "End") {
    event.preventDefault();
    goToSlide(slides.length - 1);
  }
});

// Efek topbar saat scroll (dibatasi satu kali per frame)
window.addEventListener(
  "scroll",
  () => {
    if (scrollTicking) return;

    scrollTicking = true;
    window.requestAnimationFrame(() => {
      updateTopbar();
      scrollTicking = false;
    });
  },
  { passive: true }
);

/* ==========================================================================
   Deteksi Slide Aktif (IntersectionObserver)
   ========================================================================== */
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting || entry.intersectionRatio <= VISIBLE_RATIO) {
        return;
      }

      const index = slides.indexOf(entry.target);
      if (index === -1) return;

      activeIndex = index;
      updateControls(index);
    });
  },
  { threshold: [VISIBLE_RATIO, 0.6] }
);

slides.forEach((slide) => observer.observe(slide));