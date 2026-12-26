const sidenav = document.getElementById("sidenav");
const toggleBtn = document.getElementById("toggleBtn");

toggleBtn.addEventListener("click", () => {
  const isCollapsed = sidenav.classList.toggle("collapsed");
  toggleBtn.setAttribute("aria-expanded", String(!isCollapsed));
  toggleBtn.setAttribute(
    "aria-label",
    isCollapsed ? "Expand sidebar" : "Collapse sidebar"
  );
});

const menuBtn = document.getElementById("menuBtn");
const closeMenuBtn = document.getElementById("closeMenuBtn");
const navLinks = sidenav.querySelectorAll(".nav-item");
const mobileQuery = window.matchMedia("(max-width: 768px)");

function openMobileMenu() {
  sidenav.classList.add("mobile-open");
  document.body.classList.add("menu-open");
  menuBtn.setAttribute("aria-expanded", "true");
}

function closeMobileMenu() {
  sidenav.classList.remove("mobile-open");
  document.body.classList.remove("menu-open");
  menuBtn.setAttribute("aria-expanded", "false");
}

menuBtn.addEventListener("click", openMobileMenu);
closeMenuBtn.addEventListener("click", closeMobileMenu);

// Close menu when an option is tapped on mobile
navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    if (mobileQuery.matches) {
      closeMobileMenu();
    }
  });
});

// Clean up mobile menu state when switching back to desktop view
mobileQuery.addEventListener("change", (e) => {
  if (!e.matches) {
    closeMobileMenu();
  }
});

// Allow Escape key to close the mobile menu
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && sidenav.classList.contains("mobile-open")) {
    closeMobileMenu();
  }
});
