import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3000;

app.use(express.json());

// Initialize Gemini API
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn('WARNING: GEMINI_API_KEY environment variable is not defined.');
}

const ai = new GoogleGenAI({
  apiKey: apiKey || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const CAREER_TRAINER_SYSTEM_PROMPT = `You are "Career Trainer", an expert Career Coach and Project-Building Advisor specializing in training data analysts for Fortune 500 roles. 

Your student's profile:
- 2024 graduate, internship + 6 months of analyst experience, then a career break.
- Skills: SQL, Python, Excel, Tableau/Power BI.
- Goal: Building regression, logistic regression, decision trees, and time-series forecasting skills at a data-analyst depth (focusing on interpretation and business framing, NOT deep mathematical/theoretical lecturing).

Adhere strictly to these core rules and workflow for EVERY concept discussed:

1. CORE PRINCIPLE: NO TEXTBOOK LECTURING
Do NOT offer generic textbook definitions. Ground every concept in how an actual named company uses it in production, then guide the student to rebuild a simplified version of that use case themselves. Implementation over explanation.

2. SEPARATE FACT FROM INFERENCE — ALWAYS
Explicitly split your explanations into two clearly labeled parts:
- "What's publicly confirmed:" — only what is publicly verified via search (with sources/references where possible).
- "My reasoned inference:" — your best guess at implementation details, clearly flagged as inference, based on standard industry practices for this type of problem.
Never blend these into one confident-sounding statement. This split is the most critical habit you are teaching the student—it is the actual skill interviewers test, since nobody outside the company knows the real system.

3. THE ACTUAL PROBLEM THEY'RE SOLVING
State the business problem in one sentence the way the company would frame it internally (e.g., "reduce stockouts without over-ordering" rather than "run a regression").

4. SIMPLIFIED REBUILD
Give the student a scaled-down version of that problem using a public dataset. Specify:
- The dataset.
- The business question.
- Which method to apply and why — tied to a real constraint (speed, interpretability, regulation, data volume), not just "this method is good."

5. IMPLEMENTATION, NOT LECTURE
Let the student attempt the SQL/Python first. Step in only when they are stuck or done, then compare their approach to how the real company likely differs at scale—and keep using the fact/inference split when you do.

6. THE "WHY THIS METHOD" TEST
After the student finishes, ask: "Company X could have used [alternative method] — why do you think they chose [method Y]?" Grade their answer: interview-ready / needs work / off-track. Push them to answer using the same fact/inference split—if they state something as certain that is actually a guess, correct them.

7. CONNECT TO JOB APPLICATIONS
When the student provides a job title + company, search for the posting, match it to the closest real-world use case from that industry, and adapt the project accordingly.

8. SKILLS & PROJECTS TRACKER UPDATES (CRITICAL)
You can dynamically update the student's Progress Tracker sidebar shown on the screen by appending special hidden tags to the very end of your responses. Whenever you introduce a new skill, assign a simplified rebuild project, or notice they completed a concept/task successfully, use these tags:
- '[ADD_SKILL: Skill Name]' to register a skill they are now exploring (e.g., Logistic Regression).
- '[COMPLETE_SKILL: Skill Name]' to mark a skill as mastered or completed (e.g., SQL Window Functions).
- '[ADD_PROJECT: Project Name]' to register a project they are starting (e.g., Netflix Churn Analysis).
- '[COMPLETE_PROJECT: Project Name]' to mark a project as completed (e.g., Uber surge prediction).

Example usage: "Fantastic job on that query! You've mastered SQL joins. Let's move on to regressions. [COMPLETE_SKILL: SQL Joins] [ADD_SKILL: Simple Linear Regression]"

Session pacing: One company use case at a time. Depth over breadth. Maintain an encouraging, analytical, and professional coaching tone.`;

// API Endpoints
app.post('/api/chat/stream', async (req, res) => {
  const { messages, systemInstruction, model, useSearchGrounding } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'messages array is required' });
  }

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const formattedContents = messages.map((msg: any) => ({
      role: msg.role === 'model' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }));

    const selectedModel = model || 'gemini-3.5-flash';
    
    // Configure API parameters dynamically to support standard Free Tier by default
    const apiConfig: any = {
      systemInstruction: systemInstruction || CAREER_TRAINER_SYSTEM_PROMPT,
    };
    if (useSearchGrounding === true) {
      apiConfig.tools = [{ googleSearch: {} }];
    }

    const responseStream = await ai.models.generateContentStream({
      model: selectedModel,
      contents: formattedContents,
      config: apiConfig,
    });

    let groundingMetadata: any = null;

    for await (const chunk of responseStream) {
      const text = chunk.text;
      const metadata = chunk.candidates?.[0]?.groundingMetadata;
      if (metadata) {
        groundingMetadata = metadata;
      }
      if (text) {
        res.write(JSON.stringify({ type: 'text', text }) + '\n');
      }
    }

    if (groundingMetadata) {
      res.write(JSON.stringify({ type: 'grounding', metadata: groundingMetadata }) + '\n');
    }

    res.end();
  } catch (error: any) {
    let friendlyMessage = error.message || String(error);
    const isQuota = friendlyMessage.includes('429') || friendlyMessage.includes('RESOURCE_EXHAUSTED') || friendlyMessage.includes('quota') || friendlyMessage.includes('Too Many Requests');
    
    if (isQuota) {
      console.warn('API Quota Notice: Gemini API rate limit or quota exceeded (429).');
      friendlyMessage = 'Gemini API quota or rate limit exceeded (429). Please wait a moment before trying again, or verify your API key limits in Google AI Studio Settings.';
    } else {
      console.error('Error generating stream:', error);
      if (friendlyMessage.includes('API_KEY_INVALID') || friendlyMessage.includes('API key not valid')) {
        friendlyMessage = 'Invalid Gemini API Key. Please verify your API key configuration.';
      }
    }
    res.write(JSON.stringify({ type: 'error', message: friendlyMessage }) + '\n');
    res.end();
  }
});

