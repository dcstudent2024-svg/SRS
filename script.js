document.addEventListener("DOMContentLoaded", () => {
    // ১. কার্ডে ক্লিক করলে 'NOT FOUND' টগল করা
    const cards = document.querySelectorAll(".image-card, .social-card");

    cards.forEach((card) => {
        card.addEventListener("click", () => {
            cards.forEach((otherCard) => {
                if (otherCard !== card) {
                    otherCard.classList.remove("selected");
                }
            });
            card.classList.toggle("selected");
        });
    });

    // ২. যতবার সেকশনে যাবে, ততবার অ্যানিমেশন রিসেট হয়ে নতুন করে চলবে
    const sections = document.querySelectorAll("#about, #academics, #others, #social");

    sections.forEach((sec) => {
        sec.classList.add("repeat-slide-section");
    });

    function playRepeatAnimation(sec) {
        if (!sec || !sec.classList.contains("repeat-slide-section")) return;

        sec.classList.remove("is-animating");
        void sec.offsetWidth; // অ্যানিমেশন রিসেট করার জন্য রিফ্লো
        requestAnimationFrame(() => {
            sec.classList.add("is-animating");
        });
    }

    function resetSectionAnimation(sec) {
        if (!sec || !sec.classList.contains("repeat-slide-section")) return;
        sec.classList.remove("is-animating");
    }

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    playRepeatAnimation(entry.target);
                } else {
                    // সেকশন স্ক্রিন থেকে বেরিয়ে গেলে রিসেট হবে, যাতে পরের বার গেলে আবার চলে
                    resetSectionAnimation(entry.target);
                }
            });
        },
        {
            threshold: 0.12,
        }
    );

    sections.forEach((sec) => observer.observe(sec));

    // ৩. ন্যাভবার বা বাটনে ক্লিক করলে স্মুথ স্ক্রল + ওই সেকশনের অ্যানিমেশন চালু
    const navLinks = document.querySelectorAll('a[href^="#"]');

    navLinks.forEach((link) => {
        link.addEventListener("click", (e) => {
            const targetId = link.getAttribute("href");
            if (!targetId || targetId === "#") return;

            const targetEl = document.querySelector(targetId);
            if (!targetEl) return;

            e.preventDefault();

            targetEl.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });

            if (targetEl.classList.contains("repeat-slide-section")) {
                resetSectionAnimation(targetEl);
                setTimeout(() => {
                    playRepeatAnimation(targetEl);
                }, 240);
            }
        });
    });
});