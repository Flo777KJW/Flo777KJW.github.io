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

  // Scroll progress
  const progressBar = document.getElementById("scrollProgress");
  window.addEventListener(
    "scroll",
    () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (progressBar && h > 0) progressBar.style.width = `${Math.min(100, (window.scrollY / h) * 100)}%`;
    },
    { passive: true }
  );

  // Mobile nav
  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");
  if (burger && nav) {
    burger.addEventListener("click", () => nav.classList.toggle("is-open"));
    nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => nav.classList.remove("is-open")));
  }

  // Reveal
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
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => obs.observe(el));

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
        form.querySelector(".is-invalid")?.focus();
        return;
      }

      const text = [
        `🚀 Заявка на сайт (${cfg.studioName || "SilentStudio"})`,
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
