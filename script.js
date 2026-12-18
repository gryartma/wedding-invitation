
// =================================
// WEDDING INVITATION JAVASCRIPT
// =================================

// File ini digunakan untuk fitur utama
// pada halaman index.html.

// Wedding Camera sudah dipindahkan
// ke camera.js pada halaman camera.html.


// =================================
// BACKGROUND MUSIC
// =================================

const backgroundMusic = document.getElementById("background-music");
const musicToggle = document.getElementById("music-toggle");


// Status apakah musik sudah pernah berhasil diputar
let musicStarted = false;


// Fungsi memperbarui tulisan tombol
function updateMusicButton() {
    if (!backgroundMusic || !musicToggle) return;

    musicToggle.textContent = backgroundMusic.paused
        ? "Putar Musik"
        : "Matikan Musik";
}


// Fungsi memutar musik
function playMusic() {
    if (!backgroundMusic) return;

    backgroundMusic.play()
        .then(() => {
            musicStarted = true;
            updateMusicButton();
        })
        .catch(() => {
            updateMusicButton();
            console.log("Autoplay diblokir oleh browser.");
        });
}


// Coba putar musik otomatis ketika halaman dibuka
if (backgroundMusic && musicToggle) {
    playMusic();
}


// =================================
// AUTOPLAY CADANGAN
// =================================

// Jika autoplay diblokir browser,
// coba putar musik setelah interaksi pertama.

function startMusicAfterInteraction() {
    if (!musicStarted) {
        playMusic();
    }

    document.removeEventListener(
        "click",
        startMusicAfterInteraction
    );

    document.removeEventListener(
        "touchstart",
        startMusicAfterInteraction
    );
}

document.addEventListener(
    "click",
    startMusicAfterInteraction
);

document.addEventListener(
    "touchstart",
    startMusicAfterInteraction
);


// =================================
// MUSIC PLAY / PAUSE BUTTON
// =================================

if (musicToggle && backgroundMusic) {

    musicToggle.addEventListener("click", (event) => {

        // Mencegah klik tombol dianggap
        // sebagai interaksi autoplay cadangan.
        event.stopPropagation();

        if (backgroundMusic.paused) {
            playMusic();
        } else {
            backgroundMusic.pause();
            updateMusicButton();
        }

    });

}
