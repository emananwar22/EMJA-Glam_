/* =====================================================
   EMJA Glam - Makeup and Nail Art Studio
   JavaScript (beginner-friendly, no libraries needed)
   Contents:
     1. Mobile menu
     2. Header shadow, active link & back-to-top
     3. Scroll reveal animation
     4. Image fallback (if a photo is missing)
     5. Image viewer (lightbox)
     6. Personalized suggestions
     7. Booking request form
     8. Footer year
   ===================================================== */

/* Helper: short way to select elements */
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);


/* ---------- 1. MOBILE MENU ---------- */
const navToggle = $("#navToggle");
const mainNav = $("#mainNav");

function closeMenu() {
    mainNav.classList.remove("open");
    navToggle.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
}

navToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    navToggle.classList.toggle("open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
});

// Close the menu after a link is clicked (mobile)
$$("#mainNav a").forEach((link) => link.addEventListener("click", closeMenu));


/* ---------- 2. HEADER SHADOW, ACTIVE LINK & BACK-TO-TOP ---------- */
const header = $("#siteHeader");
const toTop = $("#toTop");
const sections = $$("main section[id]");
const navLinks = $$(".nav-link");

function onScroll() {
    // Add a shadow to the header after scrolling a little
    header.classList.toggle("scrolled", window.scrollY > 20);

    // Show the back-to-top button after scrolling down
    toTop.classList.toggle("show", window.scrollY > 600);

    // Highlight the nav link of the section currently on screen
    let currentId = "home";
    sections.forEach((section) => {
        if (window.scrollY >= section.offsetTop - 140) {
            currentId = section.id;
        }
    });
    navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === "#" + currentId);
    });
}
window.addEventListener("scroll", onScroll);
onScroll(); // run once on page load

toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));


/* ---------- 3. SCROLL REVEAL ANIMATION ---------- */
// Elements with class "reveal" fade in when they enter the screen
const revealItems = $$(".reveal");

if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target); // animate only once
            }
        });
    }, { threshold: 0.12 });

    revealItems.forEach((item) => observer.observe(item));
} else {
    // Very old browsers: just show everything
    revealItems.forEach((item) => item.classList.add("visible"));
}


/* ---------- 4. IMAGE FALLBACK ---------- */
// Photos can end up with different file endings (for example "hero.jpg",
// "hero.png" or "hero.jpg.png" when Windows hides the real extension).
// If the first file is not found, we try the other common endings in order.
// If none exist, the frame shows a soft pink gradient with the image label.
const imageEndings = [".jpg", ".jpg.png", ".png", ".jpeg", ".jpg.jpeg", ".webp"];

$$("img[data-fallback]").forEach((img) => {
    const frame = img.closest(".img-frame");
    const basePath = img.getAttribute("src").replace(/\.jpg$/i, ""); // e.g. "images/hero"
    let attempt = 0;

    const showFallback = () => frame.classList.add("no-image");

    // Try the next possible file ending, or give up and show the placeholder
    function tryNext() {
        attempt++;
        if (attempt < imageEndings.length) {
            img.src = basePath + imageEndings[attempt];
        } else {
            showFallback();
        }
    }

    img.addEventListener("error", tryNext);

    // The error may already have happened before this script ran
    if (img.complete && img.naturalWidth === 0) {
        tryNext();
    }
});


/* ---------- 5. IMAGE VIEWER (LIGHTBOX) ---------- */
const lightbox = $("#lightbox");
const lightboxImg = $("#lightboxImg");
const lightboxCaption = $("#lightboxCaption");

function openLightbox(img, title) {
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = title;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden"; // stop page scrolling behind
}

function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
}

$$(".gallery-card").forEach((card) => {
    card.addEventListener("click", () => {
        const frame = card.querySelector(".img-frame");
        if (frame.classList.contains("no-image")) return; // nothing to enlarge
        openLightbox(card.querySelector("img"), card.querySelector("h3").textContent);
    });
});

$("#lightboxClose").addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox(); // click outside the image
});
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lightbox.hidden) closeLightbox();
});


