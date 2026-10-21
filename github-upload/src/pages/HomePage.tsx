import React, { useState, useEffect } from 'react';
import { Share2, Music, BookOpen, User } from 'lucide-react';

interface HomePageProps {
  onNavigate: (view: 'graph' | 'library' | 'score' | 'user' | 'home') => void;
  lang: 'zh' | 'en';
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, lang }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  // 轮播内容配置：包含图片、标题和副标题
  const slides = [
    {
      zh: {
        title: "千年雅乐 · 活化石",
        desc: "南音源于唐、发于宋，是中国现存最古老的乐种之一。"
      },
      en: {
        title: "Millennial Elegant Music · Living Fossil",
        desc: "Nanyin originated in the Tang Dynasty and flourished in the Song Dynasty, making it one of the oldest existing music genres in China."
      },
      img: "https://s1.img-e.com/20260421/69e79567c1a14.jpg"
    },
    {
      zh: {
        title: "御前清客 · 丝竹韵",
        desc: "康熙皇帝御赐「御前清客」，展现闽南文化的优雅与深沉。"
      },
      en: {
        title: "Imperial Court Musician · Silk and Bamboo Rhythm",
        desc: "Emperor Kangxi bestowed the title 'Imperial Court Musician', showcasing the elegance and depth of Southern Fujian culture."
      },
      img: "https://s1.img-e.com/20260421/69e79567d6069.jpg"
    },
    {
      zh: {
        title: "南音工乂谱",
        desc: "独特的记谱方式，传承千年的音乐密码。"
      },
      en: {
        title: "Nanyin Gongyi Score",
        desc: "A unique notation system, the musical code passed down for millennia."
      },
      img: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=ancient%20chinese%20nanyin%20gongyi%20score%20on%20rice%20paper%20scroll%20with%20only%20chinese%20characters%20vertical%20writing%20style%20traditional%20chinese%20music%20notation%20ABSOLUTELY%20NO%20music%20notes%20NO%20staff%20NO%20musical%20symbols%20ONLY%20chinese%20text%20characters&image_size=landscape_16_9"
    }
  ];

  // 自动切换逻辑 (每5秒一次)
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <div style={{ width: '100%', height: '100%', overflowY: 'auto', backgroundColor: '#F5F2E8' }}>

      {/* 1. 上方：橫向圖片輪播區 (Banner) */}
      <div style={{
        height: '450px',
        width: '100%',
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: '#000'
      }}>
        {slides.map((slide, index) => (
          <div
            key={index}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              backgroundImage: `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.6)), url(${slide.img})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: currentSlide === index ? 1 : 0,
              transition: 'opacity 1.5s ease-in-out', // 平滑淡入淡出
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              color: '#FFD700',
              textAlign: 'center',
              padding: '0 20px'
            }}
          >
            <h1 style={{
              fontSize: '48px',
              marginBottom: '20px',
              letterSpacing: lang === 'zh' ? '8px' : '4px',
              textShadow: '2px 2px 10px rgba(0,0,0,0.8)',
              transform: currentSlide === index ? 'translateY(0)' : 'translateY(20px)',
              transition: 'all 1s ease-out'
            }}>
              {lang === 'zh' ? slide.zh.title : slide.en.title}
            </h1>
            <p style={{
              fontSize: '20px',
              maxWidth: '800px',
              lineHeight: '1.6',
              textShadow: '1px 1px 5px rgba(0,0,0,0.8)'
            }}>
              {lang === 'zh' ? slide.zh.desc : slide.en.desc}
            </p>
          </div>
        ))}

        {/* 轮播指示圆点 */}
        <div style={{
          position: 'absolute',
          bottom: '20px',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          gap: '10px',
          zIndex: 10
        }}>
          {slides.map((_, i) => (
            <div
              key={i}
              onClick={() => setCurrentSlide(i)}
              style={{
                width: i === currentSlide ? '24px' : '8px',
                height: '8px',
                backgroundColor: i === currentSlide ? '#FFD700' : 'rgba(255,255,255,0.5)',
                borderRadius: '4px',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
            />
          ))}
        </div>
      </div>

      {/* 2. 下方：四個功能入口卡片 */}
      <div style={{
        padding: '50px 5%',
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '25px'
      }}>
        {
          [
            { id: 'graph', zh: { title: '知识谱', desc: '探索南音脉络' }, en: { title: 'Knowledge Graph', desc: 'Explore Nanyin context' }, icon: <Share2 size={32} />, color: '#B71C1C' },
            { id: 'library', zh: { title: '南音曲库', desc: '在线赏析名曲' }, en: { title: 'Nanyin Library', desc: 'Online appreciation of famous songs' }, icon: <Music size={32} />, color: '#AFB42B' },
            { id: 'score', zh: { title: '工乂谱展示', desc: '学习工乂谱' }, en: { title: 'Score Display', desc: 'Learn Gongyi score' }, icon: <BookOpen size={32} />, color: '#8D6E63' },
            { id: 'user', zh: { title: '个人中心', desc: '记录传承足迹' }, en: { title: 'User Center', desc: 'Record heritage journey' }, icon: <User size={32} />, color: '#5D4037' }
          ].map(item => (
            <div
              key={item.id}
              onClick={() => onNavigate(item.id as 'graph' | 'library' | 'score' | 'user')}
              style={{
                backgroundColor: '#fff',
                padding: '40px 20px',
                borderRadius: '12px',
                textAlign: 'center',
                cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
                transition: '0.3s',
                border: '1px solid #eee'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-10px)';
                e.currentTarget.style.boxShadow = '0 8px 25px rgba(183,28,28,0.1)';
                e.currentTarget.style.borderColor = '#FFD700';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.05)';
                e.currentTarget.style.borderColor = '#eee';
              }}
            >
              <div style={{ color: item.color, marginBottom: '20px', display: 'flex', justifyContent: 'center' }}>
                {item.icon}
              </div>
              <h3 style={{ color: '#333', fontSize: '20px', marginBottom: '10px' }}>{lang === 'zh' ? item.zh.title : item.en.title}</h3>
              <p style={{ color: '#888', fontSize: '14px' }}>{lang === 'zh' ? item.zh.desc : item.en.desc}</p>
            </div>
          ))
        }
      </div>
    </div>
  );
};