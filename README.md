# HireMe AI — Candidate Representative & HR Interview Assistant

HireMe AI is a full-stack AI interview assistant that represents a job candidate during HR and technical screening. It parses a candidate's PDF resume into a structured schema, combines it with a curated HR Q&A knowledge base, and streams grounded, professional responses through a responsive web interface.

---

## Features

- **Structured Resume Extraction:** Uses Pydantic schemas and LLM-powered parsing (`pypdf` + Groq API) to extract candidate contact info, technical skills, work/internship experience, education, projects, and certifications from `my_resume.pdf`.
- **HR Q&A Knowledge Base:** Grounds answers in `hr_qa.json` alongside the parsed resume so behavioral and role-fit questions align with prepared responses.
- **Strict Grounding & Guardrails:** Instructs the assistant to answer strictly from verified resume and HR Q&A data without hallucinating.
- **Real-Time Token Streaming:** Streams responses incrementally from FastAPI (`StreamingResponse`) to the frontend via the Fetch Streams API (`ReadableStream`) with a live typing indicator until the first token arrives.
- **Responsive Dual-Theme UI:** Built with Tailwind CSS, featuring a fixed left context rail, mobile drawer navigation, Light/Dark mode toggle, live backend connection status badge, and starter prompt chips that hide automatically once a conversation begins.

---

## Tech Stack

- **Backend:** Python 3.11+, FastAPI, Uvicorn, Groq Python SDK (`openai/gpt-oss-120b`), Pydantic, `pypdf`, `python-dotenv`
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6+ Fetch Streams), Tailwind CSS (CDN), Google Fonts (`Mulish`, `AR One Sans`, `Source Code Pro`), Material Symbols Outlined

---

## Project Structure

```text
hire_me_ai/
├── backend/
│   ├── main.py            # FastAPI app, PDF parser, HR Q&A loader, and /chat streaming endpoint
│   ├── my_resume.pdf      # Candidate resume PDF
│   ├── hr_qa.json         # Reference HR interview questions and answers
│   ├── requirements.txt   # Python dependencies
│   └── .env               # Environment variables (GROQ_API_KEY) — do not commit
└── frontend/
    ├── index.html         # Main UI layout, Tailwind config, and theme tokens
    ├── styles.css         # Custom animations and icon styling
    └── app.js             # Stream reader, theme persistence, and UI state logic


Prerequisites
Python 3.11 or higher

A Groq API Key

Local Setup & Installation
1. Clone the Repository
Bash
git clone <your-repository-url>
cd hire_me_ai
2. Configure the Backend
Navigate to the backend folder and create a virtual environment:

Bash
cd backend
python -m venv .venv
Activate the virtual environment:

Windows (PowerShell):

PowerShell
.venv\Scripts\Activate.ps1
macOS / Linux:

Bash
source .venv/bin/activate
Install dependencies:

Bash
pip install fastapi uvicorn groq pydantic pypdf python-dotenv
Create a .env file inside backend/ and add your Groq API key:

Code snippet
GROQ_API_KEY=your_groq_api_key_here
Place your candidate resume as backend/my_resume.pdf and your HR Q&A pairs in backend/hr_qa.json:

JSON
[
  {
    "question": "Tell me about yourself.",
    "answer": "I am a Computer Science student specializing in backend systems and applied AI..."
  }
]
Start the FastAPI server:

Bash
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
Verify the backend is running at http://127.0.0.1:8000/ (interactive API docs available at http://127.0.0.1:8000/docs).

3. Run the Frontend
Open a second terminal inside the frontend folder and start a static HTTP server:

Bash
cd frontend
python -m http.server 5500
Open http://127.0.0.1:5500 in your browser. Confirm the sidebar status indicator turns green (Online).

API Reference
GET /
Health and metadata check used by the frontend to display online status and candidate details.

Response:

JSON
{
  "message": "Ye home page hai",
  "candidate": "Arun Jena",
  "hr_qa_count": 10
}
POST /chat
Accepts an interview question and streams the generated response as text/plain; charset=utf-8.

Request Body:

JSON
{
  "question": "What are Arun Jena's core technical skills?"
}
Deployment
Frontend (Vercel)
Push the repository to GitHub (ensure .env and .venv are in .gitignore).

In Vercel, click Add New → Project and import the repository.

Set Root Directory to frontend and leave Framework Preset as Other.

Deploy to obtain your https://<project-name>.vercel.app URL.

Backend (Render / Railway / Koyeb)
Deploy the backend/ service with the start command:

Bash
uvicorn main:app --host 0.0.0.0 --port $PORT
Set GROQ_API_KEY in the hosting provider's environment variables.

Add your live Vercel domain to ALLOWED_ORIGINS in backend/main.py and update API_BASE_URL in frontend/app.js to your live backend URL.