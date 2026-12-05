// Vercel serverless entry: every /api/* request is rewritten here (see vercel.json).
// Vercel compiles this file (and the server/ and shared/ modules it imports) itself.
import { createApp } from '../server/app.js';

export default createApp();
