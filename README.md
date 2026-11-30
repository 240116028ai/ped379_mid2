# QuizMe — Exam Practice Lab

**Course:** PED 379 — Web Programming · **Assignment:** Midterm 2 Project · **Section:** [05]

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
- Instant answer feedback, score ring, best score, review of mistakes
- Study assistant that explains mistakes

## API
- **Open Trivia Database** — https://opentdb.com/api_config.php
- Example request: `https://opentdb.com/api.php?amount=10&category=18&difficulty=medium&type=multiple`
- No API key is required. [Update this section if the assistant uses another API.]

## Setup
1. Clone the repository: `git clone [repo link]`
2. Open `index.html` in a browser (or use the VS Code "Live Server" extension).

Live version: [GitHub Pages link, if available]

## Project structure
```
project-root/
├── index.html
├── styles.css
├── app.js
├── README.md
├── AGENTS.md
└── assets/
    └── images/
```

## Group members and roles
| Name | Student ID | Role |
|---|---|---|
| Munar Berikkhan | 240116034 | Design & layout: Canva design, HTML structure, CSS, responsive design, mobile menu |
| Arailym Toktalkhan | 240116008 | Form & validation: form logic, error and success messages, AGENTS.md |
| Aizat Nurzhan | 240116028 | API & quiz logic: fetch, states, quiz flow, results, study assistant |

## AI assistance disclosure
[Each member describes in detail what the AI assistant did in their part: planning, design,
code suggestions, debugging, text. Also describe what you changed, tested and checked yourselves.]
