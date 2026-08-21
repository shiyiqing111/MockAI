export interface AnalysisResult {
  companyAnalysis: {
    business: string;
    status: string;
    prospects: string;
    culture?: string;
    website?: string;
    news?: string[];
  };
  matchingAssessment: {
    score: number;
    matches: string[];
    gaps: {
      title: string;
      description: string;
      knowledgePoints: string[];
    }[];
  };
  interviewQuestions: {
    question: string;
    importance: number;
    reason: string;
    starSuggestion: {
      situation: string;
      task: string;
      action: string;
      result: string;
    };
  }[];
  selfIntroduction: string;
  timestamp: number;
  companyName: string;
  jobTitle: string;
}

export type AnalyzeInput = {
  companyName: string;
  jobTitle: string;
  jobDescription: string;
  resumeText: string;
};

type EnvMap = Record<string, string | undefined>;

const MAX_FIELD_LENGTH = 30_000;

export class AnalyzeRequestError extends Error {}

export function parseAnalyzeInput(raw: unknown): AnalyzeInput {
  const body = raw as Partial<AnalyzeInput> | null;
  if (!body || typeof body !== 'object') {
    throw new AnalyzeRequestError('请求体格式错误');
  }

  const fields = [
    ['companyName', body.companyName],
    ['jobTitle', body.jobTitle],
    ['jobDescription', body.jobDescription],
    ['resumeText', body.resumeText],
  ] as const;

  for (const [name, value] of fields) {
    if (typeof value !== 'string' || !value.trim()) {
      throw new AnalyzeRequestError(`缺少字段：${name}`);
    }
    if (value.length > MAX_FIELD_LENGTH) {
      throw new AnalyzeRequestError(`${name} 内容过长`);
    }
  }

  return {
    companyName: body.companyName!.trim(),
    jobTitle: body.jobTitle!.trim(),
    jobDescription: body.jobDescription!.trim(),
    resumeText: body.resumeText!.trim(),
  };
}

function buildPrompt(input: AnalyzeInput): string {
  return `你是一个极其严谨的专业面试官和职业顾问。请基于以下简历和岗位信息进行深度、真实的分析。

【输入信息】
公司名称：${input.companyName}
岗位名称：${input.jobTitle}
岗位职责与要求：${input.jobDescription}
个人简历内容：${input.resumeText}

【核心原则】
1. 禁止虚构：所有匹配分析、自我介绍和面试问题必须严格基于简历中的真实项目、技能和经历。
2. 知识点建议：待提升项应给出具体、实用的知识点或技术概念，不提供虚构链接。
3. 公司信息：若无法确认官网、文化或新闻，明确写“无法确认”，不要编造。
4. 面试问题必须正好 10 个。
5. 内容精炼：每个文本字段控制在 80 个中文字符以内，避免冗长重复。

【输出要求】
只输出合法 JSON，不要 Markdown 代码块或额外解释。结构如下：
{
  "companyAnalysis": {
    "business": "业务介绍",
    "status": "行业地位及市场分析",
    "prospects": "发展前景预测",
    "culture": "企业文化/核心价值观",
    "website": "官网 URL 或无法确认",
    "news": ["近期信息1", "近期信息2"]
  },
  "matchingAssessment": {
    "score": 85,
    "matches": ["匹配点1", "匹配点2"],
    "gaps": [{
      "title": "待提升项",
      "description": "详细描述",
      "knowledgePoints": ["知识点1", "知识点2"]
    }]
  },
  "interviewQuestions": [{
    "question": "问题内容",
    "importance": 9,
    "reason": "提问原因",
    "starSuggestion": {
      "situation": "情境",
      "task": "任务",
      "action": "行动",
      "result": "结果"
    }
  }],
  "selfIntroduction": "三段式自我介绍"
}`;
}

function getConfig(env: EnvMap = process.env) {
  const apiKey =
    env.GOTOKEN_API_KEY ||
    env.OPENAI_API_KEY ||
    env.ANTHROPIC_AUTH_TOKEN ||
    '';
  const rawBase =
    env.GOTOKEN_BASE_URL ||
    env.OPENAI_BASE_URL ||
    env.ANTHROPIC_BASE_URL ||
    'https://api.gotoken.top';
  const baseURL = rawBase.replace(/\/$/, '').replace(/\/v1$/, '');
  const model =
    env.GOTOKEN_MODEL ||
    env.OPENAI_MODEL ||
    env.ANTHROPIC_MODEL ||
    'MiniMax-M2.7-highspeed';
  return { apiKey, baseURL, model };
}

function extractJson(text: string): unknown {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');
  const first = cleaned.indexOf('{');
  const last = cleaned.lastIndexOf('}');
  if (first === -1 || last <= first) {
    throw new Error('AI 返回内容不是 JSON');
  }
  return JSON.parse(cleaned.slice(first, last + 1));
}

export async function runInterviewAnalysis(
  input: AnalyzeInput,
  env: EnvMap = process.env,
): Promise<AnalysisResult> {
  const { apiKey, baseURL, model } = getConfig(env);
  if (!apiKey) {
    throw new Error('服务器未配置 GOTOKEN_API_KEY 或 OPENAI_API_KEY');
  }

  const requestBody = JSON.stringify({
    model,
    messages: [
      {
        role: 'system',
        content: '你是专业面试顾问。必须只输出严格合法的 JSON。',
      },
      { role: 'user', content: buildPrompt(input) },
    ],
    temperature: 0.2,
    max_tokens: 4096,
  });

  let response!: Response;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      response = await fetch(`${baseURL}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: requestBody,
        signal: AbortSignal.timeout(55_000),
      });
      break;
    } catch (error) {
      const isTimeout =
        error instanceof Error &&
        (error.name === 'TimeoutError' || error.name === 'AbortError');
      if (isTimeout || attempt === 1) throw error;
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }

  const raw = await response.text();
  let payload: {
    error?: { message?: string };
    choices?: Array<{ message?: { content?: string } }>;
  };
  try {
    payload = JSON.parse(raw);
  } catch {
    throw new Error(`上游返回无效响应 (HTTP ${response.status})`);
  }

  if (!response.ok) {
    throw new Error(
      payload.error?.message || `上游 API 请求失败 (HTTP ${response.status})`,
    );
  }

  const content = payload.choices?.[0]?.message?.content;
  if (!content) throw new Error('AI 返回了空内容');

  const result = extractJson(content) as Partial<AnalysisResult>;
  if (
    !result.companyAnalysis ||
    !result.matchingAssessment ||
    !Array.isArray(result.interviewQuestions) ||
    !result.selfIntroduction
  ) {
    throw new Error('AI 返回的分析结构不完整');
  }

  return {
    ...(result as AnalysisResult),
    timestamp: Date.now(),
    companyName: input.companyName,
    jobTitle: input.jobTitle,
  };
}
