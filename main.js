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

// ينفّذ التغيير بانتقال ناعم إذا كان المتصفح يدعمه
function withTransition(change) {
  if (document.startViewTransition && !reduceMotion) return document.startViewTransition(change).finished;
  return Promise.resolve(change());
}

/* ========== حلقة الأعمال في الواجهة ========== */
const ring = document.querySelector(".ring");
const spin = ring.querySelector(".ring__spin");
const pauseButton = document.querySelector(".ring__pause");

// ننسخ أعمال قسم «الأعمال» إلى الحلقة، فتضيف العمل الجديد مرة واحدة فقط
const works = document.querySelectorAll(".work");

// اسم المشروع من data-id، أو رقمه من رابط Behance
const projectId = (link) => link.dataset.id ?? link.href.match(/gallery\/(\d+)/)?.[1];
const findWork = (id) => [...works].find((work) => projectId(work) === id);

works.forEach((work, index) => {
  const card = document.createElement("a");
  card.className = "ring__card";
  card.href = work.href;
  card.dataset.id = projectId(work);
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
let heroVisible = true;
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

  if (heroVisible) spin.style.setProperty("--angle", `${angle}deg`);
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

// الواجهة تتوقف إذا خرجت من الشاشة، فيبقى التمرير خفيفاً
new IntersectionObserver(([entry]) => {
  heroVisible = entry.isIntersecting;
  hero.classList.toggle("is-away", !heroVisible);
}).observe(hero);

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

// اسم مؤقت لكل بطاقة حتى يحرّكها المتصفح من مكانها القديم إلى الجديد
const nameCards = (on) => works.forEach((work, index) => (work.style.viewTransitionName = on ? `work-${index}` : ""));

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

    nameCards(true);
    withTransition(update).finally(() => nameCards(false));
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

/* ========== عارض المشاريع ========== */
const viewer = document.querySelector(".viewer");
const strip = viewer.querySelector(".viewer__strip");
const shots = viewer.querySelector(".viewer__shots");
const nextButton = viewer.querySelector(".viewer__next");

// داخل إطار طويل جداً لا نفتح العارض، لأنه يأخذ طول الإطار كاملاً
const inTallFrame = () => window.matchMedia("(max-aspect-ratio: 3/10)").matches;

let clickedImage = null;     // الصورة التي ضُغطت، تكبر حتى تصير أول صورة
let openedHere = false;      // هل فُتح المشروع من داخل الصفحة؟

// يملأ العارض من بطاقة العمل نفسها
function fillViewer(work) {
  const list = [...works];
  const next = list[(list.indexOf(work) + 1) % list.length];
  const title = work.querySelector("b").textContent;

  viewer.style.setProperty("--tint", work.style.getPropertyValue("--tint"));
  viewer.querySelector("h2").textContent = title;
  viewer.querySelector(".viewer__intro p").textContent = work.querySelector(".work__desc").textContent;
  viewer.querySelector(".viewer__tools").innerHTML = work.querySelector(".work__tools").innerHTML;

  const live = viewer.querySelector(".viewer__intro a");
  live.href = work.href;
  live.hidden = work.hash !== "";      // المشروع غير المنشور ليس له رابط خارجي
  live.textContent = work.dataset.id ? "افتح الموقع" : "المشروع على Behance";

  shots.innerHTML = Array.from({ length: work.dataset.shots }, (_, index) =>
    `<img src="images/shots/${projectId(work)}/${index + 1}.webp" alt="${title}، صورة ${index + 1}">`
  ).join("");

  nextButton.dataset.id = projectId(next);
  nextButton.querySelector("b").textContent = next.querySelector("b").textContent;
  strip.scrollTo(0, 0);
}

// رابط الصفحة يحمل رقم المشروع (#project-…): زر الرجوع يغلقه، والرابط يُشارك
function syncViewer() {
  const work = findWork(location.hash.replace("#project-", ""));
  if (!work || inTallFrame()) return viewer.close();

  if (clickedImage) clickedImage.style.viewTransitionName = "cover";

  withTransition(async () => {
    fillViewer(work);
    if (!viewer.open) viewer.showModal();
    if (!clickedImage) return;

    clickedImage.style.viewTransitionName = "";
    clickedImage = null;
    const first = shots.firstElementChild;
    first.style.viewTransitionName = "cover";
    await Promise.race([first.decode().catch(() => {}), new Promise((done) => setTimeout(done, 700))]);   // لا ننتظر أكثر من 0.7 ثانية
  });
}

window.addEventListener("hashchange", syncViewer);
if (location.hash.startsWith("#project-")) syncViewer();

// أي رابط لمشروع في الصفحة يفتح العارض
document.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  const isProject = link && findWork(projectId(link));
  const newTab = event.ctrlKey || event.metaKey || event.shiftKey;
  if (!isProject || viewer.contains(link) || newTab || inTallFrame() || event.defaultPrevented) return;

  event.preventDefault();
  clickedImage = link.querySelector("img");
  openedHere = true;
  location.hash = `project-${projectId(link)}`;
});

nextButton.addEventListener("click", () => location.replace(`#project-${nextButton.dataset.id}`));
viewer.querySelector(".viewer__close").addEventListener("click", () => viewer.close());

// عند الإغلاق (بالزر أو Esc) نرجع لرابط الصفحة الأصلي
viewer.addEventListener("close", () => {
  if (location.hash.startsWith("#project-")) {
    if (openedHere) history.back();
    else history.replaceState(null, "", location.pathname);
  }
  openedHere = false;
});

