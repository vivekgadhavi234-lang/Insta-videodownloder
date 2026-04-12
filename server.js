const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const cors = require('cors');

const app = express();
// Blogger se aane wali requests allow karne ke liye CORS on kiya hai
app.use(cors({ origin: '*' })); 
app.use(express.json());

app.post('/api/download', async (req, res) => {
    const igUrl = req.body.url;
    if (!igUrl) return res.status(400).json({ success: false, message: "URL is required" });

    try {
        const response = await axios.post("https://saveig.app/api/ajaxSearch", 
            `q=${encodeURIComponent(igUrl)}&t=media&lang=en`, 
            {
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/114.0.0.0 Safari/537.36",
                    "X-Requested-With": "XMLHttpRequest"
                }
            }
        );

        const htmlData = response.data.data;
        if (!htmlData) throw new Error("No data received");

        const $ = cheerio.load(htmlData);
        const downloadLink = $('.download-items__btn a').attr('href');

        if (downloadLink) {
            res.json({ success: true, downloadUrl: downloadLink });
        } else {
            res.json({ success: false, message: "Video not found. Account might be private." });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: "Scraping failed. API might be blocked." });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API running on port ${PORT}`));
                               
