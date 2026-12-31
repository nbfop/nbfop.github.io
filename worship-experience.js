// ======================================
// NBFOP AUTOMATIC WORSHIP COUNTDOWN
// ======================================

(function () {

    const clock = document.getElementById(
        "nb-worship-clock"
    );

    if (!clock) return;

    const title = document.getElementById(
        "nb-worship-title"
    );

    const dateLabel = document.getElementById(
        "nb-worship-date"
    );

    const message = document.getElementById(
        "nb-worship-message"
    );

    const days = document.getElementById(
        "nb-countdown-days"
    );

    const hours = document.getElementById(
        "nb-countdown-hours"
    );

    const minutes = document.getElementById(
        "nb-countdown-minutes"
    );

    const seconds = document.getElementById(
        "nb-countdown-seconds"
    );


    // CHURCH TIME ZONE

    const timeZone = "America/New_York";


    // EASTERN TIME FORMATTER

    const partsFormatter = new Intl.DateTimeFormat(
        "en-US",
        {
            timeZone: timeZone,
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hourCycle: "h23"
        }
    );


    // FORMAT UPCOMING SERVICE DATE

    const serviceFormatter = new Intl.DateTimeFormat(
        "en-US",
        {
            timeZone: timeZone,
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
            timeZoneName: "short"
        }
    );


    // GET THE CURRENT DATE IN GEORGIA

    function churchParts(date) {

        const parts = {};

        for (const part of partsFormatter.formatToParts(date)) {

            if (part.type !== "literal") {

                parts[part.type] = Number(part.value);

            }

        }

        return parts;

    }


    // CONVERT SUNDAY WORSHIP TO EASTERN TIME

    function easternTime(day, hour, minute = 0) {

        const wallTime = Date.UTC(

            day.getUTCFullYear(),
            day.getUTCMonth(),
            day.getUTCDate(),
            hour,
            minute

        );

        const p = churchParts(new Date(wallTime));

        const shown = Date.UTC(

            p.year,
            p.month - 1,
            p.day,
            p.hour,
            p.minute,
            p.second

        );

        return wallTime + (wallTime - shown);

    }


    // DETERMINE THE NEXT WORSHIP SERVICE

    function getWorshipSchedule(now) {

        const p = churchParts(new Date(now));

        const sunday = new Date(

            Date.UTC(p.year, p.month - 1, p.day)

        );

        sunday.setUTCDate(

            sunday.getUTCDate() +
            (7 - sunday.getUTCDay()) % 7

        );


        // SUNDAY WORSHIP: 11:00 AM

        let start = easternTime(sunday, 11);


        // SCHEDULED END: 12:30 PM

        const end = easternTime(sunday, 12, 30);


        // CHECK IF WORSHIP IS SCHEDULED NOW

        if (now >= start && now < end) {

            return {

                active: true,

                start: start

            };

        }


        // MOVE TO THE FOLLOWING SUNDAY

        if (now >= end) {

            sunday.setUTCDate(
                sunday.getUTCDate() + 7
            );

            start = easternTime(sunday, 11);

        }

        return {

            active: false,

            start: start

        };

    }


    // ADD A LEADING ZERO TO NUMBERS

    function formatNumber(number) {

        return String(number).padStart(2, "0");

    }


    // UPDATE TEXT ONLY WHEN IT CHANGES

    function updateText(element, text) {

        if (element.textContent !== text) {

            element.textContent = text;

        }

    }


   // UPDATE THE WORSHIP COUNTDOWN AND LIVE STATUS

function updateCountdown() {

    const now = Date.now();

    const schedule = getWorshipSchedule(now);

    const badge = document.getElementById(
        "nb-worship-status"
    );

    const lastChecked = document.getElementById(
        "nb-live-last-checked"
    );

    const broadcast = window.NBFOPLiveState || {

        state: "checking",

        checkedAt: null

    };

    let state = broadcast.state;


    // CHECK WHETHER THE BROADCAST DATA IS RECENT

    const validCheck =

        Number.isFinite(broadcast.checkedAt) &&

        broadcast.checkedAt > 0;

    const age = validCheck

        ? now - broadcast.checkedAt

        : Infinity;

    const maxAge = state === "found"

        ? 4 * 60 * 1000

        : 35 * 60 * 1000;


    if (

        (state === "found" || state === "not_found") &&

        (!validCheck || age > maxAge || age < -60000)

    ) {

        state = "unavailable";

    }


    // UPDATE THE LAST CHECKED TIME

    if (lastChecked) {

        const checkedText = validCheck

            ? "Last YouTube check: " +

              new Date(broadcast.checkedAt).toLocaleTimeString(

                  "en-US",

                  {

                      timeZone: "America/New_York",

                      hour: "numeric",

                      minute: "2-digit",

                      timeZoneName: "short"

                  }

              )

            : "";

        updateText(lastChecked, checkedText);

    }


    // UPDATE THE STATUS BADGE

    function setStatus(type, label) {

        if (!badge) return;

        if (badge.dataset.state !== type) {

            badge.dataset.state = type;

        }

        updateText(badge, label);

    }


    // ACTUAL LIVESTREAM DETECTED

    if (state === "found") {

        setStatus("live", "LIVE NOW");

        updateText(
            title,
            "NBFOP Is Live"
        );

        updateText(
            dateLabel,
            "Public YouTube broadcast detected."
        );

        updateText(
            message,
            "Join us for our current worship experience. Select play below."
        );

        clock.hidden = true;

        return;

    }


    // DISPLAY THE REGULAR WORSHIP DATE

    updateText(

        dateLabel,

        serviceFormatter.format(
            new Date(schedule.start)
        )

    );


    // DETERMINE THE CURRENT BADGE

    if (state === "checking") {

        setStatus("checking", "CHECKING LIVE STATUS");

    } else if (state === "unavailable") {

        setStatus("unavailable", "STATUS UNAVAILABLE");

    } else if (schedule.active) {

        setStatus("scheduled", "SERVICE SCHEDULED");

    } else if (schedule.start - now <= 86400000) {

        setStatus("upcoming", "UPCOMING SERVICE");

    } else {

        setStatus("offline", "OFFLINE");

    }


    // SUNDAY WORSHIP IS SCHEDULED

    if (schedule.active) {

        clock.hidden = true;

        updateText(
            title,
            "Sunday Worship Is Scheduled Now"
        );

        updateText(

            message,

            state === "unavailable"

                ? "Unable to verify the livestream. Check YouTube or Facebook below."

                : state === "checking"

                    ? "Checking for the current broadcast."

                    : "No public YouTube livestream has been detected yet. Check our viewing options below."

        );

        return;

    }


    // SHOW THE NEXT WORSHIP COUNTDOWN

    clock.hidden = false;

    updateText(
        title,
        "Next Worship Experience"
    );

    updateText(

        message,

        state === "unavailable"

            ? "Live status is temporarily unavailable. Check YouTube or Facebook below."

            : "Join us for worship and the Word of God."

    );


    // CALCULATE REMAINING TIME

    const remaining = Math.max(

        0,

        Math.ceil(
            (schedule.start - now) / 1000
        )

    );

    const remainingDays = Math.floor(
        remaining / 86400
    );

    const remainingHours = Math.floor(
        (remaining % 86400) / 3600
    );

    const remainingMinutes = Math.floor(
        (remaining % 3600) / 60
    );

    const remainingSeconds = remaining % 60;


    // DISPLAY THE COUNTDOWN

    updateText(
        days,
        formatNumber(remainingDays)
    );

    updateText(
        hours,
        formatNumber(remainingHours)
    );

    updateText(
        minutes,
        formatNumber(remainingMinutes)
    );

    updateText(
        seconds,
        formatNumber(remainingSeconds)
    );

}


    // START THE COUNTDOWN

    updateCountdown();


    // REFRESH EVERY SECOND

    setInterval(updateCountdown, 1000);

})();
// ======================================
// NBFOP AUTOMATIC LIVESTREAM PLAYER
// ======================================

