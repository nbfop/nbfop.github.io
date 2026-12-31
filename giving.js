/* =====================================
   NBFOP GIVING POPUP
====================================== */

(function () {


    /* IDENTIFY POPUP ELEMENTS */

    const openButton = document.getElementById(
        "nb-open-giving"
    );

    const dialog = document.getElementById(
        "nb-giving-dialog"
    );


    /* OPEN GIVING POPUP */

    if (openButton && dialog) {

        openButton.addEventListener(
            "click",
            function (event) {

                event.preventDefault();

                if (!dialog.open) {

                    dialog.showModal();

                }

            }
        );


        /* RETURN FOCUS WHEN CLOSED */

        dialog.addEventListener(
            "close",
            function () {

                openButton.focus();

            }
        );

    }


    /* CASH APP COPY FUNCTION */

    const copyButton = document.getElementById(
        "nb-copy-cashtag"
    );

    const cashTag = document.getElementById(
        "nb-cashapp-tag"
    );

    const status = document.getElementById(
        "nb-copy-status"
    );


    if (copyButton && cashTag && status) {

        copyButton.addEventListener(
            "click",
            async function () {

                try {

                    if (!navigator.clipboard) {

                        throw new Error(
                            "Clipboard unavailable"
                        );

                    }

                    await navigator.clipboard.writeText(
                        cashTag.value
                    );

                    status.textContent =
                        "Cashtag copied successfully!";

                } catch (error) {

                    cashTag.focus();

                    cashTag.select();

                    status.textContent =
                        "Tag selected. Copy it manually.";

                }

            }
        );

    }

})();