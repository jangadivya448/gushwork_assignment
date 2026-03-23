/**
 * script.js — Mangalam HDPE Pipes
 * ─────────────────────────────────────────────────────
 * 1. Sticky Header   — slides in when scrolling UP past hero fold,
 *                      slides out on scroll DOWN. Hidden in first fold.
 * 2. Image Carousel  — prev/next buttons + thumbnail clicks.
 *                      Smooth fade transition between images.
 * 3. Image Zoom      — hover over main image shows a movable lens
 *                      and a magnified result panel to the right.
 * ─────────────────────────────────────────────────────
 */

"use strict";

/* ======================================================
   1. STICKY HEADER
   ====================================================== */
(function initStickyHeader() {
  const header = document.getElementById("stickyHeader");
  if (!header) return;

  let lastScrollY = window.scrollY;

  // On load — visible
  header.classList.remove("hidden");

  function handleScroll() {
    const currentY = window.scrollY;
    const scrollingDown = currentY > lastScrollY;

    if (currentY <= 10) {
      // At the very top — always show
      header.classList.remove("hidden");
    } else if (scrollingDown) {
      // Scrolling DOWN — keep visible (sticky)
      header.classList.remove("hidden");
    } else {
      // Scrolling UP and not at top — hide
      header.classList.add("hidden");
    }

    lastScrollY = currentY <= 0 ? 0 : currentY;
  }

  window.addEventListener("scroll", handleScroll, { passive: true });

  // Products dropdown — toggle aria-expanded
  const productsBtn = document.getElementById("productsBtn");
  if (productsBtn) {
    productsBtn.addEventListener("click", () => {
      const expanded = productsBtn.getAttribute("aria-expanded") === "true";
      productsBtn.setAttribute("aria-expanded", String(!expanded));
    });
    // Close on outside click
    document.addEventListener("click", (e) => {
      if (!productsBtn.closest(".nav-dropdown").contains(e.target)) {
        productsBtn.setAttribute("aria-expanded", "false");
      }
    });
  }
})();

/* ======================================================
   2. IMAGE CAROUSEL + 3. ZOOM ON HOVER
   ====================================================== */