(function () {

    const player = document.getElementById(
        "nb-live-player"
    );

    const message = document.getElementById(
        "nb-live-player-message"
    );

    if (!player || !message) return;


    // GOOGLE APPS SCRIPT CONNECTION

    const livestreamURL =

        "https://script.google.com/macros/s/AKfycbwZ_bTzEBhYU2ZJqiDljRzk0Q6IO-f072_XnLFKV4a8Lp6Qu3P1nHhj8K4CQi3i00HI/exec";


   // LIVESTREAM CONNECTION STATUS

let checking = false;

let responseReceived = false;

let lastLoadedVideoId = null;
let latestReplay = null;
let lastLiveVideoId = null;
let lastLiveCheckedAt = 0;

function showLatestReplay() {
    if (window.NBFOPLiveState.state !== "not_found") return;
    if (lastLiveVideoId && (!latestReplay || latestReplay.checkedAt < lastLiveCheckedAt)) {
        message.textContent = "The livestream has ended. Its replay may be available shortly.";
        return;
    }
    if (!latestReplay) {
        message.textContent = "Checking for the latest completed livestream. A previous service may be shown while we check.";
        return;
    }
    if (lastLoadedVideoId !== latestReplay.id) {
        player.src = "https://www.youtube.com/embed/" + latestReplay.id;
        lastLoadedVideoId = latestReplay.id;
    }
    player.title = "Latest NBFOP Livestream Replay";
    message.textContent = "Watch our most recent available livestream while you wait for our next service.";
}

document.addEventListener("nb-nbfop-archive", function (event) {
    const data = event.detail;
    if (data.videos.length) {
        latestReplay = { id: data.videos[0].id, checkedAt: data.checkedAt };
        showLatestReplay();
    } else if (window.NBFOPLiveState.state === "not_found" && !lastLiveVideoId) {
        message.textContent = "No completed livestream was found. Please check YouTube or Facebook below.";
    }
});


window.NBFOPLiveState = {

    state: "checking",

    checkedAt: null

};


// HANDLE AN UNAVAILABLE CONNECTION

function markUnavailable() {

    window.NBFOPLiveState = {

        state: "unavailable",

        checkedAt: null

    };

    message.textContent =

        "Unable to verify the livestream. Please check YouTube or Facebook below.";

}


// RECEIVE VERIFIED BROADCAST INFORMATION

window.nbNbfopLiveResult = function (data) {

    if (!checking) return;

    responseReceived = true;


    // VERIFY THE RESPONSE

    if (

        !data ||

        !["found", "not_found", "unavailable"].includes(
            data.state
        )

    ) {

        markUnavailable();

        return;

    }


    // ACTUAL LIVESTREAM DETECTED

    if (

        data.state === "found" &&

        typeof data.videoId === "string" &&

        /^[A-Za-z0-9_-]{11}$/.test(data.videoId) &&

        Number.isFinite(data.checkedAt)

    ) {

        window.NBFOPLiveState = {

            state: "found",

            checkedAt: data.checkedAt

        };


        lastLiveVideoId = data.videoId;
        lastLiveCheckedAt = data.checkedAt;

        // ONLY LOAD THE VIDEO IF IT HAS CHANGED

        if (lastLoadedVideoId !== data.videoId) {

            player.src =

                "https://www.youtube.com/embed/" +

                data.videoId;

            player.title = "NBFOP Livestream";

            lastLoadedVideoId = data.videoId;

        }

        message.textContent =

            "NBFOP livestream detected. Select play to watch.";

        return;

    }


    // NO ACTIVE BROADCAST FOUND

    if (

        data.state === "not_found" &&

        Number.isFinite(data.checkedAt)

    ) {

        window.NBFOPLiveState = {

            state: "not_found",

            checkedAt: data.checkedAt

        };

        showLatestReplay();

        return;

    }


    // OTHER CONNECTION ERRORS

    markUnavailable();

};


// AUTOMATIC LIVESTREAM STATUS CHECK

function checkLivestream() {

    if (checking || document.hidden) return;

    checking = true;

    responseReceived = false;

    const connection = document.createElement(
        "script"
    );

    connection.src =

        livestreamURL +

        "?t=" + Date.now();

    connection.async = true;

    let finished = false;


    // FINISH THE CONNECTION REQUEST

    function finishRequest() {

        if (finished) return;

        finished = true;

        clearTimeout(timeout);

        connection.remove();

        checking = false;

        if (!responseReceived) {

            markUnavailable();

        }

    }


    connection.onload = finishRequest;

    connection.onerror = finishRequest;


    const timeout = setTimeout(

        finishRequest,

        15000

    );


    document.head.appendChild(connection);

}


// CHECK WHEN THE WEBSITE OPENS

checkLivestream();


// CONTINUE CHECKING EVERY MINUTE

setInterval(checkLivestream, 60000);


// RECHECK WHEN A VISITOR RETURNS TO THE TAB

document.addEventListener(

    "visibilitychange",

    function () {

        if (!document.hidden) {

            checkLivestream();

        }

    }

);
// ======================================
// NBFOP PREVIOUS WORSHIP BROADCASTS
// ======================================

(function initPreviousServices() {

    const grid = document.getElementById(
        "nb-previous-services-grid"
    );

    const status = document.getElementById(
        "nb-previous-services-status"
    );

    if (!grid || !status) return;


    let activeReplay = null;

    let responseReceived = false;

    let requestFinished = false;


    // FORMAT THE BROADCAST DATE

    const dateFormatter = new Intl.DateTimeFormat(

        "en-US",

        {

            timeZone: "America/New_York",

            month: "long",

            day: "numeric",

            year: "numeric"

        }

    );


    // CREATE AN INDIVIDUAL VIDEO CARD

    function createReplayCard(video) {

        const card = document.createElement("article");

        card.className =

            "video-card nb-replay-card";


        // VIDEO CONTAINER

        const media = document.createElement("div");

        media.className =

            "video-container nb-replay-media";


        // THUMBNAIL BUTTON

        const thumbnailButton =
            document.createElement("button");

        thumbnailButton.type = "button";

        thumbnailButton.className =
            "nb-replay-thumbnail";

        thumbnailButton.setAttribute(

            "aria-label",

            "Play " + video.title

        );


        // YOUTUBE THUMBNAIL

        const image = document.createElement("img");

        image.src = video.thumbnail ||

            "https://i.ytimg.com/vi/" +

            video.id +

            "/hqdefault.jpg";

        image.alt = "";

        image.loading = "lazy";

        image.decoding = "async";


        // KEEP PLAY BUTTON IF THUMBNAIL FAILS

        image.addEventListener("error", function () {

            image.hidden = true;

            image.style.display = "none";

        });


        // PLAY ICON

        const play = document.createElement("span");

        play.className = "nb-replay-play";

        play.textContent = "▶";

        play.setAttribute("aria-hidden", "true");


        thumbnailButton.appendChild(image);

        thumbnailButton.appendChild(play);

        media.appendChild(thumbnailButton);


        // PLAY VIDEO WHEN SELECTED

        thumbnailButton.addEventListener(

            "click",

            function () {

                // STOP THE PREVIOUS ARCHIVE VIDEO

                if (activeReplay) {

                    activeReplay.media.replaceChildren(

                        activeReplay.button

                    );

                }


                // CREATE YOUTUBE VIDEO PLAYER

                const iframe =
                    document.createElement("iframe");

                iframe.src =

                    "https://www.youtube.com/embed/" +

                    video.id +

                    "?autoplay=1";

                iframe.title = video.title;

                iframe.referrerPolicy =

                    "strict-origin-when-cross-origin";

                iframe.allow =

                    "accelerometer; autoplay; clipboard-write; " +

                    "encrypted-media; gyroscope; " +

                    "picture-in-picture; web-share";

                iframe.allowFullscreen = true;


                // REPLACE THUMBNAIL WITH VIDEO

                media.replaceChildren(iframe);

                activeReplay = {

                    media: media,

                    button: thumbnailButton

                };

            }

        );


        // CREATE VIDEO INFORMATION

        const content = document.createElement("div");

        content.className = "nb-replay-content";


        // BROADCAST DATE

        const date = document.createElement("p");

        date.className = "nb-replay-date";

        const broadcastDate = new Date(video.date);

        if (!Number.isNaN(broadcastDate.getTime())) {

            date.textContent =

                dateFormatter.format(broadcastDate);

            content.appendChild(date);

        }


        // BROADCAST TITLE

        const title = document.createElement("h3");

        title.textContent =

            video.title || "NBFOP Worship Service";

        content.appendChild(title);


        // WATCH DIRECTLY ON YOUTUBE

        const link = document.createElement("a");

        link.className = "nb-replay-youtube-link";

        link.href =

            "https://www.youtube.com/watch?v=" +

            video.id;

        link.target = "_blank";

        link.rel = "noopener noreferrer";

        link.textContent = "Watch on YouTube →";

        content.appendChild(link);


        // PUT THE VIDEO CARD TOGETHER

        card.appendChild(media);

        card.appendChild(content);

        return card;

    }


    // RECEIVE PREVIOUS BROADCASTS

    window.nbNbfopArchiveResult = function (data) {

        if (requestFinished) return;

        responseReceived = true;


        if (

            !data ||

            data.state !== "ok" ||

            !Array.isArray(data.videos)

        ) {

            status.textContent =

                "Previous worship services are temporarily unavailable. Visit our YouTube channel below.";

            return;

        }


        grid.replaceChildren();


        // CREATE EACH AUTOMATIC VIDEO CARD

        const videos = data.videos

            .filter(video =>

                video &&

                typeof video.id === "string" &&

                /^[A-Za-z0-9_-]{11}$/.test(video.id)

            )

            .slice(0, 6);


        document.dispatchEvent(new CustomEvent("nb-nbfop-archive", {
            detail: { videos: videos, checkedAt: data.checkedAt }
        }));

        videos.forEach(function (video) {

            grid.appendChild(

                createReplayCard(video)

            );

        });


        if (videos.length === 0) {

            status.textContent =

                "Previous worship broadcasts will appear here when available.";

        } else {

            status.textContent = "";

        }

    };


    // CONNECT TO GOOGLE APPS SCRIPT

    const connection = document.createElement("script");

    connection.src =

        livestreamURL +

        "?view=archive&t=" +

        Date.now();

    connection.async = true;


    // FINISH THE ARCHIVE REQUEST

    function finishRequest() {

        if (requestFinished) return;

        requestFinished = true;

        clearTimeout(timeout);

        connection.remove();

        if (!responseReceived) {

            status.textContent =

                "Unable to load previous worship services. Please visit our YouTube channel below.";

        }

    }


    connection.onload = finishRequest;

    connection.onerror = finishRequest;


    // PREVENT INDEFINITE LOADING

    const timeout = setTimeout(

        finishRequest,

        20000

    );


    document.head.appendChild(connection);

})();
})();
// ======================================
// NBFOP FINAL WORSHIP SCROLL ANIMATIONS
// ======================================

