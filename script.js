
// =================================
// WEDDING CAMERA
// =================================

// Mengambil elemen kamera dari HTML
const cameraPreview = document.getElementById("camera-preview");
const startCameraButton = document.getElementById("start-camera");
const cameraStatus = document.getElementById("camera-status");
// =================================
// CAMERA FLASH ELEMENTS
// =================================

const cameraFlash = document.getElementById("camera-flash");
const flashToggleButton = document.getElementById("flash-toggle");

let isFlashOn = false;
cameraFlash.hidden = true;
flashToggleButton.disabled = true;

// Pengaturan kamera
let cameraStream = null;
// =================================
// CAMERA FLASH CONTROL
// =================================

async function setCameraFlash(status) {

    try {

        if (!cameraStream) {
            return false;
        }

        const videoTrack = cameraStream.getVideoTracks()[0];

        if (!videoTrack) {
            return false;
        }

        // Periksa dukungan kontrol flash
        if (
            typeof videoTrack.getCapabilities !== "function" ||
            typeof videoTrack.applyConstraints !== "function"
        ) {
            return false;
        }

        // Periksa apakah perangkat mendukung torch
        const capabilities = videoTrack.getCapabilities();

        if (!capabilities.torch) {
            return false;
        }

        // Mengaktifkan atau mematikan flash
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

// =================================
// OPEN CAMERA
// =================================

async function openCamera() {

    try {
        // Jika kamera sudah aktif, jangan buka ulang
if (cameraStream) {
    cameraStatus.textContent = "Camera is already active.";
    return;
}

        // Meminta izin akses kamera
        cameraStream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: "environment"
            },
            audio: false
        });

        // Menampilkan kamera di website
        cameraPreview.srcObject = cameraStream;
        flashToggleButton.disabled = false;

        startCameraButton.textContent = "Camera Active";
        startCameraButton.disabled = true;

        // Menampilkan status kamera
        document.getElementById("camera-status").textContent =
            "Camera is ready!";

    } catch (error) {

        console.error("Camera error:", error);

        startCameraButton.textContent = "Open Camera";
    startCameraButton.disabled = false;

        document.getElementById("camera-status").textContent =
            "Unable to access camera. Please allow camera permission.";

    }

}

// =================================
// BUTTON EVENT
// =================================

startCameraButton.addEventListener("click", openCamera);

 
// =================================
// TAKE PHOTO
// =================================

const takePhotoButton = document.getElementById("take-photo");
const cameraCanvas = document.getElementById("camera-canvas");
const capturedPhotos = document.getElementById("captured-photos");
const photoPreview = document.getElementById("photo-preview");

// Menyimpan foto yang berhasil diambil
let photos = [];
let selectedPhotos = [];

