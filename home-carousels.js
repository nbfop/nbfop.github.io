// ==================================
// LESSON 9D.4 - AUTOMATIC HOME EVENTS
// ==================================

(async function () {

    const eventsTrack =
        document.getElementById("nb-events-track");

    const eventsStatus =
        document.getElementById("nb-events-status");


    if (!eventsTrack || !eventsStatus) {

        return;

    }


    // GET EXISTING CHURCH EVENT INFORMATION

   // IDENTIFY GOOGLE CALENDAR EVENT SECTIONS

const useGoogleCalendar = Boolean(
    document.getElementById("nb-events-track")
);


// CREATE GOOGLE CALENDAR EVENT DATA

let eventData = [];

// LOAD GOOGLE CALENDAR EVENTS

if (useGoogleCalendar) {

    try {

        eventData =
            await window.NBFOPCalendar.loadUpcoming();

    } catch (error) {

        console.error(
            "Unable to load Google Calendar events:",
            error
        );

        const loadingStatus =
            document.getElementById("nb-events-status");

        if (loadingStatus) {

            loadingStatus.textContent =
                "Unable to load upcoming events. Please try again later.";

        }

        return;

    }

}


    if (!Array.isArray(eventData)) {

        eventsStatus.textContent =
            "Upcoming events are available on our Events page.";

        return;

    }


    // GET TODAY'S DATE IN GEORGIA

    const dateParts =
        new Intl.DateTimeFormat("en-US", {

            timeZone: "America/New_York",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"

        }).formatToParts(new Date());


    function getDatePart(type) {

        return dateParts.find(function (part) {

            return part.type === type;

        }).value;

    }


    const today =

        getDatePart("year") + "-" +

        getDatePart("month") + "-" +

        getDatePart("day");


    // CHECK FOR A VALID DATE FORMAT

    function isISODate(value) {

        return typeof value === "string" &&

            /^\d{4}-\d{2}-\d{2}$/.test(value);

    }


    // FILTER AND SORT UPCOMING EVENTS

    const upcomingEvents = eventData

        .map(function (event) {

            const start =
                event.startDate || event.date;

            const end =
                event.endDate || start;

            return {

                event: event,
                start: start,
                end: end

            };

        })

        .filter(function (item) {

            return isISODate(item.start) &&

                isISODate(item.end) &&

                item.end >= item.start &&

                item.end >= today;

        })

        .sort(function (a, b) {

            return a.start.localeCompare(b.start);

        })

        




// ==================================
// AUTOMATIC MONTHLY EVENT FILTER
// ==================================

const currentMonth = today.slice(0, 7);


// CHECK IF THIS MONTH HAS UPCOMING EVENTS

const hasCurrentMonthEvents =
    upcomingEvents.some(function (item) {

        return item.start.slice(0, 7) <= currentMonth &&

            item.end.slice(0, 7) >= currentMonth;

    });


// CHOOSE THE MONTH TO DISPLAY

const displayMonth = hasCurrentMonthEvents

    ? currentMonth

    : upcomingEvents.length > 0

        ? upcomingEvents[0].start.slice(0, 7)

        : currentMonth;


// CHOOSE EVENTS BASED ON THE PAGE

const displayedEvents =

    eventsTrack.dataset.nbView === "month"

        ? upcomingEvents.filter(function (item) {

            return item.start.slice(0, 7) <= displayMonth &&

                item.end.slice(0, 7) >= displayMonth;

        })

        : upcomingEvents.slice(0, 8);

    

// ==================================
// AUTOMATIC MONTHLY EVENT HEADING
// ==================================

const monthHeading =
    document.getElementById("nb-events-month");


if (
    monthHeading &&
    eventsTrack.dataset.nbView === "month"
) {

    const monthDate =
        new Date(displayMonth + "-01T12:00:00Z");


    const formattedMonth =
        new Intl.DateTimeFormat("en-US", {

            month: "long",

            year: "numeric",

            timeZone: "UTC"

        }).format(monthDate);


    monthHeading.textContent =
        formattedMonth + " Events";

}
    // DISPLAY MESSAGE IF THERE ARE NO EVENTS

    if (displayedEvents.length === 0) {

        eventsStatus.textContent =
            "Check back soon for upcoming church events.";

        return;

    }


    eventsStatus.hidden = true;


    // CREATE A CARD FOR EVERY UPCOMING EVENT

    displayedEvents.forEach(function (item) {

        const event = item.event;


        // CREATE CARD

        const card = document.createElement("article");

        card.className = "nb-carousel-card nb-event-card";


        // CREATE FLYER CONTAINER

        const flyer =
            document.createElement("div");

        flyer.className =
            "nb-carousel-image";


        // DISPLAY EVENT IMAGE

        if (useGoogleCalendar && event.flyer) {

    // DISPLAY GOOGLE DRIVE FLYER

    window.NBFOPCalendar.renderFlyer(
        flyer,
        event
    );

} else if (useGoogleCalendar) {

    // HIDE FLYER CONTAINER WHEN NO FLYER EXISTS
flyer.style.display = "none";

} else if (event.image) {

            const image =
                document.createElement("img");

            image.src = event.image;

            image.alt =
                event.imageAlt ||
                "Flyer for " + (event.name || event.title || "Church Event");

            image.loading = "lazy";

            image.addEventListener("error", function () {

                
                flyer.replaceChildren();
flyer.style.display = "none";

            });

            flyer.appendChild(image);

        } else {

            flyer.replaceChildren();
flyer.style.display = "none";

        }


        // CREATE CARD CONTENT

        const content =
            document.createElement("div");

        content.className =
            "nb-carousel-card-content";


        // DISPLAY EVENT DATE

        const date =
            document.createElement("p");

        date.className = "nb-event-date";


        date.textContent =
            new Intl.DateTimeFormat("en-US", {

                timeZone: "UTC",
                month: "long",
                day: "numeric",
                year: "numeric"

            }).format(

                new Date(item.start + "T12:00:00Z")

            );


        // DISPLAY EVENT TITLE

        const title =
            document.createElement("h3");

        title.textContent =
    event.name || event.title || "Church Event";


        content.appendChild(date);

        content.appendChild(title);


        // DISPLAY EVENT TIME

        if (event.time) {

            const time =
                document.createElement("p");

            time.textContent =
                "Time: " + event.time;

            content.appendChild(time);

        }


        // DISPLAY EVENT LOCATION

        if (event.location) {

            const location =
                document.createElement("p");

            location.textContent =
                "Location: " + event.location;

            content.appendChild(location);

        }

// DISPLAY EVENT DESCRIPTION

if (event.description) {

    const description =
        document.createElement("p");

    description.className =
        "nb-event-description";

    description.textContent =
        event.description;

    content.appendChild(description);

}


// DISPLAY EVENT PRICE

if (event.price !== undefined &&
    event.price !== null &&
    event.price !== "") {

    const price =
        document.createElement("p");

    price.className = "nb-event-price";

    price.textContent =
        "Price: " + event.price;

    content.appendChild(price);

}


// DISPLAY HOSTING MINISTRY

if (event.ministry) {

    const ministry =
        document.createElement("p");

    ministry.className =
        "nb-event-ministry";

    ministry.textContent =
        "Hosted by: " + event.ministry;

    content.appendChild(ministry);

}
        // PUT THE CARD TOGETHER

        card.appendChild(flyer);

        card.appendChild(content);

        eventsTrack.appendChild(card);

    });

})();
// ==================================
// INTERACTIVE CAROUSEL NAVIGATION
// ==================================

