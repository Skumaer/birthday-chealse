// ==========================================
// 1. DATA UCAPAN & IKON LOVE MENGAMBANG (GOOGLE SHEETS)
// ==========================================
const WISHES_API_URL = "https://script.google.com/macros/s/AKfycbxKXvGcp6F3iO8oHaCwrNNBEMxO3tJ8h91yRV2SjOHCO4j_udCkJ5kYt7tWeR3zX39O/exec";

const defaultWishes = [
    { name: "Dari Aku ❤️", message: "Selamat ulang tahun sayang! Semoga Tuhan selalu menyertai dan memberkati disetiap langkah hidupmu. Terima kasih sudah datang kehidupku, I LOVE YOU." },
    { name: "Sahabatmu", message: "Happy birthday! Sehat selalu, panjang umur, dan makin bahagia bareng pasanganmu ya!" },
    { name: "Keluarga", message: "Selamat bertambah usia, semoga selalu diberkahi kesehatan dan kesuksesan di setiap langkah." }
];

let wishes = [...defaultWishes];

const heartsContainer = document.getElementById("floating-hearts-container");
const wishModal = document.getElementById("wish-modal");
const modalSender = document.getElementById("modal-sender");
const modalMessage = document.getElementById("modal-message");
const formModal = document.getElementById("form-modal");

// Ambil ucapan bersama dari Google Sheets saat halaman dimuat
async function loadSharedWishes() {
    if (!WISHES_API_URL) return;

    try {
        const res = await fetch(WISHES_API_URL);
        const json = await res.json();
        if (Array.isArray(json.wishes) && json.wishes.length > 0) {
            const existingKeys = new Set(wishes.map(w => `${w.name}||${w.message}`));
            const uniqueRemoteWishes = json.wishes.filter(w => {
                const key = `${w.name}||${w.message}`;
                if (existingKeys.has(key)) return false;
                existingKeys.add(key);
                return true;
            });
            wishes = [...defaultWishes, ...uniqueRemoteWishes];
        }
    } catch (err) {
        console.error("Gagal memuat ucapan dari Google Sheets:", err);
    }
}

loadSharedWishes();

// Fungsi memunculkan satu ikon love mengambang secara berkala
function spawnFloatingHeart() {
    if (wishes.length === 0) return;

    const randomWish = wishes[Math.floor(Math.random() * wishes.length)];
    const heartEl = document.createElement("div");
    heartEl.className = "floating-heart";

    // Posisi horizontal acak (5% sampai 90% lebar layar)
    const leftPos = Math.floor(Math.random() * 85) + 5;
    // Durasi melayang ke atas acak (8 sampai 14 detik)
    const duration = Math.floor(Math.random() * 6) + 8;

    heartEl.style.left = `${leftPos}%`;
    heartEl.style.animationDuration = `${duration}s`;

    const heartEmojis = ["❤️", "💖", "💗", "💕", "💓"];
    const chosenEmoji = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];

    heartEl.innerHTML = `
        <span class="heart-icon">${chosenEmoji}</span>
        <span class="heart-label">${escapeHTML(randomWish.name)}</span>
    `;

    // Saat ikon love diklik, buka isi ucapannya
    heartEl.addEventListener("click", () => {
        modalSender.textContent = `Dari: ${randomWish.name}`;
        modalMessage.textContent = randomWish.message;
        wishModal.classList.remove("hidden");
    });

    heartsContainer.appendChild(heartEl);

    // Hapus elemen setelah selesai animasi agar memori browser tetap ringan
    setTimeout(() => {
        heartEl.remove();
    }, duration * 1000);
}

// Munculkan love setiap 1.6 detik sepanjang website dibuka
setInterval(spawnFloatingHeart, 1600);
spawnFloatingHeart();

// Kontrol Modal
document.getElementById("close-wish-modal").onclick = () => wishModal.classList.add("hidden");
document.getElementById("open-form-btn").onclick = () => formModal.classList.remove("hidden");
document.getElementById("close-form-modal").onclick = () => formModal.classList.add("hidden");

window.onclick = (e) => {
    if (e.target === wishModal) wishModal.classList.add("hidden");
    if (e.target === formModal) formModal.classList.add("hidden");
};

// Simpan ucapan baru ke Google Sheets saat form disubmit
document.getElementById("wish-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const nameInput = document.getElementById("sender-name");
    const msgInput = document.getElementById("sender-message");
    const name = nameInput.value.trim();
    const message = msgInput.value.trim();

    if (!name || !message) return;

    const newWish = { name, message };
    wishes.push(newWish);

    document.getElementById("wish-form").reset();
    formModal.classList.add("hidden");
    spawnFloatingHeart(); // Langsung terbangkan ucapan baru di layar pengirim

    if (WISHES_API_URL && WISHES_API_URL !== "TEMPEL_URL_WEB_APP_KAMU_DI_SINI") {
        try {
            await fetch(WISHES_API_URL, {
                method: "POST",
                mode: "no-cors",
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: JSON.stringify(newWish)
            });
        } catch (err) {
            console.error("Gagal mengirim ucapan ke Google Sheets:", err);
        }
    }
});