takePhotoButton.addEventListener("click", function () {

    // Pastikan kamera sudah aktif
    if (!cameraStream) {
        document.getElementById("camera-status").textContent =
            "Please open the camera first.";
        return;
    }

    // Mengambil ukuran video kamera
    const width = cameraPreview.videoWidth;
    const height = cameraPreview.videoHeight;

    if (!width || !height) {
        document.getElementById("camera-status").textContent =
            "Camera is not ready yet.";
        return;
    }

    // Menyesuaikan ukuran canvas dengan kamera
    cameraCanvas.width = width;
    cameraCanvas.height = height;

    // Mengambil gambar dari kamera
    const context = cameraCanvas.getContext("2d");

// Menerapkan filter pada hasil jepretan

// Mengambil gambar dari kamera
context.drawImage(
    cameraPreview,
    0,
    0,
    width,
    height
);

// Menerapkan efek pada hasil foto
applyDigiEffect(cameraCanvas, selectedFilter);


    // Mengubah gambar menjadi format JPEG
    const photoData = cameraCanvas.toDataURL("image/jpeg", 0.9);

    // Menyimpan foto sementara
    photos.push(photoData);


    // Membuat thumbnail di daftar foto

    // Membuat wadah foto
    const photoItem = document.createElement("div");
    photoItem.className = "photo-item";

    // Membuat thumbnail
    const thumbnail = document.createElement("img");

    thumbnail.src = photoData;
    thumbnail.alt = "Captured wedding photo";

    // Membuat tombol pilihan
    const selectButton = document.createElement("button");

    selectButton.type = "button";
    selectButton.textContent = "Select";

    // Memilih atau membatalkan pilihan foto
    selectButton.addEventListener("click", function () {

        if (selectedPhotos.includes(photoData)) {

            selectedPhotos = selectedPhotos.filter(
                photo => photo !== photoData
            );

            selectButton.textContent = "Select";
            photoItem.classList.remove("selected");

        } else {

            selectedPhotos.push(photoData);

            selectButton.textContent = "Selected";
            photoItem.classList.add("selected");

        }

        document.getElementById("camera-status").textContent =
            selectedPhotos.length + " photo(s) selected.";

    });

    // Memasukkan thumbnail dan tombol ke wadah

// Membuat tombol Delete
const deleteButton = document.createElement("button");

deleteButton.type = "button";
deleteButton.textContent = "Delete";

// Menghapus foto dari daftar
deleteButton.addEventListener("click", function () {

    // Hapus dari semua foto
    photos = photos.filter(photo => photo !== photoData);

    // Hapus dari foto terpilih
    selectedPhotos = selectedPhotos.filter(
        photo => photo !== photoData
    );

    // Hapus tampilan foto
    photoItem.remove();

    // Perbarui status
    document.getElementById("camera-status").textContent =
        photos.length + " photo(s) remaining.";

});

// Memasukkan thumbnail dan tombol
photoItem.appendChild(thumbnail);
photoItem.appendChild(selectButton);
photoItem.appendChild(deleteButton);

capturedPhotos.appendChild(photoItem);



    // Memberikan informasi jumlah foto
    document.getElementById("camera-status").textContent =
        photos.length + " photo(s) captured.";

});

// =================================
// SWITCH CAMERA
// =================================

const switchCameraButton = document.getElementById("switch-camera");

// Kamera belakang menjadi pengaturan awal
let currentCamera = "environment";

switchCameraButton.addEventListener("click", async function () {

    // Pastikan kamera sudah aktif
    if (!cameraStream) {
        document.getElementById("camera-status").textContent =
            "Please open the camera first.";
        return;
    }

    try {

// Matikan flash sebelum mengganti kamera
if (isFlashOn) {
    await setCameraFlash(false);
}

// Menghentikan kamera yang sedang digunakan
cameraStream.getTracks().forEach(track => track.stop());

isFlashOn = false;
flashToggleButton.textContent = "Flash OFF";
flashToggleButton.disabled = true;

        // Mengganti kamera
        currentCamera =
            currentCamera === "environment" ? "user" : "environment";

        // Mengaktifkan kamera yang baru
        cameraStream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: currentCamera
            },
            audio: false
        });

        // Menampilkan kamera baru
        cameraPreview.srcObject = cameraStream;
        flashToggleButton.disabled = false;

        document.getElementById("camera-status").textContent =
            currentCamera === "environment"
                ? "Back camera activated."
                : "Front camera activated.";

    } catch (error) {

        console.error("Switch camera error:", error);

        document.getElementById("camera-status").textContent =
            "Unable to switch camera.";

    }

});

// =================================
// WEDDING CAMERA FILTERS
// =================================

// Filter yang sedang digunakan

// Filter yang sedang digunakan
let selectedFilter = "original";

// Pengaturan efek masing-masing filter
const cameraFilters = {
    original: "none",

    "digi-vintage":
        "sepia(12%) saturate(85%) hue-rotate(15deg) contrast(110%) brightness(95%)",

    "digi-flash":
        "sepia(10%) saturate(100%) hue-rotate(5deg) contrast(110%) brightness(100%)"
};

// =================================
// DIGI VINTAGE & DIGI FLASH ENGINE
// =================================


