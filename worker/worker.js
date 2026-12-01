export default {
  async fetch(request, env) {
    const ALLOWED = [
      'https://240116028ai.github.io',
      'http://127.0.0.1:5500',
      'http://localhost:5500'
    ];
    const origin = request.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': ALLOWED.includes(origin) ? origin : ALLOWED[0],
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    };

    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: cors });

    const MODELS = ['gemini-3.5-flash-lite', 'gemini-flash-lite-latest'];
    const RETRY_CODES = [500, 502, 503, 504, 524];
    const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
    const cut = (s, n = 300) => String(s || '').slice(0, n);

    const EXPLAIN_SYSTEM =
      'You are a friendly study assistant for university students. ' +
      'Explain quiz mistakes in simple English, max 4 sentences, no markdown. ' +
      'Be precise and do not invent details. If the marked correct answer looks wrong, ' +
      'or the question is flawed, say so honestly instead of defending it.';

    const CHAT_SYSTEM =
      'You are QuizMe Study Assistant, a friendly tutor for first- and second-year university students ' +
      'preparing for exams (computers, mathematics, science, history). ' +
      'Reply in the same language the student writes in. Keep answers short (max 6 sentences), plain text, no markdown. ' +
      'Be accurate and never invent facts; if you are not sure, say so. ' +
      'If the student asks about something unrelated to studying, politely steer back to learning.';

    try {
      const input = await request.json();
      let system, contents;

      if (Array.isArray(input.messages)) {
        // Chat mode: the page sends the whole conversation
        system = CHAT_SYSTEM;
        contents = input.messages.slice(-10).map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: cut(m.text, 500) }]
        }));
        while (contents.length && contents[0].role === 'model') contents.shift();
        if (!contents.length || contents[contents.length - 1].role !== 'user') {
          throw new Error('bad messages');
        }
      } else {
        // Explain mode: one quiz mistake
        system = EXPLAIN_SYSTEM;
        const prompt =
          `Question: ${cut(input.question)}\n` +
          `Student's answer: ${cut(input.chosen)}\n` +
          `Correct answer (according to the quiz): ${cut(input.correct)}\n` +
          `Explain why the correct answer is right and why the student's answer is wrong.`;
        contents = [{ role: 'user', parts: [{ text: prompt }] }];
      }

      const body = JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents
      });

      const errors = [];
      for (const model of MODELS) {
        for (let attempt = 0; attempt < 2; attempt++) {
          let r;
          try {
            r = await fetch(
              `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
                body,
                signal: AbortSignal.timeout(12000)
              }
            );
          } catch (err) {
            errors.push(`${model}: timeout`);
            await sleep(700);
            continue;
          }

          if (r.ok) {
            const data = await r.json();
            const parts = data.candidates?.[0]?.content?.parts || [];
            const answer = parts.map((p) => p.text || '').join('').trim() || 'No answer.';
            return new Response(JSON.stringify({ answer }), {
              headers: { ...cors, 'Content-Type': 'application/json' }
            });
          }

          errors.push(`${model}: ${r.status}`);
          if (!RETRY_CODES.includes(r.status)) break;
          await sleep(700);
        }
      }
      throw new Error(errors.join(', '));
    } catch (e) {
      return new Response(JSON.stringify({ error: 'Assistant error: ' + e.message }), {
        status: 500, headers: { ...cors, 'Content-Type': 'application/json' }
      });
    }
  }
};