(function initCarouselAndZoom() {
  /* ── Image list ──
     Update these paths once you place your assets in the /assets/ folder.
     Aspect ratio per Figma: 4:3 (main image), 1:1 (thumbnails).          */
  const images = [
    "assets/product-1.jpg",
    "assets/product-2.jpg",
    "assets/product-3.jpg",
    "assets/product-4.jpg",
    "assets/product-5.jpg",
    "assets/product-6.jpg",
  ];

  let currentIndex = 0;

  // DOM refs
  const mainImg = document.getElementById("mainCarouselImg");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const thumbsWrap = document.getElementById("carouselThumbs");
  const thumbs = thumbsWrap
    ? Array.from(thumbsWrap.querySelectorAll(".thumb"))
    : [];

  const carouselMain = document.getElementById("carouselMain");
  const zoomLens = document.getElementById("zoomLens");
  const zoomResult = document.getElementById("zoomResult");

  if (!mainImg || !carouselMain || !zoomLens || !zoomResult) return;

  /* ── 2a. Go to a specific slide ── */
  function goToSlide(index) {
    // Wrap around
    if (index < 0) index = images.length - 1;
    if (index >= images.length) index = 0;

    currentIndex = index;

    // Fade transition: opacity → 0, swap src, opacity → 1
    mainImg.style.opacity = "0";
    setTimeout(() => {
      mainImg.src = images[currentIndex];
      mainImg.style.opacity = "1";
      // Refresh zoom background in case zoom is active
      refreshZoomBg();
    }, 200);

    // Update active thumbnail highlight
    thumbs.forEach((t, i) => t.classList.toggle("active", i === currentIndex));
  }

  /* ── 2b. Nav buttons ── */
  prevBtn.addEventListener("click", () => goToSlide(currentIndex - 1));
  nextBtn.addEventListener("click", () => goToSlide(currentIndex + 1));

  /* ── 2c. Thumbnail clicks ── */
  thumbs.forEach((thumb) => {
    thumb.addEventListener("click", () => {
      goToSlide(parseInt(thumb.dataset.index, 10));
    });
    // Keyboard: Enter / Space
    thumb.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        goToSlide(parseInt(thumb.dataset.index, 10));
      }
    });
  });

  /* ── 2d. Keyboard arrow navigation ── */
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") goToSlide(currentIndex - 1);
    if (e.key === "ArrowRight") goToSlide(currentIndex + 1);
  });

  /* ── 2e. Touch / swipe support ── */
  let touchStartX = 0;
  carouselMain.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.touches[0].clientX;
    },
    { passive: true },
  );
  carouselMain.addEventListener(
    "touchend",
    (e) => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) {
        diff > 0 ? goToSlide(currentIndex + 1) : goToSlide(currentIndex - 1);
      }
    },
    { passive: true },
  );

  /* ── 3. ZOOM ON HOVER ──────────────────────────────── */

  const ZOOM_FACTOR = 3; // magnification level
  const LENS_W = 100; // lens width  in px
  const LENS_H = 100; // lens height in px

  // Set the lens dimensions via JS (matches CSS defaults — kept in sync)
  zoomLens.style.width = LENS_W + "px";
  zoomLens.style.height = LENS_H + "px";

  /** Set the zoom result panel's background image to the current slide */
  function refreshZoomBg() {
    zoomResult.style.backgroundImage = `url('${images[currentIndex]}')`;
  }

  /**
   * Calculate and apply zoom result background position
   * based on where the lens is sitting on the image.
   *
   * @param {number} lensLeft  — lens left offset within carousel
   * @param {number} lensTop   — lens top  offset within carousel
   * @param {DOMRect} rect     — bounding rect of carouselMain
   */
  function applyZoom(lensLeft, lensTop, rect) {
    const resultW = zoomResult.offsetWidth;
    const resultH = zoomResult.offsetHeight;

    // Background size = rendered image size × zoom factor
    const bgW = rect.width * ZOOM_FACTOR;
    const bgH = rect.height * ZOOM_FACTOR;

    // The ratio of lens position within the scrollable image area
    const maxLensLeft = rect.width - LENS_W;
    const maxLensTop = rect.height - LENS_H;

    const ratioX = maxLensLeft > 0 ? lensLeft / maxLensLeft : 0;
    const ratioY = maxLensTop > 0 ? lensTop / maxLensTop : 0;

    // Background position offset so the lens region is centred in result
    const bgX = -(ratioX * (bgW - resultW));
    const bgY = -(ratioY * (bgH - resultH));

    zoomResult.style.backgroundSize = `${bgW}px ${bgH}px`;
    zoomResult.style.backgroundPosition = `${bgX}px ${bgY}px`;
  }

  /** Handle mouse movement over the carousel image */
  function onMouseMove(e) {
    const rect = carouselMain.getBoundingClientRect();

    // Mouse position relative to the carousel element
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Lens centre follows mouse; clamp to stay within image bounds
    let lensLeft = mouseX - LENS_W / 2;
    let lensTop = mouseY - LENS_H / 2;

    lensLeft = Math.max(0, Math.min(lensLeft, rect.width - LENS_W));
    lensTop = Math.max(0, Math.min(lensTop, rect.height - LENS_H));

    // Move the lens
    zoomLens.style.left = lensLeft + "px";
    zoomLens.style.top = lensTop + "px";

    // Update result panel zoom position
    applyZoom(lensLeft, lensTop, rect);
  }

  // Show zoom on mouse enter
  carouselMain.addEventListener("mouseenter", () => {
    // Don't show zoom on touch-only devices
    if (window.matchMedia("(hover: none)").matches) return;
    refreshZoomBg();
    zoomLens.style.display = "block";
    zoomResult.style.display = "block";
  });

  // Move on mouse move
  carouselMain.addEventListener("mousemove", onMouseMove);

  // Hide zoom on mouse leave
  carouselMain.addEventListener("mouseleave", () => {
    zoomLens.style.display = "none";
    zoomResult.style.display = "none";
  });

  // Never show zoom on touch devices
  carouselMain.addEventListener(
    "touchstart",
    () => {
      zoomLens.style.display = "none";
      zoomResult.style.display = "none";
    },
    { passive: true },
  );
})();
