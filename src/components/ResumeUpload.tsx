import React, { useState, useRef } from 'react';
import { Upload, FileText, X, CheckCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';

// 设置 PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

interface ResumeUploadProps {
  onFileContent: (content: string) => void;
  initialContent?: string;
}

export const ResumeUpload: React.FC<ResumeUploadProps> = ({ onFileContent, initialContent }) => {
  const [fileName, setFileName] = useState<string | null>(initialContent ? '已保存的简历.txt' : null);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const extractTextFromPdf = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';
    
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map((item: any) => item.str).join(' ');
      fullText += pageText + '\n';
    }
    return fullText;
  };

  const extractTextFromDocx = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  };

  const handleFile = async (file: File) => {
    if (file) {
      setFileName(file.name);
      setIsProcessing(true);
      
      try {
        let text = '';
        if (file.type === 'application/pdf') {
          text = await extractTextFromPdf(file);
        } else if (
          file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
          file.name.endsWith('.docx')
        ) {
          text = await extractTextFromDocx(file);
        } else {
          // Default to text reading for other formats
          text = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target?.result as string);
            reader.readAsText(file);
          });
        }
        onFileContent(text);
      } catch (error) {
        console.error('File parsing error:', error);
        alert('解析文件失败，请重试或直接上传文本内容');
        setFileName(null);
        onFileContent('');
      } finally {
        setIsProcessing(false);
      }
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  return (
    <div className="space-y-6 h-full flex flex-col items-center justify-center">
      <label className="text-sm font-bold text-gray-700 self-start lg:self-center">个人简历</label>
      
      <div className="relative group">
        {/* Flowing Light Orbit - Only visible on hover or dragging */}
        <AnimatePresence>
          {(isHovered || isDragging) && !fileName && (
            <motion.div
              initial={{ opacity: 0, rotate: 0 }}
              animate={{ opacity: 1, rotate: 360 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className="absolute -inset-4 rounded-full border-2 border-transparent"
              style={{
                background: 'conic-gradient(from 0deg, transparent, var(--color-brand-purple), var(--color-brand-pink), transparent)',
                maskImage: 'radial-gradient(circle, transparent 68%, black 70%)',
                WebkitMaskImage: 'radial-gradient(circle, transparent 68%, black 70%)',
              }}
            />
          )}
        </AnimatePresence>

        {/* Main Sphere */}
        <motion.div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={onDrop}
          onClick={() => !fileName && fileInputRef.current?.click()}
          animate={{
            scale: isHovered && !fileName ? 1.05 : 1,
            boxShadow: isHovered && !fileName
              ? '0 20px 60px -10px rgba(204, 153, 255, 0.4), 0 0 40px rgba(255, 153, 204, 0.2)' 
              : '0 10px 40px -10px rgba(0, 0, 0, 0.05)',
          }}
          className={`
            relative w-64 h-64 md:w-80 md:h-80 rounded-full cursor-pointer transition-all flex flex-col items-center justify-center overflow-hidden
            bg-gradient-to-br from-white/90 via-white/40 to-brand-purple/10 backdrop-blur-2xl
            ${isDragging ? 'scale-110' : ''}
          `}
        >
          {/* Inner Glows */}
          <div className="absolute inset-0 bg-gradient-to-tr from-brand-pink/10 via-transparent to-brand-blue/10 pointer-events-none" />
          <motion.div 
            animate={{ 
              x: isHovered ? [0, 10, -10, 0] : 0,
              y: isHovered ? [0, -10, 10, 0] : 0 
            }}
            transition={{ duration: 4, repeat: Infinity }}
            className="absolute top-1/4 left-1/4 w-32 h-32 bg-brand-pink/20 rounded-full blur-3xl pointer-events-none" 
          />
          <motion.div 
            animate={{ 
              x: isHovered ? [0, -15, 15, 0] : 0,
              y: isHovered ? [0, 15, -15, 0] : 0 
            }}
            transition={{ duration: 5, repeat: Infinity }}
            className="absolute bottom-1/4 right-1/4 w-32 h-32 bg-brand-purple/20 rounded-full blur-3xl pointer-events-none" 
          />

          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept=".doc,.docx"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
          
          <div className="z-10 flex flex-col items-center gap-4 px-8 text-center">
            {isProcessing ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center gap-4 text-brand-purple"
              >
                <Loader2 size={32} className="animate-spin" />
                <p className="text-sm font-bold">正在解析简历...</p>
              </motion.div>
            ) : fileName ? (
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex flex-col items-center gap-4"
              >
                <div className="w-16 h-16 bg-brand-purple/10 rounded-2xl flex items-center justify-center text-brand-purple">
                  <FileText size={32} />
                </div>
                <div>
                  <p className="text-gray-800 font-bold truncate max-w-[180px]">{fileName}</p>
                  <div className="flex items-center justify-center gap-1 mt-1 text-brand-purple">
                    <CheckCircle size={14} />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Ready</span>
                  </div>
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); setFileName(null); onFileContent(''); }}
                  className="mt-2 p-2 bg-white/50 hover:bg-white rounded-full text-gray-400 hover:text-red-500 transition-all border border-white/60"
                >
                  <X size={14} />
                </button>
              </motion.div>
            ) : (
              <motion.div 
                animate={{ y: isHovered ? -5 : 0 }}
                className="flex flex-col items-center gap-4"
              >
                <div className="w-16 h-16 bg-white/60 rounded-2xl flex items-center justify-center text-gray-400 shadow-sm border border-white/80">
                  <Upload size={28} className={isHovered ? 'text-brand-purple' : ''} />
                </div>
                <div>
                  <p className="text-gray-800 font-bold text-lg">上传简历</p>
                  <p className="text-xs text-gray-400 mt-1 font-medium">点击或拖拽至此</p>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>

      <p className="text-[10px] text-gray-400 uppercase tracking-[0.2em] font-bold">Supported: Word Only</p>
    </div>
  );
};
