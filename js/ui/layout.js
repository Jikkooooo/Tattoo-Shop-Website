import { subscribeAuthState, logoutUser } from "../services/auth-service.js";
import { escapeHtml } from "./helpers.js";
import {
  initNavbarToggle,
  initDropdowns,
  initCarousels,
  initScrollReveal,
  initLightbox,
  initFaqAccordion
} from "./components.js";

const SESSION_CACHE_KEY = "toxz_session_ui";

function getCachedUiSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function toUiSession(session) {
  if (!session) return null;
  return {
    email: session.user?.email || "",
    fname: session.profile?.fname || "",
    lname: session.profile?.lname || "",
    role: session.profile?.role || "User"
  };
}

function saveCachedUiSession(uiSession) {
  try {
    if (uiSession) {
      sessionStorage.setItem(SESSION_CACHE_KEY, JSON.stringify(uiSession));
    } else {
      sessionStorage.removeItem(SESSION_CACHE_KEY);
    }
  } catch {
  }
}

function currentPageName() {
  const path = window.location.pathname.split("/").pop();
  return path || "index.html";
}

function renderNavbar(uiSession) {
  const page = currentPageName();
  const isActive = (target) => (page === target ? " active" : "");
  const isGalleryActive = page === "tattoo.html" || page === "piercing.html" ? " active" : "";
  const isServicesActive = page === "consultation.html" ? " active" : "";

  const authNav = uiSession
    ? `
      <li class="nav-item dropdown">
        <a href="profile.html" class="nav-link dropdown-toggle${isActive("profile.html")}" id="navProfileDropdown" role="button" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
          ${
            uiSession.role === "Admin"
              ? escapeHtml(uiSession.fname || "Admin")
              : escapeHtml(`${uiSession.fname} ${uiSession.lname}`.trim() || uiSession.email)
          }
        </a>
        <div class="dropdown-menu" aria-labelledby="navProfileDropdown">
          <a class="dropdown-item" href="profile.html">Profile</a>
          <button type="button" class="dropdown-item" id="navLogoutBtn">Sign Out</button>
        </div>
      </li>`
    : `
      <li class="nav-item">
        <a href="login.html" class="btn-login nav-link${isActive("login.html")}">LOGIN</a>
      </li>`;

  return `
    <nav class="navbar navbar-expand-lg navbar-dark">
      <div class="container-fluid">
        <button class="navbar-toggler" type="button" data-toggle="collapse" data-target="#navbarNavDropdown" aria-controls="navbarNavDropdown" aria-expanded="false" aria-label="Toggle navigation">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse justify-content-center" id="navbarNavDropdown">
          <ul class="navbar-nav align-items-center">
            <li class="nav-item">
              <a class="nav-link${isActive("index.html")}" href="index.html">HOME</a>
            </li>
            <li class="nav-item dropdown">
              <a class="nav-link dropdown-toggle${isGalleryActive}" href="#" id="navGalleryDropdown" role="button" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">GALLERY</a>
              <div class="dropdown-menu" aria-labelledby="navGalleryDropdown">
                <a class="dropdown-item" href="tattoo.html">TATTOO</a>
                <a class="dropdown-item" href="piercing.html">PIERCING</a>
              </div>
            </li>
            <li class="nav-item">
              <a class="nav-link${isActive("about.html")}" href="about.html">ABOUT</a>
            </li>
            <li class="nav-item">
              <a href="index.html"><img src="image/toxzlogo.webp" width="60" alt="Toxz Logo" decoding="async"></a>
            </li>
            <li class="nav-item dropdown">
              <a class="nav-link dropdown-toggle${isServicesActive}" href="#" id="navServicesDropdown" role="button" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">SERVICES</a>
              <div class="dropdown-menu" aria-labelledby="navServicesDropdown">
                <a class="dropdown-item" href="tattoo.html">TATTOO</a>
                <a class="dropdown-item" href="piercing.html">PIERCING</a>
                <a class="dropdown-item" href="consultation.html">TATTOO CONSULTATION</a>
              </div>
            </li>
            <li class="nav-item">
              <a class="nav-link${isActive("faqs.html")}" href="faqs.html">FAQ</a>
            </li>
            ${authNav}
          </ul>
        </div>
      </div>
    </nav>
  `;
}

