/* ========== إعدادات يعدّلها صاحب الموقع ========== */

// بريدك لاستلام رسائل النموذج (اتركه فارغاً إن لم تضفه بعد)
const CONTACT_EMAIL = "";

// روابط حساباتك. الأيقونة تظهر فقط إذا كتبت رابطها
const SOCIAL_LINKS = {
  linkedin: "https://www.linkedin.com/in/saud-surur",
  x: "https://x.com/SaudS_designer",
  telegram: "https://t.me/Sauds_designer",
  github: "https://github.com/saudsdesigner",
  instagram: "",
};

/* ========== الوضع الليلي ========== */
const root = document.documentElement;
const toggle = document.getElementById("modeToggle");

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  toggle.setAttribute("aria-pressed", theme === "dark");
  localStorage.setItem("theme", theme);
}

toggle.addEventListener("click", () => {
  applyTheme(root.dataset.theme === "dark" ? "light" : "dark");
});

toggle.setAttribute("aria-pressed", root.dataset.theme === "dark");

/* ========== الحركة (تتوقف تلقائياً لمن يفضل تقليلها) ========== */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ========== حلقة الأعمال في الواجهة ========== */
const ring = document.querySelector(".ring");
const spin = ring.querySelector(".ring__spin");
const pauseButton = document.querySelector(".ring__pause");

// ننسخ أعمال قسم «الأعمال» إلى الحلقة، فتضيف العمل الجديد مرة واحدة فقط
const works = document.querySelectorAll(".work");

works.forEach((work, index) => {
  const card = document.createElement("a");
  card.className = "ring__card";
  card.href = work.href;
  card.target = "_blank";
  card.rel = "noopener";
  card.tabIndex = -1;      // للوحة المفاتيح يكفي قسم الأعمال
  card.draggable = false;
  card.style.setProperty("--turn", `${(index * 360) / works.length}deg`);
  card.innerHTML = `<img src="${work.querySelector("img").getAttribute("src")}" alt="" draggable="false"><span>${work.querySelector("b").textContent}</span>`;
  spin.append(card);
});

// نصف القطر الذي يجعل البطاقات متجاورة مع فراغ بسيط بينها
const orbit = (0.5 / Math.tan(Math.PI / works.length)) * 1.08;
spin.style.setProperty("--orbit", `calc(var(--card) * ${orbit})`);

const SPEED = 6;                        // سرعة الدوران: درجة في الثانية
let angle = 0;
let velocity = reduceMotion ? 0 : 120;  // تبدأ سريعة ثم تهدأ
let paused = reduceMotion;
let hovering = false;
let dragX = null;                       // مكان المؤشر أثناء السحب
let dragged = 0;
let lastTime = performance.now();

function rotateRing(now) {
  const seconds = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  if (dragX === null) {
    const target = paused || hovering ? 0 : SPEED;
    velocity += (target - velocity) * Math.min(seconds * 2.5, 1);
    angle += velocity * seconds;
  }

  spin.style.setProperty("--angle", `${angle}deg`);
  requestAnimationFrame(rotateRing);
}
requestAnimationFrame(rotateRing);

// السحب بالفأرة أو بالإصبع
ring.addEventListener("pointerdown", (event) => {
  dragX = event.clientX;
  dragged = 0;
  velocity = 0;
});

window.addEventListener("pointermove", (event) => {
  if (dragX === null) return;
  const move = event.clientX - dragX;
  dragX = event.clientX;
  dragged += Math.abs(move);
  angle -= move * 0.12;
  velocity = Math.max(-90, Math.min(90, -move * 6));   // تستمر قليلاً بعد ترك المؤشر، بسرعة محدودة
});

["pointerup", "pointercancel"].forEach((name) => window.addEventListener(name, () => (dragX = null)));

// لا نفتح المشروع إذا كان المستخدم يسحب
ring.addEventListener("click", (event) => dragged > 8 && event.preventDefault());

ring.addEventListener("pointerover", (event) => (hovering = Boolean(event.target.closest(".ring__card"))));
ring.addEventListener("pointerleave", () => (hovering = false));

pauseButton.hidden = reduceMotion;
pauseButton.addEventListener("click", () => {
  paused = !paused;
  pauseButton.setAttribute("aria-pressed", paused);
  pauseButton.textContent = paused ? "تشغيل الحركة" : "إيقاف الحركة";
  hero.classList.toggle("is-paused", paused);
});

/* أيقونات الأدوات تتبع المؤشر: --mx و --my بين -1 و 1 */
const hero = document.querySelector(".hero");