(function () {

    const carousels =
        document.querySelectorAll("[data-nb-carousel]");


    carousels.forEach(function (carousel) {

        const track =
            carousel.querySelector("[data-nb-track]");


        const previousButton =
            carousel.querySelector("[data-nb-prev]");


        const nextButton =
            carousel.querySelector("[data-nb-next]");


        if (!track || !previousButton || !nextButton) {

            return;

        }


        // CHECK REDUCED MOTION

        const motionPreference =
            window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            );


        // MOVE ONE CARD AT A TIME

        function moveCarousel(direction) {

            const firstCard =
                track.querySelector(".nb-carousel-card");


            if (!firstCard) {

                return;

            }


            const cardWidth =
                firstCard.getBoundingClientRect().width;


            const gap =

                parseFloat(

                    getComputedStyle(track).columnGap

                ) || 0;


            const movement =
                cardWidth + gap;


            track.scrollBy({

                left: movement * direction,

                behavior: motionPreference.matches
                    ? "auto"
                    : "smooth"

            });

        }


        // PREVIOUS BUTTON

        previousButton.addEventListener("click", function () {

            moveCarousel(-1);

        });


        // NEXT BUTTON

        nextButton.addEventListener("click", function () {

            moveCarousel(1);

        });


        // UPDATE BUTTON AVAILABILITY

        function updateButtons() {

            const maxScroll =

                track.scrollWidth -

                track.clientWidth;


            previousButton.disabled =

                track.scrollLeft <= 2;


            nextButton.disabled =

                track.scrollLeft >= maxScroll - 2;

        }


        // UPDATE WHILE SCROLLING

        track.addEventListener(

            "scroll",

            updateButtons,

            { passive: true }

        );


        // UPDATE WHEN SCREEN SIZE CHANGES

        window.addEventListener(

            "resize",

            updateButtons

        );


        // KEYBOARD NAVIGATION

        track.addEventListener("keydown", function (event) {

            if (event.target !== track) {

                return;

            }


            if (event.key === "ArrowRight") {

                event.preventDefault();

                moveCarousel(1);

            }


            if (event.key === "ArrowLeft") {

                event.preventDefault();

                moveCarousel(-1);

            }

        });

// UPDATE ARROWS WHEN GOOGLE EVENTS LOAD

const eventCardObserver = new MutationObserver(
    function () {

        requestAnimationFrame(function () {

            updateButtons();

        });

    }
);

eventCardObserver.observe(track, {
    childList: true
});
        updateButtons();

    });

})();