(function () {
    const CARDS_SELECTOR = ".image-card, .social-card";
    const LINK_SOCIALS = new Set(["facebook", "instagram", "whatsapp"]);
    const sections = Array.from(document.querySelectorAll("#home, #about, #academics, #others, #social, #connect"));
    const animatedSections = Array.from(document.querySelectorAll("#about, #academics, #others, #social, #connect"));
    const navLinks = Array.from(document.querySelectorAll(".navbar ul li a"));
    const readyTimers = new WeakMap();
    const aboutBodyTimers = new WeakMap();
    const TARGET_SECTION_KEY = "srsDirectTargetSection";

    const subpageMap = {
        psc: "psc.html",
        jsc: "jsc.html",
        ssc: "ssc.html"
    };

    function normalizeHashTarget(hashOrHref) {
        if (!hashOrHref) return "";
        const idx = hashOrHref.indexOf("#");
        const raw = idx >= 0 ? hashOrHref.slice(idx) : hashOrHref;
        if (raw === "#connect") return "#social";
        return raw.toLowerCase();
    }

    function setActiveNavLink(targetKey) {
        const normalizedTarget = normalizeHashTarget(targetKey);

        navLinks.forEach((link) => {
            const href = link.getAttribute("href") || "";
            const normalizedHref = normalizeHashTarget(href);
            const isMatch = Boolean(normalizedTarget) && normalizedHref === normalizedTarget;

            link.classList.toggle("is-active", isMatch);
            if (isMatch) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    function syncActiveNavFromScroll() {
        if (sections.length === 0 || navLinks.length === 0) return;

        const headerHeight = document.querySelector("header")?.offsetHeight || 58;
        const scrollMarker = window.scrollY + headerHeight + 120;

        let currentSection = sections[0];
        for (const sec of sections) {
            const top = sec.getBoundingClientRect().top + window.scrollY;
            if (top <= scrollMarker) {
                currentSection = sec;
            }
        }

        if (currentSection && currentSection.id) {
            setActiveNavLink(`#${currentSection.id}`);
        }
    }

    const subpageSection = document.querySelector(".subpage-section");
    if (subpageSection && animatedSections.length === 0) {
        setActiveNavLink("#academics");

        const heading = subpageSection.querySelector(".section-title");
        requestAnimationFrame(() => {
            if (heading) {
                heading.classList.add("is-visible");
            }
            setTimeout(() => {
                subpageSection.classList.add("cards-visible");
            }, 160);
        });
    }

    document.querySelectorAll(".back-to-academics-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            try {
                sessionStorage.setItem(TARGET_SECTION_KEY, "#academics");
            } catch (_) {}
            window.location.href = "index.html#academics";
        });
    });

    function setSectionEntrance(targetSection, active) {
        if (!targetSection) return;

        const heading = targetSection.querySelector(".section-title");
        const existingTimer = readyTimers.get(targetSection);
        if (existingTimer) {
            clearTimeout(existingTimer);
            readyTimers.delete(targetSection);
        }

        const existingAboutTimer = aboutBodyTimers.get(targetSection);
        if (existingAboutTimer) {
            clearTimeout(existingAboutTimer);
            aboutBodyTimers.delete(targetSection);
        }

        if (active) {
            targetSection.classList.remove("cards-ready");
            targetSection.classList.remove("about-body-ready");
            targetSection.classList.remove("is-visible");

            if (heading) {
                heading.classList.remove("is-visible");
            }
            targetSection.classList.remove("cards-visible");

            void targetSection.offsetWidth;

            requestAnimationFrame(() => {
                targetSection.classList.add("is-visible");
                if (heading) {
                    heading.classList.add("is-visible");
                }

                const aboutTimer = setTimeout(() => {
                    targetSection.classList.add("about-body-ready");
                }, 420);
                aboutBodyTimers.set(targetSection, aboutTimer);

                setTimeout(() => {
                    targetSection.classList.add("cards-visible");
                }, 160);
            });

            const timer = setTimeout(() => {
                if (targetSection.classList.contains("cards-visible")) {
                    targetSection.classList.add("cards-ready");
                }
            }, 1350);

            readyTimers.set(targetSection, timer);
        } else {
            targetSection.classList.remove("is-visible", "about-body-ready");
            if (heading) {
                heading.classList.remove("is-visible");
            }
            targetSection.classList.remove("cards-visible", "cards-ready");
        }
    }

    function showOnlySection(targetSection) {
        animatedSections.forEach((sec) => {
            setSectionEntrance(sec, sec === targetSection);
        });
    }

    let isManualScrolling = false;
    let scrollUnlockTimer = null;

    function jumpDirectlyToSection(targetSection) {
        if (!targetSection) return;

        isManualScrolling = true;
        clearTimeout(scrollUnlockTimer);

        if (targetSection.id) {
            setActiveNavLink(`#${targetSection.id}`);
        }

        animatedSections.forEach((sec) => {
            setSectionEntrance(sec, sec === targetSection);
        });

        const headerHeight = document.querySelector("header")?.offsetHeight || 58;
        const targetTop = targetSection.getBoundingClientRect().top + window.scrollY;

        window.scrollTo({
            top: Math.max(0, targetTop - headerHeight),
            behavior: "instant"
        });

        requestAnimationFrame(() => {
            showOnlySection(targetSection);
        });

        scrollUnlockTimer = setTimeout(() => {
            isManualScrolling = false;
            syncActiveNavFromScroll();
        }, 1450);
    }

    let directTargetSelector = null;
    try {
        directTargetSelector = sessionStorage.getItem(TARGET_SECTION_KEY);
        if (directTargetSelector) {
            sessionStorage.removeItem(TARGET_SECTION_KEY);
        }
    } catch (_) {}

    if (!directTargetSelector && window.location.hash) {
        directTargetSelector = window.location.hash;
    }

    if (directTargetSelector && animatedSections.length > 0) {
        const directEl = document.querySelector(directTargetSelector);
        if (directEl) {
            window.addEventListener("load", () => {
                jumpDirectlyToSection(directEl);
            });
            jumpDirectlyToSection(directEl);
        }
    } else if (animatedSections.length > 0) {
        syncActiveNavFromScroll();
    }

    function clearAllCardStates() {
        document.querySelectorAll(CARDS_SELECTOR).forEach((card) => {
            card.classList.remove("selected", "active-link");
        });
    }

    function getAcademicSubpage(card) {
        if (!card || !card.closest("#academics")) return null;

        const rawLabel = (card.querySelector(".card-label")?.textContent || "")
            .trim()
            .toLowerCase()
            .replace(/[^a-z]/g, "");

        const dataTarget = (card.dataset.target || card.dataset.page || "")
            .trim()
            .toLowerCase()
            .replace(/[^a-z]/g, "");

        const key = dataTarget || rawLabel;
        return subpageMap[key] || null;
    }

    function toggleCardState(card) {
        const subpageUrl = getAcademicSubpage(card);
        if (subpageUrl) {
            window.location.assign(subpageUrl);
            return;
        }

        const socialType = (card.dataset.social || "").toLowerCase();
        const activeClass = LINK_SOCIALS.has(socialType) ? "active-link" : "selected";
        const willActivate = !card.classList.contains(activeClass);

        clearAllCardStates();

        if (willActivate) {
            card.classList.add(activeClass);
        }
    }

    document.addEventListener("click", (e) => {
        const eduLink = e.target.closest(".about-edu-link");
        if (eduLink) {
            e.preventDefault();
            e.stopPropagation();

            const rawKey = (eduLink.dataset.targetCard || eduLink.textContent || "")
                .trim()
                .toLowerCase()
                .replace(/[^a-z]/g, "");

            const mappedSubpage = subpageMap[rawKey];
            if (mappedSubpage) {
                window.location.assign(mappedSubpage);
                return;
            }

            const eduCardMap = {
                psc: 0,
                jsc: 1,
                ssc: 2,
                hsc: 3,
                honours: 4,
                bschons: 4,
                certificates: 5,
                certificatesandachievements: 5
            };

            const cardIndex = eduCardMap[rawKey];
            const academicCards = document.querySelectorAll("#academics .image-card");
            const targetCard = cardIndex !== undefined ? academicCards[cardIndex] : null;
            const section = document.getElementById("academics");

            if (!section) return;

            scrollToSection(section);

            if (targetCard) {
                setTimeout(() => {
                    clearAllCardStates();
                    targetCard.classList.add("selected");
                }, 750);
            }
            return;
        }

        const anchorCard = e.target.closest("a.social-card");
        if (anchorCard) {
            clearAllCardStates();
            anchorCard.classList.add("active-link");
            return;
        }

        if (e.target.closest("a")) return;

        const clickedCard = e.target.closest(CARDS_SELECTOR);
        if (clickedCard) {
            e.preventDefault();
            e.stopPropagation();
            toggleCardState(clickedCard);
            return;
        }

        clearAllCardStates();
    });

    function scrollToSection(targetSection) {
        if (!targetSection) return;

        isManualScrolling = true;
        clearTimeout(scrollUnlockTimer);

        if (targetSection.id) {
            setActiveNavLink(`#${targetSection.id}`);
        }

        animatedSections.forEach((sec) => {
            if (sec !== targetSection) {
                setSectionEntrance(sec, false);
            }
        });

        const headerHeight = document.querySelector("header")?.offsetHeight || 58;
        const targetTop = targetSection.getBoundingClientRect().top + window.scrollY;

        window.scrollTo({
            top: Math.max(0, targetTop - headerHeight),
            behavior: "smooth"
        });

        setTimeout(() => {
            showOnlySection(targetSection);
        }, 450);

        scrollUnlockTimer = setTimeout(() => {
            isManualScrolling = false;
            syncActiveNavFromScroll();
        }, 1450);
    }

    if ("IntersectionObserver" in window && animatedSections.length > 0) {
        const sectionObserver = new IntersectionObserver(
            (entries) => {
                if (isManualScrolling) return;

                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setSectionEntrance(entry.target, true);
                    } else {
                        setSectionEntrance(entry.target, false);
                    }
                });

                syncActiveNavFromScroll();
            },
            {
                threshold: 0.3
            }
        );

        animatedSections.forEach((sec) => sectionObserver.observe(sec));
    } else if (animatedSections.length > 0) {
        animatedSections.forEach((sec) => {
            setSectionEntrance(sec, true);
        });
    }

    window.addEventListener("scroll", () => {
        if (!isManualScrolling && animatedSections.length > 0) {
            syncActiveNavFromScroll();
        }
    }, { passive: true });

    document.querySelectorAll('a[href^="#"]').forEach((link) => {
        if (link.classList.contains("about-edu-link")) return;

        link.addEventListener("click", (e) => {
            const href = link.getAttribute("href");
            if (!href || href === "#") return;

            const targetSection = document.querySelector(href);
            if (!targetSection) return;

            e.preventDefault();
            scrollToSection(targetSection);
        });
    });
})();