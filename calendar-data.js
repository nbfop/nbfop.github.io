(function () {

    // NBFOP GOOGLE CALENDAR CONFIGURATION

    const API_KEY = "AIzaSyDdE-aehKnbbV2ZpziI5paLW91REMlG-Us"; // Restore a dedicated, restricted browser key locally before publishing.

    const CALENDAR_ID = "cfb7a7ead0d1c223a16bbc7f03af3596ca3c3ea06220f6f3909354b8c52928d9@group.calendar.google.com";

    const TIME_ZONE = "America/New_York";


    // GET A DATE IN GEORGIA

    function dateKey(date = new Date()) {

        const parts = new Intl.DateTimeFormat("en-US", {

            timeZone: TIME_ZONE,
            year: "numeric",
            month: "2-digit",
            day: "2-digit"

        }).formatToParts(date);

        const get = type =>
            parts.find(part => part.type === type).value;

        return `${get("year")}-${get("month")}-${get("day")}`;

    }


    // ADD OR SUBTRACT CALENDAR DAYS

    function shiftDate(value, days) {

        const date = new Date(value + "T12:00:00Z");

        date.setUTCDate(date.getUTCDate() + days);

        return date.toISOString().slice(0, 10);

    }


    // FORMAT EVENT DATES

    function formatDate(value) {

        return new Intl.DateTimeFormat("en-US", {

            timeZone: "UTC",
            month: "long",
            day: "numeric",
            year: "numeric"

        }).format(new Date(value + "T12:00:00Z"));

    }


    // READ GOOGLE DRIVE SHARING LINKS

    function readDriveLink(value) {

        try {

            const url = new URL(value);

            if (
                url.protocol !== "https:" ||
                url.hostname !== "drive.google.com"
            ) {

                return null;

            }

            const match =
                url.pathname.match(/\/file\/d\/([^/]+)/);

            const id =
                match ? match[1] : url.searchParams.get("id");

            if (!id || !/^[\w-]+$/.test(id)) {

                return null;

            }

            return {

                id: id,

                resourceKey:
                    url.searchParams.get("resourcekey"),

                link: url.href

            };

        } catch {

            return null;

        }

    }


    // READ EVENT DESCRIPTION FIELDS

    function readDescription(value) {

        const template = document.createElement("template");

        template.innerHTML = value || "";

        template.content.querySelectorAll("script, style")
            .forEach(element => element.remove());

        template.content.querySelectorAll("a[href]")
            .forEach(link => {

                link.replaceWith(
                    link.getAttribute("href")
                );

            });

        template.content.querySelectorAll("br")
            .forEach(element => element.replaceWith("\n"));

        template.content.querySelectorAll("p, div, li")
            .forEach(element => element.append("\n"));

        const lines = template.content.textContent
            .split("\n")
            .map(line => line.trim());


        function field(label) {

            const line = lines.find(text =>

                text.toLowerCase().startsWith(label + ":")

            );

            return line
                ? line.slice(label.length + 1).trim()
                : "";

        }


        return {

            price: field("price"),

            ministry: field("hosted by"),

            time: field("time"),

            flyer: readDriveLink(field("flyer")),

            description: lines.filter(line =>

                !/^(price|hosted by|time|flyer):/i.test(line)

            ).join("\n").trim()

        };

    }


    // CONVERT GOOGLE EVENTS TO NBFOP EVENT FORMAT

    function normalizeEvent(event) {

        const details = readDescription(event.description);

        const allDay = Boolean(event.start.date);


        const startDate = allDay

            ? event.start.date

            : dateKey(new Date(event.start.dateTime));


        const endDate = event.end.date

            ? shiftDate(event.end.date, -1)

            : dateKey(

                new Date(

                    new Date(event.end.dateTime).getTime() - 1

                )

            );


        const attachment = (event.attachments || [])
            .find(file =>

                /^image\/(jpeg|png|webp)$/.test(
                    file.mimeType || ""
                )

            );


        const time = allDay

            ? details.time || "All day"

            : new Intl.DateTimeFormat("en-US", {

                timeZone: TIME_ZONE,
                hour: "numeric",
                minute: "2-digit"

            }).format(new Date(event.start.dateTime));


        return {

            name: event.summary || "Church Event",

            date: startDate,

            startDate: startDate,

            endDate:
                endDate >= startDate ? endDate : startDate,

            time: time,

            location: event.location || "",

            description: details.description,

            price: details.price,

            ministry: details.ministry,

            flyer: details.flyer ||

                readDriveLink(attachment?.fileUrl)

        };

    }


    // CONNECT TO GOOGLE CALENDAR

    async function fetchEvents(from, to) {

        if (API_KEY === "REDACTED_CALENDAR_API_KEY") {
            throw new Error("Restore the restricted calendar API key in calendar-data.js.");
        }

        const result = [];

        let pageToken = "";


        do {

            const url = new URL(

                "https://www.googleapis.com/calendar/v3/calendars/" +

                encodeURIComponent(CALENDAR_ID) +

                "/events"

            );


            url.searchParams.set("key", API_KEY);

            url.searchParams.set("singleEvents", "true");

            url.searchParams.set("showDeleted", "false");

            url.searchParams.set("orderBy", "startTime");

            url.searchParams.set("timeZone", TIME_ZONE);

            url.searchParams.set("maxResults", "2500");

            url.searchParams.set(

                "timeMin",

                shiftDate(from, -1) + "T00:00:00Z"

            );

            url.searchParams.set(

                "timeMax",

                shiftDate(to, 1) + "T00:00:00Z"

            );

            url.searchParams.set(

                "fields",

                "nextPageToken,items(summary,status,start,end,location,description,attachments(fileUrl,mimeType))"

            );


            if (pageToken) {

                url.searchParams.set("pageToken", pageToken);

            }


            const response = await fetch(url);

            if (!response.ok) {

                throw new Error(

                    "Calendar connection failed: " +
                    response.status

                );

            }


            const data = await response.json();

            result.push(...(data.items || []));

            pageToken = data.nextPageToken || "";


        } while (pageToken);


        return result

            .filter(event =>

                event.start &&
                event.end &&
                event.status !== "cancelled"

            )

            .map(normalizeEvent)

            .filter(event =>

                event.endDate >= from &&
                event.startDate < to

            );

    }


    // RETRIEVE CURRENT AND FUTURE EVENTS

    async function loadUpcoming() {

        const today = dateKey();

        const end = new Date(today + "T12:00:00Z");

        end.setUTCFullYear(end.getUTCFullYear() + 1);

        return fetchEvents(

            today,

            end.toISOString().slice(0, 10)

        );

    }


    // RETRIEVE THE EVENTS FOR A SELECTED MONTH

    async function loadMonth(year, month) {

        const from = new Date(Date.UTC(year, month, 1))
            .toISOString().slice(0, 10);

        const to = new Date(Date.UTC(year, month + 1, 1))
            .toISOString().slice(0, 10);

        return fetchEvents(from, to);

    }


    // USE THE CHURCH FLYER OR DEFAULT GRAPHIC

 async function renderFlyer(container, event) {

    container.replaceChildren();
    container.classList.remove("nb-flyer-placeholder");
    container.style.display = "none";

    if (!event.flyer || !event.flyer.id) {
        return;
    }

    const image = document.createElement("img");

    const url = new URL(
        "https://drive.google.com/thumbnail"
    );

    url.searchParams.set("id", event.flyer.id);
    url.searchParams.set("sz", "w640");

    if (event.flyer.resourceKey) {
        url.searchParams.set(
            "resourcekey",
            event.flyer.resourceKey
        );
    }

    image.alt = "Flyer for " + event.name;

    image.onload = function () {
        container.replaceChildren(image);
        container.style.removeProperty("display");
    };

    image.onerror = function () {
        container.replaceChildren();
        container.style.display = "none";
        console.warn("NBFOP flyer: Image unavailable");
    };

    image.src = url.href;
}


    // MAKE THESE FUNCTIONS AVAILABLE TO THE WEBSITE

    window.NBFOPCalendar = {

        today: dateKey,

        formatDate: formatDate,

        loadUpcoming: loadUpcoming,

        loadMonth: loadMonth,

        renderFlyer: renderFlyer

    };

})();