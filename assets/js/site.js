/* ==========================================================================
   sanpo Shared Site Script
   - Responsive navbar (Popover API + ResizeObserver width measurement)
   - Progressive-enhancement fallbacks for scroll-driven animations & accent-color
   ========================================================================== */

// 1. Conditional Popover API polyfill (only loaded when native support is missing)
if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
  import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js").catch(() => {
    // Graceful degradation if offline
  });
}

// 2. Responsive site navigation (single semantic <nav> switching inline vs popover)
function initNavbar() {
  const header = document.querySelector(".site-header");
  const inner = header?.querySelector(".header-inner");
  const menu = document.getElementById("site-menu");
  if (!header || !inner || !menu) return;

  let lastCollapsedWidth = 0;

  const syncLayout = (force = false) => {
    const isCurrentlyWide = header.classList.contains("is-wide");
    const currentWidth = header.getBoundingClientRect().width;

    // While collapsed, only remeasure when the header has grown (avoids layout thrash on shrink)
    if (!force && !isCurrentlyWide && currentWidth <= lastCollapsedWidth) {
      return;
    }

    const wasOpen =
      !isCurrentlyWide &&
      (menu.matches(":popover-open") || menu.classList.contains(":popover-open"));

    header.classList.add("is-measuring");
    header.classList.add("is-wide");
    menu.removeAttribute("popover");

    const fitsInline = inner.scrollWidth <= inner.clientWidth + 1;

    if (fitsInline) {
      header.classList.add("is-wide");
      menu.removeAttribute("popover");
      lastCollapsedWidth = 0;
    } else {
      header.classList.remove("is-wide");
      menu.setAttribute("popover", "auto");
      lastCollapsedWidth = currentWidth;
      if (wasOpen && typeof menu.showPopover === "function") {
        try {
          menu.showPopover();
        } catch {
          // Ignore if already open or polyfill pending
        }
      }
    }

    requestAnimationFrame(() => {
      header.classList.remove("is-measuring");
    });
  };

  syncLayout(true);

  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(() => syncLayout(false));
    ro.observe(header);
    ro.observe(menu);
  }

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => syncLayout(true));
  }
}

// 3. Scroll progress bar fallback (only when CSS scroll() timeline is unsupported)
function initScrollProgressFallback() {
  const bar = document.querySelector(".scroll-progress");
  if (!bar) return;

  const prefersNoMotion = !matchMedia("(prefers-reduced-motion: no-preference)").matches;
  if (prefersNoMotion || CSS.supports("animation-timeline", "scroll()")) {
    return;
  }

  let ticking = false;
  const update = () => {
    ticking = false;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    bar.style.transform = `scaleX(${ratio})`;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
  update();
}

// 4. Scroll entry reveal fallback (only when view() + animation-range are unsupported)
function initScrollRevealFallback() {
  const targets = document.querySelectorAll(".reveal");
  if (targets.length === 0) return;

  const supportsNative = CSS.supports("(animation-timeline: view()) and (animation-range: entry)");
  const allowMotion = matchMedia("(prefers-reduced-motion: no-preference)").matches;

  if (supportsNative || !allowMotion || typeof IntersectionObserver === "undefined") {
    return;
  }

  targets.forEach((el) => el.classList.add("is-js-reveal"));

  const observer = new IntersectionObserver(
    (entries, obs) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12 }
  );

  targets.forEach((el) => observer.observe(el));
}

// 5. Dynamic range progress fallback for WebKit browsers without accent-color
function initRangeAccentFallback() {
  if (CSS.supports("accent-color", "auto")) return;

  const updateProgress = (slider) => {
    const min = Number(slider.min) || 0;
    const max = Number(slider.max) || 100;
    const val = Number(slider.value) || 0;
    const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
    slider.style.setProperty("--progress", `${pct}%`);
  };

  document.querySelectorAll('input[type="range"]').forEach((slider) => {
    updateProgress(slider);
    slider.addEventListener("input", () => updateProgress(slider));
  });
}

initNavbar();
initScrollProgressFallback();
initScrollRevealFallback();
initRangeAccentFallback();
