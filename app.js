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

  // Hero interactive demo switcher
  const demos = {
    dental: {
      img: "dental-preview.png",
      alt: "Превью демо-сайта ДентаЛюкс",
      tag: "Демо · ДентаЛюкс",
      url: "https://flo777kjw.github.io/dentalux-demo/"
    },
    cleaning: {
      img: "cleaning-preview.png",
      alt: "Превью демо-сайта ЧистоДом",
      tag: "Демо · ЧистоДом",
      url: "https://flo777kjw.github.io/chistodom-demo/"
    }
  };

  const showcaseImg = document.getElementById("showcaseImg");
  const showcaseTag = document.getElementById("showcaseTag");
  const showcaseLink = document.getElementById("showcaseLink");
  const showcaseOpenBtn = document.getElementById("showcaseOpenBtn");
  const showcaseTabs = document.querySelectorAll(".showcase__tab");

  function switchDemo(key) {
    const item = demos[key];
    if (!item || !showcaseImg) return;
    showcaseTabs.forEach((btn) => {
      const active = btn.dataset.demo === key;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    showcaseImg.classList.add("is-switching");
    setTimeout(() => {
      showcaseImg.src = item.img;
      showcaseImg.alt = item.alt;
      if (showcaseTag) showcaseTag.textContent = item.tag;
      if (showcaseLink) showcaseLink.href = item.url;
      if (showcaseOpenBtn) showcaseOpenBtn.href = item.url;
      showcaseImg.classList.remove("is-switching");
    }, 150);
  }

  showcaseTabs.forEach((btn) => {
    btn.addEventListener("click", () => switchDemo(btn.dataset.demo));
  });

  // Cursor spotlight glow on cards
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!prefersReduced && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".spotlight").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });
  }

  // Reveal on scroll
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.style.transitionDelay = `${Number(e.target.dataset.delay || 0)}ms`;
          e.target.classList.add("is-visible");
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

  // FAQ accordion
  document.querySelectorAll(".faq-item").forEach((item) => {
    const btn = item.querySelector(".faq-q");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const isOpen = item.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(isOpen));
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
      title: "Заказать сайт для компании",
      desc: "Расскажите о задачах, услугах и текущем сайте — предложу структуру разделов, смету и сроки запуска.",
      submit: "Заказать сайт компании",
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

    form.name.addEventListener("input", () => {
      form.name.classList.remove("is-invalid");
      nameErr.textContent = "";
    });
    form.contact.addEventListener("input", () => {
      form.contact.classList.remove("is-invalid");
      contactErr.textContent = "";
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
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

      const btn = form.querySelector("button[type='submit']");
      const oldText = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Отправляем...";

      try {
        if (cfg.telegramBotToken && cfg.telegramChatId) {
          const res = await fetch(`https://api.telegram.org/bot${cfg.telegramBotToken}/sendMessage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chat_id: cfg.telegramChatId, text })
          });
          if (!res.ok) throw new Error("Telegram error");
          showToast("Заявка получена! Отвечу в течение часа.");
        } else {
          window.open(`${tgUrl}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
          showToast("Открыл Telegram с готовым текстом заявки.");
        }
        form.reset();
      } catch {
        showToast("Не удалось отправить. Напишите напрямую в Telegram.");
      } finally {
        btn.disabled = false;
        btn.textContent = oldText;
      }
    });
  }
})();
