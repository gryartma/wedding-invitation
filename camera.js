
/* =========================================
   1. CAMERA ELEMENTS
========================================= */

const cameraPreview = document.getElementById("camera-preview");
const cameraCanvas = document.getElementById("camera-canvas");

const startCameraButton = document.getElementById("start-camera");
const takePhotoButton = document.getElementById("take-photo");
const switchCameraButton = document.getElementById("switch-camera");

const cameraStatus = document.getElementById("camera-status");
const cameraViewStatus = document.getElementById("camera-view-status");

const cameraFlash = document.getElementById("camera-flash");
const flashToggleButton = document.getElementById("flash-toggle");

const capturedPhotosContainer = document.getElementById("captured-photos");
const emptyPhotos = document.getElementById("empty-photos");
const photoCount = document.getElementById("photo-count");

const uploadPhotosButton = document.getElementById("upload-photos");
const uploadStatus = document.getElementById("upload-status");

const photoModal = document.getElementById("photo-modal");
const fullPhotoPreview = document.getElementById("full-photo-preview");
const closePhotoPreview = document.getElementById("close-photo-preview");
const modalSelectPhoto = document.getElementById("modal-select-photo");
const modalDeletePhoto = document.getElementById("modal-delete-photo");

const filterButtons = document.querySelectorAll(".filter-button");


/* =========================================
   2. CAMERA SETTINGS
========================================= */

// Google Apps Script URL
const SCRIPT_URL =
"https://script.google.com/macros/s/AKfycbx5OOeEF8aDRyyYum6MZRyNCM1Bkr0If256UzKmYDQ_yHVpEjl5dvO9uDh7UG_JOxQUJg/exec";

let cameraStream = null;
let currentCamera = "environment";

let selectedFilter = "original";
let isFlashOn = false;


let photos = [];
let selectedPhotos = [];
let activePhotoId = null;

// Menyimpan ID foto yang sudah dipilih atau dihapus
let processedPhotoIds = new Set();



/* =========================================
   3. CAMERA PREVIEW FILTERS
========================================= */

const cameraFilters = {

    original: "none",

    "digi-vintage":
        "sepia(8%) saturate(88%) hue-rotate(8deg) contrast(94%) brightness(104%)",

    "digi-flash":
        "sepia(8%) saturate(84%) hue-rotate(5deg) contrast(92%) brightness(90%)"

};

/* =========================================
   CAMERA MIRROR
========================================= */

function updateCameraMirror() {

    cameraPreview.classList.toggle(
        "mirror",
        currentCamera === "user"
    );

}
/* =========================================
   4. CAMERA FOCUS MODE
========================================= */

// Mengunci gestur scroll pada viewfinder,
// bukan seluruh halaman.

function enableCameraFocus() {

    document.body.classList.add("camera-focus-mode");

}

function disableCameraFocus() {

    document.body.classList.remove("camera-focus-mode");

}


/* =========================================
   5. OPEN CAMERA
========================================= */

async function openCamera() {

    if (cameraStream) {

        closeCamera();
        return;

    }

    try {

        cameraStatus.textContent = "Opening camera...";

        cameraStream = await navigator.mediaDevices.getUserMedia({

            video: {
                facingMode: currentCamera
            },

            audio: false

        });

        cameraPreview.srcObject = cameraStream;

        await cameraPreview.play();

        updateCameraMirror();

        enableCameraFocus();

        startCameraButton.classList.add("active");

        startCameraButton.querySelector("span").textContent =
            "Camera Active";

        cameraViewStatus.textContent = "CAMERA ACTIVE";

        cameraStatus.textContent = "Your camera is ready!";

        takePhotoButton.disabled = false;
        switchCameraButton.disabled = false;

        flashToggleButton.disabled = false;

        updateFlashVisibility();

    } catch (error) {

        console.error("Camera error:", error);

        cameraStream = null;

        disableCameraFocus();

        cameraStatus.textContent =
            "Unable to open camera. Please check camera permission.";

        cameraViewStatus.textContent = "CAMERA OFF";

        startCameraButton.classList.remove("active");

        startCameraButton.querySelector("span").textContent =
            "Open Camera";

        takePhotoButton.disabled = true;
        switchCameraButton.disabled = true;

    }

}


