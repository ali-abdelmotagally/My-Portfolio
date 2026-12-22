/* ---------- Menu (phones) ---------- */

const nav = document.querySelector(".nav");
const menuBtn = document.querySelector(".menu-btn");

function setMenu(open) {
    nav.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", open);
}

menuBtn.addEventListener("click", () => {
    setMenu(!nav.classList.contains("menu-open"));
});

nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => setMenu(false));
});

window.addEventListener("resize", () => {
    if (window.innerWidth > 768) setMenu(false);
});


/* ---------- Smooth scrolling ---------- */

// Lenis comes from a CDN. If it fails to load, the page scrolls normally
const lenis = window.Lenis
    ? new Lenis({ lerp: 0.08, anchors: { offset: -100 }, autoRaf: true })
    : null;


/* ---------- Fade-in on scroll ---------- */

const revealObserver = new IntersectionObserver(
    entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;

            entry.target.classList.add("is-in");
            revealObserver.unobserve(entry.target);
        });
    },
    { threshold: 0.2 }
);

document.querySelectorAll(".reveal, .reveal-mask").forEach(element => {
    const siblings = [...element.parentElement.children].filter(child => child.matches(".reveal, .reveal-mask"));

    element.style.setProperty("--delay", `${siblings.indexOf(element) * 90}ms`);
    revealObserver.observe(element);
});


/* ---------- Light that follows the mouse on cards ---------- */

document.querySelectorAll(".spot-card").forEach(card => {
    card.addEventListener("pointermove", event => {
        const box = card.getBoundingClientRect();

        card.style.setProperty("--mx", `${event.clientX - box.left}px`);
        card.style.setProperty("--my", `${event.clientY - box.top}px`);
    });
});


/* ---------- Copy email button ---------- */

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


/* ---------- Skills tabs (home page) ---------- */

const skills = document.querySelector("#skills");

if (skills) {
    const tabs = [...skills.querySelectorAll(".skill-tab")];
    const panels = [...skills.querySelectorAll(".skill-panel")];

    function showSkill(index) {
        panels.forEach((panel, i) => {
            panel.classList.toggle("is-active", i === index);
            panel.classList.toggle("is-before", i < index);
            panel.inert = i !== index;
        });

        tabs.forEach((tab, i) => {
            tab.setAttribute("aria-selected", i === index);
            tab.tabIndex = i === index ? 0 : -1;
        });

        // On phones the tabs scroll sideways: keep the selected one centered
        const tab = tabs[index];
        const row = tab.parentElement;

        row.scrollTo({
            left: tab.offsetLeft - row.offsetWidth / 2 + tab.offsetWidth / 2,
            behavior: "smooth",
        });
    }

    // Count the skills, and number them so they appear one after another
    panels.forEach(panel => {
        const chips = panel.querySelectorAll(".skill-chips li");

        chips.forEach((chip, i) => chip.style.setProperty("--i", i));
        panel.querySelector(".skill-count")?.append(`${chips.length} skills`);
    });

    tabs.forEach((tab, i) => {
        tab.addEventListener("click", () => showSkill(i));

        tab.addEventListener("keydown", event => {
            const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
            if (!step) return;

            event.preventDefault();

            const next = tabs[i + step];
            if (!next) return;

            showSkill(i + step);
            next.focus({ preventScroll: true });
        });
    });

    showSkill(0);
}


/* ---------- Project filters (All projects page) ---------- */

const filterBar = document.querySelector("#project-filters");

if (filterBar) {
    const cards = [...document.querySelectorAll(".project")];
    const categoryOf = card => card.querySelector(".project-category").textContent.trim();
    const categories = ["All", ...new Set(cards.map(categoryOf))];

    // "Data Analysis" becomes "#data-analysis", so a filter can be shared as a link
    const hashOf = category => "#" + category.toLowerCase().replaceAll(" ", "-");

    function applyFilter() {
        const active = categories.find(category => hashOf(category) === location.hash) ?? "All";

        cards.forEach(card => {
            card.hidden = active !== "All" && categoryOf(card) !== active;
        });

        [...filterBar.children].forEach((button, i) => {
            button.setAttribute("aria-pressed", categories[i] === active);
        });
    }

    categories.forEach(category => {
        const count = category === "All"
            ? cards.length
            : cards.filter(card => categoryOf(card) === category).length;

        const button = document.createElement("button");
        button.type = "button";
        button.className = "filter-btn";
        button.textContent = `${category} (${count})`;

        button.addEventListener("click", () => {
            history.replaceState(null, "", category === "All" ? location.pathname : hashOf(category));
            applyFilter();
        });

        filterBar.append(button);
    });

    window.addEventListener("hashchange", applyFilter);
    applyFilter();
}


/* ---------- Moving between the two pages ---------- */

// Links like index.html#skills: jump straight to the section.
// The browser's own smooth jump stalls while Lenis runs
const target = document.getElementById(location.hash.slice(1));
const visitType = performance.getEntriesByType("navigation")[0]?.type;

if (lenis && target && visitType === "navigate") {
    lenis.scrollTo(target, { immediate: true, offset: -(nav.offsetHeight + 16) });
}

// "Back to home" returns visitors to where they left the home page
if (skills) {
    window.addEventListener("pagehide", () => {
        sessionStorage.setItem("homeScroll", window.scrollY);
    });

    if (sessionStorage.getItem("returnHome")) {
        sessionStorage.removeItem("returnHome");

        const top = Number(sessionStorage.getItem("homeScroll"));

        if (lenis) lenis.scrollTo(top, { immediate: true });
        else window.scrollTo({ top, behavior: "instant" });
    }
}

document.querySelector(".back-link")?.addEventListener("click", event => {
    const opensNewTab = event.ctrlKey || event.metaKey || event.shiftKey;

    if (!opensNewTab) sessionStorage.setItem("returnHome", "1");
});
