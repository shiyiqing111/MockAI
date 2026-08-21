import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Briefcase, 
  ChevronRight, 
  Loader2, 
  Sparkles,
  ArrowLeft,
  Layout,
  History,
  Menu,
  X,
  Plus
} from 'lucide-react';
import { ResumeUpload } from './components/ResumeUpload';
import { ResultsDisplay } from './components/ResultsDisplay';
import { analyzeInterviewPrep } from './services/geminiService';
import type { AnalysisResult } from './services/geminiService';

export default function App() {
  const [companyName, setCompanyName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  // 从 localStorage 加载历史记录，如果没有则为空数组
  const [recentAnalyses, setRecentAnalyses] = useState<AnalysisResult[]>(() => {
    const saved = localStorage.getItem('recent_analyses');
    return saved ? JSON.parse(saved) : [];
  });

  // 当历史记录更新时，保存到 localStorage
  useEffect(() => {
    localStorage.setItem('recent_analyses', JSON.stringify(recentAnalyses));
  }, [recentAnalyses]);

  const handleAnalyze = async () => {
    if (!companyName || !jobTitle || !jobDescription || !resumeText) {
      setError('请填写所有必要信息并上传简历');
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    try {
      const data = await analyzeInterviewPrep(companyName, jobTitle, jobDescription, resumeText);
      setResult(data);
      
      // 更新最近分析记录，保留最新的 10 条
      setRecentAnalyses(prev => {
        // 过滤掉相同时间戳的（理论上不会有，但为了保险）
        const filtered = prev.filter(a => a.timestamp !== data.timestamp);
        // 新的在最前面
        const updated = [data, ...filtered];
        // 只保留前 10 条
        return updated.slice(0, 10);
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : '分析失败，请稍后重试');
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleNewAnalysis = () => {
    setResult(null);
    setCompanyName('');
    setJobTitle('');
    setJobDescription('');
    setResumeText('');
    setError(null);
  };

  const deleteAnalysis = (timestamp: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setRecentAnalyses(prev => prev.filter(a => a.timestamp !== timestamp));
    // 如果删除的是当前选中的，清空结果
    if (result?.timestamp === timestamp) {
      handleNewAnalysis();
    }
  };

  return (
    <div className="min-h-screen selection:bg-brand-purple/30 selection:text-brand-purple flex">
      <div className="atmospheric-bg" />
      
      {/* Sidebar - History (Similar to ChatGPT) */}
      <AnimatePresence mode="wait">
        {isSidebarOpen && (
          <motion.div 
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 260, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="fixed inset-y-0 left-0 z-40 bg-white/80 backdrop-blur-xl border-r border-white/40 shadow-xl flex flex-col overflow-hidden"
          >
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-gray-800">
                <Layout size={20} className="text-brand-purple" />
                <span>MockAI</span>
              </div>
              <button 
                onClick={() => setIsSidebarOpen(false)}
                className="p-1 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors md:hidden"
              >
                <X size={18} />
              </button>
            </div>

            <div className="px-4 pb-4">
              <button 
                onClick={handleNewAnalysis}
                className="w-full flex items-center gap-2 px-4 py-3 bg-brand-purple text-white rounded-xl hover:bg-brand-purple/90 transition-all shadow-lg shadow-brand-purple/20 font-medium text-sm"
              >
                <Plus size={16} /> 新建分析
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-2 space-y-1 custom-scrollbar">
              <div className="px-3 py-2 text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <History size={12} /> 最近记录
              </div>
              {recentAnalyses.length > 0 ? (
                recentAnalyses.map((analysis) => (
                  <div
                    key={analysis.timestamp}
                    onClick={() => setResult(analysis)}
                    className={`w-full text-left p-3 rounded-xl transition-all group relative overflow-hidden cursor-pointer flex items-center justify-between ${
                      result?.timestamp === analysis.timestamp 
                        ? 'bg-brand-purple/10 text-brand-purple' 
                        : 'hover:bg-white/60 text-gray-700'
                    }`}
                  >
                    <div className="flex-1 min-w-0 pr-2">
                      <p className="text-sm font-bold truncate relative z-10">
                        {analysis.companyName || '未命名公司'}
                      </p>
                      <p className="text-xs opacity-70 truncate mt-0.5 relative z-10">
                        {analysis.jobTitle || '未命名岗位'}
                      </p>
                    </div>
                    
                    <button
                      onClick={(e) => deleteAnalysis(analysis.timestamp, e)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-100 text-gray-400 hover:text-red-500 rounded-lg transition-all"
                      title="删除记录"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))
              ) : (
                <div className="p-4 text-center">
                  <p className="text-xs text-gray-400">暂无历史记录</p>
                </div>
              )}
            </div>
            
            <div className="p-4 border-t border-gray-100">
               <div className="flex items-center gap-3 px-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-pink to-brand-purple flex items-center justify-center text-white text-xs font-bold">
                    M
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-700 truncate">My Workspace</p>
                    <p className="text-xs text-gray-400 truncate">Free Plan</p>
                  </div>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${isSidebarOpen ? 'md:ml-[260px]' : ''}`}>
        
        {/* Toggle Sidebar Button (Mobile & Desktop) */}
        {!isSidebarOpen && (
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="fixed top-4 left-4 z-50 p-2 bg-white/80 backdrop-blur-md shadow-lg rounded-xl text-gray-600 hover:text-brand-purple transition-all"
          >
            <Menu size={20} />
          </button>
        )}

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12 overflow-x-hidden">
          <AnimatePresence mode="wait">
            {!result ? (
              <motion.div 
                key="input-page"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-12 max-w-6xl mx-auto pt-10"
              >
                <div className="text-center space-y-4">
                  <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-gray-900 leading-tight">
                    AI 驱动的 <span className="gradient-text">面试备战助手</span>
                  </h1>
                  <p className="text-gray-500 text-lg md:text-xl font-medium max-w-2xl mx-auto">
                    深度解析岗位要求，精准补足，定制化生成模拟面试题与回答策略。
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                  
                  {/* Center Column: Inputs */}
                  <div className="lg:col-span-8 glass-card p-8 md:p-10 space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                          <Search size={16} className="text-brand-pink" /> 公司名称
                        </label>
                        <input 
                          type="text" 
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          placeholder="例如：字节跳动"
                          className="w-full glass-input"
                        />
                      </div>

                      <div className="space-y-3">
                        <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                          <Briefcase size={16} className="text-brand-purple" /> 岗位名称
                        </label>
                        <input 
                          type="text" 
                          value={jobTitle}
                          onChange={(e) => setJobTitle(e.target.value)}
                          placeholder="例如：高级前端工程师"
                          className="w-full glass-input"
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                        <Sparkles size={16} className="text-brand-blue" /> 岗位职责与要求
                      </label>
                      <textarea 
                        value={jobDescription}
                        onChange={(e) => setJobDescription(e.target.value)}
                        placeholder="粘贴岗位职责与任职要求，越详细分析越准确..."
                        className="w-full glass-input h-64 resize-none leading-relaxed"
                      />
                    </div>

                    {error && (
                      <motion.div 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="p-4 bg-red-50 border border-red-100 text-red-500 rounded-2xl text-sm font-medium"
                      >
                        {error}
                      </motion.div>
                    )}

                    <button 
                      onClick={handleAnalyze}
                      disabled={isAnalyzing}
                      className="w-full primary-btn text-xl py-5 flex items-center justify-center gap-3"
                    >
                      {isAnalyzing ? (
                        <>
                          <Loader2 className="animate-spin" />
                          正在深度分析中...
                        </>
                      ) : (
                        <>
                          开始智能分析
                          <ChevronRight size={24} />
                        </>
                      )}
                    </button>
                  </div>

                  {/* Right Column: Upload */}
                  <div className="lg:col-span-4 h-full pl-6">
                    <div className="sticky top-8">
                      <ResumeUpload 
                        onFileContent={setResumeText} 
                        initialContent={resumeText}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="result-page"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="w-full"
              >
                <ResultsDisplay 
                  data={result} 
                  onBack={() => setResult(null)} 
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