/* =========================================
   6. CLOSE CAMERA
========================================= */

function closeCamera() {

    if (cameraStream) {

        cameraStream.getTracks().forEach(track => {
            track.stop();
        });

        cameraStream = null;

    }

    cameraPreview.srcObject = null;

    isFlashOn = false;

    flashToggleButton.textContent = "Flash OFF";

    startCameraButton.classList.remove("active");

    startCameraButton.querySelector("span").textContent =
        "Open Camera";

    cameraViewStatus.textContent = "CAMERA OFF";

    cameraStatus.textContent = "Camera is turned off.";

    takePhotoButton.disabled = true;
    switchCameraButton.disabled = true;

    flashToggleButton.disabled = true;

    disableCameraFocus();

    updateFlashVisibility();

}

startCameraButton.addEventListener("click", openCamera);


/* =========================================
   7. SWITCH CAMERA
========================================= */

async function switchCamera() {

    if (!cameraStream) {

        cameraStatus.textContent = "Please open the camera first.";

        return;

    }

    const previousCamera = currentCamera;

    if (isFlashOn) {
        await setCameraFlash(false);
    }

    cameraStream.getTracks().forEach(track => track.stop());

    cameraStream = null;

    currentCamera =
        currentCamera === "environment"
            ? "user"
            : "environment";

    try {

        cameraStream = await navigator.mediaDevices.getUserMedia({

            video: {
                facingMode: currentCamera
            },

            audio: false

        });

        cameraPreview.srcObject = cameraStream;

        await cameraPreview.play();

        updateCameraMirror();

        isFlashOn = false;

        flashToggleButton.textContent = "Flash OFF";

        flashToggleButton.disabled = false;

        cameraStatus.textContent =
            currentCamera === "environment"
                ? "Rear camera active."
                : "Front camera active.";

        updateFlashVisibility();

    } catch (error) {

        console.error("Switch camera error:", error);

        currentCamera = previousCamera;

        cameraStatus.textContent =
            "Unable to switch camera. Please try again.";

        closeCamera();

    }

}

switchCameraButton.addEventListener("click", switchCamera);


/* =========================================
   8. FLASH CONTROL
========================================= */

async function setCameraFlash(status) {

    try {

        if (!cameraStream) return false;

        const videoTrack = cameraStream.getVideoTracks()[0];

        if (!videoTrack) return false;

        if (
            typeof videoTrack.getCapabilities !== "function" ||
            typeof videoTrack.applyConstraints !== "function"
        ) {
            return false;
        }

        const capabilities = videoTrack.getCapabilities();

        if (!capabilities.torch) {
            return false;
        }

        await videoTrack.applyConstraints({

            advanced: [
                { torch: status }
            ]

        });

        isFlashOn = status;

        flashToggleButton.textContent =
            isFlashOn ? "Flash ON" : "Flash OFF";

        return true;

    } catch (error) {

        console.error("Flash error:", error);

        return false;

    }

}


flashToggleButton.addEventListener("click", async () => {

    const result = await setCameraFlash(!isFlashOn);

    if (!result) {

        cameraStatus.textContent =
            "Flash is not supported on this device. Please use manual flash if available.";

    }

});


/* =========================================
   9. SHOW FLASH ONLY ON FLASH FILTER
========================================= */

function updateFlashVisibility() {

    const showFlash = selectedFilter === "digi-flash";

    cameraFlash.hidden = !showFlash;

    if (!showFlash && isFlashOn) {

        setCameraFlash(false);

    }

}


/* =========================================
   10. FILTER SELECTION
========================================= */

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        selectedFilter = button.dataset.filter;

        filterButtons.forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        cameraPreview.style.filter =
            cameraFilters[selectedFilter];

        updateFlashVisibility();

        cameraStatus.textContent =
            selectedFilter === "original"
                ? "Original filter selected."
                : selectedFilter === "digi-vintage"
                    ? "Vintage filter selected."
                    : "Flash filter selected.";

    });

});

cameraPreview.style.filter = cameraFilters.original;


/* =========================================
   11. IMAGE EFFECT ENGINE
========================================= */

