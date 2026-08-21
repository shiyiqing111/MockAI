import {
  AnalyzeRequestError,
  parseAnalyzeInput,
  runInterviewAnalysis,
} from '../lib/interview-analysis.js';

export const config = {
  maxDuration: 60,
};

export default async function handler(req: any, res: any) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const input = parseAnalyzeInput(req.body);
    const result = await runInterviewAnalysis(input);
    return res.status(200).json({ result });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '服务器处理失败';
    const status = error instanceof AnalyzeRequestError ? 400 : 500;
    console.error('API /api/analyze error:', error);
    return res.status(status).json({ error: message });
  }
}
