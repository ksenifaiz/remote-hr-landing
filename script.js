// ===== Helpers =====
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));

const toastEl = document.querySelector("[data-toast]");
function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-show");
    setTimeout(() => toastEl.classList.remove("is-show"), 2200);
}

// ===== Year =====
const yearEl = document.querySelector("[data-year]");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

// ===== Mobile menu =====
const burger = document.querySelector("[data-burger]");
const nav = document.querySelector("[data-nav]");

function closeMenu() {
    nav?.classList.remove("is-open");
    burger?.setAttribute("aria-expanded", "false");
}
function toggleMenu() {
    const isOpen = nav.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", String(isOpen));
}

burger?.addEventListener("click", toggleMenu);

// Close menu on link click
$$(".nav__link").forEach((a) => {
    a.addEventListener("click", () => closeMenu());
});

// Close menu on ESC
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
});

// ===== Modals =====
const modals = $$("[data-modal]");
let lastFocused = null;

function openModal(name, subject) {
    const modal = document.querySelector(`[data-modal="${name}"]`);
    if (!modal) return;

    lastFocused = document.activeElement;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    // optional subject injection
    const subjectInput = modal.querySelector("[data-subject]");
    if (subjectInput && subject) subjectInput.value = subject;

    // focus first input/button
    const focusable = modal.querySelector("input, textarea, button, [href], select");
    focusable?.focus();
}

function closeModal(modal) {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    lastFocused?.focus?.();
}

$$("[data-open-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
        const name = btn.getAttribute("data-open-modal");
        const subject = btn.getAttribute("data-subject");
        openModal(name, subject);
    });
});

modals.forEach((modal) => {
    // close buttons / backdrop
    $$("[data-close-modal]", modal).forEach((x) => {
        x.addEventListener("click", () => closeModal(modal));
    });

    // close on ESC
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal.classList.contains("is-open")) closeModal(modal);
    });
});

// ===== FAQ accordion (optional: only one open) =====
const acc = document.querySelector("[data-accordion]");
if (acc) {
    acc.addEventListener("toggle", (e) => {
        const target = e.target;
        if (target.tagName !== "DETAILS") return;
        if (target.open) {
            $$(".faq__item", acc).forEach((d) => {
                if (d !== target) d.open = false;
            });
        }
    });
}

// ===== Form validation =====
const form = document.querySelector("[data-form]");
const consultModal = document.querySelector('[data-modal="consult"]');

function setError(name, message) {
    const el = document.querySelector(`[data-error-for="${name}"]`);
    if (el) el.textContent = message || "";
}

function validate(values) {
    let ok = true;

    if (!values.name.trim()) {
        setError("name", "Введите имя");
        ok = false;
    } else setError("name", "");

    if (!values.contact.trim()) {
        setError("contact", "Укажите телефон или email");
        ok = false;
    } else setError("contact", "");

    if (!values.message.trim()) {
        setError("message", "Напишите коротко, с чем помочь");
        ok = false;
    } else setError("message", "");

    return ok;
}

form?.addEventListener("submit", (e) => {
    e.preventDefault();

    const fd = new FormData(form);
    const values = {
        subject: String(fd.get("subject") || "Консультация"),
        name: String(fd.get("name") || ""),
        contact: String(fd.get("contact") || ""),
        message: String(fd.get("message") || ""),
    };

    if (!validate(values)) return;
    // Здесь можно подключить EmailJS/Telegram позже.
    console.log("FORM SUBMIT:", values);

    form.reset();
    toast("Заявка отправлена. Мы скоро свяжемся!");
    if (consultModal?.classList.contains("is-open")) closeModal(consultModal);
});