function renderFooter(uiSession) {
  const ctaHtml = uiSession
    ? `<a class="btn btn-danger btn-sm" href="appointment.html">Book HERE</a>`
    : `<a class="btn btn-danger btn-sm" href="registration.html">SIGN UP NOW</a>`;

  return `
    <button id="back-to-top" title="Go to top" type="button">Top</button>
    <footer id="footer">
      <div class="footer-top">
        <div class="container d-flex align-items-center justify-content-center">
          <div class="row">
            <div class="col-lg-5 col-md-6">
              <div class="footer-info">
                <div class="address">
                  <h4>LOCATION</h4>
                  <p>Guadalupe Commercial Complex, Edsa-Guadalupe, Makati City</p>
                </div>
                <div class="email">
                  <h4>EMAIL</h4>
                  <p>toxztat2@gmail.com</p>
                </div>
                <div class="phone">
                  <h4>CALL</h4>
                  <p>+63 927 737 4100</p>
                </div>
              </div>
            </div>

            <div class="col-lg-3 col-md-6 footer-links">
              <ul>
                <li class="nav-item"><a class="nav-link" href="index.html">HOME</a></li>
                <li class="nav-item dropdown">
                  <a class="nav-link dropdown-toggle" href="#" id="footerGalleryDropdown" role="button" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">GALLERY</a>
                  <div class="dropdown-menu" aria-labelledby="footerGalleryDropdown">
                    <a class="dropdown-item" href="tattoo.html">TATTOO</a>
                    <a class="dropdown-item" href="piercing.html">PIERCING</a>
                  </div>
                </li>
                <li class="nav-item dropdown">
                  <a class="nav-link dropdown-toggle" href="#" id="footerServicesDropdown" role="button" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">SERVICES</a>
                  <div class="dropdown-menu" aria-labelledby="footerServicesDropdown">
                    <a class="dropdown-item" href="tattoo.html">TATTOO</a>
                    <a class="dropdown-item" href="piercing.html">PIERCING</a>
                    <a class="dropdown-item" href="consultation.html">TATTOO CONSULTATION</a>
                  </div>
                </li>
                <li class="nav-item"><a class="nav-link" href="faqs.html">FAQ</a></li>
                <li class="nav-item"><a class="nav-link" href="about.html">ABOUT</a></li>
              </ul>
            </div>

            <div class="col-lg-4 col-md-6 footer-info">
              <h4>FOLLOW US &nbsp;<i class="fa-solid fa-arrow-down"></i></h4>
              <div class="social-links mt-3">
                <a href="https://www.youtube.com/channel/UCStr66g3ocHvDKcrBBqROEg" class="youtube" target="_blank" rel="noopener"><i class="fa-brands fa-square-youtube"></i></a>
                <a href="https://www.facebook.com/toxztattooshop" class="facebook" target="_blank" rel="noopener"><i class="fa-brands fa-square-facebook"></i></a>
                <a href="https://www.instagram.com/toxz_tattoo/" class="instagram" target="_blank" rel="noopener"><i class="fa-brands fa-square-instagram"></i></a>
                <a href="https://www.tiktok.com/@arneltabigoon" class="tiktok" target="_blank" rel="noopener"><i class="fa-brands fa-tiktok"></i></a>
              </div>
              ${ctaHtml}
            </div>
          </div>
        </div>
      </div>

      <div class="container">
        <div class="copyright">
          &copy; ${new Date().getFullYear()} by TOXZ TATTOO &amp; BODY PIERCING &nbsp;<img src="image/toxzlogo.webp" width="25" alt="Toxz Logo" loading="lazy" decoding="async">
        </div>
      </div>
    </footer>
  `;
}

function attachLayoutEvents() {
  const navbar = document.querySelector(".navbar");
  const backToTopBtn = document.getElementById("back-to-top");

  const handleScroll = () => {
    if (navbar) {
      navbar.classList.toggle("scrolled", window.scrollY > 50);
    }
    if (backToTopBtn) {
      backToTopBtn.style.display = window.scrollY > 20 ? "block" : "none";
    }
  };

  window.removeEventListener("scroll", window.__toxzScrollHandler);
  window.__toxzScrollHandler = handleScroll;
  window.addEventListener("scroll", handleScroll);
  handleScroll();

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  const logoutBtn = document.getElementById("navLogoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => logoutUser());
  }

  initNavbarToggle();
  initDropdowns();
  initCarousels();
  initScrollReveal();
  initLightbox();
  initFaqAccordion();
}

export function initLayout() {
  const headerMount = document.getElementById("site-header");
  const footerMount = document.getElementById("site-footer");
  let lastRenderedKey = null;

  const render = (uiSession) => {
    const key = JSON.stringify(uiSession);
    if (key === lastRenderedKey) return;
    lastRenderedKey = key;

    if (headerMount) headerMount.innerHTML = renderNavbar(uiSession);
    if (footerMount) footerMount.innerHTML = renderFooter(uiSession);
    attachLayoutEvents();

    document.querySelectorAll("[data-auth-cta]").forEach((el) => {
      const loggedOutText = el.getAttribute("data-logged-out-text") || "SIGN UP NOW";
      const loggedInText = el.getAttribute("data-logged-in-text") || "Book Here";
      if (uiSession) {
        el.innerHTML = `<a class="btn btn-danger btn-sm" href="appointment.html">${escapeHtml(loggedInText)}</a>`;
      } else {
        el.innerHTML = `<a class="btn btn-danger btn-sm" href="registration.html">${escapeHtml(loggedOutText)}</a>`;
      }
    });
  };

  render(getCachedUiSession());

  subscribeAuthState((session) => {
    const uiSession = toUiSession(session);
    saveCachedUiSession(uiSession);
    render(uiSession);
  });
}
