/*
  Student Names: Arailym Toktalkhan, Aizat, Munar
  Student IDs:   240116008, 240116028, 240116034
  Course:        PED 379 — Web Programming
  Section:       05
  Assignment:    Midterm 2 Project
*/

// ==========================================================
// 1. MOBILE NAVIGATION (Role 1 — design & layout)
// ==========================================================
const navToggle = document.getElementById('nav-toggle');
const mainNav = document.getElementById('main-nav');

// Open / close the menu when the hamburger button is clicked
navToggle.addEventListener('click', () => {
  const isOpen = mainNav.classList.toggle('nav--open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
  navToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
});

// Close the menu after a link inside it is clicked
mainNav.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    mainNav.classList.remove('nav--open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
  }
});

// ==========================================================
// 2. FORM VALIDATION (Role 2)
// ==========================================================
const form = document.getElementById('quiz-form');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const categorySelect = document.getElementById('category');
const amountInput = document.getElementById('amount');
const formSuccess = document.getElementById('form-success');
const categoryCards = document.querySelectorAll('.category-card');

const CATEGORY_NAMES = {
  17: 'Science & Nature',
  18: 'Computers',
  19: 'Mathematics',
  23: 'History'
};

// Show or clear an error under one field
function setError(input, message) {
  const errorEl = document.getElementById(input.id + '-error');
  errorEl.textContent = message;
  input.classList.toggle('field__input--invalid', message !== '');
  input.setAttribute('aria-invalid', message !== '' ? 'true' : 'false');
}

function validateName() {
  const value = nameInput.value.trim();
  if (value === '') return setError(nameInput, 'Please enter your name.'), false;
  if (value.length < 2) return setError(nameInput, 'Name must have at least 2 characters.'), false;
  setError(nameInput, '');
  return true;
}

function validateEmail() {
  const value = emailInput.value.trim();
  if (value === '') return setError(emailInput, 'Please enter your email.'), false;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return setError(emailInput, 'Enter a valid email, e.g. you@sdu.edu.kz.'), false;
  }
  setError(emailInput, '');
  return true;
}

function validateAmount() {
  const raw = amountInput.value.trim();
  const value = Number(raw);
  if (raw === '') return setError(amountInput, 'Enter the number of questions.'), false;
  if (!Number.isInteger(value) || value < 5 || value > 20) {
    return setError(amountInput, 'Choose a whole number from 5 to 20.'), false;
  }
  setError(amountInput, '');
  return true;
}

// Highlight the category card that matches the select value
function highlightCategory(id) {
  categoryCards.forEach((card) => {
    card.classList.toggle('category-card--active', card.dataset.category === String(id));
  });
}

categoryCards.forEach((card) => {
  card.addEventListener('click', () => {
    categorySelect.value = card.dataset.category;
    highlightCategory(card.dataset.category);
    document.getElementById('setup').scrollIntoView({ behavior: 'smooth' });
  });
});
categorySelect.addEventListener('change', () => highlightCategory(categorySelect.value));
highlightCategory(categorySelect.value);

// Remove an error as soon as the user fixes the field
nameInput.addEventListener('input', () => nameInput.classList.contains('field__input--invalid') && validateName());
emailInput.addEventListener('input', () => emailInput.classList.contains('field__input--invalid') && validateEmail());
amountInput.addEventListener('input', () => amountInput.classList.contains('field__input--invalid') && validateAmount());

form.addEventListener('submit', (event) => {
  event.preventDefault();
  // Run all checks (no short-circuit) so every error is shown at once
  const valid = [validateName(), validateEmail(), validateAmount()].every(Boolean);
  if (!valid) {
    formSuccess.hidden = true;
    form.querySelector('.field__input--invalid').focus();
    return;
  }

  const settings = {
    category: categorySelect.value,
    amount: Number(amountInput.value),
    difficulty: form.querySelector('input[name="difficulty"]:checked').value
  };
  formSuccess.textContent = `Thanks, ${nameInput.value.trim()}! Loading your ${settings.amount}-question quiz…`;
  formSuccess.hidden = false;
  startQuiz(settings);
});

