# Teach-Back Tutor

**Learn by teaching.** You pick a topic and explain it to an AI that acts like a curious 10-year-old. When you're done, it builds a **gap map** showing what you explained well, what was shaky, and what you never mentioned, plus practice questions for the weak spots.

Built for **SLAY HACKS 2026**.

## The problem

Many students memorize facts without really understanding them. Most AI study tools make the AI the teacher, so students stay passive. Teach-Back Tutor reverses this: if you can't explain it simply, you don't understand it yet. This is the idea behind the Feynman technique.

## How it works

1. Type a topic you have studied.
2. The "curious kid" asks one question at a time. It never gives answers.
3. You explain in your own words (typing, or speaking in Chrome/Edge).
4. Press **Show my gap map** to get:
   - Green: ideas you explained correctly
   - Yellow: ideas that were vague or partly wrong, with a simple correction
   - Red: important ideas you never mentioned
   - A score from 0 to 100 and 3 practice questions

## AI implementation

- **Model:** Google Gemini API (Flash model).
- **Curious-kid chat:** A system prompt makes the model ask one short question at a time and never reveal answers.
- **Gap map:** A second prompt analyzes the transcript and returns structured JSON (score, solid, shaky, missing, practice questions), which the page turns into the colored map.
- **Safety:** The API key lives only on the server. Chats are not stored. The app shows a notice that AI can make mistakes, and the gap-map prompt tells the model to avoid marking a point wrong when it is unsure.

## Tech stack

- HTML, CSS and vanilla JavaScript (no frameworks)
- Vercel serverless function (`api/chat.js`) to keep the API key private
- Browser Speech Recognition API (optional voice input)

## Project structure

```
index.html     the page
style.css      the styles
script.js      chat and gap map logic
api/chat.js    server function that calls Gemini
```

## Run it yourself

1. Get a free API key from [Google AI Studio](https://aistudio.google.com).
2. Install Node.js, then clone this repo.
3. Create a file named `.env.local` in the project folder:
   ```
   GEMINI_API_KEY=your_key_here
   ```
4. Run `npx vercel dev` and open the local link.

To deploy, import the repo into Vercel and add `GEMINI_API_KEY` under Settings → Environment Variables.

Optional: set `GEMINI_MODEL` to change the Gemini model name.

## Limitations

- AI explanations and corrections can be wrong, so check important facts with a teacher or trusted source.
- The free API tier has rate limits, so many quick requests may be slowed down.
- English only for now.

## Live demo

https://teachabck-tutor-bfaak69oi-sunaina9.vercel.app/

## Author

Built by Sunaina Babar for SLAY HACKS 2026.
