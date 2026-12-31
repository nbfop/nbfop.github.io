(function () {

    const explorer =

        document.getElementById(
            "nb-ministry-explorer"
        );

    if (!explorer) return;


    // GET ALL MINISTRY CARDS

    const cards = Array.from(

        explorer.querySelectorAll(
            "[data-ministry-card]"
        )

    );

    const tools =
        document.getElementById("nb-ministry-tools");

    const filters =
        document.getElementById("nb-ministry-filters");

    const status =
        document.getElementById("nb-ministry-status");

    if (!cards.length || !tools ||
        !filters || !status) {
        return;
    }


    // =====================================
    // AUTOMATIC MINISTRY CATEGORY FILTERS
    // =====================================

    const categories = [

        ...new Set(

            cards.map(card =>

                card.dataset.ministryCategory

            ).filter(Boolean)

        )

    ];

    const filterButtons = [];


    // FILTER THE MINISTRY CARDS

    function filterMinistries(category) {

        let visibleCount = 0;

        cards.forEach(card => {

            const matches =

                category === "All Ministries" ||

                card.dataset.ministryCategory === category;

            card.hidden = !matches;

            if (matches) {

                visibleCount++;

            }

        });


        // UPDATE ACTIVE FILTER BUTTON

        filterButtons.forEach(button => {

            button.setAttribute(

                "aria-pressed",

                String(
                    button.dataset.category === category
                )

            );

        });


        // UPDATE MINISTRY COUNT

        status.textContent =

            "Showing " + visibleCount +

            " of " + cards.length + " ministries";

    }


    // CREATE CATEGORY BUTTON

    function createFilter(category) {

        const button =
            document.createElement("button");

        button.type = "button";

        button.textContent = category;

        button.dataset.category = category;

        button.setAttribute("aria-pressed", "false");

        button.addEventListener("click", function () {

            filterMinistries(category);

        });

        filters.appendChild(button);

        filterButtons.push(button);

    }


    // CREATE ALL MINISTRY FILTERS

    createFilter("All Ministries");

    categories.forEach(createFilter);

    tools.hidden = false;

    filterMinistries("All Ministries");



    // =====================================
    // MINISTRY INFORMATION POP-UP
    // =====================================

    const dialog =
        document.getElementById("nb-ministry-dialog");

    const dialogTitle =
        document.getElementById("nb-ministry-dialog-title");

    const dialogType =
        document.getElementById("nb-ministry-dialog-type");

    const dialogDetails =
        document.getElementById("nb-ministry-dialog-details");

    const dialogPhoto =
        document.getElementById("nb-ministry-dialog-photo");

    const closeButton =
        document.getElementById("nb-ministry-close");


    if (

        !dialog ||
        !dialogTitle ||
        !dialogType ||
        !dialogDetails ||
        !dialogPhoto ||
        !closeButton ||

        typeof dialog.showModal !== "function"

    ) {

        return;

    }


    let lastTrigger = null;


    // DISPLAY OPTIONAL MINISTRY PHOTOS

    dialogPhoto.addEventListener("load", function () {

        dialogPhoto.hidden = false;

    });

    dialogPhoto.addEventListener("error", function () {

        dialogPhoto.hidden = true;

    });



    // OPEN SELECTED MINISTRY

    function openMinistry(card, button) {

        lastTrigger = button;

        const title =

            card.querySelector(
                "[data-ministry-title]"
            );

        const details =

            card.querySelector(
                "[data-ministry-details]"
            );


        // GET MINISTRY NAME

        dialogTitle.textContent =

            title.textContent.trim();


        // GET MINISTRY TYPE

        dialogType.textContent =

            card.dataset.ministryType ||

            "Ministry";


        // REMOVE PREVIOUS MINISTRY INFORMATION

        dialogDetails.replaceChildren();


        // COPY THE SELECTED MINISTRY BIO AND ACTIVITIES

        Array.from(details.children).forEach(element => {

            dialogDetails.appendChild(

                element.cloneNode(true)

            );

        });



        // LOAD THE SELECTED MINISTRY PHOTO

        dialogPhoto.hidden = true;

        dialogPhoto.removeAttribute("src");


        const sourceImage =

            card.querySelector(
                "img[data-ministry-photo]"
            );


        if (sourceImage) {

            const imageURL =

                sourceImage.currentSrc ||

                sourceImage.getAttribute("src");


            if (imageURL) {

                dialogPhoto.alt =

                    sourceImage.alt ||

                    dialogTitle.textContent;

                dialogPhoto.src = imageURL;

            }

        }



        // SHOW THE POP-UP

        dialog.showModal();

        dialog.scrollTop = 0;

    }



    // CONNECT EVERY EXPLORE MINISTRY BUTTON

    cards.forEach(card => {

        const button =

            card.querySelector(
                "[data-ministry-open]"
            );

        const details =

            card.querySelector(
                "[data-ministry-details]"
            );

        const title =

            card.querySelector(
                "[data-ministry-title]"
            );


        if (!button || !details || !title) {

            return;

        }


        // HIDE FULL BIO UNTIL POP-UP OPENS

        details.hidden = true;


        // DISPLAY EXPLORE BUTTON

        button.hidden = false;


        button.addEventListener("click", function () {

            openMinistry(card, button);

        });

    });



    // CLOSE POP-UP USING X BUTTON

    closeButton.addEventListener("click", function () {

        dialog.close();

    });



    // CLOSE POP-UP BY CLICKING OUTSIDE

    dialog.addEventListener("click", function (event) {

        if (event.target !== dialog) return;

        const rect = dialog.getBoundingClientRect();


        if (

            event.clientX < rect.left ||

            event.clientX > rect.right ||

            event.clientY < rect.top ||

            event.clientY > rect.bottom

        ) {

            dialog.close();

        }

    });



    // RETURN FOCUS TO ORIGINAL BUTTON

    dialog.addEventListener("close", function () {

        if (lastTrigger) {

            lastTrigger.focus();

        }

    });

})();