/* ---------- 6. PERSONALIZED SUGGESTIONS ---------- */
// All suggestion text lives in these objects, so you can edit it easily.

const occasionAdvice = {
    wedding: {
        title: "Wedding / Bridal",
        makeup: "A long-wear, photo-friendly base with softly defined eyes and a classic lip.",
        nails: "Pearl, nude or French-tip nails with delicate detailing to match your outfit.",
        tip: "Book a trial session a few weeks before the big day."
    },
    party: {
        title: "Party / Night Out",
        makeup: "Defined eyes with shimmer, glowing cheeks and a statement lip.",
        nails: "Glossy gel nails in a rich colour, or a little sparkle accent.",
        tip: "Choose either bold eyes or bold lips so the look stays balanced."
    },
    engagement: {
        title: "Engagement / Henna",
        makeup: "A radiant, warm-toned glam with luminous skin that suits bright outfits.",
        nails: "Colour-matched nails with gold or pearl accents.",
        tip: "Share a photo of your outfit so we can match the tones."
    },
    photoshoot: {
        title: "Photoshoot",
        makeup: "Smooth, matte-to-satin skin with sculpted cheeks and defined brows.",
        nails: "Neat nude or French nails that keep attention on the camera shot.",
        tip: "Camera light can wash out colour, so slightly richer lips and cheeks work well."
    },
    daily: {
        title: "Everyday / Office",
        makeup: "Fresh skin, neat brows, a touch of blush and a tinted lip balm.",
        nails: "A short, clean manicure in a soft neutral or sheer pink.",
        tip: "Keep it light — a quick, low-maintenance routine looks best."
    }
};

const styleAdvice = {
    natural: "Natural style: focus on skin, a soft flush and subtle definition around the eyes.",
    softglam: "Soft glam style: blend warm neutral eyeshadow, add soft lashes and finish with a satin lip.",
    glam: "Full glam style: flawless coverage, winged liner, lashes, contour and highlight.",
    bold: "Bold style: dramatic eyes or a vivid lip, with the rest of the face kept clean and polished."
};

const colorAdvice = {
    pink: "Pink: rosy blush and glossy pink lips create a fresh, feminine glow.",
    nude: "Nude: neutral browns and peach tones are elegant and suit almost every outfit.",
    red: "Red: a classic red lip with minimal eye makeup — timeless and confident.",
    gold: "Gold: golden shimmer on the eyelids and gold accents on nails add a luxe touch.",
    purple: "Purple: plum or lilac shadows make eyes pop, especially with brown eyes.",
    blue: "Blue: a soft blue liner or shadow adds a modern, playful twist.",
    green: "Green: olive or emerald shadows look striking and unique."
};

const suggestionForm = $("#suggestionForm");
const suggestionError = $("#suggestionError");
const suggestionResult = $("#suggestionResult");

suggestionForm.addEventListener("submit", (event) => {
    event.preventDefault(); // stop the page from reloading

    const occasion = $("#occasion").value;
    const style = $("#style").value;
    const colors = Array.from($$('input[name="colors"]:checked')).map((box) => box.value);

    // Validation: occasion and style are required
    if (!occasion || !style) {
        suggestionError.textContent = "Please choose an occasion and a makeup style.";
        suggestionResult.hidden = true;
        return;
    }
    suggestionError.textContent = "";

    const advice = occasionAdvice[occasion];

    // Build a bullet list for the chosen colours (or a default message)
    let colorList = "<li>No colour chosen — we'll pick shades that suit your skin tone and outfit.</li>";
    if (colors.length > 0) {
        colorList = colors.map((c) => "<li>" + colorAdvice[c] + "</li>").join("");
    }

    // Suggest a package that fits the occasion
    const packages = {
        wedding: "Bridal Glam Package",
        party: "Party Glam Package",
        engagement: "Party Glam Package",
        photoshoot: "Soft Glam Makeup + Classic Manicure",
        daily: "Everyday Fresh Package"
    };
    const suggestedService = packages[occasion];

    // Show the result
    suggestionResult.innerHTML = `
        <h3>Your Glam Suggestions</h3>
        <p>For your <strong>${advice.title}</strong> look, here is what we recommend:</p>

        <h4>Makeup</h4>
        <ul>
            <li>${advice.makeup}</li>
            <li>${styleAdvice[style]}</li>
        </ul>

        <h4>Nail Art</h4>
        <ul><li>${advice.nails}</li></ul>

        <h4>Colour Ideas</h4>
        <ul>${colorList}</ul>

        <h4>Helpful Tip</h4>
        <p>${advice.tip}</p>

        <p><strong>Suggested service:</strong> ${suggestedService}</p>
        <a href="#booking" class="btn btn-small" id="suggestBookBtn">Book This Look</a>
    `;
    suggestionResult.hidden = false;
    suggestionResult.scrollIntoView({ behavior: "smooth", block: "nearest" });

    // Pre-select the matching service in the booking form when possible
    $("#suggestBookBtn").addEventListener("click", () => selectService(suggestedService));
});


