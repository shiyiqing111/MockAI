import type { AnalysisResult } from '../../lib/interview-analysis';

export type { AnalysisResult };

export async function analyzeInterviewPrep(
  companyName: string,
  jobTitle: string,
  jobDescription: string,
  resumeText: string,
): Promise<AnalysisResult> {
  let response: Response;
  try {
    response = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        companyName,
        jobTitle,
        jobDescription,
        resumeText,
      }),
    });
  } catch {
    throw new Error('网络连接失败，请稍后重试');
  }

  let data: { result?: AnalysisResult; error?: string };
  try {
    data = await response.json();
  } catch {
    throw new Error(
      `服务器返回无效响应 (HTTP ${response.status})，请检查部署日志`,
    );
  }

  if (!response.ok) {
    throw new Error(data.error || `分析请求失败 (HTTP ${response.status})`);
  }
  if (!data.result) {
    throw new Error('服务器没有返回分析结果');
  }

  return data.result;
}