if (!reduceMotion) {
  hero.addEventListener("pointermove", (event) => {
    if (paused) return;
    const box = hero.getBoundingClientRect();
    hero.style.setProperty("--mx", ((event.clientX - box.left) / box.width) * 2 - 1);
    hero.style.setProperty("--my", ((event.clientY - box.top) / box.height) * 2 - 1);
  });
}

/* ========== تصفية الأعمال ========== */
const grid = document.querySelector(".works");
const filters = document.querySelectorAll("[data-filter]");

// اسم لكل بطاقة حتى يحرّكها المتصفح من مكانها القديم إلى الجديد
works.forEach((work, index) => (work.style.viewTransitionName = `work-${index}`));

filters.forEach((button) => {
  button.addEventListener("click", () => {
    const chosen = button.dataset.filter;

    const update = () => {
      grid.classList.toggle("is-filtered", chosen !== "all");
      works.forEach((work) => {
        work.hidden = chosen !== "all" && work.dataset.cat !== chosen;
        work.classList.remove("reveal", "in");
      });
      filters.forEach((other) => other.setAttribute("aria-pressed", other === button));
    };

    if (document.startViewTransition && !reduceMotion) document.startViewTransition(update);
    else update();
  });
});

/* ========== البطاقة تميل نحو المؤشر (للفأرة فقط) ========== */
if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
  works.forEach((work) => {
    work.addEventListener("pointermove", (event) => {
      const box = work.getBoundingClientRect();
      work.style.setProperty("--x", (event.clientX - box.left) / box.width);   // من 0 إلى 1
      work.style.setProperty("--y", (event.clientY - box.top) / box.height);
    });

    work.addEventListener("pointerleave", () => {
      work.style.removeProperty("--x");
      work.style.removeProperty("--y");
    });
  });
}

/* الأرقام تعدّ من الصفر عند ظهورها */
function countUp(element) {
  const target = Number(element.dataset.count);
  if (reduceMotion) return;

  const start = performance.now();
  const duration = 1200;

  function frame(now) {
    const progress = Math.min((now - start) / duration, 1);
    element.textContent = Math.round(target * (1 - Math.pow(1 - progress, 3)));   // تباطؤ في النهاية
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* ظهور العناصر أثناء التمرير */
const revealTargets = ".section__title, .about__text, .facts div, .work, .why__list li, .contact__intro p, .form";

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("in");
    observer.unobserve(entry.target);
    entry.target.querySelectorAll("[data-count]").forEach(countUp);

    // بعد انتهاء الحركة نرجع العنصر لوضعه الطبيعي حتى تعمل حركات المرور فوقه
    setTimeout(() => entry.target.classList.remove("reveal", "in"), 1300);
  });
}, { threshold: 0.15 });

document.querySelectorAll(revealTargets).forEach((element, index) => {
  element.classList.add("reveal");
  element.style.setProperty("--delay", `${(index % 4) * 80}ms`);   // تأخير بسيط بين العناصر المتجاورة
  observer.observe(element);
});

/* ========== السنة في التذييل ========== */
document.getElementById("date").textContent = new Date().getFullYear();

/* ========== روابط الحسابات ========== */
document.querySelectorAll("[data-social]").forEach((item) => {
  const url = SOCIAL_LINKS[item.dataset.social];
  if (!url) return;
  item.querySelector("a").href = url;
  item.hidden = false;
});

/* ========== نموذج التواصل ========== */
const form = document.getElementById("contactForm");
const status = document.getElementById("formStatus");

// رسالة الخطأ تظهر تحت الحقل نفسه
const errorMessages = {
  name: "اكتب اسمك.",
  email: "اكتب بريداً إلكترونياً صحيحاً.",
  message: "اكتب رسالتك.",
};

function showError(input) {
  const field = input.closest(".field");
  const error = document.getElementById(`${input.id}-error`);
  const invalid = !input.validity.valid;

  field.classList.toggle("has-error", invalid);
  error.textContent = invalid ? errorMessages[input.id] : "";
}

form.querySelectorAll("input, textarea").forEach((input) => {
  input.addEventListener("blur", () => showError(input));
  input.addEventListener("input", () => input.closest(".field").classList.contains("has-error") && showError(input));
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  form.querySelectorAll("input, textarea").forEach(showError);

  if (!form.checkValidity()) {
    form.querySelector(":invalid").focus();
    return;
  }

  if (!CONTACT_EMAIL) {
    status.textContent = "الإرسال من النموذج غير مفعّل بعد. راسلني على Behance.";
    return;
  }

  const { name, email, message } = form.elements;
  const subject = encodeURIComponent(`رسالة من ${name.value}`);
  const body = encodeURIComponent(`${message.value}\n\n${name.value}\n${email.value}`);
  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  status.textContent = "تم فتح برنامج البريد لإرسال رسالتك.";
});