// ==========================================================
// 3. API + QUIZ LOGIC (Role 3)
// ==========================================================
const statusEl = document.getElementById('status');
const quizEl = document.getElementById('quiz');
const resultsEl = document.getElementById('results');
const quizArea = document.getElementById('quiz-area');
const optionsEl = document.getElementById('options');
const quizFooter = document.getElementById('quiz-footer');
const feedbackEl = document.getElementById('feedback');
const nextBtn = document.getElementById('next-btn');
const submitBtn = form.querySelector('button[type="submit"]');
const bestScoreEl = document.getElementById('best-score');

let quiz = { questions: [], index: 0, score: 0, mistakes: [], settings: null };

// Small helper: create an element with a class and text
function h(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// The API is asked for url3986 encoding, so text arrives without HTML entities
const decode = (text) => decodeURIComponent(text);

// ---------- status states: loading / empty / error ----------
function showLoading() {
  const box = h('div', 'state state--loading');
  const loader = h('div', 'loader');
  loader.append(h('span', 'spinner'), 'Loading questions…');
  box.append(loader, h('div', 'skeleton skeleton--title'), h('div', 'skeleton'), h('div', 'skeleton'));
  statusEl.replaceChildren(box);
}

function showMessage(type, icon, title, text) {
  const box = h('div', `state state--${type}`);
  box.append(h('div', 'state__icon', icon), h('h3', 'state__title', title), h('p', 'state__text', text));
  statusEl.replaceChildren(box);
}

// ---------- best score (localStorage) ----------
function showBestScore() {
  try {
    const best = localStorage.getItem('quizme-best');
    if (best !== null) {
      bestScoreEl.textContent = `Best score: ${best}%`;
      bestScoreEl.hidden = false;
    }
  } catch (err) { /* storage unavailable: ignore */ }
}

function saveBestScore(percent) {
  try {
    const best = Number(localStorage.getItem('quizme-best') || 0);
    if (percent > best) localStorage.setItem('quizme-best', String(percent));
  } catch (err) { /* ignore */ }
  showBestScore();
}
showBestScore();

// ---------- load questions from Open Trivia DB ----------
async function fetchQuestions({ amount, category, difficulty }) {
  const params = new URLSearchParams({ amount, category, difficulty, type: 'multiple', encode: 'url3986' });
  const res = await fetch(`https://opentdb.com/api.php?${params}`);
  if (res.status === 429) throw new Error('RATE_LIMIT');
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const data = await res.json();
  if (data.response_code === 5) throw new Error('RATE_LIMIT');
  if (data.response_code === 1) return []; // not enough questions for this choice
  if (data.response_code !== 0) throw new Error('API code ' + data.response_code);

  return data.results.map((item) => {
    const correct = decode(item.correct_answer);
    return {
      question: decode(item.question),
      correct,
      options: shuffle([correct, ...item.incorrect_answers.map(decode)])
    };
  });
}

async function startQuiz(settings) {
  quiz = { questions: [], index: 0, score: 0, mistakes: [], settings };
  quizEl.hidden = true;
  resultsEl.hidden = true;
  showLoading();
  submitBtn.disabled = true; // Open Trivia allows ~1 request per 5 seconds
  quizArea.scrollIntoView({ behavior: 'smooth' });

  try {
    const questions = await fetchQuestions(settings);
    if (questions.length === 0) {
      showMessage('empty', '?', 'No questions found',
        'There are not enough questions for this choice. Try another difficulty or fewer questions.');
      return;
    }
    quiz.questions = questions;
    statusEl.replaceChildren();
    renderQuestion();
  } catch (err) {
    const text = err.message === 'RATE_LIMIT'
      ? 'Too many requests. Wait 5 seconds and press “Start quiz” again.'
      : 'We could not load the questions. Check your internet connection and try again.';
    showMessage('error', '!', 'Something went wrong', text);
  } finally {
    submitBtn.disabled = false;
  }
}

// ---------- quiz flow ----------
function renderQuestion() {
  const { questions, index, settings } = quiz;
  const current = questions[index];

  document.getElementById('quiz-meta').textContent =
    `${CATEGORY_NAMES[settings.category]} · ${settings.difficulty}`.toUpperCase();
  document.getElementById('quiz-counter').textContent = `QUESTION ${index + 1} OF ${questions.length}`;
  document.getElementById('progress-bar').style.width = `${(index / questions.length) * 100}%`;
  document.getElementById('question-text').textContent = current.question;

  optionsEl.replaceChildren(...current.options.map((text) => {
    const btn = h('button', 'option', text);
    btn.type = 'button';
    btn.addEventListener('click', () => answer(btn, text));
    return btn;
  }));

  quizFooter.hidden = true;
  nextBtn.textContent = index === questions.length - 1 ? 'See results' : 'Next question';
  resultsEl.hidden = true;
  quizEl.hidden = false;
}

function answer(clickedBtn, chosen) {
  const current = quiz.questions[quiz.index];
  const isCorrect = chosen === current.correct;

  // Lock all buttons and colour them
  optionsEl.querySelectorAll('.option').forEach((btn) => {
    btn.disabled = true;
    if (btn.textContent === current.correct) btn.classList.add('option--correct');
  });

  if (isCorrect) {
    quiz.score++;
    feedbackEl.textContent = 'Correct!';
  } else {
    clickedBtn.classList.add('option--wrong');
    feedbackEl.textContent = `Wrong. Correct answer: ${current.correct}`;
    quiz.mistakes.push({ question: current.question, correct: current.correct, chosen });
  }
  feedbackEl.className = 'quiz__feedback ' + (isCorrect ? 'quiz__feedback--correct' : 'quiz__feedback--wrong');
  document.getElementById('progress-bar').style.width = `${((quiz.index + 1) / quiz.questions.length) * 100}%`;
  quizFooter.hidden = false;
  nextBtn.focus();
}

nextBtn.addEventListener('click', () => {
  quiz.index++;
  if (quiz.index < quiz.questions.length) renderQuestion();
  else showResults();
});

// ---------- results ----------
function showResults() {
  const total = quiz.questions.length;
  const percent = Math.round((quiz.score / total) * 100);

  document.getElementById('score-ring').style.setProperty('--score', percent);
  document.getElementById('score-value').textContent = `${quiz.score} / ${total}`;
  document.getElementById('score-percent').textContent = `${percent}%`;
  document.getElementById('results-title').textContent =
    percent >= 90 ? 'Excellent — you are ready!'
    : percent >= 70 ? 'Good effort — keep practicing!'
    : percent >= 50 ? 'Not bad — review the mistakes below.'
    : 'Keep going — every mistake is a lesson.';

  const list = document.getElementById('mistakes');
  if (quiz.mistakes.length === 0) {
    list.replaceChildren(h('li', 'mistake', 'No mistakes — perfect score!'));
  } else {
    list.replaceChildren(...quiz.mistakes.map(createMistakeItem));
  }

  saveBestScore(percent);
  quizEl.hidden = true;
  resultsEl.hidden = false;
  quizArea.scrollIntoView({ behavior: 'smooth' });
}

function createMistakeItem(m) {
  const li = h('li', 'mistake');
  const answers = h('p', 'mistake__answers');
  answers.append(
    h('span', 'mistake__yours', `Your answer: ${m.chosen}`),
    ' · ',
    h('span', 'mistake__correct', `Correct: ${m.correct}`)
  );

  // The assistant is called only when the student presses the button
  const btn = h('button', 'assistant-btn', 'Explain');
  btn.type = 'button';
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    btn.textContent = 'Thinking…';
    const text = await explainMistake(m.question, m.correct, m.chosen);
    if (text === null) {
      btn.disabled = false;
      btn.textContent = 'Assistant is busy — try again';
      return;
    }
    btn.replaceWith(createAssistantBubble(text));
  });

  li.append(h('p', 'mistake__question', m.question), answers, btn);
  return li;
}