function applyDigiEffect(canvas, filterName) {

    if (filterName === "original") return;

    const ctx = canvas.getContext("2d");

    const width = canvas.width;
    const height = canvas.height;

    const imageData = ctx.getImageData(0, 0, width, height);
    const pixels = imageData.data;

    const clamp = value =>
        Math.max(0, Math.min(255, value));


    /* =====================================
       DIGI VINTAGE
    ===================================== */

    if (filterName === "digi-vintage") {

        const centerX = width / 2;
        const centerY = height / 2;

        for (let i = 0; i < pixels.length; i += 4) {

            let r = pixels[i];
            let g = pixels[i + 1];
            let b = pixels[i + 2];

            const originalR = r;
            const originalG = g;
            const originalB = b;

            const originalBrightness = (r + g + b) / 3;

            const isSkin =
                originalR > originalG &&
                originalG > originalB &&
                originalR - originalG > 12 &&
                originalR - originalB > 20 &&
                originalBrightness > 55 &&
                originalBrightness < 235;

            const exposure = Math.pow(2, 0.25);

            r *= exposure;
            g *= exposure;
            b *= exposure;

            const contrast = 0.82;

            r = (r - 128) * contrast + 128;
            g = (g - 128) * contrast + 128;
            b = (b - 128) * contrast + 128;

            const brightness = (r + g + b) / 3;

            const shadowMask =
                Math.max(0, (145 - brightness) / 145);

            r += 22 * shadowMask;
            g += 22 * shadowMask;
            b += 22 * shadowMask;

            const highlightMask =
                Math.max(0, (brightness - 155) / 100);

            r -= 25 * highlightMask;
            g -= 25 * highlightMask;
            b -= 25 * highlightMask;

            const blackMask =
                Math.max(0, (65 - brightness) / 65);

            r += 28 * blackMask;
            g += 28 * blackMask;
            b += 28 * blackMask;

            r += 5;
            g += 1;
            b -= 4;

            g -= 1.5;

            if (!isSkin) {

                const tealAmount = shadowMask * 0.14;

                r -= 3 * tealAmount;
                g += 5 * tealAmount;
                b += 6 * tealAmount;

            }

            if (!isSkin) {

                const midtoneMask =
                    Math.max(0, 1 - Math.abs(brightness - 125) / 100);

                const midtoneAmount = midtoneMask * 0.05;

                r -= 1 * midtoneAmount;
                g += 2 * midtoneAmount;
                b += 2 * midtoneAmount;

            }

            if (g > r * 0.85 && g > b * 1.05) {

                g -= isSkin ? 0 : 2;

            }

            const gray =
                0.299 * r + 0.587 * g + 0.114 * b;

            const saturation = 0.88;

            r = gray + (r - gray) * saturation;
            g = gray + (g - gray) * saturation;
            b = gray + (b - gray) * saturation;

            if (isSkin) {

                r += 1.5;
                g += 0.5;

            }

            const pixelIndex = i / 4;

            const x = pixelIndex % width;
            const y = Math.floor(pixelIndex / width);

            const dx = (x - centerX) / centerX;
            const dy = (y - centerY) / centerY;

            const distance =
                Math.sqrt(dx * dx + dy * dy) / Math.SQRT2;

            const vignetteMask =
                Math.max(0, (distance - 0.35) / 0.65);

            const vignette =
                vignetteMask * vignetteMask * 0.12;

            r *= (1 - vignette);
            g *= (1 - vignette);
            b *= (1 - vignette);

            const grain = (Math.random() - 0.5) * 5;

            r += grain;
            g += grain;
            b += grain;

            pixels[i] = clamp(r);
            pixels[i + 1] = clamp(g);
            pixels[i + 2] = clamp(b);

        }

        ctx.putImageData(imageData, 0, 0);

        return;

    }


    /* =====================================
       DIGI FLASH
    ===================================== */

    if (filterName === "digi-flash") {

        const centerX = width / 2;
        const centerY = height / 2;

        const grainNoise = new Float32Array(width * height);

        for (let i = 0; i < grainNoise.length; i++) {

            grainNoise[i] = (Math.random() - 0.5) * 36;

        }

        for (let i = 0; i < pixels.length; i += 4) {

            let r = pixels[i];
            let g = pixels[i + 1];
            let b = pixels[i + 2];

            const originalBrightness = (r + g + b) / 3;

            // Exposure -0.55
            const exposure = Math.pow(2, -0.55);

            r *= exposure;
            g *= exposure;
            b *= exposure;

            // Contrast -8
            const contrast = 0.92;

            r = (r - 128) * contrast + 128;
            g = (g - 128) * contrast + 128;
            b = (b - 128) * contrast + 128;

            // Highlights -42
            const highlightMask =
                Math.max(0, (originalBrightness - 130) / 125);

            r -= 42 * highlightMask;
            g -= 42 * highlightMask;
            b -= 42 * highlightMask;

            // Shadows +8
            const shadowMask =
                Math.max(0, (110 - originalBrightness) / 110);

            r += 8 * shadowMask;
            g += 8 * shadowMask;
            b += 8 * shadowMask;

            // Whites -32
            const whiteMask =
                Math.max(0, (originalBrightness - 205) / 50);

            r -= 32 * whiteMask;
            g -= 32 * whiteMask;
            b -= 32 * whiteMask;

            // Blacks +30
            const blackMask =
                Math.max(0, (75 - originalBrightness) / 75);

            r += 30 * blackMask;
            g += 30 * blackMask;
            b += 30 * blackMask;

            // Temperature and tint approximation
            r -= 2;
            g -= 1;
            b += 2;

            // Olive / teal shadow grading
            r -= 4 * shadowMask;
            g += 5 * shadowMask;
            b += 7 * shadowMask;

            // Green highlights
            const greenHighlightMask =
                Math.max(0, (originalBrightness - 150) / 105);

            g += 2 * greenHighlightMask;

            // Midtone grading
            const midtoneMask =
                Math.max(0, 1 - Math.abs(originalBrightness - 125) / 100);

            r -= 1.5 * midtoneMask;
            g += 2.5 * midtoneMask;
            b += 1.5 * midtoneMask;

            // Saturation -16
            const gray =
                0.299 * r + 0.587 * g + 0.114 * b;

            const saturation = 0.84;

            r = gray + (r - gray) * saturation;
            g = gray + (g - gray) * saturation;
            b = gray + (b - gray) * saturation;

            // Olive matte wash
            r += 2;
            g += 5;
            b += 1;

            // Pixel position
            const pixelIndex = i / 4;

            const x = pixelIndex % width;
            const y = Math.floor(pixelIndex / width);

            const dx = (x - centerX) / centerX;
            const dy = (y - centerY) / centerY;

            // Flash center glow
            const distance = Math.sqrt(dx * dx + dy * dy);

            const centerGlow =
                Math.max(0, 1 - distance / 0.85);

            const glow =
                centerGlow * centerGlow * 22;

            r += glow;
            g += glow * 0.94;
            b += glow * 0.82;

            // Edge falloff and vignette
            const normalizedDistance =
                Math.sqrt(dx * dx + dy * dy) / Math.SQRT2;

            const vignetteStart = 0.40;

            const vignetteMask =
                Math.max(
                    0,
                    (normalizedDistance - vignetteStart) /
                    (1 - vignetteStart)
                );

            const edgeFalloff =
                vignetteMask * vignetteMask * 0.45;

            const vignette = 0.28 * vignetteMask;

            const edgeFactor =
                1 - edgeFalloff - vignette;

            r *= edgeFactor;
            g *= edgeFactor;
            b *= edgeFactor;

            // Bloom
            const bloomMask =
                Math.max(0, (originalBrightness - 175) / 80);

            const bloom = bloomMask * 14;

            r += bloom;
            g += bloom;
            b += bloom;

            // Film grain
            const grain = grainNoise[pixelIndex] * 0.55;

            r += grain;
            g += grain;
            b += grain;

            // Dust particles
            const dustSeed =
                (pixelIndex * 9301 + 49297) % 233280;

            const dustRandom = dustSeed / 233280;

            if (dustRandom > 0.997) {

                r += 28;
                g += 25;
                b += 20;

            }

            pixels[i] = clamp(r);
            pixels[i + 1] = clamp(g);
            pixels[i + 2] = clamp(b);

        }

        ctx.putImageData(imageData, 0, 0);

    }

}


