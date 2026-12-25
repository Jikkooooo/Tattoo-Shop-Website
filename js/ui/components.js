export function initNavbarToggle() {
  document.querySelectorAll('[data-toggle="collapse"]').forEach((toggler) => {
    const targetSelector = toggler.getAttribute("data-target");
    const target = targetSelector ? document.querySelector(targetSelector) : null;
    if (!target) return;

    toggler.addEventListener("click", () => {
      const isOpen = target.classList.toggle("show");
      toggler.setAttribute("aria-expanded", String(isOpen));
    });
  });
}

export function initDropdowns() {
  const closeAll = (exceptMenu = null) => {
    document.querySelectorAll(".dropdown-menu.show").forEach((menu) => {
      if (menu !== exceptMenu) {
        menu.classList.remove("show");
        const parent = menu.closest(".dropdown");
        parent?.classList.remove("show");
        const toggle = parent?.querySelector('[data-toggle="dropdown"]');
        toggle?.setAttribute("aria-expanded", "false");
      }
    });
  };

  document.querySelectorAll('[data-toggle="dropdown"]').forEach((toggle) => {
    toggle.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();

      const parent = toggle.closest(".dropdown");
      const menu = parent?.querySelector(".dropdown-menu");
      if (!menu) return;

      const willOpen = !menu.classList.contains("show");
      closeAll(menu);

      menu.classList.toggle("show", willOpen);
      parent.classList.toggle("show", willOpen);
      toggle.setAttribute("aria-expanded", String(willOpen));
    });
  });

  if (!window.__toxzDropdownListenersAttached) {
    window.__toxzDropdownListenersAttached = true;

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".dropdown")) {
        closeAll();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeAll();
      }
    });
  }
}

export function initCarousels(intervalMs = 4500) {
  document.querySelectorAll('[data-ride="carousel"]').forEach((carousel) => {
    if (carousel.dataset.carouselInitialized === "true") return;
    carousel.dataset.carouselInitialized = "true";

    const slides = Array.from(carousel.querySelectorAll(".carousel-item"));
    const indicators = Array.from(carousel.querySelectorAll(".carousel-indicators li"));
    const prevBtn = carousel.querySelector('[data-slide="prev"]');
    const nextBtn = carousel.querySelector('[data-slide="next"]');

    if (slides.length <= 1) return;

    let currentIndex = Math.max(
      0,
      slides.findIndex((s) => s.classList.contains("active"))
    );
    let timer = null;

    const showSlide = (index) => {
      const nextIndex = (index + slides.length) % slides.length;
      slides[currentIndex].classList.remove("active");
      indicators[currentIndex]?.classList.remove("active");

      currentIndex = nextIndex;
      slides[currentIndex].classList.add("active");
      indicators[currentIndex]?.classList.add("active");
    };

    const startAutoPlay = () => {
      stopAutoPlay();
      timer = window.setInterval(() => showSlide(currentIndex + 1), intervalMs);
    };

    const stopAutoPlay = () => {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    };

    prevBtn?.addEventListener("click", (e) => {
      e.preventDefault();
      showSlide(currentIndex - 1);
      startAutoPlay();
    });

    nextBtn?.addEventListener("click", (e) => {
      e.preventDefault();
      showSlide(currentIndex + 1);
      startAutoPlay();
    });

    indicators.forEach((dot, idx) => {
      dot.addEventListener("click", () => {
        showSlide(idx);
        startAutoPlay();
      });
    });

    carousel.addEventListener("mouseenter", stopAutoPlay);
    carousel.addEventListener("mouseleave", startAutoPlay);

    startAutoPlay();
  });
}

export function initScrollReveal() {
  const targets = document.querySelectorAll(".icon-box, .info, .upload-card");
  if (targets.length === 0) return;

  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0, rootMargin: "80px 0px" }
  );

  targets.forEach((el) => {
    if (!el.classList.contains("is-visible")) {
      el.classList.add("reveal");
      observer.observe(el);
    }
  });
}

export function initLightbox(selector = ".gallery-item img, .carousel-item img") {
  const images = Array.from(document.querySelectorAll(selector));
  if (images.length === 0) return;

  let overlay = document.getElementById("toxz-lightbox");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "toxz-lightbox";
    overlay.className = "lightbox-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.innerHTML = `
      <button type="button" class="lightbox-close" aria-label="Close">&times;</button>
      <button type="button" class="lightbox-nav lightbox-prev" aria-label="Previous">&#8249;</button>
      <div class="lightbox-content">
        <img id="lightboxImg" src="" alt="">
        <div id="lightboxCaption" class="lightbox-caption"></div>
      </div>
      <button type="button" class="lightbox-nav lightbox-next" aria-label="Next">&#8250;</button>
    `;
    document.body.appendChild(overlay);
  }

  const imgEl = overlay.querySelector("#lightboxImg");
  const captionEl = overlay.querySelector("#lightboxCaption");
  const closeBtn = overlay.querySelector(".lightbox-close");
  const prevBtn = overlay.querySelector(".lightbox-prev");
  const nextBtn = overlay.querySelector(".lightbox-next");

  let activeImages = images;
  let currentIndex = 0;

  const showAt = (idx) => {
    currentIndex = (idx + activeImages.length) % activeImages.length;
    const target = activeImages[currentIndex];
    imgEl.src = target.src;
    imgEl.alt = target.alt || "Gallery image";
    captionEl.textContent = `${target.alt || "Gallery"} (${currentIndex + 1} / ${activeImages.length})`;
  };

  const open = (idx) => {
    activeImages = Array.from(document.querySelectorAll(selector));
    showAt(idx);
    overlay.classList.add("open");
    document.body.style.overflow = "hidden";
  };

  const close = () => {
    overlay.classList.remove("open");
    document.body.style.overflow = "";
  };

  images.forEach((img, idx) => {
    if (img.dataset.lightboxBound === "true") return;
    img.dataset.lightboxBound = "true";
    img.addEventListener("click", () => open(idx));
  });

  if (!overlay.dataset.eventsBound) {
    overlay.dataset.eventsBound = "true";
    closeBtn.addEventListener("click", close);
    prevBtn.addEventListener("click", () => showAt(currentIndex - 1));
    nextBtn.addEventListener("click", () => showAt(currentIndex + 1));
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) close();
    });
    document.addEventListener("keydown", (e) => {
      if (!overlay.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") showAt(currentIndex - 1);
      if (e.key === "ArrowRight") showAt(currentIndex + 1);
    });
  }
}

export function initFaqAccordion() {
  const items = document.querySelectorAll(".faq-item");
  if (items.length === 0) return;

  items.forEach((item) => {
    const btn = item.querySelector(".faq-question");
    if (!btn || btn.dataset.faqBound === "true") return;
    btn.dataset.faqBound = "true";

    btn.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      items.forEach((other) => {
        other.classList.remove("open");
        other.querySelector(".faq-question")?.setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });
}