function createAssistantBubble(text) {
  const bubble = h('div', 'assistant');
  const body = h('div');
  body.append(h('span', 'assistant__label', 'STUDY ASSISTANT'), h('p', '', text));
  bubble.append(h('div', 'assistant__avatar', 'Q'), body);
  return bubble;
}

document.getElementById('retry-btn').addEventListener('click', () => {
  if (quiz.settings) startQuiz(quiz.settings);
});

// ---------- study assistant (Cloudflare Worker + Gemini) ----------
const ASSISTANT_URL = 'https://quizme-assistant.240116008.workers.dev/';

// Returns the explanation text, or null if the assistant is unavailable
async function explainMistake(question, correct, chosen) {
  try {
    const res = await fetch(ASSISTANT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, correct, chosen })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Assistant error');
    return data.answer;
  } catch (err) {
    console.error('Assistant:', err.message);
    return null;
  }
}

// ==========================================================
// 4. FLOATING CHAT WITH THE STUDY ASSISTANT
//    (uses h() and ASSISTANT_URL defined above)
// ==========================================================
(function setupChat() {
  const history = []; // { role: 'user' | 'assistant', text }

  // ----- build the widget -----
  const fab = h('button', 'chat-fab');
  fab.type = 'button';
  fab.setAttribute('aria-expanded', 'false');
  fab.setAttribute('aria-controls', 'chat-panel');
  fab.append(h('span', 'chat-fab__icon', 'Q'), h('span', 'chat-fab__label', 'Ask the assistant'));

  const panel = h('section', 'chat-panel');
  panel.id = 'chat-panel';
  panel.hidden = true;
  panel.setAttribute('aria-label', 'Study assistant chat');

  const header = h('div', 'chat-panel__header');
  const title = h('div', 'chat-panel__title', 'Study assistant');
  title.append(h('span', 'chat-panel__sub', 'Ask about any topic you are studying'));
  const closeBtn = h('button', 'chat-panel__close', '×');
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', 'Close chat');
  header.append(h('div', 'assistant__avatar', 'Q'), title, closeBtn);

  const messages = h('div', 'chat-messages');
  messages.setAttribute('role', 'log');
  messages.setAttribute('aria-live', 'polite');

  const chatForm = h('form', 'chat-form');
  const input = h('input', 'chat-form__input');
  input.type = 'text';
  input.maxLength = 300;
  input.placeholder = 'Type your question…';
  input.setAttribute('aria-label', 'Your question');
  const sendBtn = h('button', 'chat-form__send', 'Send');
  sendBtn.type = 'submit';
  chatForm.append(input, sendBtn);

  panel.append(header, messages, chatForm);
  document.body.append(panel, fab);

  // ----- helpers -----
  function addMessage(role, text, extraClass) {
    const msg = h('div', `chat-msg chat-msg--${role === 'user' ? 'user' : 'bot'}${extraClass ? ' ' + extraClass : ''}`, text);
    messages.append(msg);
    messages.scrollTop = messages.scrollHeight;
    return msg;
  }

  function setOpen(open) {
    panel.hidden = !open;
    fab.setAttribute('aria-expanded', String(open));
    if (open) input.focus();
    else fab.focus();
  }

  addMessage('assistant', 'Hi! I am your study assistant. Ask me to explain a topic or a quiz question.');

  // ----- events -----
  fab.addEventListener('click', () => setOpen(panel.hidden));
  closeBtn.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) setOpen(false);
  });

  chatForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (text === '') return;

    input.value = '';
    sendBtn.disabled = true;
    history.push({ role: 'user', text });
    addMessage('user', text);
    const waiting = addMessage('assistant', 'Thinking…', 'chat-msg--wait');

    try {
      const res = await fetch(ASSISTANT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Assistant error');
      history.push({ role: 'assistant', text: data.answer });
      waiting.textContent = data.answer;
      waiting.classList.remove('chat-msg--wait');
    } catch (err) {
      console.error('Chat:', err.message);
      history.pop(); // drop the question so the history stays valid
      waiting.textContent = 'The assistant is unavailable right now. Please try again in a minute.';
      waiting.classList.remove('chat-msg--wait');
    } finally {
      sendBtn.disabled = false;
      messages.scrollTop = messages.scrollHeight;
      input.focus();
    }
  });
})();