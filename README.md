# QuizMe — Exam Practice Lab

**Course:** PED 379 — Web Programming · **Assignment:** Midterm 2 Project · **Section:** 05

## Project concept
QuizMe is a free practice tool for university students preparing for finals. Popular quiz services
are becoming paid or limited, so QuizMe lets a student pick a category, difficulty and number of
questions, take a short quiz with instant feedback, see the score and review every mistake with a
study assistant.

**Target users:** first- and second-year university students before exams.

## Design
- Canva design: https://canva.link/nptsv4cfatzrnqe
- Style: navy (`#0B1F3A`) + gold (`#C9A24D`), Playfair Display for headings, Inter for text.

## Features
- Responsive layout (desktop, tablet, mobile) with Flexbox, CSS Grid and media queries
- Quiz setup form with custom client-side validation and a success message
- Questions loaded from a REST API with `fetch()`, `async/await` and `try/catch`
- Loading, success, empty-result and error states
- Instant answer feedback, score ring, best score (saved with `localStorage`), review of mistakes
- Study assistant, two ways to use it:
  - **Explain** button under every mistake on the results screen
  - Floating chat in the bottom-left corner where the student can ask any study question

## API
**1. Open Trivia Database (quiz questions)**
- Documentation: https://opentdb.com/api_config.php
- Example request: `https://opentdb.com/api.php?amount=10&category=18&difficulty=medium&type=multiple`
- No API key is required. The site handles empty results (`response_code` 1), rate limiting (HTTP 429 / `response_code` 5) and network errors.

**2. Gemini API through a Cloudflare Worker (study assistant)**
- The page sends the quiz mistake (or the chat messages) to our Cloudflare Worker.
- The Worker adds the secret `GEMINI_API_KEY` and calls the Gemini API (`gemini-3.5-flash-lite`, with `gemini-flash-lite-latest` as a backup model), then returns `{ "answer": "..." }` to the page.
- The API key is stored only in the Worker's encrypted secrets. It is **not** in the repository or in `app.js`.
- The Worker accepts requests only from our GitHub Pages site and from local Live Server addresses (CORS allow-list).
- The Worker code is in `worker/worker.js`.
- If the assistant is unavailable (rate limit or Google overload), the page shows a friendly message and the quiz keeps working.

## Setup
1. Clone the repository: `git clone https://github.com/240116028ai/ped379_mid2.git`
2. Open the folder in VS Code and start the "Live Server" extension (the site opens at `http://127.0.0.1:5500`).
   Do not open `index.html` by double-click (`file://`): the assistant will not work there.

Live version: https://240116028ai.github.io/ped379_mid2/

## Project structure
```
project-root/
├── index.html
├── styles.css
├── app.js
├── README.md
├── AGENTS.md
├── worker/
│   └── worker.js
└── assets/
    └── images/
        └── logo.svg
```

## Group members and roles
| Name | Student ID | Role |
|---|---|---|
| Munar Berikkhan | 240116034 | Design & layout: Canva design, HTML structure, CSS, responsive design, mobile menu |
| Aizat Nurzhan | 240116028 | Form & validation: form logic, error and success messages, AGENTS.md |
| Arailym Toktalkhan | 240116008 | API & quiz logic: fetch, states, quiz flow, results, study assistant |

## AI assistance disclosure
> DRAFT: each member must check this text, correct anything that is not true and add their own details.

**Munar Berikkhan (Design & layout)**
- AI helped with: [what exactly: e.g. HTML structure, CSS, responsive design, colors].
- What I changed, tested and checked myself: [e.g. tested on phone and tablet widths, fixed spacing, compared with the Canva design].

**Aizat Nurzhan (Form & validation)**
- AI helped with: [what exactly: e.g. validation logic for name, email and number of questions, error and success messages, AGENTS.md].
- What I changed, tested and checked myself: [e.g. tested empty fields, wrong email, number 25 in the amount field, checked that errors disappear when the field is fixed].

**Arailym Toktalkhan (API & quiz logic)**
- AI helped with: planning the quiz flow; writing the code for loading questions from Open Trivia, the loading / empty / error states, the answer feedback, the results screen and the study assistant (Explain button and floating chat); setting up the Cloudflare Worker that keeps the Gemini API key secret; and explaining error messages.
- Problems we debugged with the AI: Gemini errors 403 (free tier not available for the project), 404 (old model name), 429 (rate limit: only 20 requests per day for the first model) and 503 / 524 (Google overload). We solved them by creating a new key in a new project, changing to `gemini-3.5-flash-lite` (500 requests per day) and adding retries and a backup model to the Worker.
- What I changed, tested and checked myself: [e.g. tested the Worker in the Cloudflare preview and in the browser Console, played full quizzes, checked the Explain button and the chat on GitHub Pages, checked that the API key is not in the code].
- Limitation we noticed: the AI sometimes gives a wrong explanation (for example, when a question in Open Trivia is badly written), so the answers of the assistant must be checked by the student.