/* =========================================
   12. TAKE PHOTO
========================================= */

function takePhoto() {

    if (!cameraStream) {

        cameraStatus.textContent =
            "Please open the camera first.";

        return;

    }

    if (!cameraPreview.videoWidth) {

        cameraStatus.textContent =
            "Camera is not ready yet.";

        return;

    }

    cameraCanvas.width = cameraPreview.videoWidth;
    cameraCanvas.height = cameraPreview.videoHeight;

    const ctx = cameraCanvas.getContext("2d");

    // Mirror selfie camera
    if (currentCamera === "user") {

        ctx.translate(cameraCanvas.width, 0);
        ctx.scale(-1, 1);

    }

    ctx.drawImage(
        cameraPreview,
        0,
        0,
        cameraCanvas.width,
        cameraCanvas.height
    );

    // Apply selected filter
    applyDigiEffect(cameraCanvas, selectedFilter);

    const photoData = cameraCanvas.toDataURL(
        "image/jpeg",
        0.90
    );

    const photo = {

        id: Date.now() + Math.random(),
        data: photoData,
        selected: false

    };

    photos.push(photo);

    renderPhoto(photo);

    updatePhotoCount();

    cameraStatus.textContent = "Photo captured successfully!";

}

takePhotoButton.addEventListener("click", takePhoto);



