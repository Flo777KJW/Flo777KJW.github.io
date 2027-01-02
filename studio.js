(function () {
  const cfg = window.STUDIO_CONFIG || {};
  const contactEmail = cfg.email || "sadyrev.art@gmail.com";

  document.querySelectorAll("[data-studio]").forEach((el) => {
    el.textContent = cfg.studioName || "SilentStudio";
  });
  document.querySelectorAll("[data-email-link]").forEach((el) => {
    el.href = `mailto:${contactEmail}`;
    el.textContent = contactEmail;
  });

  document.querySelector("[data-question]").href = "mailto:" + contactEmail;
  const hero=document.querySelector('.hero'), slides=[...hero.querySelectorAll('.slide')];
  let active=0, start;
  function show(step){
    slides[active].inert=true;
    active=(active+step+slides.length)%slides.length;
    slides[active].inert=false;
    hero.querySelector('.pages b').textContent='0'+(active+1);
    hero.querySelector('.track i').style.transform='translateX('+active*100+'%)';
  }
  document.querySelector('#next').onclick=()=>show(1);
  document.querySelector('#prev').onclick=()=>show(-1);
  hero.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')show(e.key==='ArrowLeft'?-1:1);
  });
  hero.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  hero.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    if(Math.abs(dx)>48&&Math.abs(dx)>1.4*Math.abs(e.changedTouches[0].clientY-start.clientY))show(dx<0?1:-1);
    start=null;
  });
  const burger=document.querySelector('#burger'), nav=document.querySelector('#nav');
  function menu(open){
    nav.classList.toggle('open',open);
    burger.setAttribute('aria-expanded',String(open));
  }
  document.addEventListener('click',e=>menu(burger.contains(e.target)&&!nav.classList.contains('open')));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);burger.focus()}
  });
  const header=document.querySelector('header');
  const sections=[...nav.querySelectorAll('a')].map(link=>({link,section:document.querySelector(link.hash)}));
  let current;
  const pin=()=>{
    header.classList.toggle('pinned',scrollY>45);
    const line = Math.min(innerHeight * .42, 320);
    const next = sections.find(({section})=>{
      const rect=section.getBoundingClientRect();
      return rect.top<=line && rect.bottom>line;
    })?.link;
    if(current===next)return;
    current?.removeAttribute('aria-current');
    next?.setAttribute('aria-current','location');
    current=next;
  };
  addEventListener('resize',pin,{passive:true});
  burger.addEventListener('click',()=>{
    if(!nav.classList.contains('open')) requestAnimationFrame(()=>nav.querySelector('a').focus({preventScroll:true}));
  });
  document.addEventListener('focusin',e=>{
    if(nav.classList.contains('open')&&!header.contains(e.target))menu(false);
  });
  addEventListener('scroll',pin,{passive:true});pin();

  // Dynamic plan selection for contact form
  const plans = {
    concept: {
      label: "Бесплатный макет первого экрана",
      title: "Покажу первый экран бесплатно",
      desc: "Расскажите о вашем бизнесе или оставьте ссылку на текущий сайт.",
      submit: "Получить макет",
      showBadge: false
    },
    landing: {
      label: "Лендинг под ключ — от 16 000 ₽",
      title: "Обсудим ваш лендинг",
      desc: "Опишите задачу. Предложу структуру страницы и зафиксирую цену. После согласования макета на сборку уйдёт 2–3 дня.",
      submit: "Обсудить лендинг",
      showBadge: true
    },
    company: {
      label: "Сайт компании — от 32 000 ₽",
      title: "Обсудим сайт компании",
      desc: "Расскажите о компании и её услугах. Подготовлю структуру сайта и смету. После согласования макета на разработку уйдёт 5–7 дней.",
      submit: "Обсудить сайт",
      showBadge: true
    },
    support: {
      label: "Поддержка сайта — 3 200 ₽ / мес",
      title: "Обсудим поддержку сайта",
      desc: "Оставьте ссылку на сайт и опишите, какие правки нужны регулярно — согласуем формат сопровождения.",
      submit: "Подключить поддержку",
      showBadge: true
    }
  };

  const planSelect = document.getElementById("leadPlan");
  const contactTitle = document.getElementById("contactTitle");
  const contactDesc = document.getElementById("contactDesc");
  const leadSubmit = document.querySelector("#leadSubmit > span");
  const planBadge = document.getElementById("selectedPlanBadge");
  const planNameEl = document.getElementById("selectedPlanName");

  function applyPlan(planKey) {
    const changed = contactTitle.textContent !== plans[planKey]?.title;
    const plan = plans[planKey] || plans.concept;
    if (planSelect && planSelect.value !== planKey && plans[planKey]) {
      planSelect.value = planKey;
    }
    syncPicker();
    if (contactTitle) contactTitle.textContent = plan.title;
    if (contactDesc) contactDesc.textContent = plan.desc;
    if (!leadSubmit.closest("button").disabled) leadSubmit.textContent = plan.submit;
    if (planBadge && planNameEl) {
      planNameEl.textContent = plan.label;
      planBadge.hidden = !plan.showBadge;
    }
    const eta = document.querySelector(".contact-eta");
    eta.textContent = planKey === "concept" ? "Отвечаю в течение рабочего дня, макет готовлю за 24 часа." : "Отвечаю в течение рабочего дня.";
    if (changed && contactTitle.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (const el of [contactTitle, contactDesc, planBadge, leadSubmit]) {
        el.animate([{opacity:.35, translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'});
      }
    }
  }

  document.querySelectorAll("[data-plan]").forEach((el) => {
    el.addEventListener("click", () => applyPlan(el.dataset.plan));
  });
  if (planSelect) {
    planSelect.addEventListener("change", () => applyPlan(planSelect.value));
  }

  // Enhance the existing select without changing the submitted name or values.
  const picker = document.querySelector('.plan-picker');
  const trigger = picker.querySelector('.plan-trigger');
  const menuList = picker.querySelector('.plan-options');
  const valueView = picker.querySelector('.plan-value');
  const options = Array.from(planSelect.options, (option, i) => {
    const row = document.createElement('div');
    row.className = 'plan-choice';
    row.id = 'plan-choice-' + option.value;
    row.setAttribute('role','option');
    const copy = document.createElement('span');
    copy.className = 'choice-copy';
    const [label, price] = option.text.split(' — ');
    const title = document.createElement('span');
    title.textContent = label;
    copy.append(title);
    if (price) {
      const amount = document.createElement('span');
      amount.className = 'choice-price';
      amount.textContent = price;
      copy.append(amount);
    }
    row.append(copy, document.getElementById('plan-check').content.cloneNode(true));
    row.addEventListener('pointermove', e => {
      if (e.pointerType !== 'touch' && i !== cursor) highlight(i, false);
    });
    row.addEventListener('click', () => commit(i));
    menuList.append(row);
    return row;
  });
  let cursor = 0, search = '', clearSearch;
  const isOpen = () => picker.classList.contains('open');

  function syncPicker() {
    const index = planSelect.selectedIndex;
    options.forEach((row,i) => row.setAttribute('aria-selected',String(index === i)));
    valueView.replaceChildren(...Array.from(options[index].firstElementChild.children, el => el.cloneNode(true)));
  }

  function highlight(index, scroll = true) {
    cursor = Math.max(0,Math.min(options.length - 1,index));
    options.forEach((row,i) => row.classList.toggle('active',i === cursor));
    const row = options[cursor];
    trigger.setAttribute('aria-activedescendant',row.id);
    if (!scroll) return;
    if (row.offsetTop < menuList.scrollTop) menuList.scrollTop = row.offsetTop;
    const bottom = row.offsetTop + row.offsetHeight;
    if (bottom > menuList.scrollTop + menuList.clientHeight) menuList.scrollTop = bottom - menuList.clientHeight;
  }

  function placeList(){
    const rect = trigger.getBoundingClientRect();
    const viewport = window.visualViewport;
    const top = viewport?.offsetTop || 0;
    const below = (viewport?.height || innerHeight) + top - rect.bottom - 20;
    const above = rect.top - Math.max(header.getBoundingClientRect().bottom,top) - 20;
    const flip = below < menuList.scrollHeight + 2 && above > below;
    picker.classList.toggle('above',flip);
    menuList.style.setProperty('--room', Math.max(62, Math.floor(flip ? above : below)) + 'px');
  }

  function expand() {
    if (isOpen()) return;
    placeList();
    picker.classList.add('open');
    trigger.setAttribute('aria-expanded','true');
    menuList.removeAttribute('aria-hidden');
    highlight(planSelect.selectedIndex);
    addEventListener('resize',placeList);
    addEventListener('scroll',placeList,{passive:true});
    window.visualViewport?.addEventListener('resize',placeList);
  }

  function dismiss() {
    if (!isOpen()) return;
    picker.classList.remove('open');
    trigger.setAttribute('aria-expanded','false');
    trigger.removeAttribute('aria-activedescendant');
    menuList.setAttribute('aria-hidden','true');
    removeEventListener('resize',placeList);
    removeEventListener('scroll',placeList);
    window.visualViewport?.removeEventListener('resize',placeList);
    search = '';
  }

  function commit(i) {
    if (!isOpen()) return;
    dismiss();
    const y = trigger.getBoundingClientRect().top;
    if (planSelect.selectedIndex !== i) {
      planSelect.selectedIndex = i;
      planSelect.dispatchEvent(new Event('input',{bubbles:true}));
      planSelect.dispatchEvent(new Event('change',{bubbles:true}));
      // On narrow layouts the changing summary is above the picker. Keep it under the finger.
      const shift = trigger.getBoundingClientRect().top - y;
      if (Math.abs(shift)>1) scrollBy({top:shift,behavior:'instant'});
    }
    trigger.focus({preventScroll:true});
  }

  trigger.addEventListener('click',()=>isOpen() ? dismiss() : expand());
  trigger.addEventListener('keydown',e=>{
    if (e.key === 'Tab' || e.key === 'Escape') {
      if (e.key === 'Escape' && isOpen()) e.preventDefault();
      dismiss();
      return;
    }
    if (e.ctrlKey || e.metaKey) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!e.repeat) isOpen() ? commit(cursor) : expand();
    } else if (['ArrowDown','ArrowUp','Home','End'].includes(e.key)) {
      e.preventDefault();
      const opened = isOpen();
      expand();
      if (e.key === 'Home') highlight(0);
      else if (e.key === 'End') highlight(options.length-1);
      else if (opened) highlight(cursor + (e.key === 'ArrowDown' ? 1 : -1));
    } else if (e.key.length === 1 && !e.altKey) {
      expand();
      clearTimeout(clearSearch);
      search += e.key.toLowerCase();
      const index = options.findIndex(row=>row.textContent.toLowerCase().startsWith(search));
      if (index >= 0) highlight(index);
      clearSearch = setTimeout(()=>search='',650);
    }
  });
  document.addEventListener('pointerdown', e=>{
    if (!picker.contains(e.target)) dismiss();
  });
  document.addEventListener('focusin', e=>{
    if (!picker.contains(e.target)) dismiss();
  });
  menuList.addEventListener('mousedown', e=>{
    if (e.target.closest('.plan-choice')) e.preventDefault();
  });
  document.getElementById('plan-prompt').htmlFor = trigger.id;
  planSelect.hidden = true;
  picker.hidden = false;
  applyPlan(planSelect.value);
  window.addEventListener('pageshow',()=>{dismiss();applyPlan(planSelect.value)});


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
      link.href = `mailto:${contactEmail}?subject=${encodeURIComponent(`Заявка (${cfg.studioName || "SilentStudio"})`)}&body=${encodeURIComponent(fallbackText)}`;
      link.className = "mail-fallback";
      link.textContent = `Написать на ${contactEmail}`;
      const copy = document.createElement("button");
      copy.type = "button";
      copy.className = "copy-inquiry";
      copy.textContent = "Скопировать заявку";
      copy.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(fallbackText);
          copy.textContent = "Заявка скопирована";
        } catch {
          const draft = document.createElement("textarea");
          draft.readOnly = true;
          draft.className = "input";
          draft.rows = 6;
          draft.setAttribute("aria-label", "Текст заявки для копирования");
          draft.value = fallbackText;
          copy.replaceWith(draft);
          draft.focus();
          draft.select();
        }
      });
      statusBox.append(p, link, copy);
      statusBox.hidden = false;
    }

    form.niche.addEventListener("input", clearStatus);
    planSelect.addEventListener("change", clearStatus);
    document.querySelectorAll("[data-plan]").forEach(el => el.addEventListener("click", clearStatus));
    form.name.addEventListener("input", () => {
      form.name.classList.remove("is-invalid");
      form.name.removeAttribute("aria-invalid");
      nameErr.textContent = "";
      clearStatus();
    });
    form.contact.addEventListener("input", () => {
      form.contact.classList.remove("is-invalid");
      form.contact.removeAttribute("aria-invalid");
      contactErr.textContent = "";
      clearStatus();
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (leadSubmit.closest("button").disabled) return;
      clearStatus();

      // Honeypot anti-spam check
      if (form.botcheck && form.botcheck.checked) {
        return;
      }

      const name = form.name.value.trim();
      const contact = form.contact.value.trim();
      const niche = form.niche.value.trim().slice(0, form.niche.maxLength);
      const planKey = planSelect ? planSelect.value : "concept";
      const planLabel = (plans[planKey] || plans.concept).label;

      let valid = true;
      if (name.length < 2 || name.length > form.name.maxLength) {
        form.name.classList.add("is-invalid");
        form.name.setAttribute("aria-invalid", "true");
        nameErr.textContent = "Укажите ваше имя (от 2 до 80 символов).";
        valid = false;
      }
      const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(contact);
      const phone = /^\+?[\d ()\u00a0.–-]+$/u.test(contact) && /^\d{7,15}$/.test(contact.replace(/\D/g, ""));
      if (contact.length > form.contact.maxLength || (!email && !phone)) {
        form.contact.classList.add("is-invalid");
        form.contact.setAttribute("aria-invalid", "true");
        contactErr.textContent = "Укажите почту или номер телефона для связи.";
        valid = false;
      }
      if (!valid) {
        const firstInvalid = form.querySelector(".is-invalid");
        if (firstInvalid) {
          const targetEl = firstInvalid.closest(".field") || firstInvalid;
          const offset = header.offsetHeight + 24;
          const top = targetEl.getBoundingClientRect().top + window.scrollY - offset;
          window.scrollTo({ top: Math.max(0, top), behavior: "auto" });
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
          "Онлайн-форма временно не подключена. Отправьте заявку напрямую на почту — текст уже заполнен:",
          text
        );
        return;
      }

      const btn = form.querySelector("button[type='submit']");

      btn.disabled = true;
      leadSubmit.textContent = "Отправляю…";

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      try {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          signal: controller.signal,
          redirect: "error",
          credentials: "omit",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: accessKey,
            subject: `Новая заявка (${cfg.studioName || "SilentStudio"}) — ${planLabel}`,
            from_name: cfg.studioName || "SilentStudio",
            botcheck: false,
            message: text
          })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.success !== true) throw new Error("Web3Forms error");
        showStatusOk("Заявка принята! Свяжусь с вами в течение рабочего дня.");
        showToast("Заявка принята! Отвечу в течение рабочего дня.");
        // Keep edits made while the request was in flight.
        if (form.name.value.trim() === name && form.contact.value.trim() === contact &&
            form.niche.value.trim() === niche && planSelect.value === planKey) {
          form.reset();
          planSelect.value = planKey;
        }
      } catch {
        showStatusError(
          controller.signal.aborted
            ? "Сервис не подтвердил отправку за 15 секунд. Можно написать на почту."
            : "Не удалось отправить заявку. Можно написать на почту.",
          text
        );
      } finally {
        clearTimeout(timeout);
        if (form.contains(document.activeElement) || document.activeElement === document.body) {
          statusBox.scrollIntoView({block: "nearest", behavior: "instant"});
        }
        btn.disabled = false;
        applyPlan(planSelect.value);
      }
    });
  }
})();

