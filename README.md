# SAP BTP PDF Generation Service

## Overview

This Node.js app provides a secure OData POST endpoint that:
- Receives a generic JSON payload (with `CompanyCode`).
- Selects and populates a `.docx` template from `/templates` using `{{field}}` placeholders.
- Dynamically adds images, headers, and footers (if required).
- Converts the populated docx to a PDF, preserving formatting and images.
- Returns the PDF both as a downloadable file and as a base64 string within the response.
- Secured with SAP XSUAA authentication (JWT).
- Designed for deployment on SAP BTP Cloud Foundry.

---

## Features

- **Docx Templating**: Use `{{field}}` placeholders in your docx templates. Add images, headers, and footers dynamically.
- **PDF Conversion**: Pure Node.js implementation—no Docker, LibreOffice, or external binaries needed.
- **Authentication**: Integrated with SAP XSUAA for JWT-based security.
- **API**: Single, simple OData-style POST endpoint for document generation.
- **Cloud Ready**: `manifest.yml` for easy deployment to SAP BTP Cloud Foundry.

---

## Project Structure

```
.
├── src/
│   ├── index.js           # Main Express server
│   ├── xsuaa.js           # XSUAA JWT auth middleware
│   ├── docxHandler.js     # Docx template population logic
│   ├── pdfHandler.js      # Docx to PDF conversion logic
├── templates/
│   └── 1234.docx          # Example template (name = CompanyCode)
├── test/
│   └── payload.json       # Sample payload for testing
├── manifest.yml           # Cloud Foundry deployment descriptor
├── package.json           # Project dependencies and scripts
└── README.md
```

---

## Prerequisites

- Node.js 18+
- SAP XSUAA service instance credentials (for JWT testing and deployment)
- Docx templates in `/templates/` (name each as `{CompanyCode}.docx`)
- (Optional for advanced header/footer/image features) Docx templates should have placeholders or be structured for dynamic content

---

## Local Development & Testing

### 1. Install Dependencies

```sh
npm install
```

### 2. Add Your Docx Template(s)

Place your docx files in the `/templates` directory. Each template should be named as `{CompanyCode}.docx`.  
Use `{{field}}` for placeholders, e.g., `{{KreditorName}}`.

### 3. Run the Service Locally

```sh
npm start
```

### 4. Test the API

Use Postman or curl to POST a payload (see `test/payload.json` for example):

```sh
curl -X POST http://localhost:3000/generate \
  -H "Authorization: Bearer <your-jwt-token>" \
  -H "Content-Type: application/json" \
  -d @test/payload.json
```

- The response will include:
  - `base64Pdf`: base64 string of the generated PDF
  - The endpoint sets `Content-Type: application/pdf` and allows file download.

### 5. Health Check

Verify the health endpoint:

```sh
curl http://localhost:3000/health
```

---

## Authentication (XSUAA/JWT)

- XSUAA credentials must be provided via bound service or local environment.
- The service validates incoming JWTs on each request.
- For local development without XSUAA, authentication is skipped (with a warning).

---

## Deployment to SAP BTP Cloud Foundry

### 1. Edit `manifest.yml`

- Set your app name and memory as needed.
- Ensure the XSUAA service instance name matches your SAP BTP environment.

### 2. Push the App

```sh
cf push
```

### 3. Bind XSUAA Service

```sh
cf bind-service <your-app-name> <your-xsuaa-instance-name>
cf restage <your-app-name>
```

### 4. Test on SAP BTP

- The endpoint `/generate` will be available on your SAP BTP app route.
- Authenticate using JWTs issued by XSUAA.

---

## Template Creation Guidelines

- **Naming:** Each template must be named `{CompanyCode}.docx`
- **Placeholders:** Use `{{field}}` for each key in the payload
- **Images/Headers/Footers:**  
  - For static images/headers/footers, include them in the docx template.
  - For dynamic content, extend `src/docxHandler.js` as needed.
  - Example: Use placeholders like `{{headerImage}}` and supply image data in the payload.

---

## API Reference

### POST /generate

- **Headers:**  
  - `Authorization: Bearer <JWT>`  
  - `Content-Type: application/json`
- **Body:**  
  - JSON payload (see `test/payload.json`)
- **Response:**  
  ```json
  {
    "base64Pdf": "<base64 string>"
  }
  ```
  - Content-Type: `application/pdf`
  - Can be saved directly as a PDF file

---

## Extending the Service

- Add more templates for new CompanyCodes.
- Enhance `src/docxHandler.js` for advanced image/header/footer logic.
- Adjust authentication logic in `src/xsuaa.js` as needed (e.g., scope/role checks).

---

## Support

Open issues or pull requests for bug reports, feature requests, or questions!

---