function applyDigiEffect(canvas, filterName) {

    if (filterName === "original") return;

    const ctx = canvas.getContext("2d");
    const width = canvas.width;
    const height = canvas.height;

    const imageData = ctx.getImageData(0, 0, width, height);
    const pixels = imageData.data;

    const clamp = (value) => Math.max(0, Math.min(255, value));

    // =================================
    // DIGI VINTAGE
    // =================================

    if (filterName === "digi-vintage") {

        const centerX = width / 2;
        const centerY = height / 2;
        const maxDistance = Math.sqrt(
            centerX * centerX + centerY * centerY
        );

        for (let i = 0; i < pixels.length; i += 4) {

            let r = pixels[i];
            let g = pixels[i + 1];
            let b = pixels[i + 2];

            const originalR = r;
            const originalG = g;
            const originalB = b;

            const originalBrightness =
                (r + g + b) / 3;

            // Skin tone protection
            const isSkin =
                originalR > originalG &&
                originalG > originalB &&
                originalR - originalG > 12 &&
                originalR - originalB > 20 &&
                originalBrightness > 55 &&
                originalBrightness < 235;

            // Exposure +0.25
            const exposure = Math.pow(2, 0.25);

            r *= exposure;
            g *= exposure;
            b *= exposure;

            // Contrast -18
            const contrast = 0.82;

            r = (r - 128) * contrast + 128;
            g = (g - 128) * contrast + 128;
            b = (b - 128) * contrast + 128;

            // Shadows +22
            const brightness = (r + g + b) / 3;

            const shadowMask =
                Math.max(0, (145 - brightness) / 145);

            r += 22 * shadowMask;
            g += 22 * shadowMask;
            b += 22 * shadowMask;

            // Highlights -25
            const highlightMask =
                Math.max(0, (brightness - 155) / 100);

            r -= 25 * highlightMask;
            g -= 25 * highlightMask;
            b -= 25 * highlightMask;

            // Matte blacks +28
            const blackMask =
                Math.max(0, (65 - brightness) / 65);

            r += 28 * blackMask;
            g += 28 * blackMask;
            b += 28 * blackMask;

            // Warm temperature +8
            r += 5;
            g += 1;
            b -= 4;

            // Tint -4
            g -= 1.5;

            // Color grading: teal / olive shadows
            if (!isSkin) {

                const tealAmount =
                    shadowMask * 0.14;

                r -= 3 * tealAmount;
                g += 5 * tealAmount;
                b += 6 * tealAmount;

            }

            // Subtle midtone color grading
            if (!isSkin) {

                const midtoneMask =
                    Math.max(
                        0,
                        1 - Math.abs(brightness - 125) / 100
                    );

                const midtoneAmount =
                    midtoneMask * 0.05;

                r -= 1 * midtoneAmount;
                g += 2 * midtoneAmount;
                b += 2 * midtoneAmount;

            }

            // Reduce excessive green saturation
            if (g > r * 0.85 && g > b * 1.05) {

                g -= isSkin ? 0 : 2;

            }

            // Saturation -12
            const gray =
                0.299 * r +
                0.587 * g +
                0.114 * b;

            const saturation = 0.88;

            r = gray + (r - gray) * saturation;
            g = gray + (g - gray) * saturation;
            b = gray + (b - gray) * saturation;

            // Slightly preserve warm skin color
            if (isSkin) {
                r += 1.5;
                g += 0.5;
            }

            // Soft vignette -18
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

            // Fine film grain - reduced
            const grain =
                (Math.random() - 0.5) * 5;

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

    // =================================
    // DIGI FLASH - KEEP EXISTING STYLE
    // =================================

    if (filterName === "digi-flash") {

        for (let i = 0; i < pixels.length; i += 4) {

            let r = pixels[i];
            let g = pixels[i + 1];
            let b = pixels[i + 2];

            r -= 5;
            b += 5;

            const gray =
                0.299 * r + 0.587 * g + 0.114 * b;

            const saturation = 0.90;

            r = gray + (r - gray) * saturation;
            g = gray + (g - gray) * saturation;
            b = gray + (b - gray) * saturation;

            const contrast = 1.18;

            r = (r - 128) * contrast + 128;
            g = (g - 128) * contrast + 128;
            b = (b - 128) * contrast + 128;

            pixels[i] = clamp(r);
            pixels[i + 1] = clamp(g);
            pixels[i + 2] = clamp(b);

        }

        ctx.putImageData(imageData, 0, 0);
    }

}


// Mengambil semua tombol filter
const filterButtons = document.querySelectorAll(
    ".camera-filters button"
);

// Mengatur filter saat tombol ditekan
filterButtons.forEach(button => {

    button.addEventListener("click", async function () {

        selectedFilter = this.dataset.filter;
        // Tampilkan kontrol flash hanya untuk Digi Flash
if (selectedFilter === "digi-flash") {

    cameraFlash.hidden = false;

} else {

    cameraFlash.hidden = true;

    // Matikan flash jika sebelumnya aktif
    if (isFlashOn) {
        await setCameraFlash(false);
    }

}

        // Mengubah tampilan preview kamera
        cameraPreview.style.filter =
            cameraFilters[selectedFilter];

        // Mengatur tombol filter aktif
        filterButtons.forEach(filterButton => {
            filterButton.classList.remove("active");
        });

        this.classList.add("active");

        document.getElementById("camera-status").textContent =
            selectedFilter.toUpperCase() + " filter selected.";

    });

});

// Filter awal: Original
cameraPreview.style.filter = cameraFilters.original;

document.querySelector(
    '[data-filter="original"]'
).classList.add("active");

// =================================
// GOOGLE DRIVE UPLOAD
// =================================

// Alamat Google Apps Script Web App
const googleScriptURL =
    "https://script.google.com/macros/s/AKfycbx5OOeEF8aDRyyYum6MZRyNCM1Bkr0If256UzKmYDQ_yHVpEjl5dvO9uDh7UG_JOxQUJg/exec";

// Tombol upload
const uploadPhotosButton =
    document.getElementById("upload-photos");

// =================================
// UPLOAD SELECTED PHOTOS
// =================================

uploadPhotosButton.addEventListener("click", async function () {

    // Periksa apakah ada foto yang dipilih
    if (selectedPhotos.length === 0) {

        document.getElementById("camera-status").textContent =
            "Please select at least one photo.";

        return;

    }

    // Mencegah tombol ditekan berulang kali
    uploadPhotosButton.disabled = true;

    try {

        const totalPhotos = selectedPhotos.length;

        // Mengirim foto satu per satu
        for (let i = 0; i < totalPhotos; i++) {

            document.getElementById("camera-status").textContent =
                "Sending photo " + (i + 1) + " of " + totalPhotos + "...";

            await fetch(googleScriptURL, {

                method: "POST",

                mode: "no-cors",

                headers: {
                    "Content-Type": "text/plain;charset=utf-8"
                },

                body: JSON.stringify({
                    image: selectedPhotos[i]
                })

            });

        }

        document.getElementById("camera-status").textContent =
            totalPhotos + " upload request(s) sent. Please check Google Drive.";

    } catch (error) {

        console.error("Upload error:", error);

        document.getElementById("camera-status").textContent =
            "Upload could not be completed. Please try again.";

    } finally {

        uploadPhotosButton.disabled = false;

    }

});
// =================================
// FLASH BUTTON EVENT
// =================================

flashToggleButton.addEventListener("click", async function () {

    const newStatus = !isFlashOn;

    const success = await setCameraFlash(newStatus);

    if (success) {

        cameraStatus.textContent = newStatus
            ? "Flash berhasil dinyalakan."
            : "Flash dimatikan.";

    } else {

        cameraStatus.textContent =
            "Perangkat atau browser tidak mendukung kontrol flash. Silakan aktifkan flash secara manual jika tersedia.";

    }

});
// =================================
// STOP CAMERA WHEN LEAVING WEBSITE
// =================================

window.addEventListener("pagehide", function () {

    if (cameraStream) {

        cameraStream.getTracks().forEach(track => {
            track.stop();
        });

        cameraStream = null;

    }

});