// عجلة الفأرة تحرّك الشريط أفقياً على الشاشات الواسعة
strip.addEventListener("wheel", (event) => {
  if (strip.scrollWidth <= strip.clientWidth || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
  event.preventDefault();
  strip.scrollLeft -= event.deltaY;
}, { passive: false });

/* ========== المهارات: كل مهارة تعرض أعمالاً تثبتها ========== */
const TOOLS = { ps: "Photoshop", ai: "Illustrator", id: "InDesign", fg: "Figma", html: "HTML", css: "CSS", js: "JavaScript", react: "React", flutter: "Flutter", framer: "Framer" };
const SITE_CODE = "https://github.com/saudsdesigner/Front-End-My-Portfolio";

const skillButtons = document.querySelectorAll(".skills__list button");
const stage = document.querySelector(".skills__stage");

function showSkill(button) {
  if (button.getAttribute("aria-pressed") === "true") return;
  const { proof, tools, about } = button.dataset;

  skillButtons.forEach((other) => other.setAttribute("aria-pressed", other === button));
  stage.style.setProperty("--tint", button.style.getPropertyValue("--tint"));
  stage.querySelector(".skills__about").textContent = about;

  stage.querySelector(".skills__tools").innerHTML = tools.split(" ").filter(Boolean).map((tool) =>
    `<svg class="logo" viewBox="0 0 48 48" role="img" aria-label="${TOOLS[tool]}"><use href="#logo-${tool}"/></svg>`
  ).join("");

  stage.querySelector(".skills__cards").innerHTML = proof.split(" ").map((shot) => {
    const id = shot.split("/")[0];
    const work = findWork(id);
    const title = work ? work.querySelector("b").textContent : "كود هذا الموقع على GitHub";
    return `<a data-id="${id}" href="${work ? work.href : SITE_CODE}" target="_blank" rel="noopener" aria-label="${title}"><img src="images/shots/${shot}.webp" alt=""></a>`;
  }).join("");
}

let hoverTimer;   // مهلة قصيرة حتى لا تتبدّل المهارة والمؤشر عابر فوقها
skillButtons.forEach((button) => {
  button.addEventListener("click", () => showSkill(button));
  button.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") hoverTimer = setTimeout(showSkill, 140, button);
  });
  button.addEventListener("pointerleave", () => clearTimeout(hoverTimer));
});
showSkill(skillButtons[0]);

/* ========== من أنا: قطع اللوحة تُسحب باليد، والزر يرتبها أو يبعثرها ========== */
const about = document.querySelector(".about");
const board = about.querySelector(".board");
const tidyButton = about.querySelector(".about__tidy");
let held = null;          // القطعة التي في يد الزائر الآن
let pieceMoved = false;   // حتى لا يُحسب السحب ضغطة على الرابط
let layer = 1;

// is-messy: القطع في أماكنها المبعثرة. is-loose: فيها قطعة تحتاج ترتيباً
function setTidy(tidy) {
  board.classList.toggle("is-messy", !tidy);
  board.classList.toggle("is-loose", !tidy);
  tidyButton.textContent = tidy ? "بعثرها" : "رتّبها";
  board.querySelectorAll(".piece").forEach((piece) => {
    piece.style.removeProperty("--mx");
    piece.style.removeProperty("--my");
  });
}

tidyButton.addEventListener("click", () => setTidy(board.classList.contains("is-loose")));

board.addEventListener("pointerdown", (event) => {
  const piece = event.target.closest(".piece");
  pieceMoved = false;
  if (!piece || event.button !== 0 || event.target.closest("button")) return;

  const moved = (name) => parseFloat(piece.style.getPropertyValue(name)) || 0;
  held = { piece, startX: event.clientX, startY: event.clientY, x: moved("--mx"), y: moved("--my") };
});

board.addEventListener("pointermove", (event) => {
  if (!held) return;
  const { piece } = held;
  const x = event.clientX - held.startX;
  const y = event.clientY - held.startY;

  if (!pieceMoved) {
    if (Math.hypot(x, y) < 6) return;   // حركة بسيطة جداً تبقى ضغطة
    pieceMoved = true;
    piece.setPointerCapture(event.pointerId);
    piece.classList.add("is-held");
    piece.style.zIndex = ++layer;
    board.classList.add("is-loose");
    tidyButton.textContent = "رتّبها";
  }
  piece.style.setProperty("--mx", `${held.x + x}px`);
  piece.style.setProperty("--my", `${held.y + y}px`);
});

["pointerup", "pointercancel"].forEach((name) => window.addEventListener(name, () => {
  held?.piece.classList.remove("is-held");
  held = null;
}));

board.addEventListener("click", (event) => {
  if (pieceMoved) event.preventDefault();
});

// تبدأ مبعثرة، ثم تترتب وحدها عندما يصل إليها الزائر
if (!reduceMotion) {
  setTidy(false);
  new IntersectionObserver(([entry], self) => {
    if (!entry.isIntersecting) return;
    self.disconnect();
    setTimeout(() => {
      setTidy(true);
      board.querySelectorAll("[data-count]").forEach(countUp);
    }, 900);
  }, { rootMargin: "0px 0px -300px 0px" }).observe(board);
}

const swatches = about.querySelectorAll(".swatches button");
swatches.forEach((swatch) => swatch.addEventListener("click", () => {
  const isOn = swatch.getAttribute("aria-pressed") === "true";   // الضغطة الثانية ترجع اللوحة للأزرق
  swatches.forEach((other) => other.setAttribute("aria-pressed", other === swatch && !isOn));
  about.style.setProperty("--board", isOn ? "" : swatch.style.getPropertyValue("--color"));
  about.querySelector(".piece--colors p").textContent = isOn ? "اضغط لوناً" : swatch.dataset.meaning;
}));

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
const revealTargets = ".section__title, .work, .why__list li, .contact__intro p, .form";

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
