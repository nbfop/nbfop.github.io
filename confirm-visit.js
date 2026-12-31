
(function () {

    const form = document.getElementById(
        "nb-confirm-form"
    );

    const heading = document.getElementById(
        "nb-confirm-title"
    );

    const message = document.getElementById(
        "nb-confirm-message"
    );

    const yesButton = document.getElementById(
        "nb-confirm-yes"
    );

    const noButton = document.getElementById(
        "nb-confirm-no"
    );

    const responseFrame = document.getElementById(
        "nb-confirm-response"
    );

    if (!form || !heading || !message ||
        !yesButton || !noButton || !responseFrame) {

        return;

    }


    // READ THE PRIVATE CONFIRMATION TOKEN

    const parameters = new URLSearchParams(
        window.location.hash.slice(1)
    );

    const token =
        parameters.get("visit_reply") || "";


    // ALLOWED WEBSITE ADDRESSES

    const allowedOrigins = [

        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "https://nbfop.net",
        "https://www.nbfop.net",
        "https://nbfop.github.io"

    ];


    // PROTECT THE CONFIRMATION PAGE

    if (

        window.top !== window.self ||

        !allowedOrigins.includes(
            window.location.origin
        ) ||

        !/^[a-f0-9]{64}$/i.test(token)

    ) {

        heading.textContent =
            "Visit Confirmation Unavailable";

        message.textContent =
            "Please use the confirmation link " +
            "from your NBFOP reminder email.";

        form.hidden = true;

        return;

    }


    // CHECK THE GOOGLE WEB APP URL

    const endpoint = form.getAttribute("action");

    if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint)) {

        message.textContent =
            "The confirmation service is not configured. " +
            "Please contact NBFOP.";

        form.hidden = true;

        return;

    }


    document.getElementById(
        "nb-confirm-token"
    ).value = token;

    document.getElementById(
        "nb-confirm-origin"
    ).value = window.location.origin;


    let activeRequest = "";

    let timer = null;


    // ENABLE OR DISABLE THE BUTTONS

    function setBusy(busy) {

        yesButton.disabled = busy;

        noButton.disabled = busy;

    }


    // CREATE A UNIQUE REQUEST NUMBER

    function createRequestId() {

        const bytes = new Uint8Array(16);

        window.crypto.getRandomValues(bytes);

        return Array.from(bytes)
            .map(byte => byte.toString(16)
                .padStart(2, "0"))
            .join("");

    }


    // SUBMIT THE VISITOR RESPONSE

    function sendResponse(answer) {

        if (activeRequest) return;

        activeRequest = createRequestId();

        document.getElementById(
            "nb-confirm-answer"
        ).value = answer;

        document.getElementById(
            "nb-confirm-request"
        ).value = activeRequest;

        setBusy(true);

        message.textContent =
            "Saving your attendance response...";


        timer = window.setTimeout(function () {

            activeRequest = "";

            heading.textContent =
                "Confirmation Not Verified";

            message.textContent =
                "We could not verify your response. " +
                "Please select your answer again, " +
                "or contact NBFOP for assistance.";

            setBusy(false);

        }, 30000);


        form.submit();

    }


    // VERIFY THE GOOGLE RESPONSE ORIGIN

    function isGoogleOrigin(origin) {

        try {

            const url = new URL(origin);

            return url.protocol === "https:" && (

                url.hostname === "script.google.com" ||

                url.hostname ===
                    "script.googleusercontent.com" ||

                url.hostname.endsWith(
                    "-script.googleusercontent.com"
                ) ||

                url.hostname.endsWith(
                    ".script.googleusercontent.com"
                )

            );

        } catch (error) {

            return false;

        }

    }


    // VERIFY THAT THE RESPONSE CAME
    // FROM OUR HIDDEN RESPONSE FRAME

    function isResponseFrame(source) {

        try {

            let current = source;

            for (let i = 0; i < 8 && current; i++) {

                if (current === responseFrame.contentWindow) {

                    return true;

                }

                if (current === window ||
                    current.parent === current) {

                    break;

                }

                current = current.parent;

            }

        } catch (error) {

            return false;

        }

        return false;

    }


    // RECEIVE THE ATTENDANCE RESULT

    window.addEventListener("message", function (event) {

        if (

            !activeRequest ||

            !isGoogleOrigin(event.origin) ||

            !isResponseFrame(event.source)

        ) return;


        const data = event.data;

        if (

            !data ||

            data.type !== "nb-visit-attendance-result" ||

            data.requestId !== activeRequest

        ) return;


        const allowedStatuses = [

            "confirmed",
            "not_attending",
            "already_received",
            "closed",
            "invalid",
            "retry"

        ];

        if (!allowedStatuses.includes(data.status)) {

            return;

        }


        window.clearTimeout(timer);

        activeRequest = "";

        heading.textContent = data.title;

        message.textContent = data.message;


        if (data.status === "retry") {

            setBusy(false);

        } else {

            form.hidden = true;

        }

    });


    // ATTENDANCE BUTTON EVENTS

    yesButton.addEventListener("click", function () {

        sendResponse("yes");

    });

    noButton.addEventListener("click", function () {

        sendResponse("no");

    });


    // PREVENT ACCIDENTAL FORM SUBMISSIONS

    form.addEventListener("submit", function (event) {

        event.preventDefault();

    });


    setBusy(false);

})();
