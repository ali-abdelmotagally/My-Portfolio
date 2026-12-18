const nav = document.querySelector(".nav");
const menuBtn = document.querySelector(".menu-btn");

function setMenu(open) {
    nav.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", open);
}

menuBtn.addEventListener("click", () => {
    setMenu(!nav.classList.contains("menu-open"));
});

nav.querySelectorAll(".items a, .logo a").forEach(link => {
    link.addEventListener("click", () => setMenu(false));
});

window.addEventListener("resize", () => {
    if (window.innerWidth > 768) setMenu(false);
});

const lenis = window.Lenis
    ? new Lenis({
          lerp: 0.08,
          smoothWheel: true,
          wheelMultiplier: 1,
          anchors: {
              offset: -100,
          },
      })
    : null;

if (lenis) {
    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
}

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/* Cards with a spotlight under the cursor (hero portrait, contact) */
document.querySelectorAll(".spot-card").forEach(card => {
    card.addEventListener("pointermove", event => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
        card.style.setProperty("--my", `${event.clientY - rect.top}px`);
    });
});

/* Copy email */
document.querySelectorAll("[data-copy]").forEach(button => {
    const label = button.querySelector("[data-copy-label]");
    button.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(button.dataset.copy);
            label.textContent = "Copied";
        } catch {
            label.textContent = "Press Ctrl+C";
        }
        setTimeout(() => (label.textContent = "Copy email"), 1800);
    });
});

const revealObserver = new IntersectionObserver(
    entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-in");
                revealObserver.unobserve(entry.target);
            }
        });
    },
    { threshold: 0.2 }
);

document.querySelectorAll(".reveal, .reveal-mask").forEach(el => {
    const siblings = [...el.parentElement.children].filter(child => child.matches(".reveal, .reveal-mask"));
    el.style.setProperty("--d", `${siblings.indexOf(el) * 90}ms`);
    revealObserver.observe(el);
});

const skills = document.querySelector("#skills");
const tabs = [...skills.querySelectorAll(".skill-tab")];
const panels = [...skills.querySelectorAll(".skill-panel")];
let activeSkill = -1;

panels.forEach(panel => {
    const chips = panel.querySelectorAll(".skill-chips li");
    chips.forEach((chip, i) => chip.style.setProperty("--i", i));
    const count = panel.querySelector(".skill-count");
    if (count) count.textContent = `${chips.length} skills`;
});

skills.style.setProperty("--count", panels.length);

function skillsTrack() {
    const navHeight = nav.offsetHeight;
    const start = skills.getBoundingClientRect().top + window.scrollY - navHeight;
    const length = skills.offsetHeight - (window.innerHeight - navHeight);
    return { start, length };
}

function setActiveSkill(index) {
    if (index === activeSkill) return;
    activeSkill = index;
    panels.forEach((panel, i) => {
        const active = i === index;
        panel.classList.toggle("is-active", active);
        panel.classList.toggle("is-before", i < index);
        panel.inert = !active;
    });
    tabs.forEach((tab, i) => {
        const active = i === index;
        tab.setAttribute("aria-selected", active);
        tab.tabIndex = active ? 0 : -1;
        if (active && window.innerWidth <= 768) {
            tab.parentElement.scrollTo({
                left: tab.offsetLeft - tab.parentElement.offsetWidth / 2 + tab.offsetWidth / 2,
                behavior: "smooth",
            });
        }
    });
}

let lockedSkill = null;
let lockTarget = 0;

function releaseLock() {
    lockedSkill = null;
}

function updateSkills() {
    const { start, length } = skillsTrack();
    const progress = clamp((window.scrollY - start) / length, 0, 0.9999);
    let exact = progress * panels.length;

    if (lockedSkill !== null) {
        if (Math.abs(window.scrollY - lockTarget) < 2) releaseLock();
        else exact = lockedSkill + 0.5;
    }

    const index = Math.floor(exact);
    setActiveSkill(index);
    tabs.forEach((tab, i) => {
        const fill = i < index ? 1 : i === index ? exact - index : 0;
        tab.style.setProperty("--fill", fill.toFixed(3));
    });
}

["wheel", "touchstart", "keydown"].forEach(type => {
    window.addEventListener(type, event => {
        if (type === "keydown" && event.target.closest?.(".skill-tab")) return;
        releaseLock();
    }, { passive: true });
});

tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => {
        const { start, length } = skillsTrack();
        const target = start + ((i + 0.5) / panels.length) * length;
        lockedSkill = i;
        lockTarget = Math.round(target);
        onScroll();
        if (lenis) lenis.scrollTo(target, { onComplete: releaseLock });
        else window.scrollTo({ top: target, behavior: "smooth" });
    });

    tab.addEventListener("keydown", event => {
        const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        const next = tabs[clamp(i + step, 0, tabs.length - 1)];
        next.focus();
        next.click();
    });
});

let ticking = false;

function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
        updateSkills();
        ticking = false;
    });
}

window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);
onScroll();
