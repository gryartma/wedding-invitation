
// =========================================
// WEDDING INVITATION JAVASCRIPT
// =========================================


// =========================================
// 1. BACKGROUND MUSIC
// =========================================

const backgroundMusic = document.getElementById("background-music");
const musicToggle = document.getElementById("music-toggle");

function updateMusicButton() {
    if (!backgroundMusic || !musicToggle) return;

    musicToggle.textContent = backgroundMusic.paused
        ? "Putar Musik"
        : "Matikan Musik";
}

async function playMusic() {
    if (!backgroundMusic) return;

    try {
        await backgroundMusic.play();
        updateMusicButton();
    } catch (error) {
        updateMusicButton();
        console.log("Autoplay belum diizinkan oleh browser.");
    }
}

if (backgroundMusic && musicToggle) {
    updateMusicButton();

    // Mencoba autoplay
    playMusic();

    // Musik dimulai setelah interaksi pertama pengguna
    const startMusicAfterInteraction = async () => {
        if (backgroundMusic.paused) {
            await playMusic();
        }

        if (!backgroundMusic.paused) {
            document.removeEventListener("click", startMusicAfterInteraction);
            document.removeEventListener("touchstart", startMusicAfterInteraction);
        }
    };

    document.addEventListener("click", startMusicAfterInteraction);
    document.addEventListener("touchstart", startMusicAfterInteraction);

    // Tombol musik
    musicToggle.addEventListener("click", async (event) => {
        event.stopPropagation();

        if (backgroundMusic.paused) {
            await playMusic();
        } else {
            backgroundMusic.pause();
            updateMusicButton();
        }
    });

    backgroundMusic.addEventListener("play", updateMusicButton);
    backgroundMusic.addEventListener("pause", updateMusicButton);
}


// =========================================
// 2. NAMA TAMU UNDANGAN
// =========================================

const guestNameElement = document.getElementById("guest-name");

if (guestNameElement) {
    const urlParams = new URLSearchParams(window.location.search);
    const guestName = urlParams.get("to");

    if (guestName) {
        guestNameElement.textContent = guestName.replace(/\+/g, " ");
    }
}


// =========================================
// 3. COUNTDOWN PERNIKAHAN
// =========================================

// TANGGAL SEMENTARA
// Format: Tahun, Bulan (0-11), Tanggal, Jam, Menit, Detik
// 1 Januari 2027 pukul 08.00 WIB

const weddingDate = new Date(
    2027,
    0,
    1,
    8,
    0,
    0
).getTime();

function updateCountdown() {
    const daysElement = document.getElementById("days");
    const hoursElement = document.getElementById("hours");
    const minutesElement = document.getElementById("minutes");
    const secondsElement = document.getElementById("seconds");

    if (
        !daysElement ||
        !hoursElement ||
        !minutesElement ||
        !secondsElement
    ) return;

    const now = Date.now();
    const distance = weddingDate - now;

    if (distance <= 0) {
        daysElement.textContent = "00";
        hoursElement.textContent = "00";
        minutesElement.textContent = "00";
        secondsElement.textContent = "00";
        return;
    }

    const days = Math.floor(
        distance / (1000 * 60 * 60 * 24)
    );

    const hours = Math.floor(
        (distance % (1000 * 60 * 60 * 24)) /
        (1000 * 60 * 60)
    );

    const minutes = Math.floor(
        (distance % (1000 * 60 * 60)) /
        (1000 * 60)
    );

    const seconds = Math.floor(
        (distance % (1000 * 60)) /
        1000
    );

    daysElement.textContent = String(days).padStart(2, "0");
    hoursElement.textContent = String(hours).padStart(2, "0");
    minutesElement.textContent = String(minutes).padStart(2, "0");
    secondsElement.textContent = String(seconds).padStart(2, "0");
}

updateCountdown();
setInterval(updateCountdown, 1000);


// =========================================
// 4. RSVP / KONFIRMASI KEHADIRAN
// =========================================

const rsvpForm = document.getElementById("rsvp-form");

