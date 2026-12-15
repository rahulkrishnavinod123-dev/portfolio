/* =========================================================
   Rahul Krishna Vinod - Portfolio Interactions (Vanilla JS)
   Zero dependencies; works directly over file:// or http://
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const htmlEl = document.documentElement;
  const header = document.getElementById("siteHeader");
  const scrollProgress = document.getElementById("scrollProgress");
  const navLinksContainer = document.getElementById("navLinks");
  const navToggle = document.getElementById("navToggle");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const themeToggle = document.getElementById("themeToggle");
  const toastEl = document.getElementById("toast");
  const yearEl = document.getElementById("currentYear");

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3200);
  }

  /* ---------------------------------------------------------
     1. Theme Switcher (Dark / Light with localStorage)
     --------------------------------------------------------- */
  const savedTheme = localStorage.getItem("rkv-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    htmlEl.setAttribute("data-theme", savedTheme);
  }

  themeToggle?.addEventListener("click", () => {
    const current = htmlEl.getAttribute("data-theme") || "dark";
    const next = current === "dark" ? "light" : "dark";
    htmlEl.setAttribute("data-theme", next);
    localStorage.setItem("rkv-theme", next);
  });

  /* ---------------------------------------------------------
     2. Mobile Navigation Drawer
     --------------------------------------------------------- */
  function setNavOpen(isOpen) {
    if (!navLinksContainer || !navToggle) return;
    navLinksContainer.classList.toggle("open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
  }

  navToggle?.addEventListener("click", () => {
    const isOpen = navLinksContainer.classList.contains("open");
    setNavOpen(!isOpen);
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => setNavOpen(false));
  });

  /* ---------------------------------------------------------
     3. Scroll Progress & Active Section Highlighting
     --------------------------------------------------------- */
  function handleScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${pct}%`;
    }
    if (header) {
      header.classList.toggle("scrolled", scrollTop > 20);
    }
  }

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  const sections = Array.from(document.querySelectorAll("main section[id]"));
  if ("IntersectionObserver" in window && sections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
          });
        });
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: 0.01 }
    );
    sections.forEach((sec) => sectionObserver.observe(sec));
  }

  /* ---------------------------------------------------------
     4. Scroll Reveal & Animated Skill Bars
     --------------------------------------------------------- */
  const revealItems = Array.from(document.querySelectorAll(".reveal"));
  const skillCards = Array.from(document.querySelectorAll(".skill-category-card"));

  function animateSkillBarsInCard(card) {
    const fills = card.querySelectorAll(".skill-fill");
    fills.forEach((bar) => {
      const target = bar.getAttribute("data-width") || "0";
      bar.style.width = `${target}%`;
    });
  }

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("visible");
          if (entry.target.classList.contains("skill-category-card")) {
            animateSkillBarsInCard(entry.target);
          }
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.14 }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("visible"));
    skillCards.forEach(animateSkillBarsInCard);
  }

  /* ---------------------------------------------------------
     5. Category Filter Bars (Skills & Projects)
     --------------------------------------------------------- */
  const skillFilterBtns = Array.from(document.querySelectorAll("[data-skill-filter]"));
  skillFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-skill-filter");
      skillFilterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });

      skillCards.forEach((card) => {
        const category = card.getAttribute("data-skill-category");
        const show = filter === "all" || category === filter;
        card.classList.toggle("is-hidden", !show);
        if (show) {
          card.classList.add("visible");
          animateSkillBarsInCard(card);
        }
      });
    });
  });

  const projectFilterBtns = Array.from(document.querySelectorAll("[data-project-filter]"));
  const projectCards = Array.from(document.querySelectorAll(".project-card"));

  projectFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-project-filter");
      projectFilterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });

      projectCards.forEach((card) => {
        const categories = (card.getAttribute("data-project-category") || "").split(" ");
        const show = filter === "all" || categories.includes(filter);
        card.classList.toggle("is-hidden", !show);
        if (show) {
          card.classList.add("visible");
        }
      });
    });
  });

  /* ---------------------------------------------------------
     6. Project Details Modal
     --------------------------------------------------------- */
  const projectData = {
    "campus-portal": {
      category: "Web & Database Showcase",
      title: "Campus Event & Club Portal",
      summary:
        "A centralized portal designed for college clubs and student chapters to publish upcoming workshops, accept registrations, and track attendance in MySQL.",
      features: [
        "Responsive event directory with category and date filtering",
        "Student registration form with client-side & PHP server validation",
        "MySQL schema for events, student participants, and club notices",
        "Clean admin dashboard layout for exporting attendee lists"
      ],
      tech: ["HTML5", "CSS3", "JavaScript", "PHP", "MySQL"]
    },
    "study-planner": {
      category: "Frontend Showcase",
      title: "Student Study & Task Planner",
      summary:
        "An interactive productivity web app built with pure HTML5, CSS3, and Vanilla JavaScript to help engineering students plan assignments and exam prep.",
      features: [
        "Add, edit, filter, and prioritize tasks by subject and deadline",
        "Persistent local state via Web Storage (no backend required)",
        "Visual daily progress summary and deadline countdown indicators",
        "Keyboard-accessible interface with dark and light themes"
      ],
      tech: ["HTML5", "CSS3", "Vanilla JavaScript", "LocalStorage"]
    },
    "expense-tracker": {
      category: "Python & NoSQL Showcase",
      title: "Smart Expense & Budget Tracker",
      summary:
        "A Python-based personal finance utility backed by MongoDB that categorizes daily student expenses and generates monthly spending summaries.",
      features: [
        "Flexible document-based expense logging using MongoDB",
        "Category-wise budget thresholds and monthly breakdown reports",
        "Python scripts for CSV summary export and trend calculation",
        "Modular code structure designed for clean maintenance"
      ],
      tech: ["Python", "MongoDB", "Data Processing"]
    },
    "library-cli": {
      category: "C Systems Showcase",
      title: "Console Library Management System",
      summary:
        "A fast terminal application written in C to manage book catalogs, student issue/return logs, and availability searches using structured file I/O.",
      features: [
        "Menu-driven CLI for adding, searching, issuing, and returning books",
        "Persistent binary record storage using C structs and file pointers",
        "Fast lookup by book ID or title with input validation",
        "Memory-safe handling and modular header/source separation"
      ],
      tech: ["C", "Structs", "Binary File Handling", "Algorithms"]
    }
  };

  const projectModal = document.getElementById("projectModal");
  const closeProjectModalBtn = document.getElementById("closeProjectModal");
  const projectModalCategory = document.getElementById("projectModalCategory");
  const projectModalTitle = document.getElementById("projectModalTitle");
  const projectModalSummary = document.getElementById("projectModalSummary");
  const projectModalFeatures = document.getElementById("projectModalFeatures");
  const projectModalTech = document.getElementById("projectModalTech");

  function openModal(modal) {
    if (!modal) return;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".view-project-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-project-id");
      const info = projectData[id];
      if (!info) return;

      projectModalCategory.textContent = info.category;
      projectModalTitle.textContent = info.title;
      projectModalSummary.textContent = info.summary;
      projectModalFeatures.innerHTML = info.features.map((f) => `<li>${f}</li>`).join("");
      projectModalTech.innerHTML = info.tech.map((t) => `<span>${t}</span>`).join("");

      openModal(projectModal);
    });
  });

  closeProjectModalBtn?.addEventListener("click", () => closeModal(projectModal));
  projectModal?.addEventListener("click", (e) => {
    if (e.target === projectModal) closeModal(projectModal);
  });

  /* ---------------------------------------------------------
     7. CV Preview, Print & Offline HTML Download
     --------------------------------------------------------- */
  const cvModal = document.getElementById("cvModal");
  const openCvBtn = document.getElementById("openCvBtn");
  const closeCvModalBtn = document.getElementById("closeCvModal");
  const printCvBtn = document.getElementById("printCvBtn");
  const downloadCvHtmlBtn = document.getElementById("downloadCvHtmlBtn");
  const cvSheet = document.getElementById("cvSheet");

  openCvBtn?.addEventListener("click", () => openModal(cvModal));
  closeCvModalBtn?.addEventListener("click", () => closeModal(cvModal));
  cvModal?.addEventListener("click", (e) => {
    if (e.target === cvModal) closeModal(cvModal);
  });

  printCvBtn?.addEventListener("click", () => {
    window.print();
  });

  downloadCvHtmlBtn?.addEventListener("click", () => {
    if (!cvSheet) return;
    const standaloneCv = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Rahul Krishna Vinod - CV</title>
  <style>
    body { font-family: "Segoe UI", system-ui, sans-serif; color: #0f172a; max-width: 800px; margin: 2.5rem auto; padding: 0 1.5rem; line-height: 1.6; }
    .cv-header { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 1rem; border-bottom: 2px solid #0284c7; padding-bottom: 1rem; margin-bottom: 1.25rem; }
    h2 { margin: 0; font-size: 1.65rem; }
    .cv-role { margin: 0.25rem 0 0; color: #0284c7; font-weight: 600; }
    .cv-contact-meta { text-align: right; font-size: 0.9rem; color: #475569; display: flex; flex-direction: column; }
    .cv-section { margin-bottom: 1.2rem; }
    h4 { margin: 0 0 0.4rem; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.08em; color: #0284c7; }
    .cv-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
    ul { margin: 0; padding-left: 1.2rem; }
    li { margin-bottom: 0.25rem; }
  </style>
</head>
<body>
${cvSheet.innerHTML}
</body>
</html>`;

    const blob = new Blob([standaloneCv], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Rahul_Krishna_Vinod_CV.html";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Downloaded Rahul_Krishna_Vinod_CV.html");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setNavOpen(false);
      closeModal(projectModal);
      closeModal(cvModal);
    }
  });

  /* ---------------------------------------------------------
     8. Contact Interactions & Form Validation
     --------------------------------------------------------- */
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  const emailText = document.getElementById("emailText");

  copyEmailBtn?.addEventListener("click", async () => {
    const email = emailText?.textContent?.trim() || "";
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      showToast("Email address copied to clipboard!");
    } catch {
      showToast(`Email: ${email}`);
    }
  });

  document.querySelectorAll("[data-social]").forEach((pill) => {
    pill.addEventListener("click", (e) => {
      e.preventDefault();
      const network = pill.getAttribute("data-social");
      showToast(`Replace this ${network} link in index.html with your profile URL.`);
    });
  });

  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  function setFieldError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const err = document.getElementById(errorId);
    if (input) input.classList.toggle("invalid", Boolean(message));
    if (err) err.textContent = message;
    return !message;
  }

  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const nameVal = document.getElementById("senderName")?.value.trim() || "";
    const emailVal = document.getElementById("senderEmail")?.value.trim() || "";
    const subjectVal = document.getElementById("senderSubject")?.value.trim() || "";
    const messageVal = document.getElementById("senderMessage")?.value.trim() || "";

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const validName = setFieldError("senderName", "nameError", nameVal.length >= 2 ? "" : "Please enter your name.");
    const validEmail = setFieldError("senderEmail", "emailError", emailRegex.test(emailVal) ? "" : "Please enter a valid email address.");
    const validSubject = setFieldError("senderSubject", "subjectError", subjectVal.length >= 3 ? "" : "Please add a short subject.");
    const validMessage = setFieldError("senderMessage", "messageError", messageVal.length >= 10 ? "" : "Message should be at least 10 characters.");

    if (!validName || !validEmail || !validSubject || !validMessage) {
      if (formStatus) {
        formStatus.className = "form-status error";
        formStatus.textContent = "Please fix the highlighted fields above.";
      }
      return;
    }

    if (formStatus) {
      formStatus.className = "form-status success";
      formStatus.textContent = `Thanks, ${nameVal}! Your message has been validated (static demo mode — connect a mailto or form endpoint when deploying).`;
    }
    contactForm.reset();
    showToast("Message validated successfully!");
  });
});