/* ---------- 7. BOOKING REQUEST FORM ---------- */
const bookingForm = $("#bookingForm");
const bookingError = $("#bookingError");
const bookingConfirm = $("#bookingConfirm");
const serviceSelect = $("#service");
const dateInput = $("#date");

// Do not allow past dates: set the minimum date to today
const today = new Date();
const todayString = today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");
dateInput.min = todayString;

// Select a service in the dropdown (only if it exists in the list)
function selectService(serviceName) {
    const option = Array.from(serviceSelect.options).find((opt) => opt.text === serviceName);
    if (option) serviceSelect.value = option.value || option.text;
}

// "Book This" buttons on the service cards
$$(".book-btn").forEach((button) => {
    button.addEventListener("click", () => {
        selectService(button.dataset.service);
        $("#booking").scrollIntoView({ behavior: "smooth" });
        setTimeout(() => $("#name").focus({ preventScroll: true }), 700);
    });
});

bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = $("#name").value.trim();
    const phone = $("#phone").value.trim();
    const service = serviceSelect.value;
    const date = dateInput.value;

    // Validation
    const phonePattern = /^[0-9+\-()\s]{7,18}$/; // digits, +, -, brackets and spaces

    if (!name || !phone || !service || !date) {
        bookingError.textContent = "Please fill in all the fields.";
        return;
    }
    if (!phonePattern.test(phone)) {
        bookingError.textContent = "Please enter a valid contact number.";
        return;
    }
    if (date < todayString) {
        bookingError.textContent = "Please choose today's date or a future date.";
        return;
    }
    bookingError.textContent = "";

    // Make the date easy to read, e.g. "Saturday, 20 December 2026"
    const prettyDate = new Date(date + "T00:00:00").toLocaleDateString("en-GB", {
        weekday: "long", day: "numeric", month: "long", year: "numeric"
    });

    // Escape the name so special characters cannot break the page
    const safeName = name.replace(/[&<>"']/g, (ch) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[ch]));

    // Show the confirmation message and hide the form
    bookingConfirm.innerHTML = `
        <div class="check-icon" aria-hidden="true">&#10003;</div>
        <h3>Thank you, ${safeName}!</h3>
        <p>Your booking request for <strong>${service}</strong> on
           <strong>${prettyDate}</strong> has been received.</p>
        <p>The EMJA Glam team will contact you on <strong>${phone.replace(/[<>&]/g, "")}</strong>
           to confirm your appointment time.</p>
        <button type="button" class="btn btn-outline btn-small" id="newBooking">Make Another Request</button>
    `;
    bookingConfirm.hidden = false;
    bookingForm.hidden = true;
    bookingConfirm.scrollIntoView({ behavior: "smooth", block: "center" });

    $("#newBooking").addEventListener("click", () => {
        bookingForm.reset();
        bookingForm.hidden = false;
        bookingConfirm.hidden = true;
    });
});


/* ---------- 8. FOOTER YEAR ---------- */
$("#year").textContent = new Date().getFullYear();
