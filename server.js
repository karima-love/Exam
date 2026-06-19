/* * Node.js & Express Backend Setup
 * Run: npm init -y && npm install express && node server.js
 */

const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Serve static frontend files from the same directory
app.use(express.static(__dirname));

// Path for persistent data storage
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'progress.json');

// Ensure data directory and file exist
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([]));
}

// GET API: Retrieve saved progress
app.get('/api/progress', (req, res) => {
    try {
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        res.json(JSON.parse(data));
    } catch (error) {
        console.error("Error reading progress:", error);
        res.status(500).json({ error: 'Failed to read data' });
    }
});

// POST API: Save new progress updates
app.post('/api/progress', (req, res) => {
    try {
        const progress = req.body;
        // Validate array before saving
        if (Array.isArray(progress)) {
            fs.writeFileSync(DATA_FILE, JSON.stringify(progress, null, 2));
            res.json({ success: true });
        } else {
            res.status(400).json({ error: 'Invalid data format' });
        }
    } catch (error) {
        console.error("Error saving progress:", error);
        res.status(500).json({ error: 'Failed to save data' });
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`✨ Server successfully started!`);
    console.log(`✨ Your companion app is live at: http://localhost:${PORT}`);
});