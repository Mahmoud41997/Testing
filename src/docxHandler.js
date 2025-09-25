const fs = require('fs');
const PizZip = require('pizzip');
const Docxtemplater = require('docxtemplater');

async function populateDocxTemplate(templatePath, payload) {
    const content = fs.readFileSync(templatePath, 'binary');
    const zip = new PizZip(content);

    const doc = new Docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
        delimiters: { start: '{', end: '}' }
    });

    try {
        doc.render(payload);
    } catch (error) {
        throw new Error("Error populating docx template: " + error.message);
    }

    return doc.getZip().generate({ type: 'nodebuffer' });
}

module.exports = { populateDocxTemplate };