
// NBFOP MOBILE NAVIGATION

const menuToggle = document.querySelector(".menu-toggle");

const navLinks = document.querySelector(".nav-links");

if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", function () {

        navLinks.classList.toggle("show");

        const isOpen = navLinks.classList.contains("show");

        menuToggle.setAttribute("aria-expanded", isOpen);

        menuToggle.textContent = isOpen ? "✕" : "☰";

    });

}

// BACK TO TOP BUTTON

const backToTop = document.getElementById("backToTop");

if (backToTop) {

    window.addEventListener("scroll", function () {

        if (window.scrollY > 300) {

            backToTop.style.display = "block";

        } else {

            backToTop.style.display = "none";

        }

    });

    backToTop.addEventListener("click", function () {

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });

}
// AUTOMATIC COPYRIGHT YEAR

const copyrightYear = document.getElementById("year");

if (copyrightYear) {

    copyrightYear.textContent = new Date().getFullYear();

}
// ==============================
// SCROLL REVEAL ANIMATIONS
// ==============================

(function () {

    // Check whether animations are supported

    if (!("IntersectionObserver" in window)) {
        return;
    }

    // Respect reduced-motion preferences

    if (window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches) {
        return;
    }

    // Find elements that should animate

    const revealElements =
        document.querySelectorAll(
            ".reveal-on-scroll"
        );

    // Detect when an element becomes visible

    const revealObserver =
        new IntersectionObserver(
            function (entries) {

                entries.forEach(function (entry) {

                    if (entry.isIntersecting) {

                        entry.target.classList.add(
                            "is-revealing"
                        );

                        revealObserver.unobserve(
                            entry.target
                        );

                    }

                });

            },
            {
                threshold: 0.15
            }
        );

    // Observe each selected element

    revealElements.forEach(function (element) {

        revealObserver.observe(element);

    });

})();
// ==================================
// LESSON 9D.1 - SCROLLING HEADER
// ==================================

(function () {

    const modernHeader =
        document.getElementById("shared-header");

    if (!modernHeader) {

        return;

    }


    function updateHeader() {

        if (window.scrollY > 50) {

            modernHeader.classList.add("is-scrolled");

        } else {

            modernHeader.classList.remove("is-scrolled");

        }

    }


    window.addEventListener("scroll", updateHeader, {
        passive: true
    });


    updateHeader();

})();
// ==================================
// LESSON 9D.2 - CINEMATIC HERO VIDEO
// ==================================

(function () {

    const hero =
        document.getElementById("homepage-hero");

    const video =
        document.getElementById("hero-video");

    const videoToggle =
        document.getElementById("hero-video-toggle");


    // ONLY RUN ON THE HOMEPAGE

    if (!hero || !video || !videoToggle) {

        return;

    }


    const reducedMotion =
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );


    // MAKE SURE THE VIDEO IS MUTED

    video.muted = true;


    // UPDATE PLAY AND PAUSE BUTTON

    function updateVideoButton() {

        videoToggle.textContent = video.paused

            ? "Play background video"

            : "Pause background video";

    }


    // ATTEMPT TO PLAY VIDEO

    function playHeroVideo() {

        video.play().catch(function () {

            updateVideoButton();

        });

    }


    // SHOW VIDEO WHEN IT STARTS PLAYING

    video.addEventListener("playing", function () {

        hero.classList.add("video-ready");

        updateVideoButton();

    });


    video.addEventListener("pause", updateVideoButton);


    // FALL BACK TO PHOTOGRAPH IF VIDEO FAILS

    video.addEventListener("error", function () {

        hero.classList.remove("video-ready");

        videoToggle.hidden = true;

    });


    // CONNECT THE PLAY AND PAUSE BUTTON

    videoToggle.addEventListener("click", function () {

        if (video.paused) {

            playHeroVideo();

        } else {

            video.pause();

        }

    });


    // RESPECT REDUCED MOTION PREFERENCE

    function configureHeroVideo() {

        if (reducedMotion.matches) {

            video.pause();

            hero.classList.remove("video-ready");

            videoToggle.hidden = true;

        } else if (!video.error) {

            videoToggle.hidden = false;

            playHeroVideo();

        }

    }


    reducedMotion.addEventListener(
        "change",
        configureHeroVideo
    );


    configureHeroVideo();

})();
// ==================================
// LESSON 9D.3 - ADVANCED SCROLL
// AND PARALLAX EFFECTS
// ==================================

(function () {

    // ONLY ACTIVATE ON THE HOMEPAGE

    if (!document.body.classList.contains("home-page")) {

        return;

    }


    // CHECK ACCESSIBILITY PREFERENCES

    const motionPreference =
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );


    // FIND ALL SCROLL REVEAL ELEMENTS

    const revealElements =
        document.querySelectorAll("[data-nb-reveal]");


    // CREATE SCROLL REVEAL OBSERVER

    if (
        !motionPreference.matches &&
        "IntersectionObserver" in window
    ) {

        const revealObserver =
            new IntersectionObserver(function (entries) {

                entries.forEach(function (entry) {

                    if (entry.isIntersecting) {

                        entry.target.classList.add(
                            "nb-revealed"
                        );

                        revealObserver.unobserve(
                            entry.target
                        );

                    }

                });

            }, {

                threshold: 0.12

            });


        revealElements.forEach(function (element) {

            revealObserver.observe(element);

        });

    }


    // FIND PARALLAX SECTIONS

    const parallaxSections =
        document.querySelectorAll(".nb-parallax");


    // DISABLE PARALLAX ON SMALL SCREENS

    const mobileScreen =
        window.matchMedia("(max-width: 768px)");


    let framePending = false;


    // UPDATE PARALLAX POSITION

    function updateParallax() {

        framePending = false;


        parallaxSections.forEach(function (section) {

            if (
                motionPreference.matches ||
                mobileScreen.matches
            ) {

                section.style.setProperty(
                    "--nb-parallax-y",
                    "0px"
                );

                return;

            }


            const rect =
                section.getBoundingClientRect();

            const viewportHeight =
                window.innerHeight;


            // SKIP SECTIONS OUTSIDE THE SCREEN

            if (
                rect.bottom < 0 ||
                rect.top > viewportHeight
            ) {

                return;

            }


            const sectionCenter =
                rect.top + rect.height / 2;

            const viewportCenter =
                viewportHeight / 2;


            const progress =

                (viewportCenter - sectionCenter) /

                (viewportCenter + rect.height / 2);


            const limitedProgress =
                Math.max(-1, Math.min(1, progress));


            const movement =
                limitedProgress * 48;


            section.style.setProperty(

                "--nb-parallax-y",

                movement + "px"

            );

        });

    }


    // REQUEST ONE UPDATE PER SCREEN FRAME

    function requestParallaxUpdate() {

        if (!framePending) {

            framePending = true;

            window.requestAnimationFrame(
                updateParallax
            );

        }

    }


    // LISTEN FOR SCROLLING AND RESIZING

    if (parallaxSections.length > 0) {

        window.addEventListener(

            "scroll",

            requestParallaxUpdate,

            { passive: true }

        );


        window.addEventListener(

            "resize",

            requestParallaxUpdate

        );


        motionPreference.addEventListener(

            "change",

            requestParallaxUpdate

        );


        requestParallaxUpdate();

    }

})();