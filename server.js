const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3000;

// =====================================================
// DATABASE
// =====================================================

const games = require("./games");

// =====================================================
// MIDDLEWARE
// =====================================================

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// =====================================================
// HELPERS
// =====================================================

function totalGames() {
    return games.length;
}

function totalCodes() {
    return games.reduce((total, game) => {
        return total + (game.codes || []).length;
    }, 0);
}

// =====================================================
// HOME
// =====================================================

app.get("/", (req, res) => {
    res.sendFile(
        path.join(__dirname, "index.html")
    );
});

// =====================================================
// STATUS
// =====================================================

app.get("/api/status", (req, res) => {

    res.json({
        success: true,
        online: true,
        games: totalGames(),
        codes: totalCodes(),
        updated: new Date().toISOString(),
        thumbnails: "Roblox thumbnails enabled"
    });

});

// =====================================================
// ALL GAMES
// =====================================================

app.get("/api/games", (req, res) => {

    res.json({
        success: true,
        gamesLoaded: totalGames(),
        codesLoaded: totalCodes(),
        games: games
    });

});

// =====================================================
// ONE GAME
// =====================================================

app.get("/api/game-info/:id", (req, res) => {

    const game = games.find(
        item => item.id === req.params.id
    );

    if (!game) {

        return res.status(404).json({
            success: false,
            message: "Game not found"
        });

    }

    res.json({
        success: true,
        game: game
    });

});

// =====================================================
// CODES FOR ONE GAME
// =====================================================

app.get("/api/codes/:id", (req, res) => {

    const game = games.find(
        item => item.id === req.params.id
    );

    if (!game) {

        return res.status(404).json({
            success: false,
            message: "Game not found"
        });

    }

    res.json({
        success: true,
        game: game.name,
        count: game.codes.length,
        codes: game.codes
    });

});

// =====================================================
// SEARCH
// =====================================================

app.get("/api/search", (req, res) => {

    const query = String(
        req.query.q || ""
    )
        .toLowerCase()
        .trim();

    if (!query) {

        return res.json({
            success: true,
            results: games
        });

    }

    const results = games.filter(game => {

        const name =
            String(game.name || "")
                .toLowerCase();

        const category =
            String(game.category || "")
                .toLowerCase();

        return (
            name.includes(query) ||
            category.includes(query)
        );

    });

    res.json({
        success: true,
        count: results.length,
        results: results
    });

});

// =====================================================
// CATEGORIES
// =====================================================

app.get("/api/categories", (req, res) => {

    const categories = [
        ...new Set(
            games.map(game => game.category)
        )
    ];

    res.json({
        success: true,
        categories: categories
    });

});

// =====================================================
// REFRESH
// =====================================================

app.post("/api/refresh", (req, res) => {

    res.json({
        success: true,
        message: "Game database refreshed",
        gamesLoaded: totalGames(),
        codesLoaded: totalCodes()
    });

});

// =====================================================
// 404 API
// =====================================================

app.use("/api", (req, res) => {

    res.status(404).json({
        success: false,
        message: "API endpoint not found"
    });

});

// =====================================================
// START SERVER
// =====================================================

app.listen(PORT, () => {

    console.log("");
    console.log("======================================");
    console.log("       ROBLOX CODES HUB");
    console.log("======================================");
    console.log("");
    console.log(`Server: http://localhost:${PORT}`);
    console.log(`Games:  ${totalGames()}`);
    console.log(`Codes:  ${totalCodes()}`);
    console.log("");
    console.log("Server is running!");
    console.log("");

});