function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, tag => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    }[tag]));
}

// ==========================================
// 2. SLIDESHOW OTOMATIS 14 FOTO
// ==========================================
const totalPhotos = 14;
const slideshowContainer = document.getElementById("slideshow-container");
const slideCounter = document.getElementById("slide-counter");
let currentSlide = 0;

// Muat 14 foto dari folder assets/fotos/1.jpeg sampai 14.jpeg
for (let i = 1; i <= totalPhotos; i++) {
    const img = document.createElement("img");
    img.src = `assets/fotos/${i}.jpeg`;
    img.alt = `Foto Kenangan ${i}`;
    img.className = i === 1 ? "slide-img active" : "slide-img";
    slideshowContainer.appendChild(img);
}

const slides = document.querySelectorAll(".slide-img");

// Ganti slide otomatis setiap 3.5 detik
setInterval(() => {
    slides[currentSlide].classList.remove("active");
    currentSlide = (currentSlide + 1) % totalPhotos;
    slides[currentSlide].classList.add("active");
    slideCounter.textContent = `${currentSlide + 1} / ${totalPhotos}`;
}, 3500);

// ==========================================
// 3. PEMUTAR LAGU & LIRIK ALA SPOTIFY
// ==========================================
const lyricsData = [
    { time: 0, text: "🎵 (Intro Musik)..." },
    { time: 23, text: "Terima kasih, katanya" },
    { time: 29, text: "Semua aku dirayakan" },
    { time: 34, text: "Jangan menangis, ku dibuai" },
    { time: 40, text: "Sampai tenang" },
    { time: 42, text: "////////" },
    { time: 45, text: "Diciumnya api marahku" },
    { time: 52, text: "Ternyata kacau bisa luluh" },
    { time: 58, text: "Jangan menangis, biar tenang" },
    { time: 63, text: "Ku dibuai" },
    { time: 67, text: "////////" },
    { time: 72, text: "Jika malam datang dan takut menyerang" },
    { time: 83, text: "Kau genggam apa yang kuragukan" },
    { time: 95, text: "Tiada yang bilang badainya kan reda" },
    { time: 107, text: "Berhadapan dengan cahaya yang kerap membutakan" },
    { time: 118, text: "Tiada yang bilang jawaban kan datang" },
    { time: 130, text: "Jauh dari seram yang selama ini telah kubayangkan" },
    { time: 140, text: "Semua aku dirayakan" },
    { time: 150, text: "////////" },
    { time: 180, text: "Hati ku seberat dunia" },
    { time: 186, text: "Semua bentuknya kau rayakan" },
    { time: 192, text: "Menangis pun kau penuh tenang" },
    { time: 197, text: "Ku dibuai" },
    { time: 201, text: "////////" },
    { time: 204, text: "Jika malam datang dan takut menyerang" },
    { time: 216, text: "Kau genggam apa yang kuragukan" },
    { time: 240, text: "Tiada yang bilang badainya kan reda" },
    { time: 252, text: "Berhadapan dengan cahaya yang kerap membutakan" },
    { time: 263, text: "Tiada yang bilang jawaban kan datang" },
    { time: 275, text: "Jauh dari seram yang selama ini telah kubayangkan" },
    { time: 285, text: "Semua aku dirayakan" }
];

const audio = document.getElementById("audio-player");
const playPauseBtn = document.getElementById("play-pause-btn");
const seekBar = document.getElementById("seek-bar");
const currentTimeEl = document.getElementById("current-time");
const durationTimeEl = document.getElementById("duration-time");
const lyricsBox = document.getElementById("lyrics-box");
const birthdayVideo = document.getElementById("birthday-video");

// Render baris lirik ke dalam kotak
lyricsData.forEach((line, index) => {
    const p = document.createElement("p");
    p.className = "lyric-line";
    p.textContent = line.text;
    p.dataset.index = index;
    // Klik lirik untuk melompat ke detik tersebut
    p.addEventListener("click", () => {
        audio.currentTime = line.time;
        audio.play();
        playPauseBtn.textContent = "⏸️";
    });
    lyricsBox.appendChild(p);
});

const lyricLines = document.querySelectorAll(".lyric-line");

// Play / Pause Lagu
playPauseBtn.addEventListener("click", () => {
    if (audio.paused) {
        birthdayVideo.pause(); // Otomatis pause video jika lagu diputar
        audio.play();
        playPauseBtn.textContent = "⏸️";
    } else {
        audio.pause();
        playPauseBtn.textContent = "▶️";
    }
});

