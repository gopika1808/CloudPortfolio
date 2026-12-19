(function () {
  "use strict";

  var root = document.documentElement;
  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  // Footer year
  document.getElementById("year").textContent = new Date().getFullYear();

  // Theme (saved choice, else system preference)
  var themeBtn = document.getElementById("themeBtn");
  function setTheme(t) {
    root.setAttribute("data-theme", t);
    themeBtn.textContent = t === "dark" ? "☀️" : "🌙";
  }
  var saved = read("theme");
  var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  setTheme(saved || (prefersDark ? "dark" : "light"));
  themeBtn.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    setTheme(next);
    save("theme", next);
  });

  // Mobile menu
  var menuBtn = document.getElementById("menuBtn");
  var nav = document.getElementById("nav");
  function closeMenu() {
    nav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  }
  menuBtn.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", function (e) { if (e.target.tagName === "A") closeMenu(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });

  // Typing effect
  var phrases = ["responsive websites", "cloud-hosted projects", "clean, accessible UIs"];
  var typed = document.getElementById("typed");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce) {
    var p = 0, c = 0, deleting = false;
    (function tick() {
      var word = phrases[p];
      typed.textContent = word.slice(0, c);
      if (!deleting && c < word.length) { c++; return setTimeout(tick, 80); }
      if (!deleting) { deleting = true; return setTimeout(tick, 1400); }
      if (c > 0) { c--; return setTimeout(tick, 40); }
      deleting = false; p = (p + 1) % phrases.length; setTimeout(tick, 300);
    })();
  }

  // Scroll reveal + skill bars
  function showBars(scope) {
    scope.querySelectorAll(".bar").forEach(function (b) {
      b.firstElementChild.style.width = b.getAttribute("data-level") + "%";
    });
  }
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("visible");
          showBars(en.target);
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (r) { io.observe(r); });
  } else {
    reveals.forEach(function (r) { r.classList.add("visible"); showBars(r); });
  }

  // Active nav link on scroll
  var links = Array.prototype.slice.call(document.querySelectorAll("nav a[href^='#']"));
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) {
            a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id);
          });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main section[id]").forEach(function (s) { spy.observe(s); });
  }

  // Project filter
  var filters = document.querySelectorAll(".filter");
  var projects = document.querySelectorAll(".project");
  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.getAttribute("data-filter");
      filters.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      projects.forEach(function (card) {
        var show = f === "all" || card.getAttribute("data-cat").split(" ").indexOf(f) !== -1;
        card.classList.toggle("hide", !show);
      });
    });
  });

  // Contact form: validates, then opens the visitor's email app.
  // (S3 hosts static files only, so there is no server to receive form posts.)
  var TO = "you@example.com"; // change to your email
  var form = document.getElementById("contactForm");
  var status = document.getElementById("formStatus");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = document.getElementById("name");
    var email = document.getElementById("email");
    var message = document.getElementById("message");
    var ok = true;
    [name, email, message].forEach(function (f) { f.classList.remove("invalid"); });
    if (!name.value.trim()) { name.classList.add("invalid"); ok = false; }
    if (!/^\S+@\S+\.\S+$/.test(email.value.trim())) { email.classList.add("invalid"); ok = false; }
    if (message.value.trim().length < 10) { message.classList.add("invalid"); ok = false; }
    if (!ok) {
      status.className = "status error";
      status.textContent = "Please enter your name, a valid email and a message of at least 10 characters.";
      return;
    }
    var subject = encodeURIComponent("Portfolio message from " + name.value.trim());
    var body = encodeURIComponent(message.value.trim() + "\n\nFrom: " + name.value.trim() + " <" + email.value.trim() + ">");
    status.className = "status ok";
    status.textContent = "Opening your email app...";
    window.location.href = "mailto:" + TO + "?subject=" + subject + "&body=" + body;
    form.reset();
  });
})();
