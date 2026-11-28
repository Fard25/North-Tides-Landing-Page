/* =========================================================
   North Tides Perfume — Landing Page Scripts (vanilla JS)
   ========================================================= */

// Replace these three placeholders with the values shown in your EmailJS dashboard.
// The Public Key is meant for browser use; never put a private key or secret here.
const EMAILJS_PUBLIC_KEY = "XQBmadCQvy5mZNo5u";
const EMAILJS_SERVICE_ID = "service_w6m44jv";
const EMAILJS_TEMPLATE_ID = "template_2s9adck";

/*
EmailJS setup:
1. In emailjs.com, add an Email Service and connect your Gmail account by following
   EmailJS's authorization flow. Do not put your Gmail password in this project.
2. Create an Email Template. Use {{from_email}}, {{subject}}, {{message}} and
   {{signup_location}} in its content. Set Reply-To to {{from_email}}.
   The template's recipient is the inbox where you want sign-ups sent.
3. Copy the service ID, template ID, and browser Public Key into the constants above.
*/

// Change this date to set when early access opens.
const LAUNCH_DATE = new Date("2027-01-15T09:00:00-05:00");

const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const HAS_MOUSE = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

document.documentElement.classList.remove("no-js");

document.addEventListener("DOMContentLoaded", () => {
  setFooterYear();
  initHeaderAndProgress();
  initSparkles();
  initCountdown();
  initScrollToForm();
  initSignupForms();
  initScentImages();
  initTilt();
  initParallax();
  initCursorTrail();
  initScrollReveal();
  initImageFallbacks();
});

/* ---------- Footer year ---------- */
function setFooterYear() {
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
}

/* ---------- Header shadow + scroll progress bar ---------- */
function initHeaderAndProgress() {
  const header = document.querySelector(".site-header");
  const bar = document.querySelector(".scroll-progress");

  const update = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
    if (bar) bar.style.transform = `scaleX(${progress})`;
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 10);
  };

  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
}

/* ---------- Twinkling sparkles in the hero ---------- */
function initSparkles() {
  const field = document.querySelector(".sparkle-field");
  if (!field) return;

  const spots = [
    { x: 6, y: 18, size: 1.0 }, { x: 44, y: 12, size: 0.7 }, { x: 52, y: 82, size: 1.2 },
    { x: 10, y: 88, size: 0.6 }, { x: 94, y: 10, size: 0.8 }, { x: 38, y: 30, size: 0.5 },
    { x: 96, y: 90, size: 1.0 }, { x: 70, y: 6, size: 0.6 }, { x: 24, y: 60, size: 0.5 }
  ];

  spots.forEach((spot, i) => {
    const star = document.createElement("span");
    star.className = "spark";
    star.style.left = spot.x + "%";
    star.style.top = spot.y + "%";
    star.style.width = 14 * spot.size + "px";
    star.style.height = 18 * spot.size + "px";
    star.style.background = i % 2 ? "#FFFFFF" : "#5FAEB6";
    star.style.animationDelay = (i * 0.45).toFixed(2) + "s";
    field.appendChild(star);
  });
}

/* ---------- Countdown to launch ---------- */
function initCountdown() {
  const els = {
    days: document.getElementById("cd-days"),
    hours: document.getElementById("cd-hours"),
    mins: document.getElementById("cd-mins"),
    secs: document.getElementById("cd-secs")
  };
  if (!els.days) return;

  const pad = (n) => String(n).padStart(2, "0");
  let timer;

  function tick() {
    const diff = Math.max(0, LAUNCH_DATE - new Date());
    els.days.textContent = Math.floor(diff / 86400000);
    els.hours.textContent = pad(Math.floor((diff % 86400000) / 3600000));
    els.mins.textContent = pad(Math.floor((diff % 3600000) / 60000));
    els.secs.textContent = pad(Math.floor((diff % 60000) / 1000));

    if (diff === 0) {
      document.querySelector(".countdown-label").textContent = "Early access is open";
      clearInterval(timer);
    }
  }

  tick();
  timer = setInterval(tick, 1000);
}

/* ---------- Header button scrolls to the form and focuses email ---------- */
function initScrollToForm() {
  const emailField = document.getElementById("email-hero");
  document.querySelectorAll(".js-scroll-to-form").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      document.getElementById("signup").scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(() => emailField && emailField.focus({ preventScroll: true }), 600);
    });
  });
}

