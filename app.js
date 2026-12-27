(function () {
  const cfg = window.STUDIO_CONFIG || {};
  const tgUrl = `https://t.me/${cfg.telegramUsername || "silentstudio_web"}`;

  document.querySelectorAll("[data-studio]").forEach((el) => {
    el.textContent = cfg.studioName || "SilentStudio";
  });
  document.querySelectorAll("[data-tg-link]").forEach((el) => {
    el.href = tgUrl;
  });
  document.querySelectorAll("[data-email-link]").forEach((el) => {
    el.href = `mailto:${cfg.email || "sadyrev.art@gmail.com"}`;
    el.textContent = cfg.email || "sadyrev.art@gmail.com";
  });

  // Scroll progress & header state
  const progressBar = document.getElementById("scrollProgress");
  const headerWrap = document.getElementById("headerWrap");
  window.addEventListener(
    "scroll",
    () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (progressBar && h > 0) {
        progressBar.style.width = `${Math.min(100, (window.scrollY / h) * 100)}%`;
      }
      if (headerWrap) {
        headerWrap.classList.toggle("is-scrolled", window.scrollY > 24);
      }
    },
    { passive: true }
  );

  // Mobile nav
  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");
  if (burger && nav) {
    burger.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      burger.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", String(open));
    });
    nav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        nav.classList.remove("is-open");
        burger.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
      })
    );
  }

  // Cursor spotlight glow & subtle 3D tilt on demo cards (RAF-throttled)
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!prefersReduced && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".spotlight").forEach((card) => {
      const isCaseCard = card.classList.contains("case-card");
      let rafId = 0;
      let lastX = 0;
      let lastY = 0;

      card.addEventListener("pointermove", (e) => {
        lastX = e.clientX;
        lastY = e.clientY;
        if (rafId) return;
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          const rect = card.getBoundingClientRect();
          const x = lastX - rect.left;
          const y = lastY - rect.top;
          card.style.setProperty("--mx", `${x}px`);
          card.style.setProperty("--my", `${y}px`);
          if (isCaseCard && rect.width > 0 && rect.height > 0) {
            const nx = (x / rect.width - 0.5) * 2;
            const ny = (y / rect.height - 0.5) * 2;
            card.classList.add("is-tilting");
            card.style.setProperty("--rx", `${(-ny * 2.2).toFixed(2)}deg`);
            card.style.setProperty("--ry", `${(nx * 2.2).toFixed(2)}deg`);
          }
        });
      });

      if (isCaseCard) {
        card.addEventListener("pointerleave", () => {
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
          card.classList.remove("is-tilting");
          card.style.setProperty("--rx", "0deg");
          card.style.setProperty("--ry", "0deg");
        });
      }
    });
  }

  // Reveal on scroll
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const delay = Number(e.target.dataset.delay || 0);
          if (delay) e.target.style.transitionDelay = `${delay}ms`;
          e.target.classList.add("is-visible");
          if (delay) {
            setTimeout(() => {
              e.target.style.transitionDelay = "";
            }, delay + 750);
          }
          obs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  document.querySelectorAll(".reveal").forEach((el) => obs.observe(el));

  // Active nav link highlight
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".nav a[href^='#']");
  if (sections.length && navLinks.length) {
    const secObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((s) => secObs.observe(s));
  }

  // Smooth FAQ accordion animation (works in Firefox/Zen, Chrome, Safari)
  document.querySelectorAll(".faq-item").forEach((details) => {
    const summary = details.querySelector("summary");
    const body = details.querySelector(".faq-item__body");
    if (!summary || !body) return;

    let anim = null;
    let bodyAnim = null;
    let isClosing = false;
    let isExpanding = false;

    summary.addEventListener("click", (e) => {
      if (prefersReduced || typeof details.animate !== "function") return;
      e.preventDefault();

      if (isClosing || !details.open) {
        // Open
        if (anim) anim.cancel();
        if (bodyAnim) bodyAnim.cancel();
        isClosing = false;
        isExpanding = true;

        const borderY = details.offsetHeight - details.clientHeight;
        const startH = details.offsetHeight;
        details.open = true;
        const endH = summary.offsetHeight + body.offsetHeight + borderY;

        anim = details.animate(
          { height: [`${startH}px`, `${endH}px`] },
          { duration: 320, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
        );
        bodyAnim = body.animate(
          { opacity: [0, 1], transform: ["translateY(-6px)", "translateY(0)"] },
          { duration: 280, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
        );

        anim.onfinish = () => {
          details.style.height = "";
          anim = null;
          bodyAnim = null;
          isExpanding = false;
        };
        anim.oncancel = () => {
          isExpanding = false;
        };
      } else if (isExpanding || details.open) {
        // Close
        if (anim) anim.cancel();
        if (bodyAnim) bodyAnim.cancel();
        isExpanding = false;
        isClosing = true;

        const borderY = details.offsetHeight - details.clientHeight;
        const startH = details.offsetHeight;
        const endH = summary.offsetHeight + borderY;

        anim = details.animate(
          { height: [`${startH}px`, `${endH}px`] },
          { duration: 260, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
        );
        bodyAnim = body.animate(
          { opacity: [1, 0], transform: ["translateY(0)", "translateY(-6px)"] },
          { duration: 200, easing: "ease-out" }
        );

        anim.onfinish = () => {
          details.open = false;
          details.style.height = "";
          anim = null;
          bodyAnim = null;
          isClosing = false;
        };
        anim.oncancel = () => {
          isClosing = false;
        };
      }
    });
  });

  // Dynamic plan selection for contact form
  const plans = {
    concept: {
      label: "Бесплатный концепт 1-го экрана",
      title: "Сделаю бесплатный концепт для вашей компании",
      desc: "Напишите вашу нишу или скиньте текущий сайт — покажу, как он может выглядеть в современном виде.",
      submit: "Получить концепт",
      showBadge: false
    },
    landing: {
      label: "Лендинг под ключ — от 15 000 ₽",
      title: "Обсудить разработку лендинга под ключ",
      desc: "Оставьте контакты и нишу — согласуем структуру, сроки (2–3 дня после концепта) и зафиксируем цену до старта.",
      submit: "Обсудить лендинг",
      showBadge: true
    },
    company: {
      label: "Сайт компании — от 30 000 ₽",
      title: "Обсудить сайт для компании",
      desc: "Расскажите о задачах, услугах и текущем сайте — предложу структуру разделов, смету и сроки запуска (5–7 дней после концепта).",
      submit: "Обсудить сайт компании",
      showBadge: true
    },
    support: {
      label: "Поддержка сайта — 3 000 ₽ / мес",
      title: "Подключить поддержку сайта",
      desc: "Скиньте ссылку на текущий сайт и опишите, какие правки нужны регулярно — согласуем формат сопровождения.",
      submit: "Подключить поддержку",
      showBadge: true
    }
  };

  const planSelect = document.getElementById("leadPlan");
  const contactTitle = document.getElementById("contactTitle");
  const contactDesc = document.getElementById("contactDesc");
  const leadSubmit = document.getElementById("leadSubmit");
  const planBadge = document.getElementById("selectedPlanBadge");
  const planNameEl = document.getElementById("selectedPlanName");

  function applyPlan(planKey) {
    const plan = plans[planKey] || plans.concept;
    if (planSelect && planSelect.value !== planKey && plans[planKey]) {
      planSelect.value = planKey;
    }
    if (contactTitle) contactTitle.textContent = plan.title;
    if (contactDesc) contactDesc.textContent = plan.desc;
    if (leadSubmit) leadSubmit.textContent = plan.submit;
    if (planBadge && planNameEl) {
      planNameEl.textContent = plan.label;
      planBadge.hidden = !plan.showBadge;
    }
  }

  document.querySelectorAll("[data-plan]").forEach((el) => {
    el.addEventListener("click", () => applyPlan(el.dataset.plan));
  });
  if (planSelect) {
    planSelect.addEventListener("change", () => applyPlan(planSelect.value));
  }

  // Toast & Form validation
  const toast = document.getElementById("toast");
  let timer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove("is-visible"), 5000);
  }

  const form = document.getElementById("leadForm");
  if (form) {
    const nameErr = document.getElementById("nameError");
    const contactErr = document.getElementById("contactError");
    const statusBox = document.getElementById("formStatus");

    function clearStatus() {
      if (!statusBox) return;
      statusBox.hidden = true;
      statusBox.className = "form__status";
      statusBox.textContent = "";
    }

    function showStatusOk(message) {
      if (!statusBox) return;
      statusBox.className = "form__status form__status--ok";
      statusBox.textContent = message;
      statusBox.hidden = false;
    }

    function showStatusError(message, fallbackText) {
      if (!statusBox) return;
      statusBox.className = "form__status form__status--err";
      statusBox.textContent = "";
      const p = document.createElement("div");
      p.textContent = message;
      const link = document.createElement("a");
      link.href = `${tgUrl}?text=${encodeURIComponent(fallbackText)}`;
      link.target = "_blank";
      link.rel = "noopener";
      link.className = "btn btn--ghost btn--sm";
      link.textContent = "Написать в Telegram";
      statusBox.append(p, link);
      statusBox.hidden = false;
    }

    form.name.addEventListener("input", () => {
      form.name.classList.remove("is-invalid");
      nameErr.textContent = "";
      clearStatus();
    });
    form.contact.addEventListener("input", () => {
      form.contact.classList.remove("is-invalid");
      contactErr.textContent = "";
      clearStatus();
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearStatus();

      // Honeypot anti-spam check
      if (form.botcheck && form.botcheck.checked) {
        return;
      }

      const name = form.name.value.trim();
      const contact = form.contact.value.trim();
      const niche = form.niche.value.trim();
      const planKey = planSelect ? planSelect.value : "concept";
      const planLabel = (plans[planKey] || plans.concept).label;

      let valid = true;
      if (name.length < 2) {
        form.name.classList.add("is-invalid");
        nameErr.textContent = "Укажите ваше имя (минимум 2 буквы).";
        valid = false;
      }
      if (contact.length < 5) {
        form.contact.classList.add("is-invalid");
        contactErr.textContent = "Укажите @telegram или номер телефона для связи.";
        valid = false;
      }
      if (!valid) {
        const firstInvalid = form.querySelector(".is-invalid");
        if (firstInvalid) {
          const targetEl = firstInvalid.closest(".field") || firstInvalid;
          const offset = (headerWrap ? headerWrap.offsetHeight : 76) + 24;
          const top = targetEl.getBoundingClientRect().top + window.scrollY - offset;
          window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
          firstInvalid.focus({ preventScroll: true });
        }
        return;
      }

      const text = [
        `Заявка (${cfg.studioName || "SilentStudio"})`,
        `Тариф / формат: ${planLabel}`,
        `Имя: ${name}`,
        `Контакт: ${contact}`,
        `Ниша / задача: ${niche || "Не указано"}`
      ].join("\n");

      const accessKey = (cfg.web3formsKey || "").trim();
      if (!accessKey || accessKey === "YOUR_WEB3FORMS_ACCESS_KEY") {
        showStatusError(
          "Онлайн-форма временно не подключена. Отправьте заявку напрямую в Telegram — текст уже заполнен:",
          text
        );
        return;
      }

      const btn = form.querySelector("button[type='submit']");
      const oldText = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Отправляем...";

      try {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: accessKey,
            subject: `Новая заявка (${cfg.studioName || "SilentStudio"}) — ${planLabel}`,
            from_name: name,
            botcheck: false,
            message: text
          })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.success === false) throw new Error("Web3Forms error");
        showStatusOk("Заявка принята! Свяжусь с вами в течение рабочего дня.");
        showToast("Заявка принята! Отвечу в течение рабочего дня.");
        form.reset();
      } catch {
        showStatusError(
          "Не удалось отправить заявку через форму. Напишите напрямую в Telegram — ваш текст уже подготовлен:",
          text
        );
      } finally {
        btn.disabled = false;
        btn.textContent = oldText;
      }
    });
  }
})();