(function () {

    // ONLY RUN ON THE WATCH LIVE PAGE

    if (

        !document.body.classList.contains("nb-watch-page")

    ) {

        return;

    }


    // CHECK FOR BROWSER ANIMATION SUPPORT

    if (!("IntersectionObserver" in window)) {

        return;

    }


    // RESPECT REDUCED MOTION PREFERENCES

    const reducedMotion = window.matchMedia(

        "(prefers-reduced-motion: reduce)"

    );

    if (reducedMotion.matches) {

        return;

    }


    // FIND WORSHIP ELEMENTS TO ANIMATE

    const selector = [

        ".nb-worship-countdown",

        ".nb-worship-connect-heading",

        ".nb-worship-connect-card",

        ".sermons-section .section-heading",

        ".nb-replay-card",

        ".digital-section .section-heading",

        ".digital-section .video-card"

    ].join(",");


    // PREVENT DUPLICATE ANIMATION OBSERVERS

    const observed = new WeakSet();


    // CREATE THE SCROLL OBSERVER

    const observer = new IntersectionObserver(

        function (entries) {

            entries.forEach(function (entry) {

                if (entry.isIntersecting) {

                    entry.target.classList.add(

                        "nb-watch-entered"

                    );

                    observer.unobserve(

                        entry.target

                    );

                }

            });

        },

        {

            threshold: 0.1

        }

    );


    // REGISTER ELEMENTS FOR ANIMATION

    function observeElements(container) {

        const elements =

            container.querySelectorAll(selector);

        elements.forEach(function (element) {

            if (observed.has(element)) {

                return;

            }

            observed.add(element);

            observer.observe(element);

        });

    }


    // REGISTER EXISTING PAGE CONTENT

    observeElements(document);


    // FIND THE AUTOMATIC BROADCAST GRID

    const archiveGrid = document.getElementById(

        "nb-previous-services-grid"

    );


    // WATCH FOR AUTOMATICALLY GENERATED VIDEOS

    if (

        archiveGrid &&

        "MutationObserver" in window

    ) {

        const archiveUpdates = new MutationObserver(

            function () {

                observeElements(archiveGrid);

            }

        );

        archiveUpdates.observe(

            archiveGrid,

            {

                childList: true

            }

        );

    }

})();
