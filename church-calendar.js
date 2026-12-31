(function () {

    const calendar =
        document.getElementById("nb-church-calendar");

    if (!calendar) return;


    const api = window.NBFOPCalendar;

    const grid = document.getElementById("nb-calendar-grid");

    const heading = document.getElementById("nb-calendar-month");

    const details = document.getElementById("nb-calendar-details");


    let selectedDate = api.today();

    let cursor = new Date(selectedDate + "T12:00:00Z");

    let year = cursor.getUTCFullYear();

    let month = cursor.getUTCMonth();

    let events = [];

    let requestNumber = 0;


    // CREATE A TEXT ELEMENT

    function addText(parent, tag, text) {

        const element = document.createElement(tag);

        element.textContent = text;

        parent.appendChild(element);

        return element;

    }


    // DISPLAY THE EVENTS ON A SELECTED DATE

    function showDetails() {

        details.replaceChildren();

        addText(details, "h3", api.formatDate(selectedDate));


        const selectedEvents = events.filter(event =>

            event.startDate <= selectedDate &&

            event.endDate >= selectedDate

        );


        if (!selectedEvents.length) {

            addText(

                details,

                "p",

                "No church events are scheduled for this date."

            );

        }


        selectedEvents.forEach(event => {

    // CREATE EVENT CARD

    const card = document.createElement("article");

    card.className = "nb-calendar-event-card";


    // CREATE EVENT HEADER

    const header = document.createElement("div");

    header.className = "nb-event-detail-header";

    const formattedDate = new Intl.DateTimeFormat(
        "en-US",
        {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
            timeZone: "UTC"
        }
    ).format(new Date(selectedDate + "T12:00:00Z"));


    const date = addText(
        header,
        "p",
        formattedDate
    );

    date.className = "nb-event-detail-date";


    const title = addText(
        header,
        "h3",
        event.name || event.title || "Church Event"
    );

    title.className = "nb-event-detail-title";

    card.appendChild(header);


    // CREATE EVENT CARD BODY

    const body = document.createElement("div");

    body.className = "nb-event-detail-body";


    // CREATE FLYER SECTION

    const flyer = document.createElement("div");

    flyer.className = "nb-event-detail-flyer";

    body.appendChild(flyer);


    // DISPLAY GOOGLE DRIVE FLYER

if (event.flyer) {

    api.renderFlyer(flyer, event);

} else {

    flyer.style.display = "none";

}

    // CREATE EVENT INFORMATION

    const info = document.createElement("div");

    info.className = "nb-event-detail-info";


    // EVENT TIME

    if (event.time) {

        addText(info, "p", "Time: " + event.time);

    }


    // EVENT LOCATION

    if (event.location) {

        addText(info, "p", "Location: " + event.location);

    }


    // EVENT DESCRIPTION

    if (event.description) {

        addText(info, "p", event.description);

    }


    // EVENT PRICE

    if (event.price) {

        const price = addText(
            info,
            "p",
            "Price: " + event.price
        );

        price.className = "nb-event-detail-price";

    }


    // HOSTING MINISTRY

    if (event.ministry) {

        addText(
            info,
            "p",
            "Hosted by: " + event.ministry
        );

    }


    // VIEW FULL FLYER BUTTON

    if (event.flyer && event.flyer.link) {

        const link = addText(
            info,
            "a",
            "View Full Flyer"
        );

        link.className = "nb-event-detail-button";

        link.href = event.flyer.link;

        link.target = "_blank";

        link.rel = "noopener noreferrer";

    }


    // PUT THE CARD TOGETHER

    body.appendChild(info);

    card.appendChild(body);

    details.appendChild(card);

});


        grid.querySelectorAll("button[data-date]")
            .forEach(button => {

                const selected =
                    button.dataset.date === selectedDate;

                button.classList.toggle("is-selected", selected);

                button.setAttribute("aria-pressed", selected);

            });

    }


    // DRAW THE CURRENT MONTH

    async function drawCalendar() {

        const request = ++requestNumber;

        const first = new Date(Date.UTC(year, month, 1));

        const firstWeekday = first.getUTCDay();

        const days = new Date(
            Date.UTC(year, month + 1, 0)
        ).getUTCDate();


        heading.textContent =
            first.toLocaleDateString("en-US", {

                month: "long",
                year: "numeric",
                timeZone: "UTC"

            });


        grid.replaceChildren();

        details.textContent = "Loading events...";


        try {

            const result = await api.loadMonth(year, month);

            if (request !== requestNumber) return;

            events = result;

        } catch (error) {

            if (request !== requestNumber) return;

            details.textContent =

                "Calendar unavailable. Please try again later.";

            console.error(error);

            return;

        }


        for (let blank = 0; blank < firstWeekday; blank++) {

            const space = document.createElement("div");

            space.setAttribute("aria-hidden", "true");

            grid.appendChild(space);

        }


        for (let day = 1; day <= days; day++) {

            const date = new Date(Date.UTC(year, month, day))
                .toISOString().slice(0, 10);


            const count = events.filter(event =>

                event.startDate <= date &&
                event.endDate >= date

            ).length;


            const button = document.createElement("button");

            button.type = "button";

            button.className = "nb-calendar-day";

            button.dataset.date = date;


            addText(button, "span", day);


            if (count > 0) {

                button.classList.add("has-events");

                addText(

                    button,

                    "small",

                    count + (count === 1 ? " event" : " events")

                );

            }


            button.setAttribute(

                "aria-label",

                api.formatDate(date) + ", " + count + " events"

            );


            button.addEventListener("click", function () {

                selectedDate = date;

                showDetails();

            });


            grid.appendChild(button);

        }


        showDetails();

    }


    // PREVIOUS AND NEXT MONTHS

    function moveMonth(direction) {

        cursor = new Date(Date.UTC(year, month + direction, 1));

        year = cursor.getUTCFullYear();

        month = cursor.getUTCMonth();

        selectedDate = cursor.toISOString().slice(0, 10);

        drawCalendar();

    }


    document.getElementById("nb-calendar-prev")
        .addEventListener("click", () => moveMonth(-1));


    document.getElementById("nb-calendar-next")
        .addEventListener("click", () => moveMonth(1));


    document.getElementById("nb-calendar-today")
        .addEventListener("click", function () {

            selectedDate = api.today();

            cursor = new Date(selectedDate + "T12:00:00Z");

            year = cursor.getUTCFullYear();

            month = cursor.getUTCMonth();

            drawCalendar();

        });


    drawCalendar();

})();