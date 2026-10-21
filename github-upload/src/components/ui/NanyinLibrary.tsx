import React, { useState, useEffect } from 'react';
import { Play, Search, Music, User, Guitar, Heart, HeartOff, Pause, Plus, Trash2, Edit, Save, X, BookOpen } from 'lucide-react';
import { useAudioStore } from '../../stores/useAudioStore';
import type { Song } from '../../stores/useAudioStore';
import { useCollectionStore } from '../../stores/useCollectionStore';
import { useAuthStore, hasPermission, UserRole } from '../../stores/useAuthStore';

// 模拟数据：使用工厂模式逻辑生成的 ID
const initialSongs: Song[] = [
  { id: 'song_1', title: '《走马》', artist: '蔡雅艺', instrument: '琵琶', duration: '05:20', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 'song_2', title: '《梅花操》', artist: '王大浩', instrument: '洞箫', duration: '08:15' },
  { id: 'song_3', title: '《百鸟归巢》', artist: '泉州南音团', instrument: '合奏', duration: '12:00' },
  { id: 'song_4', title: '《四时景》', artist: '陈美娥', instrument: '古筝', duration: '06:45' },
  { id: 'song_5', title: '《阳关三叠》', artist: '王心心', instrument: '三弦', duration: '09:30' },
  { id: 'song_6', title: '《大八板》', artist: '泉州南音乐团', instrument: '合奏', duration: '07:20' }
];

