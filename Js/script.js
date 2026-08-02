document.addEventListener("DOMContentLoaded", () => {
  initActiveNavOnScroll();
  initThemeToggle();
  initPortfolioFilter();
  initTestimonialsCarousel();
  initSettingsSidebar();
  initScrollToTop();
});

function initActiveNavOnScroll() {
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav-links a[href^='#']");

  if (!sections.length || !navLinks.length) return;

  const setActiveLink = (id) => {
    navLinks.forEach((link) => {
      const href = link.getAttribute("href").replace("#", "");
      link.classList.toggle("active", href === id);
    });
  };

  const onScroll = () => {
    const scrollPos = window.scrollY + (window.innerHeight * 0.3);
    let currentId = sections[0].id;

    sections.forEach((section) => {
      if (section.offsetTop <= scrollPos) {
        currentId = section.id;
      }
    });

    setActiveLink(currentId);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

function initThemeToggle() {
  const toggleBtn = document.getElementById("theme-toggle-button");
  if (!toggleBtn) return;

  const html = document.documentElement;
  const STORAGE_KEY = "theme-preference";

  const applyTheme = (isDark) => {
    html.classList.toggle("dark", isDark);
    toggleBtn.setAttribute("aria-pressed", String(isDark));
  };

  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    applyTheme(saved === "dark");
  } else {
    applyTheme(window.matchMedia("(prefers-color-scheme: dark)").matches);
  }

  toggleBtn.addEventListener("click", () => {
    const isDark = !html.classList.contains("dark");
    applyTheme(isDark);
    localStorage.setItem(STORAGE_KEY, isDark ? "dark" : "light");
  });
}

function initPortfolioFilter() {
  const filterButtons = document.querySelectorAll(".portfolio-filter");
  const portfolioItems = document.querySelectorAll(".portfolio-item");

  if (!filterButtons.length || !portfolioItems.length) return;

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;

      filterButtons.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-pressed", String(isActive));

        if (isActive) {
          b.classList.add(
            "bg-linear-to-r",
            "from-primary",
            "to-secondary",
            "text-white"
          );
          b.classList.remove(
            "bg-white",
            "dark:bg-slate-800",
            "text-slate-600",
            "dark:text-slate-300"
          );
        } else {
          b.classList.remove(
            "bg-linear-to-r",
            "from-primary",
            "to-secondary",
            "text-white"
          );
          b.classList.add(
            "bg-white",
            "dark:bg-slate-800",
            "text-slate-600",
            "dark:text-slate-300"
          );
        }
      });

      portfolioItems.forEach((item) => {
        const category = item.dataset.category;
        const shouldShow = filter === "all" || filter === category;
        item.style.display = shouldShow ? "" : "none";
      });
    });
  });
}

function initTestimonialsCarousel() {
  const track = document.getElementById("testimonials-carousel");
  const nextBtn = document.getElementById("next-testimonial");
  const prevBtn = document.getElementById("prev-testimonial");
  const indicators = document.querySelectorAll(".carousel-indicator");

  if (!track) return;

  const cards = Array.from(track.querySelectorAll(".testimonial-card"));
  const totalCards = cards.length;
  let currentIndex = 0;
  let autoplayTimer = null;

  const getItemsPerView = () => {
    const w = window.innerWidth;
    if (w >= 1024) return 3;
    if (w >= 640) return 2;
    return 1;
  };

  const getMaxIndex = () => Math.max(0, totalCards - getItemsPerView());

  const updateIndicators = () => {
    const maxIndex = getMaxIndex();
    indicators.forEach((ind, i) => {
      const isActive =
        i === Math.round((currentIndex / (maxIndex || 1)) * (indicators.length - 1));
      ind.classList.toggle("bg-accent", isActive);
      ind.classList.toggle("bg-slate-400", !isActive);
      ind.setAttribute("aria-selected", String(isActive));
    });
  };

  const goToIndex = (index) => {
    const maxIndex = getMaxIndex();
    currentIndex = Math.min(Math.max(index, 0), maxIndex);
    const itemsPerView = getItemsPerView();
    const percentage = (100 / itemsPerView) * currentIndex;
    track.style.transform = `translateX(${percentage}%)`;
    updateIndicators();
  };

  const nextSlide = () => {
    const maxIndex = getMaxIndex();
    goToIndex(currentIndex >= maxIndex ? 0 : currentIndex + 1);
  };

  const prevSlide = () => {
    const maxIndex = getMaxIndex();
    goToIndex(currentIndex <= 0 ? maxIndex : currentIndex - 1);
  };

  const startAutoplay = () => {
    stopAutoplay();
    autoplayTimer = setInterval(nextSlide, 5000);
  };

  const stopAutoplay = () => {
    if (autoplayTimer) clearInterval(autoplayTimer);
  };

  nextBtn?.addEventListener("click", () => {
    nextSlide();
    startAutoplay();
  });

  prevBtn?.addEventListener("click", () => {
    prevSlide();
    startAutoplay();
  });

  indicators.forEach((ind, i) => {
    ind.addEventListener("click", () => {
      const maxIndex = getMaxIndex();
      const targetIndex = Math.round(
        (i / (indicators.length - 1)) * maxIndex
      );
      goToIndex(targetIndex);
      startAutoplay();
    });
  });

  const carouselWrapper = track.closest("section") || track.parentElement;
  carouselWrapper?.addEventListener("mouseenter", stopAutoplay);
  carouselWrapper?.addEventListener("mouseleave", startAutoplay);

  window.addEventListener("resize", () => {
    goToIndex(Math.min(currentIndex, getMaxIndex()));
  });

  goToIndex(0);
  startAutoplay();
}

