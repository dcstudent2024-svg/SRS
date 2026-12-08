(function () {
    function toggleCardState(card) {
        const cards = document.querySelectorAll(".image-card, .social-card");
        const isLinkCard = ["facebook", "instagram", "whatsapp"].includes(
            (card.dataset.social || "").toLowerCase()
        );
        const activeClass = isLinkCard ? "active-link" : "selected";
        const willActivate = !card.classList.contains(activeClass);

        cards.forEach((other) => {
            other.classList.remove("selected", "active-link");
        });

        if (willActivate) {
            card.classList.add(activeClass);
        }
    }

    document.addEventListener("click", (e) => {
        if (e.target.closest("a")) {
            return;
        }

        const clickedCard = e.target.closest(".image-card, .social-card");
        if (clickedCard) {
            e.preventDefault();
            e.stopPropagation();
            toggleCardState(clickedCard);
            return;
        }

        document
            .querySelectorAll(".image-card, .social-card")
            .forEach((card) => card.classList.remove("selected", "active-link"));
    });

    // সেকশন অ্যানিমেশন
    const sections = document.querySelectorAll("#about, #academics, #others, #social");
    sections.forEach((sec) => sec.classList.add("repeat-slide-section"));

    function playRepeatAnimation(sec) {
        if (!sec) return;
        sec.classList.remove("is-animating");
        void sec.offsetWidth;
        requestAnimationFrame(() => {
            sec.classList.add("is-animating");
        });
    }

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        playRepeatAnimation(entry.target);
                    } else {
                        entry.target.classList.remove("is-animating");
                    }
                });
            },
            { threshold: 0.12 }
        );
        sections.forEach((sec) => observer.observe(sec));
    } else {
        sections.forEach((sec) => sec.classList.add("is-animating"));
    }

    // ন্যাভবার স্ক্রল (মাঝ বরাবর)
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener("click", (e) => {
            const href = link.getAttribute("href");
            if (!href || href === "#") return;

            const targetEl = document.querySelector(href);
            if (!targetEl) return;

            e.preventDefault();

            const animationTarget = targetEl.classList.contains("repeat-slide-section")
                ? targetEl
                : targetEl.closest(".repeat-slide-section");

            if (animationTarget) {
                animationTarget.classList.remove("is-animating");
                animationTarget.style.opacity = "1";
                animationTarget.style.transform = "translateY(0)";
            }

            const headerHeight = document.querySelector("header")?.offsetHeight || 54;
            const rect = targetEl.getBoundingClientRect();
            const targetTop = rect.top + window.scrollY;
            const availableViewport = window.innerHeight - headerHeight;
            const centeredScrollY =
                targetTop - headerHeight - Math.max(0, (availableViewport - rect.height) / 2);

            window.scrollTo({
                top: Math.max(0, centeredScrollY),
                behavior: "smooth",
            });

            if (animationTarget) {
                setTimeout(() => {
                    animationTarget.style.opacity = "";
                    animationTarget.style.transform = "";
                    playRepeatAnimation(animationTarget);
                }, 120);
            }
        });
    });
})();