function renderPhoto(photo) {

    emptyPhotos.hidden = true;

    const photoItem = document.createElement("div");

    photoItem.className = "photo-item";
    photoItem.dataset.id = photo.id;

    const thumbnail = document.createElement("img");

    thumbnail.src = photo.data;
    thumbnail.alt = "Captured photo";

    thumbnail.addEventListener("click", () => {
        openPhotoPreview(photo.id);
    });

    photoItem.appendChild(thumbnail);

    capturedPhotosContainer.appendChild(photoItem);

    updatePhotoItem(photo);

}




function updatePhotoItem(photo) {

    const photoItem =
        capturedPhotosContainer.querySelector(
            `[data-id="${photo.id}"]`
        );

    if (!photoItem) return;

    photoItem.classList.toggle(
        "selected",
        photo.selected
    );

}

/* =========================================
   14. SELECT PHOTO
========================================= */


function togglePhotoSelection(photoId) {

    const photo = photos.find(item => item.id === photoId);

    if (!photo) return;

    photo.selected = !photo.selected;

    processedPhotoIds.add(photoId);

    updatePhotoItem(photo);
    updatePhotoCount();
    updateUploadButton();

}




/* =========================================
   PHOTO REVIEW NAVIGATION
========================================= */

function goToNextUnprocessedPhoto(currentPhotoId) {

    const currentIndex = photos.findIndex(
        photo => photo.id === currentPhotoId
    );

    // Jika foto yang sedang diproses sudah tidak ditemukan
    if (currentIndex === -1) {
        closePreview();
        return;
    }

    // Cari foto berikutnya yang belum diproses
    for (let i = 1; i < photos.length; i++) {

        const nextIndex = (currentIndex + i) % photos.length;
        const nextPhoto = photos[nextIndex];

        if (!processedPhotoIds.has(nextPhoto.id)) {

            openPhotoPreview(nextPhoto.id);
            return;

        }

    }

    // Semua foto sudah diperiksa
    closePreview();

}


/* =========================================
   16. PHOTO COUNTER
========================================= */

function updatePhotoCount() {

    const total = photos.length;

    const selected = photos.filter(
        photo => photo.selected
    ).length;

    photoCount.textContent =
        `${total} Photos · ${selected} Selected`;

}


/* =========================================
   17. UPLOAD BUTTON STATE
========================================= */

function updateUploadButton() {

    const selectedCount = photos.filter(
        photo => photo.selected
    ).length;

    uploadPhotosButton.disabled = selectedCount === 0;

    uploadPhotosButton.textContent =
        selectedCount > 0
            ? `Upload Selected Photos (${selectedCount})`
            : "Upload Selected Photos";

}


/* =========================================
   18. FULL SCREEN PHOTO PREVIEW
========================================= */

function openPhotoPreview(photoId) {

    const photo = photos.find(item => item.id === photoId);

    if (!photo) return;

    activePhotoId = photoId;

    fullPhotoPreview.src = photo.data;

    photoModal.hidden = false;

    photoModal.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";

    updateModalControls(photo);

}


function closePreview() {

    photoModal.hidden = true;

    photoModal.setAttribute("aria-hidden", "true");

    fullPhotoPreview.src = "";

    activePhotoId = null;

    document.body.style.overflow = "";

}


