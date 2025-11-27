const API_URL = "https://api.jikan.moe/v4/anime?q=naruto&limit=24";

const movieGrid = document.getElementById("movieGrid");
const topTrending = document.getElementById("topTrending");

const detailPopup = document.getElementById("detailPopup");
const detailPoster = document.getElementById("detailPoster");
const detailTitle = document.getElementById("detailTitle");
const detailDesc = document.getElementById("detailDesc");
const detailMeta = document.getElementById("detailMeta");
const backBtn = document.getElementById("backBtn");
const detailClose = document.getElementById("detailClose");

// Load anime list
async function loadAnime() {
    try {
        const res = await fetch(API_URL);
        const json = await res.json();

        if (!json.data || json.data.length === 0) {
            movieGrid.innerHTML = "<p style='color:#fff;padding:20px'>Tidak ada data ditemukan.</p>";
            return;
        }

        const allAnime = json.data;
        renderTop3(allAnime.slice(0, 3));
        renderAll(allAnime);
    } catch (err) {
        console.error("Gagal memuat data:", err);
        movieGrid.innerHTML = "<p style='color:#fff;padding:20px'>Error memuat data.</p>";
    }
}

function createCard(anime) {
    const card = document.createElement("div");
    card.className = "movie-card";

    const imgSrc = anime.images?.jpg?.image_url || "";
    const title = anime.title || "Unknown Title";
    const year = anime.year || "Unknown";
    const dur = anime.duration || "Unknown";

    card.innerHTML = `
        <img src="${imgSrc}" alt="${escapeHtml(title)}" loading="lazy" />
        <p>${escapeHtml(title)}</p>
        <span>${year} • ${escapeHtml(dur)}</span>
    `;

    // Open detail using anime MAL id
    card.addEventListener("click", () => showDetail(anime.mal_id));
    return card;
}

function renderTop3(arr) {
    topTrending.innerHTML = "";
    arr.forEach(anime => {
        const card = createCard(anime);
        topTrending.appendChild(card);
    });
}

function renderAll(arr) {
    movieGrid.innerHTML = "";
    arr.forEach(anime => {
        const card = createCard(anime);
        movieGrid.appendChild(card);
    });
}

// Show detail popup (fetch single anime by id)
async function showDetail(id) {
    try {
        // Fetch detail
        const res = await fetch(`https://api.jikan.moe/v4/anime/${id}/full`);
        const json = await res.json();
        const anime = json.data || json;

        // Fill content
        detailPoster.src = anime.images?.jpg?.large_image_url || anime.images?.jpg?.image_url || "";
        detailTitle.textContent = anime.title || "No Title";
        detailDesc.textContent = anime.synopsis || "No synopsis available.";
        detailMeta.textContent = `${anime.year ?? "Unknown"} • ${anime.duration ?? "Unknown"}`;

        // show popup
        detailPopup.style.display = "flex";
        detailPopup.setAttribute("aria-hidden", "false");
        // lock scroll
        document.body.style.overflow = "hidden";
    } catch (err) {
        console.error("Gagal memuat detail:", err);
        alert("Gagal memuat data detail. Cek console.");
    }
}

function closeDetail() {
    detailPopup.style.display = "none";
    detailPopup.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
}

// helper: escape html
function escapeHtml(text) {
    return String(text)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll("\"", "&quot;")
        .replaceAll("'", "&#039;");
}

// events
backBtn.addEventListener("click", closeDetail);
detailClose.addEventListener("click", closeDetail);
detailPopup.addEventListener("click", (e) => {
    if (e.target === detailPopup) closeDetail();
});

// boot
document.addEventListener("DOMContentLoaded", loadAnime);
