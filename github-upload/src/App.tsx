import React, { useState, useEffect } from 'react';
import { AdvancedKnowledgeGraph3D } from './components/ui/AdvancedKnowledgeGraph3D';
import { AIChatPage } from './pages/AIChatPage';
import { NanyinScore } from './components/ui/NanyinScore';
import { NanyinLibrary } from './components/ui/NanyinLibrary';
import { UserCenter } from './pages/UserCenter';
import { HomePage } from './pages/HomePage';
import { AuthModal } from './components/ui/AuthModal';
import { useAudioStore } from './stores/useAudioStore';
import { useAuthStore } from './stores/useAuthStore';
import { SkipBack, SkipForward, Repeat, Shuffle, Pause, Play, LogIn } from 'lucide-react';

export default function App() {
  const [activeView, setActiveView] = useState<'home' | 'graph' | 'score' | 'library' | 'user'>('home');
  const { user, isAuthenticated } = useAuthStore();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [selectedNode, setSelectedNode] = useState<{ name: string } | null>(null);
  const { currentSong, isPlaying, progress, duration, playPrevious, playNext, togglePlay, toggleRepeat, toggleShuffle, isRepeat, isShuffle, seekTo } = useAudioStore();
  const [lang, setLang] = useState<'zh' | 'en'>('zh');

  // 云纹装饰样式
  const cloudPatternStyle: React.CSSProperties = {
    backgroundImage: `url('https://www.transparenttextures.com/patterns/pinstriped-suit.png')`,
    opacity: 0.15,
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    pointerEvents: 'none',
    zIndex: 0
  };

  useEffect(() => {
    const handleNodeClick = (event: Event) => setSelectedNode((event as CustomEvent).detail);

    window.addEventListener('node-selected', handleNodeClick);

    return () => {
      window.removeEventListener('node-selected', handleNodeClick);
    };
  }, []);

  const navItems = [
    { id: 'home', zh: '首页', en: 'Home' },
    { id: 'graph', zh: '知识图谱', en: 'Graph' },
    { id: 'library', zh: '南音曲库', en: 'Library' },
    { id: 'score', zh: '工乂谱展示', en: 'Score' },
    { id: 'user', zh: '个人中心', en: 'Profile' }
  ];

  return (
    <div style={{
      width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column',
      overflow: 'hidden',
      fontFamily: '"Noto Serif SC", "Source Han Serif CN", serif',
      backgroundColor: '#F5F2E8'
    }}>

      {/* 导航栏 */}
      <header style={{
        height: '80px', backgroundColor: '#B71C1C', color: '#FFD700',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 30px', flexShrink: 0, borderBottom: '3px solid #FFD700',
        zIndex: 1100, boxShadow: '0 2px 15px rgba(0,0,0,0.4)',
        position: 'relative'
      }}>
        {/* 云纹装饰层 */}
        <div style={cloudPatternStyle} />

        {/* 左侧 Logo */}
        <div
          onClick={() => setActiveView('home')}
          style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', zIndex: 1 }}
        >
          <div style={{
            width: '35px', height: '35px', border: '2px solid #FFD700',
            borderRadius: '50%', display: 'flex', justifyContent: 'center',
            alignItems: 'center', fontWeight: 'bold', fontSize: '18px',
            textShadow: '0 0 5px rgba(255,215,0,0.5)'
          }}>南</div>
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
            <h1 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold', letterSpacing: '2px' }}>
              {lang === 'zh' ? '泉州南音智能化' : 'Quanzhou Nanyin'}
            </h1>
            <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', letterSpacing: '2px' }}>
              {lang === 'zh' ? '传承平台' : 'Platform'}
            </h2>
          </div>
        </div>

        {/* 中间导航 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', zIndex: 1 }}>
          <nav style={{ display: 'flex', gap: '12px' }}>
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id as 'home' | 'graph' | 'library' | 'score' | 'user')}
                style={{
                  ...navBtnStyle,
                  width: lang === 'zh' ? '80px' : '95px',
                  backgroundColor: activeView === item.id ? '#FFD700' : 'transparent',
                  color: activeView === item.id ? '#B71C1C' : '#FFD700',
                  boxShadow: activeView === item.id ? '0 0 20px rgba(255, 215, 0, 0.7)' : 'none',
                  transform: activeView === item.id ? 'scale(1.1) translateY(-2px)' : 'scale(1)',
                }}
                onMouseEnter={(e) => {
                  if (activeView !== item.id) {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.backgroundColor = 'rgba(255, 215, 0, 0.15)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (activeView !== item.id) {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                {lang === 'zh' ? item.zh : item.en}
              </button>
            ))}
          </nav>

          {/* 语言切换按钮 */}
          <button
            onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}
            style={{
              backgroundColor: 'transparent', border: '2px solid #FFD700',
              color: '#FFD700', padding: '4px 14px', borderRadius: '6px',
              cursor: 'pointer', fontSize: '13px', fontWeight: 'bold',
              transition: '0.3s', display: 'flex', alignItems: 'center', gap: '4px'
            }}
          >
            {lang === 'zh' ? '文/EN' : 'ZH/中'}
          </button>
        </div>

        {/* 右侧用户区域 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', zIndex: 1, marginLeft: '40px' }}>
          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: '#FFD700',
                color: '#B71C1C',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
                onClick={() => setActiveView('user')}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}>
                {(user?.username || '游客').charAt(0)}
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowLoginModal(true)}
              style={{
                backgroundColor: 'transparent',
                border: '2px solid #FFD700',
                color: '#FFD700',
                padding: '8px 16px',
                borderRadius: '20px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#FFD700';
                e.currentTarget.style.color = '#B71C1C';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = '#FFD700';
              }}>
              <LogIn size={16} />
              {lang === 'zh' ? '登录' : 'Login'}
            </button>
          )}
        </div>
      </header>

      {/* 主体内容区 */}
      <main style={{ flex: 1, display: 'flex', width: '100%', overflow: 'hidden', paddingBottom: currentSong ? '70px' : 0 }}>
        <div style={{
          width: '75%', height: '100%',
          backgroundColor: '#F5F2E8',
          position: 'relative',
          boxShadow: 'inset 0 0 50px rgba(0,0,0,0.05)'
        }}>
          {activeView === 'home' && <HomePage onNavigate={(view) => setActiveView(view)} lang={lang} />}
          {activeView === 'graph' && <AdvancedKnowledgeGraph3D lang={lang} />}
          {activeView === 'library' && <NanyinLibrary lang={lang} />}
          {activeView === 'score' && <NanyinScore lang={lang} />}
          {activeView === 'user' && <UserCenter lang={lang} />}
        </div>

        {/* AI 助手侧边栏 */}
        <aside style={{
          width: '25%', height: '100%',
          borderLeft: '2px solid #D4AF37',
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)'
        }}>
          <AIChatPage autoDetail={selectedNode} lang={lang} />
        </aside>
      </main>

      {/* 底部播放器 */}
      {currentSong && (
        <div style={{
          position: 'fixed', bottom: 0, left: 0, right: 0, height: '90px',
          backgroundColor: '#1A1A1A', color: '#fff', display: 'flex', alignItems: 'center',
          padding: '0 40px', justifyContent: 'space-between', zIndex: 1200,
          borderTop: '2px solid #FFD700', boxShadow: '0 -5px 25px rgba(0,0,0,0.6)'
        }}>
          {/* 歌曲信息 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flex: 1 }}>
            <div style={{
              width: '60px', height: '60px', backgroundColor: '#B71C1C',
              borderRadius: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center',
              border: '1px solid #FFD700', fontSize: '24px'
            }}>🎵</div>
            <div style={{ flex: 1 }}>
              <div style={{ color: '#FFD700', fontWeight: 'bold', fontSize: '16px' }}>{currentSong.title}</div>
              <div style={{ fontSize: '14px', color: '#aaa', marginTop: '4px' }}>{currentSong.artist} | {currentSong.instrument}</div>
            </div>
          </div>

          {/* 播放控制 */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 2 }}>
            {/* 控制按钮 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '10px' }}>
              <button
                onClick={toggleShuffle}
                style={{
                  background: 'none',
                  border: 'none',
                  color: isShuffle ? '#FFD700' : '#888',
                  cursor: 'pointer',
                  padding: '8px',
                  transition: 'all 0.3s'
                }}
              >
                <Shuffle size={20} />
              </button>
              <button
                onClick={playPrevious}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#FFD700',
                  cursor: 'pointer',
                  padding: '8px',
                  transition: 'all 0.3s'
                }}
              >
                <SkipBack size={24} />
              </button>
              <button
                onClick={togglePlay}
                style={{
                  background: '#FFD700',
                  border: 'none',
                  color: '#B71C1C',
                  cursor: 'pointer',
                  padding: '12px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.3s'
                }}
              >
                {isPlaying ? <Pause size={24} /> : <Play size={24} />}
              </button>
              <button
                onClick={playNext}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#FFD700',
                  cursor: 'pointer',
                  padding: '8px',
                  transition: 'all 0.3s'
                }}
              >
                <SkipForward size={24} />
              </button>
              <button
                onClick={toggleRepeat}
                style={{
                  background: 'none',
                  border: 'none',
                  color: isRepeat ? '#FFD700' : '#888',
                  cursor: 'pointer',
                  padding: '8px',
                  transition: 'all 0.3s'
                }}
              >
                <Repeat size={20} />
              </button>
              <button
                onClick={() => {
                  const { stopSong } = useAudioStore.getState();
                  stopSong();
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#888',
                  cursor: 'pointer',
                  padding: '8px',
                  transition: 'all 0.3s'
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            {/* 进度条 */}
            <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '12px', color: '#888', minWidth: '45px' }}>
                {Math.floor(progress / 60).toString().padStart(2, '0')}:{Math.floor(progress % 60).toString().padStart(2, '0')}
              </span>
              <div
                style={{
                  flex: 1, height: '4px', backgroundColor: '#333',
                  borderRadius: '2px', position: 'relative',
                  cursor: 'pointer'
                }}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const clickX = e.clientX - rect.left;
                  const percentage = clickX / rect.width;
                  const newTime = percentage * duration;
                  seekTo(newTime);
                }}
              >
                <div style={{
                  width: `${duration > 0 ? (progress / duration) * 100 : 0}%`,
                  height: '100%',
                  backgroundColor: '#FFD700',
                  borderRadius: '2px',
                  boxShadow: '0 0 15px #FFD700',
                  transition: 'width 0.1s linear'
                }} />
                <div style={{
                  position: 'absolute',
                  left: `${duration > 0 ? (progress / duration) * 100 : 0}%`,
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: '12px',
                  height: '12px',
                  backgroundColor: '#FFD700',
                  borderRadius: '50%',
                  boxShadow: '0 0 10px #FFD700',
                  transition: 'left 0.1s linear'
                }} />
              </div>
              <span style={{ fontSize: '12px', color: '#888', minWidth: '45px' }}>
                {currentSong.duration}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 登录模态框 */}
      <AuthModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        lang={lang}
      />

    </div>
  );
}

const navBtnStyle = {
  padding: '8px 0',
  cursor: 'pointer',
  border: '1px solid rgba(255, 215, 0, 0.5)',
  borderRadius: '20px',
  fontWeight: 'bold' as const,
  transition: 'all 0.4s cubic-bezier(0.23, 1, 0.32, 1)',
  textAlign: 'center' as const,
  fontSize: '14px',
  letterSpacing: '1px'
};
