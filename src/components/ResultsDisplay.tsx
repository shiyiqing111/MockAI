import React, { useState } from 'react';
import { AnalysisResult } from '../services/geminiService';
import { 
  Building2, 
  Target, 
  HelpCircle, 
  User, 
  Copy, 
  Play, 
  ArrowLeft,
  ExternalLink,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  Sparkles,
  Globe,
  Newspaper,
  Flag
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ResultsDisplayProps {
  data: AnalysisResult;
  onBack: () => void;
}

interface QuestionCardProps {
  question: AnalysisResult['interviewQuestions'][0];
  index: number;
}

const QuestionCard: React.FC<QuestionCardProps> = ({ question, index }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-white/40 rounded-2xl border border-white/60 overflow-hidden hover:bg-white/60 transition-all"
    >
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-5 text-left flex items-start gap-4 group"
      >
        <div className="w-8 h-8 rounded-full bg-brand-purple/10 flex items-center justify-center text-brand-purple font-bold text-sm shrink-0">
          {index + 1}
        </div>
        <div className="flex-grow">
          <p className="text-gray-800 font-bold leading-relaxed group-hover:text-brand-purple transition-colors">{question.question}</p>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand-purple bg-brand-purple/10 px-2 py-0.5 rounded">
              重要度: {question.importance}/10
            </span>
            <span className="text-[10px] text-gray-400 font-medium">
              {question.reason}
            </span>
          </div>
        </div>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          className="text-gray-400 mt-1"
        >
          <ChevronDown size={20} />
        </motion.div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-white/40 bg-brand-purple/5"
          >
            <div className="p-6 space-y-4">
              <h4 className="text-xs font-bold text-brand-purple uppercase tracking-widest flex items-center gap-2">
                <Sparkles size={14} /> STAR 回答建议
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Situation (情境)</p>
                  <p className="text-sm text-gray-700 leading-relaxed">{question.starSuggestion.situation}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Task (任务)</p>
                  <p className="text-sm text-gray-700 leading-relaxed">{question.starSuggestion.task}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Action (行动)</p>
                  <p className="text-sm text-gray-700 leading-relaxed">{question.starSuggestion.action}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Result (结果)</p>
                  <p className="text-sm text-gray-700 leading-relaxed">{question.starSuggestion.result}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ data, onBack }) => {
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('已复制到剪贴板');
  };

  const speak = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="space-y-12 pb-20">
      <div className="flex items-center justify-between">
        <button 
          onClick={onBack} 
          className="flex items-center gap-2 text-gray-500 hover:text-brand-purple transition-colors font-medium"
        >
          <ArrowLeft size={20} /> 返回修改
        </button>
        <div className="text-right">
          <h1 className="text-3xl font-bold text-gray-900">智能面试分析报告</h1>
          <p className="text-gray-400 text-sm">AI 驱动的深度求职洞察</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Company & Score */}
        <div className="lg:col-span-1 space-y-8">
          {/* Score Card */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-8 text-center"
          >
            <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-6">岗位匹配度</h2>
            <div className="relative inline-flex items-center justify-center">
              <svg className="w-40 h-40 transform -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  className="text-gray-100"
                />
                <motion.circle
                  cx="80"
                  cy="80"
                  r="70"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={440}
                  initial={{ strokeDashoffset: 440 }}
                  animate={{ strokeDashoffset: 440 - (440 * data.matchingAssessment.score) / 100 }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  className="text-brand-purple"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold text-gray-900">{data.matchingAssessment.score}%</span>
                <span className="text-[10px] text-gray-400 font-bold uppercase">Match Score</span>
              </div>
            </div>
            <p className="mt-6 text-sm text-gray-500 leading-relaxed">
              基于语义理解、技能重合度及行业经验深度计算。
            </p>
          </motion.div>

          {/* Company Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-8"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-brand-pink/10 text-brand-pink rounded-lg">
                <Building2 size={20} />
              </div>
              <h2 className="text-lg font-bold text-gray-800">公司深度分析</h2>
            </div>
            <div className="space-y-6">
              <section>
                <h3 className="text-xs font-bold text-brand-pink uppercase mb-2">业务介绍</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{data.companyAnalysis.business}</p>
              </section>
              <section>
                <h3 className="text-xs font-bold text-brand-pink uppercase mb-2">行业地位</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{data.companyAnalysis.status}</p>
              </section>
              <section>
                <h3 className="text-xs font-bold text-brand-pink uppercase mb-2">发展前景</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{data.companyAnalysis.prospects}</p>
              </section>

              {data.companyAnalysis.culture && (
                <section>
                  <h3 className="flex items-center gap-2 text-xs font-bold text-brand-pink uppercase mb-2">
                    <Flag size={12} /> 企业文化
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{data.companyAnalysis.culture}</p>
                </section>
              )}

              {data.companyAnalysis.news && data.companyAnalysis.news.length > 0 && (
                <section>
                  <h3 className="flex items-center gap-2 text-xs font-bold text-brand-pink uppercase mb-2">
                    <Newspaper size={12} /> 近期动态
                  </h3>
                  <ul className="space-y-2">
                    {data.companyAnalysis.news.map((item, i) => (
                      <li key={i} className="text-xs text-gray-600 flex gap-2">
                        <span className="text-brand-pink">•</span> {item}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {data.companyAnalysis.website && (
                <a 
                  href={data.companyAnalysis.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-2 bg-brand-pink/5 hover:bg-brand-pink/10 text-brand-pink rounded-xl transition-all text-xs font-bold uppercase tracking-wider mt-4"
                >
                  <Globe size={14} /> 访问官网
                </a>
              )}
            </div>
          </motion.div>
        </div>

        {/* Right Column: Matches, Gaps, Intro */}
        <div className="lg:col-span-2 space-y-8">
          {/* Matches & Gaps */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-8"
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-brand-purple/10 text-brand-purple rounded-lg">
                <Target size={20} />
              </div>
              <h2 className="text-lg font-bold text-gray-800">核心匹配与提升建议</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <section>
                <h3 className="flex items-center gap-2 text-sm font-bold text-green-500 mb-4">
                  <CheckCircle2 size={16} /> 核心优势
                </h3>
                <ul className="space-y-3">
                  {data.matchingAssessment.matches.map((item, i) => (
                    <li key={i} className="text-sm text-gray-600 flex gap-2">
                      <span className="text-green-500 font-bold">•</span> {item}
                    </li>
                  ))}
                </ul>
              </section>
              <section>
                <h3 className="flex items-center gap-2 text-sm font-bold text-brand-pink mb-4">
                  <AlertCircle size={16} /> 待提升项
                </h3>
                <div className="space-y-4">
                  {data.matchingAssessment.gaps.map((gap, i) => (
                    <div key={i} className="bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
                      <p className="text-sm font-bold text-gray-800 mb-1">{gap.title}</p>
                      <p className="text-xs text-gray-500 mb-3">{gap.description}</p>
                      <div className="flex flex-wrap gap-2">
                        {gap.knowledgePoints.map((point, j) => (
                          <div key={j} className="flex items-center gap-1 text-[10px] bg-white px-3 py-1 rounded-full border border-gray-200 text-gray-600 font-medium">
                            <BookOpen size={10} className="text-brand-pink" />
                            <span>{point}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </motion.div>

          {/* Self Intro */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-8"
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-brand-blue/10 text-brand-blue rounded-lg">
                  <User size={20} />
                </div>
                <h2 className="text-lg font-bold text-gray-800">定制化自我介绍</h2>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => copyToClipboard(data.selfIntroduction)}
                  className="p-2 bg-gray-50 hover:bg-white text-gray-500 hover:text-brand-purple rounded-xl transition-all"
                  title="复制文本"
                >
                  <Copy size={18} />
                </button>
              </div>
            </div>
            <div className="bg-white/50 p-6 rounded-2xl border border-white/60 text-gray-700 leading-loose text-base">
              {data.selfIntroduction.split('\n').map((line, i) => (
                <p key={i} className={i > 0 ? 'mt-4' : ''}>{line}</p>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Bottom: Questions */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-3 glass-card p-8"
        >
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-brand-purple/10 text-brand-purple rounded-lg">
              <HelpCircle size={20} />
            </div>
            <h2 className="text-lg font-bold text-gray-800">面试问题预测 (Top 10)</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4">
            {data.interviewQuestions.map((q, i) => (
              <QuestionCard key={i} question={q} index={i} />
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
