import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Search, BookOpen, Plus, Save, Trash2 } from 'lucide-react';
import { useAuthStore, hasPermission, UserRole } from '../../stores/useAuthStore';

// 工乂谱数据类型
interface Score {
  id: string;
  title: string;
  composer: string;
  cover: string;
  description: string;
  pages: Page[];
  files?: Array<{
    name: string;
    url: string;
    type: string;
  }>;
}

interface Page {
  title: string;
  content: React.ReactNode;
}

// 初始工乂谱数据
const initialScoresData: Score[] = [
  {
    id: '1',
    title: '《走马》',
    composer: '传统南音曲目',
    cover: '走',
    description: '《走马》是南音中的经典曲目，流传久远，旋律优美动人。这首曲子表现了骑马行走时的节奏感和愉悦心情。',
    pages: []
  },
  {
    id: '2',
    title: '《梅花操》',
    composer: '传统南音曲目',
    cover: '梅',
    description: '《梅花操》是南音四大名谱之一，描绘梅花傲雪凌霜的高洁品格。',
    pages: []
  },
  {
    id: '3',
    title: '《百鸟归巢》',
    composer: '泉州南音团',
    cover: '百',
    description: '描绘百鸟归巢的热闹场景，旋律欢快活泼。',
    pages: []
  },
  {
    id: '4',
    title: '《四时景》',
    composer: '陈美娥',
    cover: '四',
    description: '描绘四季变化的优美乐曲，展现南音的韵味。',
    pages: []
  },
  {
    id: '5',
    title: '《阳关三叠》',
    composer: '王心心',
    cover: '阳',
    description: '根据唐代诗人王维的诗作改编，表达离别之情。',
    pages: []
  },
  {
    id: '6',
    title: '《大八板》',
    composer: '泉州南音乐团',
    cover: '大',
    description: '南音传统曲目，节奏明快，旋律流畅。',
    pages: []
  }
];

