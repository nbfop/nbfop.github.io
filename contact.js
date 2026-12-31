const contactForm =
    document.getElementById("nb-contact-form");

const contactSuccess =
    document.getElementById("contact-success");

const contactStatus =
    document.getElementById("contact-status");

if (contactForm) {

    const submitButton =
        contactForm.querySelector(
            'button[type="submit"]'
        );

    let pending = false;
    let responseTimer;

    contactForm.addEventListener("submit", (event) => {
        if (pending) {
            event.preventDefault();
            return;
        }

        pending = true;

        submitButton.disabled = true;

        submitButton.textContent = "Sending...";

        contactStatus.textContent = "";

        responseTimer = setTimeout(() => {

            pending = false;

            submitButton.disabled = false;

            submitButton.textContent = "Send Message";

            contactStatus.textContent =
                "We could not confirm delivery. " +
                "Please contact the church office " +
                "before submitting again.";

        }, 30000);

    });

    function isContactFrame(source) {
        try {
            const frame = document.getElementById("contact-response-frame");
            for (let i = 0, current = source; i < 8 && current; i++, current = current.parent) {
                if (current === frame?.contentWindow) return true;
                if (current === window || current.parent === current) break;
            }
        } catch (_) {}
        return false;
    }

    window.addEventListener("message", (event) => {

        const allowedOrigin =
            event.origin === "https://script.google.com" ||
            /^https:\/\/[a-z0-9-]+\.googleusercontent\.com$/i
                .test(event.origin);

        if (!allowedOrigin || !isContactFrame(event.source) || !pending ||
            event.data?.type !== "nbfop-contact") {

            return;

        }

        pending = false;

        clearTimeout(responseTimer);

        submitButton.disabled = false;

        submitButton.textContent = "Send Message";

        if (event.data.success === true) {

            contactForm.reset();

            contactForm.hidden = true;

            contactSuccess.hidden = false;

            contactStatus.textContent = "";

            contactSuccess.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        } else {

            contactStatus.textContent =
                "We could not complete your submission. " +
                "Please contact the church office.";

        }

    });

}