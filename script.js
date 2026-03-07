/**
 * Botanica | Digital Garden Logic
 * Connects the Search Engine and the Gallery Grid
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Elements
    const searchInput = document.getElementById('searchInput');
    const dropdown = document.getElementById('search-dropdown');
    const container = document.getElementById('plant-container');
    const stats = document.getElementById('stats');

    // 2. Data Preparation
    const cleanData = (typeof plantData !== 'undefined') ?
        plantData
        .filter(p => p["Plant name"] && String(p["Plant name"]) !== "NaN")
        .sort((a, b) => String(a["Plant name"]).localeCompare(String(b["Plant name"])))
        : [];

    // 3. Google Drive Image Fixer
    function fixDriveLink(url) {
        if (!url || url === "NaN" || url === "") {
            return 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=600&q=80';
        }
        if (url.includes('drive.google.com')) {
            let fileId = "";
            try {
                if (url.includes('id=')) {
                    fileId = url.split('id=')[1].split('&')[0];
                } else {
                    fileId = url.split('/d/')[1].split('/')[0];
                }
                return `https://lh3.googleusercontent.com/d/${fileId}`;
            } catch (e) {
                return url;
            }
        }
        return url;
    }

    // 4. Homepage Search Dropdown
    if (searchInput && dropdown) {
        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            dropdown.innerHTML = "";

            if (term.length < 1) {
                dropdown.style.display = "none";
                return;
            }

            const filtered = cleanData.filter(p =>
                p["Plant name"].toLowerCase().includes(term) ||
                (p["Scientific name "] && p["Scientific name "].toLowerCase().includes(term)) ||
                (p["Scientific name"] && p["Scientific name"].toLowerCase().includes(term))
            );

            if (filtered.length > 0) {
                dropdown.style.display = "block";
                filtered.forEach(plant => {
                    const originalIndex = cleanData.indexOf(plant);
                    const sciName = plant["Scientific name "] || plant["Scientific name"] || "Botanical Species";
                    const item = document.createElement('div');
                    item.className = "search-item";
                    item.innerHTML = `
                        <strong>${plant["Plant name"]}</strong>
                        <small>${sciName}</small>
                    `;
                    item.onclick = () => {
                        window.location.href = `detail.html?id=${originalIndex}`;
                    };
                    dropdown.appendChild(item);
                });
            } else {
                dropdown.style.display = "none";
            }
        });

        document.addEventListener('click', (e) => {
            if (!searchInput.contains(e.target) && !dropdown.contains(e.target)) {
                dropdown.style.display = "none";
            }
        });
    }

    // 5. Garden Gallery Grid
    if (container) {
        renderGarden(cleanData);
    }

    function renderGarden(data) {
        container.innerHTML = "";
        if (stats) stats.innerText = `${data.length} Species in the Archive`;

        data.forEach((plant, i) => {
            const originalIndex = cleanData.indexOf(plant);
            const card = document.createElement('div');
            card.classList.add('plant-card');
            card.style.animationDelay = `${Math.min(i * 0.05, 0.6)}s`;

            const imgSrc = fixDriveLink(plant["Drive link of plant (picture)--click on chip "]);
            const sciName = plant["Scientific name "] || plant["Scientific name"] || "";
            const type = plant["Type"] || 'Flora';

            card.innerHTML = `
                <div class="card-image-wrapper" onclick="window.location.href='detail.html?id=${originalIndex}'" style="cursor:pointer">
                    <img src="${imgSrc}" class="card-image" alt="${plant["Plant name"]}"
                         onerror="this.src='https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=600&q=80'">
                    <div class="card-overlay"></div>
                    <div class="badge-row">
                        <span class="badge">${type}</span>
                    </div>
                </div>
                <div class="card-body" onclick="window.location.href='detail.html?id=${originalIndex}'" style="cursor:pointer">
                    <h3>${plant["Plant name"]}</h3>
                    <p class="sci-name">${sciName}</p>
                </div>
                <div class="action-buttons" style="padding: 0 22px 20px; position:relative; z-index:2;">
                    <a href="${plant["Youtube link"] || '#'}" target="_blank" class="btn yt" onclick="event.stopPropagation()">▶ Video</a>
                    <a href="${plant["Encyclopedia link"] || '#'}" target="_blank" class="btn wiki" onclick="event.stopPropagation()">📖 Wiki</a>
                </div>
            `;
            container.appendChild(card);
        });
    }
});
