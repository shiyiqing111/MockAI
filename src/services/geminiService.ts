import { GoogleGenAI, Type } from "@google/genai";

export interface AnalysisResult {
  companyAnalysis: {
    business: string;
    status: string;
    prospects: string;
    culture?: string; // 企业文化
    website?: string; // 公司官网
    news?: string[]; // 近期新闻
  };
  matchingAssessment: {
    score: number;
    matches: string[];
    gaps: {
      title: string;
      description: string;
      knowledgePoints: string[]; // 建议了解的知识点，不再需要链接
    }[];
  };
  interviewQuestions: {
    question: string;
    importance: number; // 1-10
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

const API_KEY = process.env.GEMINI_API_KEY || "";
const API_URL = process.env.GEMINI_API_URL || "https://generativelanguage.googleapis.com/v1beta";

// 兼容 Google SDK 和 OpenAI 格式的调用
// 由于用户提供了 OpenAI 格式的 endpoint，我们优先使用 OpenAI 格式的 fetch 调用
async function callOpenAICompatibleApi(model: string, prompt: string): Promise<any> {
  // 确保 URL 以 /chat/completions 结尾 (如果是 OpenAI 格式)
  // 用户提供的 URL 可能是 base URL (例如 https://max.openai365.top/v1)
  let endpoint = API_URL;
  if (!endpoint.endsWith('/chat/completions')) {
    endpoint = endpoint.replace(/\/+$/, '') + '/chat/completions';
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`
    },
    body: JSON.stringify({
      model: model,
      messages: [
        {
          role: "system",
          content: "你是一个专业的面试官助手。请必须以严格的 JSON 格式输出结果。"
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" }
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API Request Failed: ${response.status} ${response.statusText} - ${errorText}`);
  }

  const data = await response.json();
  const content = data.choices[0]?.message?.content;
  if (!content) {
    throw new Error("API returned empty content");
  }

  try {
    return JSON.parse(content);
  } catch (e) {
    console.error("Failed to parse JSON:", content);
    throw new Error("AI response was not valid JSON");
  }
}

export async function analyzeInterviewPrep(
  companyName: string,
  jobTitle: string,
  jobDescription: string,
  resumeText: string
): Promise<AnalysisResult> {
  
  // 备选模型列表，按优先级排序
  const models = [
    "gemini-3-pro-preview-thinking", // 首选模型，支持深度思考
    "gemini-3-flash-preview",
    "gemini-3-pro-preview",
    "gemini-2.5-pro-search"
  ];

  const prompt = `
    你是一个极其严谨的专业面试官和职业顾问。你的任务是基于提供的简历和岗位信息进行深度、真实的分析。
    
    【输入信息】
    公司名称: ${companyName}
    岗位名称: ${jobTitle}
    岗位职责与要求: ${jobDescription}
    个人简历内容: ${resumeText}
    
    【核心原则】
    1. **禁止虚构**：所有的匹配分析、自我介绍和面试问题必须严格基于《个人简历内容》中的真实项目、技能和经历。严禁编造简历中不存在的学校、公司或项目。
    2. **知识点建议**：在“待提升项”中，请给出具体、实用的建议了解的知识点或技术概念，不需要提供网页链接。
    3. **详细背调**：请利用你的搜索能力，提供该公司详细的官网链接、企业文化和近期重要新闻。
    
    【输出要求（JSON 格式）】
    请直接输出 JSON 对象，不要包含 markdown 代码块标记。JSON 结构必须符合以下 Schema：
    {
      "companyAnalysis": {
        "business": "详细的业务介绍",
        "status": "行业地位及市场分析",
        "prospects": "发展前景预测",
        "culture": "企业文化/核心价值观",
        "website": "公司官方网站 URL",
        "news": ["新闻标题及简介1", "新闻标题及简介2"]
      },
      "matchingAssessment": {
        "score": 85,
        "matches": ["匹配点1", "匹配点2"],
        "gaps": [
          {
            "title": "缺失点标题",
            "description": "详细描述",
            "knowledgePoints": ["知识点1", "知识点2"]
          }
        ]
      },
      "interviewQuestions": [
        // 必须正好 10 个问题
        {
          "question": "问题内容",
          "importance": 9,
          "reason": "提问原因",
          "starSuggestion": {
            "situation": "情境",
            "task": "任务",
            "action": "行动",
            "result": "结果"
          }
        }
      ],
      "selfIntroduction": "三段式自我介绍文本"
    }
  `;

  let lastError;

  // 尝试使用不同的模型
  for (const model of models) {
    try {
      console.log(`Attempting analysis with model: ${model}`);
      const result = await callOpenAICompatibleApi(model, prompt);
      
      // 验证关键字段是否存在
      if (!result.companyAnalysis || !result.matchingAssessment || !result.interviewQuestions) {
        throw new Error("Incomplete JSON response");
      }

      return {
        ...result,
        timestamp: Date.now(),
        companyName,
        jobTitle
      };
    } catch (err) {
      console.warn(`Model ${model} failed:`, err);
      lastError = err;
      // 继续尝试下一个模型
    }
  }

  throw lastError || new Error("All models failed to generate analysis");
}