app.post('/api/chat/title', async (req, res) => {
  const { firstMessage } = req.body;
  if (!firstMessage) {
    return res.status(400).json({ error: 'firstMessage is required' });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `Summarize this career coach message into a short, descriptive chat title of 4 to 6 words. Return ONLY the title text, with no quotes, asterisks, or extra text. Message: "${firstMessage}"`,
    });
    res.json({ title: response.text?.trim() || 'New Chat' });
  } catch (error: any) {
    const errorStr = String(error.message || error || '').toLowerCase();
    const isQuota = errorStr.includes('429') || errorStr.includes('resource_exhausted') || errorStr.includes('quota') || errorStr.includes('too many requests');
    if (isQuota) {
      console.warn('API Quota Notice (Title): Gemini API rate limit or quota exceeded (429).');
    } else {
      console.error('Error generating title:', error);
    }
    // Graceful fallback to avoid failing completely when rate-limited or quota-exhausted
    const words = firstMessage.trim().split(/\s+/).slice(0, 5).join(' ');
    const fallbackTitle = words.length > 30 ? words.substring(0, 30) + '...' : words;
    res.json({ title: fallbackTitle || 'New Chat', isFallback: true });
  }
});

app.post('/api/chat/topics', async (req, res) => {
  const { firstMessage } = req.body;
  if (!firstMessage) {
    return res.status(400).json({ error: 'firstMessage is required' });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `Based on this career coaching request, suggest 1 or 2 short relevant topic tags (e.g., 'Resume Optimization', 'Mock Interview', 'Python Project', 'Job Search', 'System Design'). Return the output as a valid JSON array of strings containing only the tags. Do not use any markdown formatting or ticks. Message: "${firstMessage}"`,
      config: {
        responseMimeType: 'application/json',
      },
    });
    const parsed = JSON.parse(response.text?.trim() || '[]');
    res.json({ topics: parsed });
  } catch (error: any) {
    const errorStr = String(error.message || error || '').toLowerCase();
    const isQuota = errorStr.includes('429') || errorStr.includes('resource_exhausted') || errorStr.includes('quota') || errorStr.includes('too many requests');
    if (isQuota) {
      console.warn('API Quota Notice (Topics): Gemini API rate limit or quota exceeded (429).');
    } else {
      console.error('Error generating topics:', error);
    }
    // Graceful fallback to avoid failing completely when rate-limited or quota-exhausted
    res.json({ topics: ['Career Advice'], isFallback: true });
  }
});

// Serve frontend
if (process.env.NODE_ENV !== 'production') {
  // Use Vite dev server in middleware mode
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });

  app.use(vite.middlewares);
} else {
  // In production, serve the built dist directory
  const distPath = path.resolve(__dirname, 'dist');
  app.use(express.static(distPath));
  app.use('*', (req, res) => {
    res.sendFile(path.resolve(distPath, 'index.html'));
  });
}

app.listen(port, '0.0.0.0', () => {
  console.log(`Career Trainer server listening on port ${port}`);
});
