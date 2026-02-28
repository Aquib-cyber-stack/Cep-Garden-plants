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
    // Cleans and sorts your plantData alphabetically
    const cleanData = (typeof plantData !== 'undefined') ? 
        plantData
        .filter(p => p["Plant name"] && String(p["Plant name"]) !== "NaN")
        .sort((a, b) => String(a["Plant name"]).localeCompare(String(b["Plant name"]))) 
        : [];

    // 3. Google Drive Image Fixer
    function fixDriveLink(url) {
        if (!url || url === "NaN" || url === "") {
            return 'https://via.placeholder.com/400x300?text=No+Plant+Photo';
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

    // 4. Page Logic: Homepage Search Dropdown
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
                (p["Scientific name "] && p["Scientific name "].toLowerCase().includes(term))
            );
            
            if (filtered.length > 0) {
                dropdown.style.display = "block";
                filtered.forEach(plant => {
                    const originalIndex = cleanData.indexOf(plant);
                    const item = document.createElement('div');
                    item.className = "search-item";
                    item.innerHTML = `
                        <strong>${plant["Plant name"]}</strong>
                        <small>${plant["Scientific name "] || "Botanical Species"}</small>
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

        // Hide dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!searchInput.contains(e.target) && !dropdown.contains(e.target)) {
                dropdown.style.display = "none";
            }
        });
    }

    // 5. Page Logic: Garden Gallery Grid
    if (container) {
        renderGarden(cleanData);
    }

    function renderGarden(data) {
        container.innerHTML = "";
        if (stats) stats.innerText = `${data.length} Species in the Archive`;

        data.forEach((plant) => {
            const originalIndex = cleanData.indexOf(plant);
            const card = document.createElement('div');
            card.classList.add('plant-card');
            
            const imgSrc = fixDriveLink(plant["Drive link of plant (picture)--click on chip "]);

            card.innerHTML = `
                <div onclick="window.location.href='detail.html?id=${originalIndex}'" style="cursor:pointer">
                    <img src="${imgSrc}" class="card-image" alt="${plant["Plant name"]}" onerror="this.src='https://via.placeholder.com/400x300?text=Image+Not+Found'">
                    <div class="badge-row">
                        <span class="badge">${plant["Type"] || 'Flora'}</span>
                    </div>
                    <h3>${plant["Plant name"]}</h3>
                    <p class="sci-name">${plant["Scientific name "] || ""}</p>
                </div>
                <div class="action-buttons">
                    <a href="${plant["Youtube link"]}" target="_blank" class="btn yt">Video</a>
                    <a href="${plant["Encyclopedia link"]}" target="_blank" class="btn wiki">Wiki</a>
                </div>
            `;
            container.appendChild(card);
        });
    }
});