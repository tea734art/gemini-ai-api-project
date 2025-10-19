# 🤖 Gemini AI API Project

A RESTful API built with **Node.js (Express)** that integrates **Google Gemini 2.5 Flash** using the official **@google/genai** SDK.  
It supports **text**, **image**, **document**, and **audio** input types.

---

## 🌟 Features
✅ Accepts multiple input types (text, image, document, audio)  
✅ Integrates securely with Google Gemini 2.5 Flash  
✅ Uses `dotenv` for safe API key storage  
✅ Handles uploads with `multer` (no manual folder needed)  
✅ Clean REST API for easy use via Postman or curl  

---

## ⚙️ Setup & Installation

### 1️⃣ Clone the repo
```bash
git clone https://github.com/yourusername/gemini-ai-api-project.git
cd gemini-ai-api-project
```

### 2️⃣ Install dependencies
```bash
npm install
```

### 3️⃣ Create `.env` file
```bash
GEMINI_API_KEY=your_credential_key
PORT=3000
```

### 4️⃣ Run the app
```bash
npm start
```

---

## 🧪 API Endpoints

### 🔹 Health Check
```
GET /health
```

### 🔹 Text Prompt
```
POST /api/text
Body: { "prompt": "Explain edge computing in one paragraph." }
```

### 🔹 File Upload
```
POST /api/file
Form-data:
  - file: (upload a file)
  - type: image|document|audio
  - prompt: "optional custom prompt"
```
