const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const { populateDocxTemplate } = require('./docxHandler');

const app = express();
app.use(bodyParser.json({ limit: '5mb' }));

app.post('/generate', async (req, res) => {
    try {
        const payload = req.body;
        if (!payload.CompanyCode) {
            return res.status(400).json({ error: "Missing CompanyCode in payload." });
        }
        const templatePath = path.join(__dirname, '..', 'templates', `${payload.CompanyCode}.docx`);
        if (!fs.existsSync(templatePath)) {
            return res.status(404).json({ error: "Template not found for CompanyCode." });
        }

        // Step 1: Fill docx template
        const filledDocxBuffer = await populateDocxTemplate(templatePath, payload);

        // Save temp filled docx
        const tempDir = path.join(__dirname, '..', 'temp');
        if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir);
        const tempDocxPath = path.join(tempDir, `filled_${Date.now()}.docx`);
        fs.writeFileSync(tempDocxPath, filledDocxBuffer);

        // Step 2: Convert docx to PDF using LibreOffice
        const tempPdfPath = tempDocxPath.replace('.docx', '.pdf');
        await new Promise((resolve, reject) => {
            exec(`soffice --headless --convert-to pdf --outdir ${tempDir} ${tempDocxPath}`, (error, stdout, stderr) => {
                if (error) return reject(error);
                resolve();
            });
        });

        // Step 3: Return PDF as normal string
        const pdfBuffer = fs.readFileSync(tempPdfPath);
        res.setHeader('Content-Disposition', `attachment; filename=${payload.CompanyCode}.pdf`);
        res.setHeader('Content-Type', 'application/pdf');
        res.status(200).send({
            pdfContent: pdfBuffer.toString()
        });

        // Clean up temp files
        fs.unlinkSync(tempDocxPath);
        fs.unlinkSync(tempPdfPath);
    } catch (err) {
        console.error("Error in /generate:", err);
        res.status(500).json({ error: err.message });
    }
});

app.get('/health', (req, res) => res.status(200).send("OK"));

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
    console.log(`PDF Generator listening on port ${PORT}`);
});