// Otomatis pause lagu jika video ucapan diputar
birthdayVideo.addEventListener("play", () => {
    audio.pause();
    playPauseBtn.textContent = "▶️";
});

// Update durasi total lagu saat metadata dimuat
audio.addEventListener("loadedmetadata", () => {
    durationTimeEl.textContent = formatTime(audio.duration);
});

// Sinkronisasi progress bar & highlight lirik saat lagu berjalan
audio.addEventListener("timeupdate", () => {
    if (!isNaN(audio.duration)) {
        seekBar.value = (audio.currentTime / audio.duration) * 100;
        currentTimeEl.textContent = formatTime(audio.currentTime);
    }

    // Cari baris lirik terakhir yang waktunya sudah terlewati
    let activeIndex = 0;
    for (let i = 0; i < lyricsData.length; i++) {
        if (audio.currentTime >= lyricsData[i].time) {
            activeIndex = i;
        }
    }

    lyricLines.forEach((line, idx) => {
        if (idx === activeIndex) {
            if (!line.classList.contains("active")) {
                line.classList.add("active");
                const targetScroll =
                    line.offsetTop -
                    lyricsBox.offsetTop -
                    (lyricsBox.clientHeight / 2) +
                    (line.clientHeight / 2);
                lyricsBox.scrollTo({ top: targetScroll, behavior: "smooth" });
            }
        } else {
            line.classList.remove("active");
        }
    });
});

// Geser durasi lagu lewat seek-bar
seekBar.addEventListener("input", () => {
    if (!isNaN(audio.duration)) {
        audio.currentTime = (seekBar.value / 100) * audio.duration;
    }
});

audio.addEventListener("ended", () => {
    playPauseBtn.textContent = "▶️";
});

function formatTime(sec) {
    const minutes = Math.floor(sec / 60);
    const seconds = Math.floor(sec % 60);
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
}

// ==========================================
// 4. KUE ULANG TAHUN DENGAN 19 LILIN MENYALA
// ==========================================
const TOTAL_CANDLES = 19;
const candlesRow = document.getElementById("candles-row");
const toggleCandlesBtn = document.getElementById("toggle-candles-btn");
const candleStatus = document.getElementById("candle-status");

const candleColors = [
    ["#ff80ab", "#f50057"],
    ["#82b1ff", "#2979ff"],
    ["#b9f6ca", "#00e676"],
    ["#ffd180", "#ff9100"],
    ["#ea80fc", "#d500f9"]
];

function updateCandleStatus() {
    const litCount = document.querySelectorAll(".candle:not(.blown)").length;

    if (litCount === TOTAL_CANDLES) {
        candleStatus.textContent = `${TOTAL_CANDLES} lilin menyala ✨ (klik lilin untuk meniup/menyalakan)`;
        toggleCandlesBtn.textContent = "Tiup Semua Lilin 💨";
    } else if (litCount === 0) {
        candleStatus.textContent = `Semua lilin sudah ditiup 🎉 Selamat ulang tahun kesayanganku Chealse!`;
        toggleCandlesBtn.textContent = "Nyalakan 19 Lilin Lagi 🔥";
    } else {
        candleStatus.textContent = `${litCount} dari ${TOTAL_CANDLES} lilin masih menyala`;
        toggleCandlesBtn.textContent = "Tiup Semua Lilin 💨";
    }
}

for (let i = 1; i <= TOTAL_CANDLES; i++) {
    const candle = document.createElement("div");
    candle.className = "candle";
    candle.title = `Lilin ke-${i}`;

    const flame = document.createElement("span");
    flame.className = "flame";

    const stick = document.createElement("span");
    stick.className = "candle-stick";
    const [topColor, bottomColor] = candleColors[(i - 1) % candleColors.length];
    stick.style.background = `linear-gradient(to bottom, ${topColor}, ${bottomColor})`;

    candle.appendChild(flame);
    candle.appendChild(stick);

    // Klik satu lilin untuk meniup atau menyalakannya lagi
    candle.addEventListener("click", () => {
        candle.classList.toggle("blown");
        updateCandleStatus();
    });

    candlesRow.appendChild(candle);
}

toggleCandlesBtn.addEventListener("click", () => {
    const allCandles = document.querySelectorAll(".candle");
    const litCount = document.querySelectorAll(".candle:not(.blown)").length;
    const shouldBlowOut = litCount > 0;

    allCandles.forEach((c) => {
        if (shouldBlowOut) {
            c.classList.add("blown");
        } else {
            c.classList.remove("blown");
        }
    });

    updateCandleStatus();
});

updateCandleStatus();