export const NanyinLibrary: React.FC<{ lang: 'zh' | 'en' }> = ({ lang }) => {
  // 从本地存储加载歌曲数据，如果没有则使用初始数据
  const [songs, setSongs] = useState<Song[]>(() => {
    const storedSongs = localStorage.getItem('nanyinSongs');
    return storedSongs ? JSON.parse(storedSongs) : initialSongs;
  });

  // 当歌曲数据变化时，保存到本地存储
  useEffect(() => {
    localStorage.setItem('nanyinSongs', JSON.stringify(songs));
  }, [songs]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  const [editingSong, setEditingSong] = useState<Song | null>(null);
  const [newSong, setNewSong] = useState<Omit<Song, 'id'>>({
    title: '',
    artist: '',
    instrument: '',
    duration: '00:00',
    audioUrl: '',
    scoreUrl: ''
  });
  const [audioFile, setAudioFile] = useState<File | null>(null);

  const { currentSong, isPlaying, progress, duration, playSong, pauseSong, resumeSong, seekTo } = useAudioStore();
  const { addToCollection, removeFromCollection, isInCollection } = useCollectionStore();
  const { user, isAuthenticated } = useAuthStore();

  // 只有研究员和管理员可以管理曲库（必须已登录且具有相应角色）
  console.log('NanyinLibrary - user:', user, 'user?.role:', user?.role, 'isAuthenticated:', isAuthenticated);
  const canManageLibrary = isAuthenticated && user && user.role && hasPermission(user, UserRole.RESEARCHER);
  console.log('NanyinLibrary - canManageLibrary:', canManageLibrary);

  // 只有管理员可以删除（删除权限仅限管理员）
  const canDeleteLibrary = isAuthenticated && user && user.role === UserRole.ADMIN;
  console.log('NanyinLibrary - canDeleteLibrary:', canDeleteLibrary);

  // 处理播放
  const handlePlay = (song: Song) => {
    playSong(song, songs);
  };

  // 处理暂停/继续
  const handleTogglePlay = () => {
    if (isPlaying) {
      pauseSong();
    } else if (currentSong) {
      resumeSong();
    }
  };

  // 处理收藏
  const handleFavorite = (songId: string, e: React.MouseEvent) => {
    e.stopPropagation();

    const song = songs.find(s => s.id === songId);
    if (!song) return;

    if (isInCollection(songId)) {
      removeFromCollection(songId);
    } else {
      addToCollection(song);
    }
  };

  // 处理进度条点击
  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!currentSong || duration === 0) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = clickX / rect.width;
    const newTime = percentage * duration;
    seekTo(newTime);
  };

  // 格式化时间
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // 过滤歌曲
  const filteredSongs = songs.filter(song =>
    song.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    song.artist.toLowerCase().includes(searchTerm.toLowerCase()) ||
    song.instrument.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 处理添加歌曲
  const handleAddSong = () => {
    if (!newSong.title || !newSong.artist || !newSong.instrument || !newSong.duration) {
      alert(lang === 'zh' ? '请填写完整的歌曲信息' : 'Please fill in all song information');
      return;
    }

    const id = `song_${Date.now()}`;
    const song: Song = { ...newSong, id };
    setSongs([...songs, song]);
    setNewSong({ title: '', artist: '', instrument: '', duration: '00:00', audioUrl: '', scoreUrl: '' });
    setAudioFile(null);
  };

  // 处理编辑歌曲
  const handleEditSong = (song: Song) => {
    setEditingSong(song);
  };

  // 处理保存编辑
  const handleSaveEdit = () => {
    if (!editingSong) return;
    setSongs(songs.map(song => song.id === editingSong.id ? editingSong : song));
    setEditingSong(null);
  };

  // 处理删除歌曲
  const handleDeleteSong = (songId: string) => {
    const confirmed = window.confirm(lang === 'zh' ? '确定要删除这首歌吗？' : 'Are you sure you want to delete this song?');
    if (confirmed) {
      setSongs(prevSongs => prevSongs.filter(song => song.id !== songId));
      // 确保编辑状态被重置
      if (editingSong?.id === songId) {
        setEditingSong(null);
      }
    }
  };

  return (
    <div style={{ width: '100%', height: '100%', backgroundColor: '#F5F2E8', padding: '30px', overflowY: 'auto', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
        <h2 style={{ color: '#B71C1C', borderBottom: '2px solid #B71C1C', paddingBottom: '10px', margin: 0 }}>
          {lang === 'zh' ? '南音曲库' : 'Nanyin Library'}
        </h2>
        {canManageLibrary && (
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
            {lang === 'zh' ? '管理曲库' : 'Manage Library'}
          </button>
        )}
      </div>

      {/* 分类检索区  */}
      <div style={{ display: 'flex', gap: '15px', marginBottom: '25px', flexWrap: 'wrap' }}>
        <div style={filterBox}>
          <Search size={18} />
          <input
            placeholder={lang === 'zh' ? "搜索曲目..." : "Search songs..."}
            style={inputStyle}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div style={tagStyle}><Music size={16} /> {lang === 'zh' ? '曲目' : 'Songs'}</div>
        <div style={tagStyle}><User size={16} /> {lang === 'zh' ? '演唱者' : 'Artists'}</div>
        <div style={tagStyle}><Guitar size={16} /> {lang === 'zh' ? '乐器' : 'Instruments'}</div>
      </div>

      {/* 管理员/研究员面板 */}
      {canManageLibrary && isAdminPanelOpen && (
        <div style={{
          backgroundColor: '#fff',
          padding: '20px',
          borderRadius: '8px',
          marginBottom: '25px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ color: '#B71C1C', marginBottom: '15px' }}>
            {lang === 'zh' ? '曲库管理' : 'Library Management'}
          </h3>

          {/* 添加新歌曲 */}
          <div style={{ marginBottom: '20px', padding: '15px', border: '1px solid #ddd', borderRadius: '8px' }}>
            <h4 style={{ color: '#333', marginBottom: '10px' }}>
              {lang === 'zh' ? '添加新歌曲' : 'Add New Song'}
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
              <input
                type="text"
                placeholder={lang === 'zh' ? '歌曲标题' : 'Song Title'}
                style={adminInputStyle}
                value={newSong.title}
                onChange={(e) => setNewSong({ ...newSong, title: e.target.value })}
              />
              <input
                type="text"
                placeholder={lang === 'zh' ? '演唱者' : 'Artist'}
                style={adminInputStyle}
                value={newSong.artist}
                onChange={(e) => setNewSong({ ...newSong, artist: e.target.value })}
              />
              <input
                type="text"
                placeholder={lang === 'zh' ? '乐器' : 'Instrument'}
                style={adminInputStyle}
                value={newSong.instrument}
                onChange={(e) => setNewSong({ ...newSong, instrument: e.target.value })}
              />
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', marginBottom: '5px', color: '#666', fontSize: '14px' }}>{lang === 'zh' ? '上传音频文件 (MP3/WAV/OGG等)' : 'Upload Audio Files (MP3/WAV/OGG etc)'}</label>
                <input
                  type="file"
                  accept=".mp3,.wav,.ogg,.flac,.aac,.wma,.m4a"
                  style={{
                    ...adminInputStyle,
                    padding: '5px'
                  }}
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      const file = e.target.files[0];
                      setAudioFile(file);
                      // 这里可以添加文件上传逻辑，现在使用模拟URL
                      setNewSong({ ...newSong, audioUrl: URL.createObjectURL(file) });

                      // 自动解析音频时长
                      const audio = new Audio();
                      audio.src = URL.createObjectURL(file);
                      audio.onloadedmetadata = () => {
                        const duration = audio.duration;
                        const minutes = Math.floor(duration / 60);
                        const seconds = Math.floor(duration % 60);
                        const formattedDuration = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
                        setNewSong(prev => ({ ...prev, duration: formattedDuration }));
                      };
                    }
                  }}
                />
                {audioFile && (
                  <p style={{ marginTop: '5px', fontSize: '12px', color: '#666' }}>{audioFile.name}</p>
                )}
              </div>

            </div>
            <button
              onClick={handleAddSong}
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
              {lang === 'zh' ? '添加歌曲' : 'Add Song'}
            </button>
          </div>
        </div>
      )}

      {/* 曲目卡片布局  */}
      <div style={{ marginBottom: '30px' }}>
        <h3 style={{ color: '#B71C1C', marginBottom: '15px' }}>
          {lang === 'zh' ? '曲目' : 'Songs'}
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px' }}>
          {filteredSongs.map(song => (
            <div
              key={song.id}
              style={{
                backgroundColor: '#fff',
                borderRadius: '12px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                overflow: 'hidden',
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
                  {song.title[1]}
                </span>
                <div style={{
                  position: 'absolute',
                  top: '10px',
                  right: '10px',
                  display: 'flex',
                  gap: '5px'
                }}>
                  {canManageLibrary && (
                    <>
                      {editingSong?.id === song.id ? (
                        <button
                          onClick={handleSaveEdit}
                          style={{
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
                          <Save size={14} color="#B71C1C" />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleEditSong(song)}
                          style={{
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
                          <Edit size={14} color="#B71C1C" />
                        </button>
                      )}
                      {editingSong?.id === song.id && (
                        <button
                          onClick={() => setEditingSong(null)}
                          style={{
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
                          <X size={14} color="#B71C1C" />
                        </button>
                      )}
                      {canDeleteLibrary && (
                        <button
                          onClick={() => handleDeleteSong(song.id)}
                          style={{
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
                    </>
                  )}
                </div>
              </div>

              {/* 信息 */}
              <div style={{ padding: '15px' }}>
                {editingSong?.id === song.id ? (
                  <input
                    type="text"
                    value={editingSong.title}
                    onChange={(e) => setEditingSong({ ...editingSong, title: e.target.value })}
                    style={{
                      border: '1px solid #B71C1C',
                      borderRadius: '4px',
                      padding: '6px 10px',
                      fontSize: '16px',
                      fontWeight: 'bold',
                      color: '#B71C1C',
                      width: '100%',
                      marginBottom: '10px'
                    }}
                  />
                ) : (
                  <h4 style={{ margin: '0 0 8px 0', color: '#B71C1C', fontSize: '16px' }}>{song.title}</h4>
                )}

                {editingSong?.id === song.id ? (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px' }}>
                    <input
                      type="text"
                      value={editingSong.artist}
                      onChange={(e) => setEditingSong({ ...editingSong, artist: e.target.value })}
                      style={{
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        padding: '6px 8px',
                        fontSize: '13px'
                      }}
                    />
                    <input
                      type="text"
                      value={editingSong.instrument}
                      onChange={(e) => setEditingSong({ ...editingSong, instrument: e.target.value })}
                      style={{
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        padding: '6px 8px',
                        fontSize: '13px'
                      }}
                    />
                  </div>
                ) : (
                  <p style={{ margin: '0 0 10px 0', fontSize: '13px', color: '#666' }}>
                    {song.artist} | {lang === 'zh' ? song.instrument : song.instrument === '琵琶' ? 'Pipa' : song.instrument === '洞簫' ? 'Flute' : song.instrument === '古筝' ? 'Guzheng' : song.instrument === '三弦' ? 'Sanxian' : 'Ensemble'}
                  </p>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span style={{ fontSize: '12px', color: '#888' }}>{song.duration}</span>
                  <button
                    onClick={(e) => handleFavorite(song.id, e)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '5px',
                      transition: 'all 0.3s'
                    }}
                  >
                    {isInCollection(song.id) ? (
                      <Heart size={18} color="#B71C1C" fill="#B71C1C" />
                    ) : (
                      <HeartOff size={18} color="#B71C1C" />
                    )}
                  </button>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  {song.scoreUrl && (
                    <button
                      onClick={() => {
                        // 打开乐谱文件
                        window.open(song.scoreUrl, '_blank');
                      }}
                      style={{
                        flex: 1,
                        padding: '8px',
                        backgroundColor: 'transparent',
                        color: '#B71C1C',
                        border: '1px solid #B71C1C',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '4px',
                        transition: 'all 0.3s'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#B71C1C';
                        e.currentTarget.style.color = '#FFD700';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                        e.currentTarget.style.color = '#B71C1C';
                      }}
                    >
                      <BookOpen size={14} />
                      {lang === 'zh' ? '乐谱' : 'Score'}
                    </button>
                  )}
                  <button
                    onClick={() => currentSong?.id === song.id ? handleTogglePlay() : handlePlay(song)}
                    style={{
                      flex: 2,
                      padding: '8px',
                      backgroundColor: '#B71C1C',
                      color: '#FFD700',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '4px',
                      transition: 'all 0.3s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#C62828'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#B71C1C'}
                  >
                    {currentSong?.id === song.id && isPlaying ? (
                      <>
                        <Pause size={14} />
                        {lang === 'zh' ? '暂停' : 'Pause'}
                      </>
                    ) : (
                      <>
                        <Play size={14} />
                        {lang === 'zh' ? '播放' : 'Play'}
                      </>
                    )}
                  </button>
                </div>

                {/* 进度条 */}
                {currentSong?.id === song.id && (
                  <div style={{ width: '100%', marginTop: '10px' }}>
                    <div
                      style={{
                        height: '4px',
                        backgroundColor: '#eee',
                        borderRadius: '2px',
                        overflow: 'hidden',
                        cursor: 'pointer'
                      }}
                      onClick={handleProgressClick}
                    >
                      <div style={{
                        width: `${duration > 0 ? (progress / duration) * 100 : 0}%`,
                        height: '100%',
                        backgroundColor: '#B71C1C',
                        transition: 'width 0.1s linear'
                      }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px' }}>
                      <span style={{ fontSize: '10px', color: '#888' }}>
                        {formatTime(progress)}
                      </span>
                      <span style={{ fontSize: '10px', color: '#888' }}>{song.duration}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const filterBox = { display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 15px', backgroundColor: '#fff', border: '1px solid #ddd', borderRadius: '20px' };
const inputStyle = { border: 'none', outline: 'none', fontSize: '14px' };
const tagStyle = { display: 'flex', alignItems: 'center', gap: '5px', padding: '8px 15px', backgroundColor: '#fff', borderRadius: '20px', cursor: 'pointer', fontSize: '14px', border: '1px solid #B71C1C', color: '#B71C1C' };
const adminInputStyle = { border: '1px solid #ddd', borderRadius: '4px', padding: '8px', fontSize: '14px' };