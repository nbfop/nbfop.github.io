
// NBFOP SHARED HEADER AND FOOTER

(function () {

    // HEADER AND NAVIGATION

    const headerHTML = `

 <header class="site-header">

    <div class="header-inner">

        <!-- CHURCH LOGO -->

        <a href="index.html"
           class="header-brand"
           aria-label="New Birth Fellowship of Praise Home">

            <img src="images/White.png"
                 alt="New Birth Fellowship of Praise Logo"
                 class="church-logo">

        </a>

        <!-- MAIN NAVIGATION -->

        <nav class="navbar"
             aria-label="Main navigation">

            <!-- MOBILE MENU BUTTON -->

            <button class="menu-toggle"
                    type="button"
                    aria-label="Toggle navigation menu"
                    aria-expanded="false"
                    aria-controls="nav-links">

                &#9776;

            </button>

            <!-- NAVIGATION LINKS -->

            <div class="nav-links" id="nav-links">

                <a href="index.html">Home</a>

                <a href="about.html">About Us</a>

                <a href="ministries.html">Ministries</a>

                <a href="events.html">Events</a>

                <a href="watch.html">Watch Live</a>

                <a href="give.html">Give</a>

                <a href="contact.html">Contact</a>

            </div>

        </nav>

        <!-- PLAN YOUR VISIT BUTTON -->

        <a href="plan-your-visit.html"
           class="header-visit">

            Plan Your Visit

        </a>

    </div>

</header>

    `;


    // FOOTER

    const footerHTML = `

        <footer>

            <h2>New Birth Fellowship of Praise, Inc.</h2>
            <a href="apostle.html"
   class="nb-footer-leadership-link">

    <span class="nb-footer-leadership-names">
        Apostle Dr. Beatrice Small and Elder Allan Small, Jr.
    </span>

    <span class="nb-footer-leadership-title">
        Senior Leaders
    </span>

</a>
            <p>
                Christ Centered.
                Divinely Motivated.
                Scripturally Supported.
            </p>

            <p>
                1315 Lyndon Avenue<br>
                Griffin, Georgia 30223
            </p>

            <p>770-412-6767</p>

            <div class="footer-socials">

                <a href="https://www.facebook.com/371110906718601"
                   target="_blank"
                   rel="noopener noreferrer"
                   aria-label="Facebook">

                    <svg viewBox="0 0 24 24"
                         aria-hidden="true">

                        <path fill="currentColor"
                              d="M14 8h3V4h-3c-4 0-6 2-6 6v2H5v4h3v8h4v-8h4l1-4h-5v-2c0-1 1-2 2-2z"/>

                    </svg>

                </a>


                <a href="https://www.youtube.com/@newbirthfellowshipofpraise2164"
                   target="_blank"
                   rel="noopener noreferrer"
                   aria-label="YouTube">

                    <svg viewBox="0 0 24 24"
                         aria-hidden="true">

                        <rect x="1" y="4" width="22"
                              height="16" rx="4"
                              fill="currentColor"/>

                        <path d="M10 8l6 4-6 4z"
                              fill="#351923"/>

                    </svg>

                </a>


                <a href="https://www.instagram.com/nbfopmedia/"
                   target="_blank"
                   rel="noopener noreferrer"
                   aria-label="Instagram">

                    <svg viewBox="0 0 24 24"
                         fill="none"
                         stroke="currentColor"
                         stroke-width="2"
                         aria-hidden="true">

                        <rect x="3" y="3" width="18"
                              height="18" rx="5"/>

                        <circle cx="12" cy="12" r="4"/>

                        <circle cx="17.5" cy="6.5" r="1"
                                fill="currentColor"/>

                    </svg>

                </a>
                <a href="https://www.tiktok.com/@nbfopmedia"
   target="_blank"
   rel="noopener noreferrer"
   aria-label="Follow NBFOP on TikTok"
   title="TikTok">

    <svg xmlns="http://www.w3.org/2000/svg"
         viewBox="0 0 24 24"
         fill="currentColor"
         aria-hidden="true">

        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.9 2.9 0 1 1-2.9-2.9c.28 0 .55.04.81.12V9.37a6.34 6.34 0 1 0 5.54 6.3V8.74a8.2 8.2 0 0 0 4.78 1.53V6.82c-.34 0-.68-.04-1.01-.13z"/>

    </svg>

</a>
            </div>

            <p class="copyright">

                &copy; <span id="year"></span>
                New Birth Fellowship of Praise, Inc.
                All Rights Reserved.

            </p>

        </footer>

    `;


    // DISPLAY THE SHARED HEADER AND FOOTER

    const header =
        document.getElementById("shared-header");

    const footer =
        document.getElementById("shared-footer");

    if (header) {

        header.innerHTML = headerHTML;

    }

    if (footer) {

        footer.innerHTML = footerHTML;

    }


    // Skip navigation for keyboard users.
    const main = document.querySelector("main");
    if (main && header) {
        main.id = main.id || "nb-main-content";
        main.tabIndex = -1;
        const skip = document.createElement("a");
        skip.className = "nb-skip-link";
        skip.href = "#" + main.id;
        skip.textContent = "Skip to main content";
        header.prepend(skip);
        skip.addEventListener("click", () => main.focus());
    }

    // HIGHLIGHT THE CURRENT NAVIGATION LINK

    const currentPage =
        window.location.pathname.split("/").pop()
        || "index.html";

    const navLinks =
        document.querySelectorAll("#shared-header .nav-links a");

    navLinks.forEach(function (link) {

        if (link.getAttribute("href") === currentPage) {

            link.classList.add("active");

            link.setAttribute("aria-current", "page");

        }

    });

})();