/* ---------- Email sign-up forms (validation + EmailJS + star burst) ---------- */
function initSignupForms() {
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  document.querySelectorAll(".js-signup").forEach((form) => {
    const input = form.querySelector('input[type="email"]');
    const error = form.querySelector(".form-error");
    const success = form.parentElement.querySelector(".form-success");
    const button = form.querySelector('button[type="submit"]');

    input.addEventListener("input", () => {
      input.classList.remove("is-invalid");
      error.textContent = "";
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = input.value.trim();

      if (!email) return showError("Please enter your email address.");
      if (!EMAIL_PATTERN.test(email)) return showError("That email doesn't look quite right. Try again?");

      const credentialsAreConfigured =
        EMAILJS_PUBLIC_KEY !== "YOUR_PUBLIC_KEY" &&
        EMAILJS_SERVICE_ID !== "YOUR_SERVICE_ID" &&
        EMAILJS_TEMPLATE_ID !== "YOUR_TEMPLATE_ID";

      if (!credentialsAreConfigured) {
        return showError("EmailJS is not configured yet. Add your Public Key, Service ID, and Template ID in script.js.");
      }
      if (!window.emailjs) {
        return showError("EmailJS could not be loaded. Check your internet connection and try again.");
      }

      const buttonText = button.textContent;
      button.disabled = true;
      button.textContent = "Sending...";

      try {
        // These parameter names must match the variables in your EmailJS template.
        await window.emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
          from_email: email,
          subject: "New North Tides waitlist sign-up",
          message: `${email} joined the North Tides waitlist.`,
          signup_location: form.closest("#signup") ? "Top sign-up card" : "Bottom sign-up bar"
        }, {
          publicKey: EMAILJS_PUBLIC_KEY
        });

        starBurst(button);
        form.reset();
        form.hidden = true;
        if (success) success.hidden = false;
      } catch (err) {
        console.error("EmailJS send failed:", err);
        showError("We couldn't sign you up just now. Please try again.");
      } finally {
        button.disabled = false;
        button.textContent = buttonText;
      }
    });

    function showError(message) {
      error.textContent = message;
      input.classList.add("is-invalid");
      input.focus();
    }
  });
}

function starBurst(fromEl) {
  if (REDUCED_MOTION || !fromEl) return;
  const rect = fromEl.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const colours = ["#5FAEB6", "#7FC8C9", "#8E8FC9", "#3E8C94", "#BFE1E6"];

  for (let i = 0; i < 24; i++) {
    const star = document.createElement("span");
    const angle = (Math.PI * 2 * i) / 24;
    const distance = 70 + Math.random() * 90;
    star.className = "burst-star";
    star.style.left = x + "px";
    star.style.top = y + "px";
    star.style.background = colours[i % colours.length];
    star.style.setProperty("--dx", Math.cos(angle) * distance + "px");
    star.style.setProperty("--dy", Math.sin(angle) * distance + "px");
    document.body.appendChild(star);
    star.addEventListener("animationend", () => star.remove());
  }
}

/* ---------- Collection photos: hide the gradient once a photo loads ---------- */
function initScentImages() {
  document.querySelectorAll(".scent-image img").forEach((img) => {
    const frame = img.parentElement;
    const loaded = () => frame.classList.add("has-photo");
    const failed = () => img.remove(); // keep the gradient placeholder

    if (img.complete) {
      img.naturalWidth > 0 ? loaded() : failed();
    } else {
      img.addEventListener("load", loaded);
      img.addEventListener("error", failed);
    }
  });
}

/* ---------- Gentle 3D tilt on the big scent photos (mouse only) ---------- */
function initTilt() {
  if (REDUCED_MOTION || !HAS_MOUSE) return;

  document.querySelectorAll(".tilt").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${px * 8}deg) rotateX(${py * -8}deg) scale(1.02)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

/* ---------- Parallax on the story photo ---------- */
function initParallax() {
  const section = document.querySelector(".story");
  const bg = document.querySelector(".story-bg");
  if (REDUCED_MOTION || !section || !bg) return;

  let ticking = false;
  const update = () => {
    const rect = section.getBoundingClientRect();
    const limit = rect.height * 0.18; // stay inside the extra 20% of photo
    const raw = (rect.top + rect.height / 2 - window.innerHeight / 2) * -0.12;
    const offset = Math.max(-limit, Math.min(limit, raw));
    bg.style.transform = `translateY(${offset}px)`;
    ticking = false;
  };

  window.addEventListener("scroll", () => {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });
  update();
}

/* ---------- Little sparkle trail that follows the cursor in the hero ---------- */
function initCursorTrail() {
  const hero = document.querySelector(".hero");
  if (REDUCED_MOTION || !HAS_MOUSE || !hero) return;

  let last = 0;
  hero.addEventListener("mousemove", (e) => {
    const now = performance.now();
    if (now - last < 45) return; // don't create too many
    last = now;

    const rect = hero.getBoundingClientRect();
    const star = document.createElement("span");
    star.className = "trail-star";
    star.style.left = e.clientX - rect.left + "px";
    star.style.top = e.clientY - rect.top + "px";
    hero.appendChild(star);
    star.addEventListener("animationend", () => star.remove());
  });
}

/* ---------- Fade sections in as they scroll into view ---------- */
function initScrollReveal() {
  const items = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  items.forEach((el) => observer.observe(el));
}

/* ---------- Hide any photo that fails to load ---------- */
function initImageFallbacks() {
  document.querySelectorAll(".card-photo img").forEach((img) => {
    const fail = () => img.classList.add("img-failed");
    if (img.complete && img.naturalWidth === 0) fail();
    else img.addEventListener("error", fail);
  });
}