(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');

  // Retain native summary activation, including Enter and Space.
  // Only the answer changes height. Reverse from the live height on a second click.
  document.querySelectorAll('.faq-item').forEach(item => {
    const summary = item.querySelector('summary');
    const body = item.querySelector('.faq-item__body');
    let transition;
    summary.addEventListener('click', event => {
      if (!body.animate) return;
      event.preventDefault();
      const open = !item.open || item.classList.contains('closing');
      const from = item.open ? body.getBoundingClientRect().height : 0;
      const opacity = item.open ? getComputedStyle(body).opacity : 0;
      transition?.cancel();
      if (reduced.matches) {
        item.open = open;
        item.classList.remove('closing');
        return;
      }
      item.open = true;
      item.classList.toggle('closing', !open);
      const full = body.getBoundingClientRect().height;
      const to = open ? full : 0;
      const duration = Math.max(130, Math.round((open ? 400 : 295) * Math.sqrt(Math.abs(to-from) / (full || 1))));
      transition = body.animate([
        {height:from+'px',opacity},
        {height:to+'px',opacity:open?1:0}
      ],{duration,easing:'cubic-bezier(.22,.72,.24,1)',fill:'both'});
      transition.onfinish = e => {
        if (transition !== e.target) return;
        item.open = open;
        item.classList.remove('closing');
        transition.cancel();
        transition = null;
      };
    });
  });

  // Short cascades within each visible group. Never conceal content without JS.
  if ('IntersectionObserver' in window && !reduced.matches) {
    const targets = document.querySelectorAll(
      '.section__head,.project,.plan,.pricing-note,.step,.bio,.pillar,.faq-head,.faq-item,.cta-box > div,.field,#leadSubmit,.form__consent,.footer__inner'
    );
    const io = new IntersectionObserver(entries => {
      const counts=new Map();
      for(const entry of entries){
        if(!entry.isIntersecting) continue;
        const el=entry.target;
        io.unobserve(el);
        el.classList.remove('pending');
        if (reduced.matches || el.matches(':focus-within') || entry.boundingClientRect.top < 60) continue;
        const group=el.parentNode;
        const n=counts.get(group)||0;
        counts.set(group,n+1);
        el.style.setProperty('--delay',Math.min(n,3)*78+'ms');
        el.classList.add('enter');
        // Drop animation selectors once complete so blur and resizing can't replay a reveal.
        setTimeout(()=>{
          el.classList.remove('enter');
          el.style.removeProperty('--delay');
        },1350);
      }
    },{rootMargin:'0px 0px -24px'});
    const initialHeight = innerHeight;
    targets.forEach(el=>{
      if (el.getBoundingClientRect().top > initialHeight) el.classList.add('pending');
      io.observe(el);
    });
    reduced.addEventListener('change',()=>{
      if (!reduced.matches) return;
      io.disconnect();
      targets.forEach(el=>el.classList.remove('pending','enter'));
    });
    document.addEventListener('focusin', e=>{
      const el=e.target.closest('.enter,.pending');
      if(!el)return;
      el.classList.remove('pending','enter');
      io.unobserve(el);
    });
  }

  // Pointer tracking runs only on the active surface, at most once per frame.
  for(const node of document.querySelectorAll('[data-light]')){
    const project=node.classList.contains('preview');
    const target=project?node.closest('.project'):node;
    let frame=0,px,py;
    const clamp=n=>Math.min(1,Math.max(0,n));
    const paint=()=>{
      frame=0;
      const r=node.getBoundingClientRect();
      const x=clamp((px-r.left)/r.width);
      const y=clamp((py-r.top)/r.height);
      node.style.setProperty('--x',x*r.width+'px');
      node.style.setProperty('--y',y*r.height+'px');
      node.style.setProperty('--rx',(0.5-y)*(project?8:28)+'deg');
      node.style.setProperty('--ry',(x-0.5)*(project?9:35)+'deg');
    };
    const track=e=>{
      if(!fine.matches||reduced.matches||e.pointerType==='touch')return;
      px=e.clientX;py=e.clientY;
      if(!frame)frame=requestAnimationFrame(paint);
    };
    const leave=()=>{
      cancelAnimationFrame(frame);frame=0;
      node.style.removeProperty('--rx');
      node.style.removeProperty('--ry');
    };
    target.addEventListener('pointermove',track,{passive:true});
    target.addEventListener('pointerenter',track,{passive:true});
    target.addEventListener('pointerleave',leave);
    target.addEventListener('pointercancel',leave);
  }
})();
