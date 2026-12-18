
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


// Menyimpan gambar asli untuk efek Bloom
const originalCanvas = document.createElement("canvas");
originalCanvas.width = width;
originalCanvas.height = height;

const originalContext = originalCanvas.getContext("2d");

originalContext.drawImage(canvas, 0, 0);


    const imageData = ctx.getImageData(
        0, 0, width, height
    );

    const pixels = imageData.data;

    const presets = {
        "digi-vintage": {
            temperature: -10,
            tint: -2,
            contrast: 10,
            saturation: -15,
            highlights: -20,
            shadows: -8,
            greenHighlights: 5,
            greenShadows: 7,
            blueShadows: 3,
            grain: 14,
            vignette: 8,
            bloom: 5
        },

        "digi-flash": {
            temperature: -12,
            tint: -3,
            contrast: 18,
            saturation: -10,
            highlights: -12,
            shadows: -15,
            greenHighlights: 4,
            greenShadows: 5,
            blueShadows: 5,
            grain: 18,
            vignette: 12,
            bloom: 0
        }
    };

    const p = presets[filterName];

    if (!p) return;

    const centerX = width / 2;
    const centerY = height / 2;
    const maxDistance = Math.sqrt(
        centerX * centerX + centerY * centerY
    );

    for (let i = 0; i < pixels.length; i += 4) {

        let r = pixels[i];
        let g = pixels[i + 1];
        let b = pixels[i + 2];

        // Temperature
        r += p.temperature * 0.45;
        b -= p.temperature * 0.45;

        // Tint
        g += p.tint * 0.5;

        // Saturation
        const gray = 0.299 * r + 0.587 * g + 0.114 * b;
        const saturation = 1 + p.saturation / 100;

        r = gray + (r - gray) * saturation;
        g = gray + (g - gray) * saturation;
        b = gray + (b - gray) * saturation;

        // Contrast
        const contrast = (p.contrast + 100) / 100;

        r = (r - 128) * contrast + 128;
        g = (g - 128) * contrast + 128;
        b = (b - 128) * contrast + 128;

        // Green highlights and shadows
        const brightness = (r + g + b) / 3;

        if (brightness > 128) {
            g += p.greenHighlights * 1.5;
        } else {
            g += p.greenShadows * 1.5;
            b += p.blueShadows;
        }

        // Highlights and shadows
        if (brightness > 128) {
            const amount = (brightness - 128) / 127;
            r += p.highlights * amount * 0.4;
            g += p.highlights * amount * 0.4;
            b += p.highlights * amount * 0.4;
        } else {
            const amount = (128 - brightness) / 128;
            r += p.shadows * amount * 0.3;
            g += p.shadows * amount * 0.3;
            b += p.shadows * amount * 0.3;
        }

        // Vignette
        const x = (i / 4) % width;
        const y = Math.floor((i / 4) / width);

        const dx = (x - centerX) / centerX;
        const dy = (y - centerY) / centerY;

        const distance = Math.sqrt(dx * dx + dy * dy);

        const vignetteStrength =
            Math.max(0, distance - 0.3) * p.vignette * 0.8;

        r -= vignetteStrength;
        g -= vignetteStrength;
        b -= vignetteStrength;

        // Grain
        const noise =
            (Math.random() - 0.5) * p.grain * 2;

        r += noise;
        g += noise;
        b += noise;

        // Simpan hasil warna
        pixels[i] = Math.max(0, Math.min(255, r));
        pixels[i + 1] = Math.max(0, Math.min(255, g));
        pixels[i + 2] = Math.max(0, Math.min(255, b));
    }

    ctx.putImageData(imageData, 0, 0);

// BLOOM EFFECT
if (p.bloom > 0) {

    ctx.save();

    ctx.globalAlpha = p.bloom / 100;
    ctx.filter = "blur(12px) brightness(1.5)";
    ctx.drawImage(originalCanvas, 0, 0);

    ctx.restore();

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
