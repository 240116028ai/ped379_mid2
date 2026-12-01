AGENTS.md — instructions for AI coding assistants
Project

QuizMe is a static student website (PED 379, Midterm 2): a quiz practice tool with a study assistant. Stack: plain HTML, CSS and vanilla JavaScript. No frameworks, no build step.

Files
index.html — page structure. Do not rename existing ids and classes: app.js and styles.css depend on them.
styles.css — all styles. Colors and fonts come from the variables in :root (navy #0B1F3A, gold #C9A24D, Playfair Display and Inter).
app.js — all behavior: mobile menu, form validation, quiz logic, results, study assistant chat.
worker/worker.js — Cloudflare Worker that calls the Gemini API. It is deployed in Cloudflare, not on GitHub Pages.
Rules
Write simple, readable JavaScript with short comments. Students must be able to explain every line.
Use fetch() with async/await and try/catch. Always handle loading, empty and error states.
Never put API keys in the code. GEMINI_API_KEY exists only as a Cloudflare Worker secret.
Insert text from APIs with textContent, never innerHTML (prevents injection).
Keep the layout responsive (desktop, tablet, mobile) and keyboard accessible.
Validate the form on the client with custom JavaScript (the form has novalidate).
Do not add libraries or change the design system without asking.
How to run and test
Open the folder in VS Code and use "Live Server" (http://127.0.0.1:5500). Do not open index.html as file://: the assistant is blocked by CORS.
Test: empty form, wrong email, amount outside 5–20, a full quiz, the Explain button, the chat, and what happens when the API fails.
APIs
Quiz questions: Open Trivia Database (https://opentdb.com/api.php), no key, about 1 request per 5 seconds.
Study assistant: Gemini API through the Cloudflare Worker (gemini-3.5-flash-lite, free tier limit 500 requests per day).
AI usage

Every member must describe in the README what the AI did in their part and what they checked themselves.