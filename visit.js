(function () {

    const form =
        document.getElementById("nb-visit-form");

    const dateSelect =
        document.getElementById("visit-date");

    const guestSelect =
        document.getElementById("visit-guests");

    const summary =
        document.getElementById("visit-summary");

    if (!form || !dateSelect ||
        !guestSelect || !summary) {
        return;
    }


    // FORMAT SUNDAY DATES

    const dateFormatter =
        new Intl.DateTimeFormat("en-US", {

            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
            timeZone: "UTC"

        });


    // GET TODAY IN THE CHURCH'S TIME ZONE

    const easternParts =
        new Intl.DateTimeFormat("en-US", {

            timeZone: "America/New_York",
            year: "numeric",
            month: "numeric",
            day: "numeric"

        }).formatToParts(new Date());

    function getDatePart(type) {

        return Number(
            easternParts.find(
                part => part.type === type
            ).value
        );

    }

    const today = new Date(Date.UTC(

        getDatePart("year"),
        getDatePart("month") - 1,
        getDatePart("day")

    ));


    // FIND THE NEXT SUNDAY

    const nextSunday = new Date(today);

    const daysUntilSunday =
        (7 - today.getUTCDay()) % 7 || 7;

    nextSunday.setUTCDate(

        nextSunday.getUTCDate() +
        daysUntilSunday

    );


    // AUTOMATICALLY GENERATE SIX SUNDAYS

    for (let i = 0; i < 6; i++) {

        const sunday = new Date(nextSunday);

        sunday.setUTCDate(

            sunday.getUTCDate() + (i * 7)

        );

        const option =
            document.createElement("option");

        option.value =
            sunday.toISOString().slice(0, 10);

        option.textContent =
            dateFormatter.format(sunday);

        dateSelect.appendChild(option);

    }


   // =========================================
// GOOGLE APPS SCRIPT VISITOR REGISTRATION
// =========================================

const submitButton = document.getElementById(
    "visit-submit-button"
);

const statusMessage = document.getElementById(
    "visit-form-status"
);

const requestField = document.getElementById(
    "visit-request-id"
);

const originField = document.getElementById(
    "visit-site-origin"
);

const responseFrame = document.getElementById(
    "nb-visit-response"
);

let submitting = false;

let completed = false;

let activeRequest = null;

let confirmationTimer;


// REGISTER THE WEBSITE ADDRESS

originField.value = window.location.origin;

// =========================================
// CHILDREN'S MINISTRY AVAILABILITY
// =========================================

const childServices = document.getElementById(
    "visit-child-services"
);

const childAvailability = document.getElementById(
    "visit-child-availability"
);


function updateChildAvailability() {

    if (!dateSelect.value) {

        childServices.value = "";

        childServices.disabled = true;

        childAvailability.dataset.state =
            "waiting";

        childAvailability.textContent =

            "Select a Sunday to check " +

            "children's ministry availability.";

        return;

    }


    // IDENTIFY THE SELECTED SUNDAY

    const selectedSunday = new Date(

        dateSelect.value + "T12:00:00Z"

    );


    // CHECK IF IT IS THE FIRST SUNDAY

    const firstSunday =

        selectedSunday.getUTCDay() === 0 &&

        selectedSunday.getUTCDate() <= 7;


    if (firstSunday) {

        childServices.value = "";

        childServices.disabled = true;

        childAvailability.dataset.state =
            "unavailable";

        childAvailability.textContent =

            "Youth Church and Nursery are not " +

            "available on first Sundays. " +

            "Families are welcome to worship " +

            "together in the main sanctuary.";

    } else {

        childServices.disabled = false;

        childAvailability.dataset.state =
            "available";

        childAvailability.textContent =

            "Youth Church and Nursery are available " +

            "on your selected Sunday.";

    }

}


// UPDATE AVAILABILITY WHEN DATE CHANGES

dateSelect.addEventListener(

    "change",

    updateChildAvailability

);


// INITIAL AVAILABILITY CHECK

updateChildAvailability();
// VERIFY GOOGLE WEB APP CONNECTION

function connectionConfigured() {

    try {

        const url = new URL(
            form.getAttribute("action")
        );

        return (

            url.protocol === "https:" &&

            url.hostname === "script.google.com" &&

            /^\/macros\/s\/[\w-]+\/exec$/.test(url.pathname) &&
            !url.search && !url.hash && !url.username && !url.password

        );

    } catch (error) {

        return false;

    }

}


// ENABLE SUBMISSION IF CONFIGURED

submitButton.disabled = !connectionConfigured();

if (submitButton.disabled) {

    statusMessage.textContent =
        "Visit registration is not configured yet.";

    statusMessage.dataset.state = "error";

}


// CREATE A UNIQUE REGISTRATION ID

function createRegistrationId() {

    const randomBytes = new Uint8Array(16);

    window.crypto.getRandomValues(randomBytes);

    return Array.from(randomBytes)

        .map(byte =>

            byte.toString(16).padStart(2, "0")

        )

        .join("");

}


// UPDATE STATUS MESSAGE

function showStatus(message, state) {

    statusMessage.textContent = message;

    statusMessage.dataset.state = state;

}


// RESTORE FORM INTERACTIVITY

function restoreForm() {

    submitting = false;

    form.inert = false;

    form.removeAttribute("aria-busy");

    submitButton.disabled = completed;

    submitButton.textContent = completed

        ? "Visit Plan Submitted"

        : "Submit My Visit Plan";

}


// SUBMIT REGISTRATION

form.addEventListener("submit", function (event) {

    event.preventDefault();

    if (

        submitting ||

        completed ||

        !form.reportValidity() ||

        !connectionConfigured()

    ) {

        return;

    }

    const visitorName = document.getElementById(
        "visit-name"
    );

    visitorName.value =
        visitorName.value.trim();

    if (!visitorName.value) {

        visitorName.focus();

        return;

    }


    // KEEP SAME ID WHEN RETRYING A REQUEST

    if (!requestField.value) {

        requestField.value =
            createRegistrationId();

    }

    activeRequest = {

        id: requestField.value,

        date: dateSelect.value,

        guests: guestSelect.value

    };


    submitting = true;

    summary.hidden = true;

    submitButton.disabled = true;

    submitButton.textContent =
        "Submitting...";

    form.setAttribute(
        "aria-busy", "true"
    );

    form.inert = true;


    showStatus(

        "Submitting your visit plan...",

        "loading"

    );


    // WAIT FOR GOOGLE'S CONFIRMATION

    confirmationTimer = window.setTimeout(

        function () {

            if (!submitting) {

                return;

            }

            restoreForm();

            showStatus(

                "We could not confirm your registration. " +

                "You may retry without changing your information, " +

                "or contact the church office.",

                "error"

            );

        },

        30000

    );


    // SEND FORM TO GOOGLE APPS SCRIPT

    HTMLFormElement.prototype.submit.call(form);

});


// =========================================
// VERIFY THE GOOGLE RESPONSE WINDOW
// =========================================

function validResponseWindow(source) {

    try {

        let currentWindow = source;

        for (let i = 0; i < 8; i++) {

            if (

                currentWindow ===
                    responseFrame.contentWindow

            ) {

                return true;

            }

            if (

                !currentWindow ||

                currentWindow === window ||

                currentWindow.parent === currentWindow

            ) {

                return false;

            }

            currentWindow = currentWindow.parent;

        }

    } catch (error) {

        return false;

    }

    return false;

}


function validGoogleOrigin(origin) {

    try {

        const url = new URL(origin);

        return (

            url.protocol === "https:" &&

            (

                url.hostname === "script.google.com" ||

                url.hostname ===
                    "script.googleusercontent.com" ||

                url.hostname.endsWith(
                    "-script.googleusercontent.com"
                ) || url.hostname.endsWith(".script.googleusercontent.com")

            )

        );

    } catch (error) {

        return false;

    }

}


// =========================================
// RECEIVE REGISTRATION CONFIRMATION
// =========================================

window.addEventListener("message", function (event) {

    if (

        !activeRequest ||

        !validGoogleOrigin(event.origin) ||

        !validResponseWindow(event.source)

    ) {

        return;

    }

    const result = event.data;

    if (

        !result ||

        result.type !== "NBFOP_VISIT_RESULT" ||

        result.requestId !== activeRequest.id

    ) {

        return;

    }

    window.clearTimeout(confirmationTimer);


    // REGISTRATION ACCEPTED

    if (

        result.status === "ok" ||

        result.status === "recorded"

    ) {

        completed = true;

        const selectedDate = new Date(

            activeRequest.date + "T12:00:00Z"

        );

        document.getElementById(
            "summary-date"
        ).textContent =
            dateFormatter.format(selectedDate);

        document.getElementById(
            "summary-guests"
        ).textContent =
            activeRequest.guests;


        restoreForm();

        if (result.status === "ok") {

            showStatus(

                "Thank you! Your visit registration " +

                "has been submitted.",

                "success"

            );

        } else {

            showStatus(

                "Your visit registration was saved, " +

                "but we could not confirm the email notification. " +

                "Please contact the church office.",

                "warning"

            );

        }


        // REVEAL EXISTING VISIT SUMMARY

        summary.hidden = false;

        summary.focus();

        summary.scrollIntoView({

            behavior: window.matchMedia(

                "(prefers-reduced-motion: reduce)"

            ).matches ? "auto" : "smooth",

            block: "nearest"

        });

        activeRequest = null;

    } else {

        restoreForm();

        showStatus(

            result.status === "invalid"

                ? "Please check your information and select an available Sunday."

                : "Registration could not be confirmed. Please try again later or contact the church.",

            "error"

        );

    }

});


// RESET WHEN VISITOR CHANGES INFORMATION

form.addEventListener("change", function () {

    if (submitting) {

        return;

    }

    completed = false;

    activeRequest = null;

    requestField.value = "";

    summary.hidden = true;

    submitButton.disabled = !connectionConfigured();

    if (connectionConfigured()) {

        submitButton.textContent =
            "Submit My Visit Plan";

        statusMessage.textContent = "";

        delete statusMessage.dataset.state;

    }

});

})();
