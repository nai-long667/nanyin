import React, { useEffect, useState, useRef } from 'react';
import { Volume2 } from 'lucide-react';

interface DigitalHumanProps {
  isSpeaking?: boolean;
  onVoiceInput?: (text: string) => void;
  text?: string;
  lang?: 'zh' | 'en';
  onSpeakingEnd?: () => void;
}

export const DigitalHuman: React.FC<DigitalHumanProps> = ({ 
  isSpeaking = false,
  text,
  lang = 'zh',
  onSpeakingEnd
}) => {
  const [bars, setBars] = useState<number[]>(new Array(20).fill(15));
  const [mouthOpen, setMouthOpen] = useState(false);
  const [eyeBlink, setEyeBlink] = useState(false);
  const [bodyMove, setBodyMove] = useState(0);
  const [volume, setVolume] = useState(60); // 0-100
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakingInternally, setIsSpeakingInternally] = useState(false);
  const speechSynthesisRef = useRef<SpeechSynthesis | null>(null);

  // 语音波形动画
  useEffect(() => {
    const timer = setInterval(() => {
      if (isSpeakingInternally) {
        // 为了使波形更流畅，添加一些连续性
        setBars(prev => prev.map((bar, _) => {
          // 基于前一个值进行随机波动，使波形更流畅
          const randomFactor = Math.random() * 20 - 10;
          const newBar = Math.max(10, Math.min(60, bar + randomFactor));
          return newBar;
        }));
      } else {
        // 静态波形，使用正弦函数创建平滑的波动
        setBars(prev => prev.map((_, i) => 15 + Math.sin(Date.now() / 300 + i) * 5));
      }
    }, 50); // 减少间隔，使动画更流畅
    return () => clearInterval(timer);
  }, [isSpeakingInternally]);

  // 说话动画（张嘴）
  useEffect(() => {
    let mouthTimer: ReturnType<typeof setInterval>;
    if (isSpeakingInternally) {
      mouthTimer = setInterval(() => {
        setMouthOpen(prev => !prev);
      }, 300);
    } else {
      // 使用 setTimeout 避免在 useEffect 直接调用 setState
      const timer = setTimeout(() => {
        setMouthOpen(false);
      }, 0);
      return () => {
        clearTimeout(timer);
        if (mouthTimer) clearInterval(mouthTimer);
      };
    }
    return () => {
      if (mouthTimer) clearInterval(mouthTimer);
    };
  }, [isSpeakingInternally]);

  // 眨眼动画
  useEffect(() => {
    const blinkTimer = setInterval(() => {
      setEyeBlink(true);
      setTimeout(() => setEyeBlink(false), 200);
    }, 3000);
    return () => clearInterval(blinkTimer);
  }, []);

  // 身体晃动动画
  useEffect(() => {
    const bodyTimer = setInterval(() => {
      setBodyMove(prev => {
        if (prev === 0) return 1;
        if (prev === 1) return -1;
        return 0;
      });
    }, 2000);
    return () => clearInterval(bodyTimer);
  }, []);

  // 语音合成初始化
  useEffect(() => {
    if ('speechSynthesis' in window) {
      speechSynthesisRef.current = window.speechSynthesis;
      
      // 预加载语音列表
      const loadVoices = () => {
        const voices = speechSynthesisRef.current?.getVoices() || [];
        console.log('预加载语音列表:', voices);
        // 存储可用语音列表
        if (voices.length > 0) {
          console.log('可用语音:', voices.map(v => ({ name: v.name, lang: v.lang })));
        }
      };
      
      // 监听语音加载完成事件
      window.speechSynthesis.onvoiceschanged = loadVoices;
      
      // 立即尝试加载
      loadVoices();
      
      // 延迟再次尝试加载，确保语音列表完全加载
      setTimeout(loadVoices, 1000);
    } else {
      console.warn('您的浏览器不支持语音合成功能');
    }

    // 组件卸载时停止语音合成
    return () => {
      if (speechSynthesisRef.current) {
        speechSynthesisRef.current.cancel();
      }
    };
  }, []);



  // 数字人说话
  const speak = (text: string) => {
    if (isMuted) {
      console.log('数字人已静音');
      return;
    }
    
    if (!speechSynthesisRef.current) {
      console.warn('语音合成功能不可用');
      return;
    }
    
    console.log('数字人开始说话:', text);
    console.log('语音合成对象:', speechSynthesisRef.current);
    console.log('音量设置:', volume / 100);
    
    // 停止之前的语音
    speechSynthesisRef.current.cancel();
    
    try {
      // 创建语音实例
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang === 'zh' ? 'zh-CN' : 'en-US';
      utterance.volume = volume / 100;
      utterance.rate = 0.9;
      utterance.pitch = 1;
      
      // 获取可用语音
      const voices = speechSynthesisRef.current.getVoices();
      console.log('可用语音列表:', voices);
      
      // 尝试选择合适的语音
      if (voices.length > 0) {
        const targetVoice = voices.find(voice => voice.lang === (lang === 'zh' ? 'zh-CN' : 'en-US'));
        if (targetVoice) {
          utterance.voice = targetVoice;
          console.log('使用语音:', targetVoice.name, targetVoice.lang);
        } else {
          // 如果没有找到指定语言的语音，使用第一个可用语音
          utterance.voice = voices[0];
          console.log('使用默认语音:', voices[0].name, voices[0].lang);
        }
      } else {
        // 如果语音列表为空，使用默认设置
        console.log('语音列表为空，使用默认设置');
      }
      
      // 设置说话开始和结束的回调
      utterance.onstart = () => {
        console.log('语音开始播放');
        setIsSpeakingInternally(true);
      };
      
      utterance.onend = () => {
        console.log('语音播放结束');
        setIsSpeakingInternally(false);
        if (onSpeakingEnd) {
          onSpeakingEnd();
        }
      };
      
      utterance.onerror = (event) => {
        console.error('语音合成错误:', event);
        setIsSpeakingInternally(false);
      };
      
      // 开始说话
      speechSynthesisRef.current.speak(utterance);
      console.log('语音合成已启动');
    } catch (error) {
      console.error('语音合成失败:', error);
      setIsSpeakingInternally(false);
    }
  };

  // 当 text 变化时，让数字人说话
  useEffect(() => {
    if (text) {
      console.log('收到新的文本:', text);
      // 直接调用 speak 函数，开始说话
      speak(text);
    }
  }, [text, volume, isMuted]);



  return (
    <div style={{
      width: '100%',
      height: '240px',
      background: 'linear-gradient(135deg, #B71C1C 0%, #8B0000 50%, #4A0000 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden',
      borderBottom: '3px solid #FFD700'
    }}>
      {/* 背景装饰 - 传统云纹 */}
      <div style={{
        position: 'absolute',
        width: '100%',
        height: '100%',
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 5c-5 0-9 4-9 9s4 9 9 9 9-4 9-9-4-9-9-9zm0 14c-2.8 0-5-2.2-5-5s2.2-5 5-5 5 2.2 5 5-2.2 5-5 5z' fill='%23FFD700' fill-opacity='0.05'/%3E%3C/svg%3E")`,
        opacity: 0.5
      }} />

      {/* 3D 数字人形象 */}
      <div style={{
        position: 'relative',
        zIndex: 2,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        transform: `translateY(${bodyMove}px)`,
        transition: 'transform 0.5s ease'
      }}>
        {/* 数字人头部 */}
        <div style={{
          width: '120px',
          height: '140px',
          position: 'relative',
          animation: isSpeaking ? 'pulse 1.5s ease-in-out infinite' : 'none'
        }}>
          {/* 头部 */}
          <div style={{
            width: '100px',
            height: '100px',
            borderRadius: '50%',
            background: 'linear-gradient(145deg, #FFD700, #FFA000)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            boxShadow: `
              0 0 30px rgba(255, 215, 0, 0.5),
              inset 0 -5px 20px rgba(0,0,0,0.2),
              0 10px 30px rgba(0,0,0,0.3)
            `,
            border: '4px solid rgba(255,255,255,0.3)',
            position: 'absolute',
            top: 0,
            left: '10px'
          }}>
            {/* 面部 */}
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: '#FFF9C4',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              border: '2px solid #FFD700'
            }}>
              {/* 眼睛 */}
              <div style={{
                display: 'flex',
                gap: '12px',
                marginBottom: '10px'
              }}>
                <div style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  background: '#B71C1C',
                  overflow: 'hidden',
                  transition: 'height 0.1s ease'
                }}>
                  <div style={{
                    width: '100%',
                    height: eyeBlink ? '0' : '100%',
                    background: '#B71C1C',
                    transition: 'height 0.1s ease'
                  }} />
                </div>
                <div style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  background: '#B71C1C',
                  overflow: 'hidden',
                  transition: 'height 0.1s ease'
                }}>
                  <div style={{
                    width: '100%',
                    height: eyeBlink ? '0' : '100%',
                    background: '#B71C1C',
                    transition: 'height 0.1s ease'
                  }} />
                </div>
              </div>
              
              {/* 嘴巴 */}
              <div style={{
                width: mouthOpen ? '30px' : '20px',
                height: mouthOpen ? '15px' : '5px',
                borderRadius: mouthOpen ? '0 0 15px 15px' : '2.5px',
                background: '#B71C1C',
                transition: 'all 0.2s ease'
              }} />
            </div>
          </div>
          
          {/* 身体 */}
          <div style={{
            width: '60px',
            height: '40px',
            background: 'linear-gradient(145deg, #FFD700, #FFA000)',
            borderRadius: '20px',
            position: 'absolute',
            bottom: 0,
            left: '30px',
            border: '3px solid rgba(255,255,255,0.3)',
            boxShadow: '0 5px 15px rgba(0,0,0,0.2)'
          }}>
            {/* 衣领 */}
            <div style={{
              width: '100%',
              height: '10px',
              background: '#B71C1C',
              borderRadius: '10px 10px 0 0',
              display: 'flex',
              justifyContent: 'center'
            }}>
              <div style={{
                width: '20px',
                height: '10px',
                background: '#FFD700',
                borderRadius: '5px'
              }} />
            </div>
          </div>
        </div>

        {/* 状态指示器 */}
        <div style={{
          marginTop: '12px',
          display: 'flex',
          alignItems: 'center'
        }}>
          <span style={{
            color: '#FFD700',
            fontSize: '14px',
            fontWeight: 'bold',
            textShadow: '0 1px 2px rgba(0,0,0,0.5)'
          }}>
            {isSpeakingInternally ? (lang === 'zh' ? '正在说话...' : 'Speaking...') : (lang === 'zh' ? '南音智能导师' : 'Nanyin Tutor')}
          </span>
        </div>
      </div>

      {/* 语音波形 */}
      <div style={{
        position: 'absolute',
        bottom: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        alignItems: 'flex-end',
        gap: '2px',
        height: '20px',
        width: '100px',
        zIndex: 1
      }}>
        {bars.map((h, i) => (
          <div
            key={i}
            style={{
              width: '3px',
              height: `${h * 0.7}px`,
              backgroundColor: isSpeaking ? '#4CAF50' : '#FFD700',
              borderRadius: '1.5px',
              transition: 'height 0.1s ease',
              opacity: 0.8
            }}
          />
        ))}
      </div>





      {/* 音量指示器 */}
      <div style={{
        position: 'absolute',
        left: '15px',
        bottom: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: '5px',
        zIndex: 3
      }}>
        <button
          onClick={() => setIsMuted(!isMuted)}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '0'
          }}
          title={isMuted ? (lang === 'zh' ? '取消静音' : 'Unmute') : (lang === 'zh' ? '静音' : 'Mute')}
        >
          <Volume2 size={16} color={isMuted ? '#888' : '#FFD700'} />
        </button>
        <div 
          style={{
            width: '40px',
            height: '4px',
            backgroundColor: 'rgba(255,255,255,0.3)',
            borderRadius: '2px',
            overflow: 'hidden',
            cursor: 'pointer'
          }}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const newVolume = Math.round((clickX / rect.width) * 100);
            setVolume(Math.max(0, Math.min(100, newVolume)));
            setIsMuted(newVolume === 0);
          }}
        >
          <div style={{
            width: `${isMuted ? 0 : volume}%`,
            height: '100%',
            backgroundColor: isMuted ? '#888' : '#FFD700',
            borderRadius: '2px',
            transition: 'width 0.3s ease'
          }} />
        </div>
      </div>

      {/* 底部渐变 */}
      <div style={{
        position: 'absolute',
        width: '100%',
        height: '100%',
        background: 'linear-gradient(transparent 60%, rgba(0,0,0,0.4))',
        pointerEvents: 'none'
      }} />

      {/* CSS 动画 */}
      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); box-shadow: 0 0 30px rgba(255, 215, 0, 0.5); }
          50% { transform: scale(1.05); box-shadow: 0 0 50px rgba(255, 215, 0, 0.8); }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
};

export default DigitalHuman;