function initSettingsSidebar() {
  const toggleBtn = document.getElementById("settings-toggle");
  const sidebar = document.getElementById("settings-sidebar");
  const closeBtn = document.getElementById("close-settings");
  const resetBtn = document.getElementById("reset-settings");
  const fontOptions = document.querySelectorAll(".font-option");
  const colorsGrid = document.getElementById("theme-colors-grid");

  if (!sidebar || !toggleBtn) return;

  const FONT_KEY = "site-font";
  const COLOR_KEY = "site-color-theme";

  const openSidebar = () => {
    sidebar.classList.remove("translate-x-full");
    sidebar.setAttribute("aria-hidden", "false");
    toggleBtn.setAttribute("aria-expanded", "true");
  };

  const closeSidebar = () => {
    sidebar.classList.add("translate-x-full");
    sidebar.setAttribute("aria-hidden", "true");
    toggleBtn.setAttribute("aria-expanded", "false");
  };

  toggleBtn.addEventListener("click", () => {
    const isOpen = !sidebar.classList.contains("translate-x-full");
    isOpen ? closeSidebar() : openSidebar();
  });

  closeBtn?.addEventListener("click", closeSidebar);

  document.addEventListener("click", (e) => {
    const isOpen = !sidebar.classList.contains("translate-x-full");
    if (
      isOpen &&
      !sidebar.contains(e.target) &&
      !toggleBtn.contains(e.target)
    ) {
      closeSidebar();
    }
  });

  const FONT_STACKS = {
    alexandria: "'Alexandria', sans-serif",
    tajawal: "'Tajawal', sans-serif",
    cairo: "'Cairo', sans-serif",
  };

  const applyFont = (fontName) => {
    document.body.style.fontFamily = FONT_STACKS[fontName] || FONT_STACKS.tajawal;

    fontOptions.forEach((btn) => {
      const isActive = btn.dataset.font === fontName;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-checked", String(isActive));
      btn.classList.toggle("border-primary", isActive);
      btn.classList.toggle("border-slate-200", !isActive);
      btn.classList.toggle("dark:border-slate-700", !isActive);
    });
  };

  fontOptions.forEach((btn) => {
    btn.addEventListener("click", () => {
      const font = btn.dataset.font;
      applyFont(font);
      localStorage.setItem(FONT_KEY, font);
    });
  });

  const colorThemes = [
    { name: "أزرق", primary: "#3b82f6", secondary: "#06b6d4", accent: "#0ea5e9" },
    { name: "أخضر", primary: "#22c55e", secondary: "#16a34a", accent: "#10b981" },
    { name: "مرجاني", primary: "#f97066", secondary: "#f5576c", accent: "#ec4899" },
    { name: "بنفسجي", primary: "#8b5cf6", secondary: "#a855f7", accent: "#c084fc" },
    { name: "برتقالي", primary: "#f59e0b", secondary: "#f97316", accent: "#fb923c" },
    { name: "أحمر", primary: "#ef4444", secondary: "#dc2626", accent: "#f43f5e" },
  ];

  const applyColorTheme = (theme) => {
    const root = document.documentElement;
    root.style.setProperty("--color-primary", theme.primary);
    root.style.setProperty("--color-secondary", theme.secondary);
    root.style.setProperty("--color-accent", theme.accent);
  };

  const buildColorsGrid = () => {
    if (!colorsGrid) return;
    colorsGrid.innerHTML = "";

    colorThemes.forEach((theme, index) => {
      const swatch = document.createElement("button");
      swatch.type = "button";
      swatch.className = "color-swatch";
      swatch.dataset.index = String(index);
      swatch.title = theme.name;
      swatch.setAttribute("aria-label", theme.name);

      swatch.style.width = "100%";
      swatch.style.aspectRatio = "1 / 1";
      swatch.style.borderRadius = "50%";
      swatch.style.border = "none";
      swatch.style.outline = "none";
      swatch.style.cursor = "pointer";
      swatch.style.transition = "transform .3s ease, box-shadow .3s ease";
      swatch.style.background = `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`;

      swatch.addEventListener("mouseenter", () => {
        if (swatch.dataset.active !== "true") {
          swatch.style.transform = "scale(1.08)";
        }
      });
      swatch.addEventListener("mouseleave", () => {
        if (swatch.dataset.active !== "true") {
          swatch.style.transform = "";
        }
      });

      swatch.addEventListener("click", () => {
        applyColorTheme(theme);
        localStorage.setItem(COLOR_KEY, String(index));
        setActiveSwatch(swatch);
      });

      colorsGrid.appendChild(swatch);
    });
  };

  const setActiveSwatch = (activeSwatch) => {
    colorsGrid.querySelectorAll(".color-swatch").forEach((s) => {
      s.style.boxShadow = "";
      s.style.transform = "";
      s.dataset.active = "false";
    });
    const theme = colorThemes[Number(activeSwatch.dataset.index)];
    activeSwatch.style.boxShadow = `0 0 0 3px var(--color-slate-950, #0f172a), 0 0 0 5px ${theme.primary}`;
    activeSwatch.style.transform = "scale(1.05)";
    activeSwatch.dataset.active = "true";
  };

  buildColorsGrid();

  const savedFont = localStorage.getItem(FONT_KEY);
  applyFont(savedFont || "tajawal");

  const savedColorIndex = localStorage.getItem(COLOR_KEY);
  if (savedColorIndex !== null && colorThemes[Number(savedColorIndex)]) {
    applyColorTheme(colorThemes[Number(savedColorIndex)]);
    const activeSwatch = colorsGrid?.querySelector(
      `[data-index="${savedColorIndex}"]`
    );
    if (activeSwatch) setActiveSwatch(activeSwatch);
  } else {
    const firstSwatch = colorsGrid?.querySelector('[data-index="0"]');
    if (firstSwatch) setActiveSwatch(firstSwatch);
  }

  resetBtn?.addEventListener("click", () => {
    localStorage.removeItem(FONT_KEY);
    localStorage.removeItem(COLOR_KEY);
    applyFont("tajawal");

    const root = document.documentElement;
    root.style.removeProperty("--color-primary");
    root.style.removeProperty("--color-secondary");
    root.style.removeProperty("--color-accent");

    colorsGrid?.querySelectorAll(".color-swatch").forEach((s) => {
      s.style.boxShadow = "";
      s.style.transform = "";
    });
  });
}

function initScrollToTop() {
  const btn = document.getElementById("scroll-to-top");
  if (!btn) return;

  const SHOW_AFTER_PX = 400;

  const toggleVisibility = () => {
    const shouldShow = window.scrollY > SHOW_AFTER_PX;
    btn.classList.toggle("opacity-0", !shouldShow);
    btn.classList.toggle("invisible", !shouldShow);
    btn.classList.toggle("opacity-100", shouldShow);
    btn.classList.toggle("visible", shouldShow);
  };

  window.addEventListener("scroll", toggleVisibility, { passive: true });
  toggleVisibility();

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}