if (rsvpForm) {
    rsvpForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const guestName = rsvpForm.elements["guestName"];
        const guestCount = rsvpForm.elements["guestCount"];
        const attendance = rsvpForm.elements["attendance"];

        if (!guestName || !guestCount || !attendance) return;

        const name = guestName.value.trim();
        const count = Number(guestCount.value);
        const status = attendance.value;

        if (!name || !count || count < 1 || !status) {
            alert("Mohon lengkapi semua data RSVP dengan benar.");
            return;
        }

        const message =
            `Halo, saya ${name}.\n` +
            `Jumlah tamu: ${count} orang.\n` +
            `Konfirmasi kehadiran: ${status}.`;

        // ISI NOMOR WHATSAPP TUJUAN
        // Format: 628xxxxxxxxxx
        // Tanpa tanda + atau spasi.

        const whatsappNumber = "";

        if (!whatsappNumber) {
            alert("Form RSVP belum terhubung ke nomor WhatsApp tujuan.");
            return;
        }

        const whatsappURL =
            `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

        window.open(whatsappURL, "_blank");
    });
}


// =========================================
// 5. WISHES / UCAPAN DAN DOA
// =========================================

const wishesForm = document.getElementById("wishes-form");
const wishesList = document.querySelector(".wishes-list");

if (wishesForm) {
    wishesForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const wishName = wishesForm.elements["wishName"];
        const message = wishesForm.elements["message"];

        if (!wishName || !message || !wishesList) return;

        const name = wishName.value.trim();
        const text = message.value.trim();

        if (!name || !text) {
            alert("Mohon isi nama dan ucapan terlebih dahulu.");
            return;
        }

        const wishItem = document.createElement("div");
        wishItem.className = "wish-item";

        const nameElement = document.createElement("h4");
        nameElement.textContent = name;

        const messageElement = document.createElement("p");
        messageElement.textContent = text;

        wishItem.appendChild(nameElement);
        wishItem.appendChild(messageElement);

        wishesList.prepend(wishItem);

        wishesForm.reset();

        alert("Terima kasih atas ucapan dan doanya!");
    });
}


// =========================================
// 6. COPY NOMOR REKENING
// =========================================

document.querySelectorAll(".copy-button").forEach((button) => {
    button.addEventListener("click", async () => {
        const accountNumber =
            button.dataset.account ||
            button.parentElement
                ?.querySelector(".account-number")
                ?.textContent;

        if (!accountNumber || accountNumber.trim() === "") {
            alert("Nomor rekening belum tersedia.");
            return;
        }

        try {
            await navigator.clipboard.writeText(accountNumber.trim());

            const originalText = button.textContent;
            button.textContent = "Berhasil Disalin!";

            setTimeout(() => {
                button.textContent = originalText;
            }, 2000);

        } catch (error) {
            alert("Gagal menyalin. Silakan salin nomor rekening secara manual.");
        }
    });
});


// =========================================
// 7. GALLERY SLIDER
// =========================================

const galleryTrack = document.querySelector(".gallery-track");

if (galleryTrack) {
    let isDragging = false;
    let startX = 0;
    let scrollLeft = 0;

    galleryTrack.addEventListener("mousedown", (event) => {
        if (event.button !== 0) return;

        isDragging = true;
        startX = event.pageX;
        scrollLeft = galleryTrack.scrollLeft;

        galleryTrack.classList.add("dragging");
    });

    document.addEventListener("mouseup", () => {
        isDragging = false;
        galleryTrack.classList.remove("dragging");
    });

    galleryTrack.addEventListener("mouseleave", () => {
        isDragging = false;
        galleryTrack.classList.remove("dragging");
    });

    galleryTrack.addEventListener("mousemove", (event) => {
        if (!isDragging) return;

        event.preventDefault();

        const distance = (event.pageX - startX) * 1.5;
        galleryTrack.scrollLeft = scrollLeft - distance;
    });

    galleryTrack.addEventListener("touchstart", () => {
        galleryTrack.classList.add("dragging");
    }, { passive: true });

    galleryTrack.addEventListener("touchend", () => {
        galleryTrack.classList.remove("dragging");
    }, { passive: true });
}


// =========================================
// 8. WEDDING JOURNEY
// =========================================

const journeyContent = document.querySelector(".journey-content");

if (journeyContent) {
    journeyContent.style.scrollBehavior = "smooth";
}


// =========================================
// END OF SCRIPT
// =========================================
