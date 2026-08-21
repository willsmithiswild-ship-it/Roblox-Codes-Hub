// ==========================================
// ROBLOX CODES HUB
// FRONTEND ↔ BACKEND
// ==========================================

const API_URL = "http://localhost:3000";

// ==========================================
// ELEMENTS
// ==========================================

const gameGrid = document.getElementById("gameGrid");
const codesContainer = document.getElementById("codesContainer");
const searchInput = document.getElementById("searchInput");
const refreshBtn = document.getElementById("refreshBtn");
const showAllBtn = document.getElementById("showAllBtn");
const selectedGameTitle = document.getElementById("selectedGameTitle");
const gameCount = document.getElementById("gameCount");
const toast = document.getElementById("toast");

let games = [];
let selectedGame = null;


// ==========================================
// LOAD GAMES FROM BACKEND
// ==========================================

async function loadGames() {

    try {

        gameGrid.innerHTML = `
            <div class="empty">
                Loading games...
            </div>
        `;

        const response = await fetch(
            `${API_URL}/api/games`
        );

        if (!response.ok) {
            throw new Error("Backend returned an error.");
        }

        const data = await response.json();

        if (!data.success) {
            throw new Error("Could not load games.");
        }

        games = data.games || [];

        renderGames(searchInput.value);
        renderAllCodes();

    } catch (error) {

        console.error(error);

        gameGrid.innerHTML = `
            <div class="empty">
                <h3>⚠️ Backend not connected</h3>
                <p>
                    Make sure your Command Prompt is running:
                </p>
                <br>
                <code>node server.js</code>
            </div>
        `;

        codesContainer.innerHTML = `
            <div class="empty">
                Backend connection failed.
            </div>
        `;
    }
}


// ==========================================
// RENDER GAMES
// ==========================================

function renderGames(filter = "") {

    const search = filter
        .toLowerCase()
        .trim();

    const filteredGames = games.filter(game =>
        game.name
            .toLowerCase()
            .includes(search)
    );

    gameGrid.innerHTML = "";

    gameCount.textContent =
        `${filteredGames.length} game${
            filteredGames.length === 1 ? "" : "s"
        }`;

    if (filteredGames.length === 0) {

        gameGrid.innerHTML = `
            <div class="empty">
                No games found.
            </div>
        `;

        return;
    }

    filteredGames.forEach(game => {

        const activeCodes =
            (game.codes || []).filter(
                code => code.status === "active"
            ).length;

        const card =
            document.createElement("div");

        card.className = "game-card";

        card.innerHTML = `
            <div class="game-icon">
                ${game.icon || "🎮"}
            </div>

            <h3>
                ${escapeHTML(game.name)}
            </h3>

            <p>
                <span class="active-dot"></span>
                ${activeCodes} active codes
            </p>
        `;

        card.addEventListener("click", () => {

            selectedGame = game;

            renderCodes(game);

            document
                .getElementById("codes")
                .scrollIntoView({
                    behavior: "smooth"
                });

        });

        gameGrid.appendChild(card);
    });
}


// ==========================================
// RENDER ALL CODES
// ==========================================

function renderAllCodes() {

    selectedGame = null;

    selectedGameTitle.textContent =
        "All Active Codes";

    codesContainer.innerHTML = "";

    const allCodes = [];

    games.forEach(game => {

        (game.codes || []).forEach(code => {

            if (code.status === "active") {

                allCodes.push({
                    ...code,
                    gameName: game.name
                });

            }

        });

    });

    if (allCodes.length === 0) {

        codesContainer.innerHTML = `
            <div class="empty">
                No active codes available.
            </div>
        `;

        return;
    }

    allCodes.forEach(code => {

        codesContainer.appendChild(
            createCodeCard(code)
        );

    });
}


// ==========================================
// RENDER ONE GAME
// ==========================================

function renderCodes(game) {

    codesContainer.innerHTML = "";

    selectedGameTitle.textContent =
        `${game.name} Codes`;

    const codes = game.codes || [];

    if (codes.length === 0) {

        codesContainer.innerHTML = `
            <div class="empty">
                <h3>No codes listed yet.</h3>
                <p>
                    Check back later for new codes.
                </p>
            </div>
        `;

        return;
    }

    codes.forEach(code => {

        const codeWithGame = {
            ...code,
            gameName: game.name
        };

        codesContainer.appendChild(
            createCodeCard(codeWithGame)
        );

    });
}


// ==========================================
// CREATE CODE CARD
// ==========================================

function createCodeCard(code) {

    const card =
        document.createElement("div");

    card.className = "code-card";

    const active =
        code.status === "active";

    const statusText =
        active
            ? "● Active"
            : "● Expired";

    card.innerHTML = `

        <div class="code-info">

            <div class="code-name">
                ${escapeHTML(code.code)}
            </div>

            <div class="code-meta">

                ${code.gameName
                    ? `${escapeHTML(code.gameName)} • `
                    : ""
                }

                🎁 ${escapeHTML(
                    code.reward || "Reward information unavailable"
                )}

                <span class="
                    status
                    ${active ? "active" : "expired"}
                ">
                    ${statusText}
                </span>

            </div>

        </div>

        <button
            class="copy-btn"
            ${active ? "" : "disabled"}
        >
            ${active ? "Copy Code" : "Expired"}
        </button>
    `;

    const button =
        card.querySelector(".copy-btn");

    if (active) {

        button.addEventListener(
            "click",
            () => copyCode(code.code)
        );

    }

    return card;
}


// ==========================================
// COPY CODE
// ==========================================

async function copyCode(code) {

    try {

        await navigator.clipboard.writeText(code);

        showToast(
            `"${code}" copied!`
        );

    } catch (error) {

        console.error(error);

        showToast(
            "Couldn't copy automatically."
        );
    }
}


// ==========================================
// REFRESH BACKEND
// ==========================================

async function refreshCodes() {

    refreshBtn.disabled = true;

    refreshBtn.textContent =
        "↻ Updating...";

    try {

        const response = await fetch(
            `${API_URL}/api/refresh`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                }
            }
        );

        if (!response.ok) {
            throw new Error(
                "Refresh request failed."
            );
        }

        const data =
            await response.json();

        console.log(
            "Backend refresh:",
            data
        );

        await loadGames();

        showToast(
            "Codes refreshed!"
        );

    } catch (error) {

        console.error(error);

        showToast(
            "Could not refresh codes."
        );

    } finally {

        refreshBtn.disabled = false;

        refreshBtn.textContent =
            "↻ Refresh Codes";
    }
}


// ==========================================
// SEARCH
// ==========================================

searchInput.addEventListener(
    "input",
    () => {

        renderGames(
            searchInput.value
        );

    }
);


// ==========================================
// SHOW ALL
// ==========================================

showAllBtn.addEventListener(
    "click",
    () => {

        renderAllCodes();

        document
            .getElementById("codes")
            .scrollIntoView({
                behavior: "smooth"
            });

    }
);


// ==========================================
// REFRESH BUTTON
// ==========================================

refreshBtn.addEventListener(
    "click",
    refreshCodes
);


// ==========================================
// HTML SECURITY
// ==========================================

function escapeHTML(value) {

    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}


// ==========================================
// START WEBSITE
// ==========================================

loadGames();


// ==========================================
// AUTO REFRESH
// ==========================================

setInterval(
    refreshCodes,
    5 * 60 * 1000
);