// 生成工乂谱页面内容
const generateScorePages = (lang: 'zh' | 'en', scoreTitle: string, description?: string): Page[] => [
  {
    title: lang === 'zh' ? '第一页：曲目介绍' : 'Page 1: Piece Introduction',
    content: (
      <>
        <h2 style={{ textAlign: 'center', color: '#B71C1C', fontFamily: 'serif', marginBottom: '10px', fontSize: '24px' }}>
          {scoreTitle}
        </h2>
        <p style={{ textAlign: 'center', color: '#666', fontFamily: 'serif', marginBottom: '40px', fontSize: '14px' }}>
          {lang === 'zh' ? '传统南音曲目' : 'Traditional Nanyin Piece'}
        </p>

        <div style={{ marginBottom: '40px', padding: '20px', backgroundColor: 'rgba(183,28,28,0.05)', borderRadius: '8px' }}>
          <h3 style={{ color: '#B71C1C', marginBottom: '10px', fontSize: '16px' }}>{lang === 'zh' ? '曲目介绍' : 'Piece Introduction'}</h3>
          <p style={{ color: '#333', lineHeight: '1.6', fontSize: '14px' }}>
            {description || (scoreTitle + (lang === 'zh' ? '是南音中的经典曲目，流传久远，旋律优美动人。' : ' is a classic Nanyin piece with a long history and beautiful melody.'))}
          </p>
        </div>

        <div style={{ marginBottom: '40px', padding: '20px', backgroundColor: 'rgba(255,215,0,0.05)', borderRadius: '8px' }}>
          <h3 style={{ color: '#B71C1C', marginBottom: '10px', fontSize: '16px' }}>{lang === 'zh' ? '工乂谱基本知识' : 'Gongyi Score Basics'}</h3>
          <p style={{ color: '#333', lineHeight: '1.6', fontSize: '14px', marginBottom: '10px' }}>
            {lang === 'zh' ? '工乂谱是南音特有的记谱法，起源于唐代，是中国现存最古老的记谱法之一。它使用「工、六、思、一、四、五、乂」等文字符号来表示音高，具有独特的艺术价值。' : 'Gongyi score is a unique notation method for Nanyin, originating from the Tang Dynasty.'}
          </p>
          <p style={{ color: '#333', lineHeight: '1.6', fontSize: '14px' }}>
            {lang === 'zh' ? '工乂谱不仅记录了音高，还包含了节奏、指法等信息，是研究中国古代音乐的重要资料。' : 'It not only records pitch but also includes information about rhythm and fingerings.'}
          </p>
        </div>
      </>
    )
  },
  {
    title: lang === 'zh' ? '第二页：基本音符' : 'Page 2: Basic Notes',
    content: (
      <>
        <h3 style={{ color: '#B71C1C', marginBottom: '20px', fontSize: '18px', textAlign: 'center' }}>{lang === 'zh' ? '工乂谱基本音符' : 'Basic Gongyi Score Notes'}</h3>

        <div style={{ display: 'flex', flexDirection: 'row-reverse', justifyContent: 'center', gap: '40px', marginBottom: '40px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '30px', alignItems: 'center' }}>
            {[
              { id: 1, char: '乂', pitch: 'Sol', finger: '食指按弦' },
              { id: 2, char: '工', pitch: 'La', finger: '中指按弦' },
              { id: 3, char: '六', pitch: 'Do', finger: '无名指按弦' },
              { id: 4, char: '思', pitch: 'Re', finger: '食指按弦' },
              { id: 5, char: '一', pitch: 'Mi', finger: '中指按弦' },
              { id: 6, char: '四', pitch: 'Fa', finger: '无名指按弦' },
              { id: 7, char: '五', pitch: 'So', finger: '食指按弦' }
            ].map(note => (
              <div
                key={note.id}
                style={{
                  fontSize: '32px', fontWeight: 'bold',
                  color: '#333',
                  transition: '0.2s',
                  position: 'relative'
                }}
              >
                {note.char}
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: '40px' }}>
          <h3 style={{ color: '#B71C1C', marginBottom: '15px', fontSize: '16px' }}>{lang === 'zh' ? '音符解释' : 'Note Explanation'}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
            {[
              { id: 1, char: '乂', pitch: 'Sol', finger: '食指按弦' },
              { id: 2, char: '工', pitch: 'La', finger: '中指按弦' },
              { id: 3, char: '六', pitch: 'Do', finger: '无名指按弦' },
              { id: 4, char: '思', pitch: 'Re', finger: '食指按弦' },
              { id: 5, char: '一', pitch: 'Mi', finger: '中指按弦' },
              { id: 6, char: '四', pitch: 'Fa', finger: '无名指按弦' },
              { id: 7, char: '五', pitch: 'So', finger: '食指按弦' }
            ].map(note => (
              <div key={note.id} style={{
                padding: '10px',
                backgroundColor: 'rgba(255,215,0,0.05)',
                borderRadius: '4px',
                border: '1px solid rgba(255,215,0,0.2)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#B71C1C' }}>{note.char}</span>
                  <span style={{ fontSize: '14px', color: '#666' }}>{lang === 'zh' ? `发音: ${note.pitch}` : `Pronunciation: ${note.pitch}`}</span>
                </div>
                <div style={{ fontSize: '12px', color: '#888', marginTop: '5px' }}>
                  {lang === 'zh' ? `指法: ${note.finger}` : `Finger: ${note.finger}`}
                </div>
              </div>
            ))}
          </div>
        </div>
      </>
    )
  },
];

export const NanyinScore: React.FC<{ lang?: 'zh' | 'en' }> = ({ lang = 'zh' }) => {
  const [selectedScore, setSelectedScore] = useState<Score | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  const [newScore, setNewScore] = useState<Omit<Score, 'id' | 'pages'>>({
    title: '',
    composer: '',
    cover: '',
    description: '',
    files: []
  });
  const [scoreFiles, setScoreFiles] = useState<File[]>([]);
  const { user, isAuthenticated } = useAuthStore();

  // 只有研究员和管理员可以管理工乂谱（必须已登录且具有相应角色）
  console.log('NanyinScore - user:', user, 'user?.role:', user?.role, 'isAuthenticated:', isAuthenticated);
  const canManageScores = isAuthenticated && user && user.role && hasPermission(user, UserRole.RESEARCHER);
  console.log('NanyinScore - canManageScores:', canManageScores);

  // 只有管理员可以删除（删除权限仅限管理员）
  const canDeleteScores = isAuthenticated && user && user.role === UserRole.ADMIN;
  console.log('NanyinScore - canDeleteScores:', canDeleteScores);

  // 从本地存储加载工乂谱数据，如果没有则使用初始数据
  const [scores, setScores] = useState<Score[]>(() => {
    const storedScores = localStorage.getItem('nanyinScores');
    if (storedScores) {
      const parsedScores = JSON.parse(storedScores);
      // 为每个工乂谱重新生成页面内容
      return parsedScores.map((score: any) => ({
        ...score,
        pages: generateScorePages('zh', score.title, score.description)
      }));
    }
    // 使用初始数据，并为每个工乂谱生成页面
    return initialScoresData.map(score => ({
      ...score,
      pages: generateScorePages('zh', score.title, score.description)
    }));
  });

  // 当工乂谱数据变化时，保存到本地存储
  // 注意：只保存元数据，不保存 React 元素（pages content）
  useEffect(() => {
    const scoresMetadata = scores.map(score => ({
      id: score.id,
      title: score.title,
      composer: score.composer,
      cover: score.cover,
      description: score.description,
      files: score.files
    }));
    localStorage.setItem('nanyinScores', JSON.stringify(scoresMetadata));
  }, [scores]);

  // 处理添加工乂谱
  const handleAddScore = () => {
    if (!newScore.title || !newScore.composer || !newScore.cover || !newScore.description) {
      alert(lang === 'zh' ? '请填写完整的工乂谱信息' : 'Please fill in all score information');
      return;
    }

    // 处理上传的文件
    const files = scoreFiles.map(file => ({
      name: file.name,
      url: URL.createObjectURL(file),
      type: file.type
    }));

    const id = `score_${Date.now()}`;
    const score: Score = {
      ...newScore,
      id,
      pages: generateScorePages(lang, newScore.title, newScore.description),
      files
    };
    console.log('添加新工乂谱:', score);
    setScores(prevScores => [...prevScores, score]);
    alert(lang === 'zh' ? '工乂谱添加成功！' : 'Score added successfully!');
    setNewScore({ title: '', composer: '', cover: '', description: '', files: [] });
    setScoreFiles([]);
  };



  // 过滤工乂谱
  const filteredScores = scores.filter(score =>
    score.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    score.composer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 返回列表
  const handleBackToList = () => {
    setSelectedScore(null);
    setCurrentPage(1);
  };

  // 如果没有选择工乂谱，显示列表
  if (!selectedScore) {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        backgroundColor: '#F5F2E8',
        padding: '30px',
        overflowY: 'auto',
        boxSizing: 'border-box'
      }}>
        {/* 标题和搜索 */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
          <h2 style={{ color: '#B71C1C', borderBottom: '2px solid #B71C1C', paddingBottom: '10px', margin: 0 }}>
            {lang === 'zh' ? '工乂谱展示' : 'Gongyi Score Display'}
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            {canManageScores && (
              <button
                onClick={() => setIsAdminPanelOpen(!isAdminPanelOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '8px 15px',
                  backgroundColor: '#B71C1C',
                  color: '#FFD700',
                  border: 'none',
                  borderRadius: '20px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#C62828'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#B71C1C'}
              >
                <Plus size={16} />
                {lang === 'zh' ? '管理工乂谱' : 'Manage Scores'}
              </button>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '0 15px', backgroundColor: '#fff', borderRadius: '20px', border: '1px solid #ddd', width: '250px' }}>
              <Search size={16} color="#666" />
              <input
                type="text"
                placeholder={lang === 'zh' ? '搜索工乂谱...' : 'Search scores...'}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  flex: 1,
                  padding: '8px 0',
                  border: 'none',
                  backgroundColor: 'transparent',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
            </div>
          </div>
        </div>

        {/* 管理员/研究员面板 */}
        {
          canManageScores && isAdminPanelOpen && (
            <div style={{
              backgroundColor: '#fff',
              padding: '20px',
              borderRadius: '8px',
              marginBottom: '25px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}>
              <h3 style={{ color: '#B71C1C', marginBottom: '15px' }}>
                {lang === 'zh' ? '工乂谱管理' : 'Score Management'}
              </h3>

              {/* 添加新工乂谱 */}
              <div style={{ marginBottom: '20px', padding: '15px', border: '1px solid #ddd', borderRadius: '8px' }}>
                <h4 style={{ color: '#333', marginBottom: '10px' }}>
                  {lang === 'zh' ? '添加新工乂谱' : 'Add New Score'}
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
                  <input
                    type="text"
                    placeholder={lang === 'zh' ? '工乂谱标题' : 'Score Title'}
                    style={{
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      padding: '8px',
                      fontSize: '14px'
                    }}
                    value={newScore.title}
                    onChange={(e) => setNewScore({ ...newScore, title: e.target.value })}
                  />
                  <input
                    type="text"
                    placeholder={lang === 'zh' ? '作者/来源' : 'Composer/Source'}
                    style={{
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      padding: '8px',
                      fontSize: '14px'
                    }}
                    value={newScore.composer}
                    onChange={(e) => setNewScore({ ...newScore, composer: e.target.value })}
                  />
                  <input
                    type="text"
                    placeholder={lang === 'zh' ? '封面文字' : 'Cover Text'}
                    style={{
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      padding: '8px',
                      fontSize: '14px'
                    }}
                    value={newScore.cover}
                    onChange={(e) => setNewScore({ ...newScore, cover: e.target.value })}
                  />
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', marginBottom: '5px', color: '#666', fontSize: '14px' }}>{lang === 'zh' ? '描述' : 'Description'}</label>
                    <textarea
                      placeholder={lang === 'zh' ? '请输入工乂谱描述' : 'Please enter score description'}
                      style={{
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        padding: '8px',
                        fontSize: '14px',
                        resize: 'vertical',
                        minHeight: '80px',
                        width: '100%'
                      }}
                      value={newScore.description}
                      onChange={(e) => setNewScore({ ...newScore, description: e.target.value })}
                    />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', marginBottom: '5px', color: '#666', fontSize: '14px' }}>{lang === 'zh' ? '上传工乂谱文件 (PDF/图片/文档等)' : 'Upload Score Files (PDF/Image/Document etc)'}</label>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.gif,.svg,.doc,.docx,.txt"
                      multiple
                      style={{
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        padding: '5px',
                        fontSize: '14px',
                        width: '100%'
                      }}
                      onChange={(e) => {
                        if (e.target.files && e.target.files.length > 0) {
                          const files = Array.from(e.target.files);
                          setScoreFiles(files);
                        }
                      }}
                    />
                    {scoreFiles.length > 0 && (
                      <div style={{ marginTop: '5px' }}>
                        {scoreFiles.map((file, index) => (
                          <p key={index} style={{ fontSize: '12px', color: '#666', margin: '2px 0' }}>{file.name}</p>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <button
                  onClick={handleAddScore}
                  style={{
                    marginTop: '10px',
                    padding: '8px 15px',
                    backgroundColor: '#B71C1C',
                    color: '#FFD700',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  <Save size={16} style={{ marginRight: '5px' }} />
                  {lang === 'zh' ? '添加工乂谱' : 'Add Score'}
                </button>
              </div>
            </div>
          )
        }

        {/* 工乂谱卡片网格 */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px' }}>
          {filteredScores.map(score => (
            <div
              key={score.id}
              onClick={() => {
                setSelectedScore(score);
                setCurrentPage(1);
              }}
              style={{
                backgroundColor: '#fff',
                borderRadius: '12px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                overflow: 'hidden',
                cursor: 'pointer',
                transition: 'all 0.3s',
                border: '1px solid #eee'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(183,28,28,0.15)';
                e.currentTarget.style.borderColor = '#B71C1C';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.05)';
                e.currentTarget.style.borderColor = '#eee';
              }}
            >
              {/* 封面 */}
              <div style={{
                height: '140px',
                backgroundColor: '#B71C1C',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                position: 'relative'
              }}>
                <span style={{
                  fontSize: '56px',
                  fontWeight: 'bold',
                  color: '#FFD700'
                }}>
                  {score.cover}
                </span>
                {canDeleteScores && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const confirmed = window.confirm(lang === 'zh' ? '确定要删除这个工乂谱吗？' : 'Are you sure you want to delete this score?');
                      if (confirmed) {
                        setScores(prevScores => prevScores.filter(s => s.id !== score.id));
                      }
                    }}
                    style={{
                      position: 'absolute',
                      top: '8px',
                      right: '8px',
                      background: 'rgba(255,255,255,0.9)',
                      border: 'none',
                      borderRadius: '50%',
                      cursor: 'pointer',
                      padding: '6px',
                      width: '28px',
                      height: '28px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Trash2 size={14} color="#B71C1C" />
                  </button>
                )}
              </div>

              {/* 信息 */}
              <div style={{ padding: '15px' }}>
                <h4 style={{ margin: '0 0 8px 0', color: '#B71C1C', fontSize: '16px' }}>{score.title}</h4>
                <p style={{ margin: '0 0 10px 0', fontSize: '13px', color: '#666' }}>{score.composer}</p>
                <p style={{ margin: '0', fontSize: '12px', color: '#888', lineHeight: '1.5' }}>
                  {score.description.substring(0, 60)}...
                </p>
                <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <BookOpen size={14} color="#B71C1C" />
                  <span style={{ fontSize: '12px', color: '#B71C1C' }}>
                    {lang === 'zh' ? `${score.pages.length} 页` : `${score.pages.length} pages`}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {
          filteredScores.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
              {lang === 'zh' ? '没有找到匹配的工乂谱' : 'No matching scores found'}
            </div>
          )
        }
      </div >
    );
  }

  // 显示选中的工乂谱详情
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      backgroundColor: '#FFF9ED',
      backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23d1c4a9' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
      backgroundSize: '120px 120px',
      overflow: 'hidden'
    }}>
      {/* 工具栏：返回按钮和翻页 */}
      <div style={{
        padding: '10px 20px', backgroundColor: '#B71C1C', color: '#FFD700',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        borderBottom: '2px solid #FFD700',
        flexShrink: 0
      }}>
        <button
          onClick={handleBackToList}
          style={{
            background: 'transparent',
            border: '1px solid #FFD700',
            color: '#FFD700',
            padding: '6px 12px',
            borderRadius: '4px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            fontSize: '14px'
          }}
        >
          <ChevronLeft size={16} />
          {lang === 'zh' ? '返回列表' : 'Back to List'}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <ChevronLeft style={{ cursor: 'pointer' }} onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} />
          <span>{lang === 'zh' ? `第 ${currentPage} 页 / ${selectedScore.pages.length} 页` : `Page ${currentPage} / ${selectedScore.pages.length}`}</span>
          <ChevronRight style={{ cursor: 'pointer' }} onClick={() => setCurrentPage(Math.min(selectedScore.pages.length, currentPage + 1))} />
        </div>

        <div style={{ width: '80px' }} />
      </div>

      {/* 乐谱展示区 */}
      <div style={{
        flex: 1, overflow: 'auto', padding: '40px',
        display: 'flex', justifyContent: 'center'
      }}>
        <div style={{
          width: '100%',
          maxWidth: '800px',
          minHeight: '100%',
          padding: '60px',
          position: 'relative',
          overflow: 'visible',
          boxSizing: 'border-box'
        }}>
          {/* 页码标识 */}
          <div style={{ position: 'absolute', top: '20px', right: '20px', fontSize: '12px', color: '#666' }}>
            {lang === 'zh' ? `第 ${currentPage} 页` : `Page ${currentPage}`}
          </div>

          {/* 页面标题 */}
          <h2 style={{ textAlign: 'center', color: '#B71C1C', fontFamily: 'serif', marginBottom: '40px', fontSize: '20px' }}>
            {selectedScore.pages[currentPage - 1]?.title}
          </h2>

          {/* 页面内容 */}
          {selectedScore.pages[currentPage - 1]?.content}

          {/* 上传的文件列表 */}
          {selectedScore.files && selectedScore.files.length > 0 && (
            <div style={{ marginTop: '40px', padding: '20px', backgroundColor: 'rgba(183,28,28,0.05)', borderRadius: '8px' }}>
              <h3 style={{ color: '#B71C1C', marginBottom: '15px', fontSize: '16px' }}>{lang === 'zh' ? '相关文件' : 'Related Files'}</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '10px' }}>
                {selectedScore.files.map((file, index) => (
                  <a
                    key={index}
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      padding: '15px',
                      backgroundColor: '#fff',
                      border: '1px solid #ddd',
                      borderRadius: '6px',
                      textDecoration: 'none',
                      color: '#333',
                      transition: 'all 0.3s',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#B71C1C';
                      e.currentTarget.style.boxShadow = '0 2px 8px rgba(183,28,28,0.1)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = '#ddd';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    <div style={{ fontSize: '24px', marginBottom: '10px' }}>📄</div>
                    <div style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '5px', textAlign: 'center' }}>
                      {file.name.length > 20 ? `${file.name.substring(0, 20)}...` : file.name}
                    </div>
                    <div style={{ fontSize: '12px', color: '#666' }}>
                      {lang === 'zh' ? '点击查看' : 'Click to view'}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};