function updateModalControls(photo) {

    modalSelectPhoto.textContent =
        photo.selected ? "Selected" : "Select Photo";

    modalSelectPhoto.classList.toggle(
        "selected",
        photo.selected
    );

}

/* =========================================
   PHOTO PREVIEW AND DELETE CONTROLS
========================================= */

// Close photo preview
closePhotoPreview.addEventListener("click", closePreview);


// Select photo and continue
modalSelectPhoto.addEventListener("click", () => {

    if (activePhotoId === null) return;

    const currentPhotoId = activePhotoId;

    // Select current photo
    togglePhotoSelection(currentPhotoId);

    // Move to the next unprocessed photo
    goToNextUnprocessedPhoto(currentPhotoId);

});


// Delete photo and continue
function deletePhoto(photoId) {

    const photo = photos.find(
        item => item.id === photoId
    );

    if (!photo) return;

    // Mark photo as processed
    processedPhotoIds.add(photoId);

    // Find the next photo before deleting current photo
    goToNextUnprocessedPhoto(photoId);

    // Remove photo from the collection
    photos = photos.filter(
        item => item.id !== photoId
    );

    selectedPhotos = selectedPhotos.filter(
        item => item !== photoId
    );

    // Remove thumbnail
    const photoItem =
        capturedPhotosContainer.querySelector(
            `[data-id="${photoId}"]`
        );

    if (photoItem) {
        photoItem.remove();
    }

    // Update collection information
    emptyPhotos.hidden = photos.length > 0;

    updatePhotoCount();
    updateUploadButton();

    cameraStatus.textContent = "Photo deleted.";

}


// Delete button
modalDeletePhoto.addEventListener("click", () => {

    if (activePhotoId === null) return;

    deletePhoto(activePhotoId);

});


// Close preview when clicking outside the photo
photoModal.addEventListener("click", event => {

    if (event.target === photoModal) {
        closePreview();
    }

});

document.addEventListener("keydown", event => {

    if (
        event.key === "Escape" &&
        !photoModal.hidden
    ) {
        closePreview();
    }

});


/* =========================================
   19. UPLOAD PHOTOS TO GOOGLE DRIVE
========================================= */

async function uploadSelectedPhotos() {

    const selected = photos.filter(
        photo => photo.selected
    );

    if (selected.length === 0) {

        uploadStatus.textContent =
            "Please select photos first.";

        return;

    }

    uploadPhotosButton.disabled = true;

    let completed = 0;

    uploadStatus.textContent =
        "Preparing photos for upload...";

    try {

        for (const photo of selected) {

            uploadStatus.textContent =
                `Uploading ${completed + 1} of ${selected.length}...`;

            await fetch(SCRIPT_URL, {

                method: "POST",

                mode: "no-cors",

                headers: {
                    "Content-Type": "text/plain;charset=utf-8"
                },

                body: JSON.stringify({
                    image: photo.data
                })

            });

            completed++;

        }

        uploadStatus.textContent =
            `${completed} upload request(s) sent. Please check Google Drive.`;

        // Hapus foto yang sudah dikirim dari pilihan,
        // tetapi tetap simpan foto di preview lokal.
        selected.forEach(photo => {
            photo.selected = false;
            updatePhotoItem(photo);
        });

        updatePhotoCount();

    } catch (error) {

        console.error("Upload error:", error);

        uploadStatus.textContent =
            "Upload request failed. Please try again.";

    }

    updateUploadButton();

}

uploadPhotosButton.addEventListener(
    "click",
    uploadSelectedPhotos
);


/* =========================================
   20. INITIAL CAMERA STATE
========================================= */

takePhotoButton.disabled = true;
switchCameraButton.disabled = true;
flashToggleButton.disabled = true;

cameraFlash.hidden = true;

emptyPhotos.hidden = false;

updatePhotoCount();
updateUploadButton();


/* =========================================
   21. CLEANUP WHEN LEAVING PAGE
========================================= */

window.addEventListener("pagehide", () => {

    if (cameraStream) {

        cameraStream.getTracks().forEach(track => {
            track.stop();
        });

        cameraStream = null;

    }

    disableCameraFocus();

});
