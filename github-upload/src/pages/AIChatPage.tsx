import React, { useState, useEffect, useRef } from 'react';
import { Send, Sparkles, Loader2 } from 'lucide-react';
import { DigitalHuman } from '../components/ui/DigitalHuman';
import { getAIResponse } from '../lib/aiService';

interface Message {
  role: 'assistant' | 'user';
  content: string;
  isTyping?: boolean; // 标记是否正在执行打字机动画
}

// 子组件：实现打字机效果
const TypingMessage: React.FC<{ content: string }> = ({ content }) => {
  const [displayedText, setDisplayedText] = useState("");
  const indexRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  
  useEffect(() => {
    // 先清理旧的定时器
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    // 重置索引和显示文本
    indexRef.current = 0;
    setDisplayedText("");
    
    // 开始打字效果
    const startTyping = () => {
      timerRef.current = setInterval(() => {
        if (indexRef.current < content.length) {
          const currentChar = content.charAt(indexRef.current);
          setDisplayedText(prev => prev + currentChar);
          indexRef.current++;
        } else {
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
        }
      }, 30); // 打字速度：30ms/字
    };
    
    startTyping();
    
    // 清理函数
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [content]);

  return <>{displayedText}</>;
};

export const AIChatPage: React.FC<{ autoDetail?: unknown; lang?: 'zh' | 'en' }> = ({ autoDetail, lang = 'zh' }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: '您好，我是南音智能助手。您可以点击左侧的知识节点或乐谱音符，我会为您详细讲解。', isTyping: false }
  ]);
  const [inputValue, setInputValue] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  // 1. 自动滚动到底部
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // 2. 监听联动事件（知识图谱与乐谱）
  useEffect(() => {
    const handleNoteEvent = (e: Event) => {
      const note = (e as CustomEvent).detail;
      const content = `【乐谱交互】您演奏了音符「${note.char}」，它的发音是「${note.pitch}」，在南音中它对应的指法是「${note.finger}」。`;
      setMessages(prev => [...prev, { role: 'assistant', content, isTyping: true }]);
    };

    const handleNodeEvent = (e: Event) => {
      const node = (e as CustomEvent).detail;
      const content = `【知识图谱】您查看了${node.name_cn}，${node.description_cn}`;
      setMessages(prev => [...prev, { role: 'assistant', content, isTyping: true }]);
    };

    window.addEventListener('note-selected', handleNoteEvent);
    window.addEventListener('node-selected', handleNodeEvent);
    return () => {
      window.removeEventListener('note-selected', handleNoteEvent);
      window.removeEventListener('node-selected', handleNodeEvent);
    };
  }, [autoDetail]);

  const [isTyping, setIsTyping] = useState(false);
  const [isAIResponding, setIsAIResponding] = useState(false);



  const handleSend = async () => {
    if (!inputValue.trim()) return;
    
    // 保存用户输入的内容
    const userInput = inputValue;
    
    // 用户消息不需要打字机动画
    const userMsg: Message = { role: 'user', content: userInput };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);
    setIsAIResponding(true);
    
    try {
      // 构建上下文
      const context = messages
        .slice(-5) // 最近5条消息
        .map(msg => `${msg.role === 'user' ? '用户' : 'AI'}: ${msg.content}`)
        .join('\n');
      
      // 调用真实的 AI 服务，使用保存的用户输入
      const response = await getAIResponse(userInput, context);
      
      // AI 回复使用打字机动画
      const aiResponse: Message = { 
        role: 'assistant', 
        content: response, 
        isTyping: true 
      };
      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      console.error('发送消息失败:', error);
      const errorResponse: Message = { 
        role: 'assistant', 
        content: '抱歉，发送失败，请稍后重试', 
        isTyping: true 
      };
      setMessages(prev => [...prev, errorResponse]);
    } finally {
      setIsTyping(false);
      // 保持isAIResponding为true，直到语音合成完成
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', backgroundColor: '#fff', borderLeft: '1px solid #FFD700' }}>
      {/* A. 顶部 3D 数字人与波形区  */}
      <DigitalHuman 
        isSpeaking={isAIResponding || isTyping}
        text={isAIResponding && messages.length > 0 && messages[messages.length - 1].role === 'assistant' ? messages[messages.length - 1].content : undefined}
        lang={lang}
        onSpeakingEnd={() => setIsAIResponding(false)}
      />

      {/* B. 标题栏 - 宣纸米白色调 [cite: 31] */}
      <div style={{ 
        padding: '12px', borderBottom: '2px solid #FFD700', color: '#B71C1C', 
        fontWeight: 'bold', textAlign: 'center', fontSize: '15px', 
        backgroundColor: '#F5F2E8', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' 
      }}>
        <Sparkles size={16} /> AI 南音智能导师
      </div>
      
      {/* C. 聊天消息记录区 */}
      <div ref={scrollRef} style={{ 
        flex: 1, overflowY: 'auto', padding: '20px', 
        backgroundImage: 'linear-gradient(#f9f9f9 1px, transparent 1px)', backgroundSize: '100% 25px' 
      }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ marginBottom: '20px', textAlign: msg.role === 'user' ? 'right' : 'left' }}>
            <div style={{ 
              display: 'inline-block', 
              padding: '12px 16px', 
              borderRadius: '15px', 
              fontSize: '14px',
              maxWidth: '85%',
              lineHeight: '1.6',
              // 弥补：朱红色与米白色的色彩搭配 
              backgroundColor: msg.role === 'user' ? '#B71C1C' : '#F5F2E8',
              color: msg.role === 'user' ? '#fff' : '#333',
              boxShadow: '0 3px 8px rgba(0,0,0,0.08)',
              border: msg.role === 'assistant' ? '1px solid #D4AF37' : 'none',
              textAlign: 'left'
            }}>
              {/* 核心弥补：如果是 AI 回复且需要动画，则调用打字机组件  */}
              {msg.role === 'assistant' && msg.isTyping ? (
                <TypingMessage content={msg.content} />
              ) : (
                msg.content
              )}
            </div>
          </div>
        ))}
      </div>
      
      {/* D. 输入交互区 - 圆角矩形样式  */}
      <div style={{ padding: '20px', borderTop: '1px solid #eee', backgroundColor: '#fff' }}>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input 
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            style={{ 
              flex: 1, padding: '12px 15px', border: '1.5px solid #FFD700', 
              borderRadius: '25px', outline: 'none', fontSize: '14px',
              backgroundColor: '#fff', transition: '0.3s'
            }} 
            placeholder="请输入您想了解的南音知识..." 
          />
          <button 
            onClick={handleSend}
            disabled={isTyping}
            style={{ 
              padding: '10px 18px', background: '#B71C1C', color: '#FFD700', 
              border: 'none', borderRadius: '25px', cursor: isTyping ? 'not-allowed' : 'pointer', 
              display: 'flex', alignItems: 'center', transition: 'all 0.3s',
              boxShadow: '0 4px 10px rgba(183, 28, 28, 0.3)',
              opacity: isTyping ? 0.7 : 1
            }}
            onMouseEnter={(e) => !isTyping && (e.currentTarget.style.transform = 'scale(1.05)' )}
            onMouseLeave={(e) => !isTyping && (e.currentTarget.style.transform = 'scale(1)' )}
          >
            {isTyping ? (
              <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }}/>
            ) : (
              <Send size={18} />
            )}
          </button>
        </div>
      </div>
      
      {/* CSS 动画 */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};