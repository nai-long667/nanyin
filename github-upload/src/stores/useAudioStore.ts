import { create } from 'zustand';

export interface Song {
  id: string;
  title: string;
  artist: string;
  instrument: string;
  duration: string;
  audioUrl?: string;
  scoreUrl?: string;
}

interface AudioState {
  currentSong: Song | null;
  isPlaying: boolean;
  progress: number;
  duration: number;
  audioElement: HTMLAudioElement | null;
  playlist: Song[];
  currentIndex: number;
  isRepeat: boolean;
  isShuffle: boolean;
  currentInterval: ReturnType<typeof setInterval> | null;
  
  playSong: (song: Song, playlist?: Song[]) => void;
  pauseSong: () => void;
  resumeSong: () => void;
  togglePlay: () => void;
  setProgress: (progress: number) => void;
  seekTo: (time: number) => void;
  stopSong: () => void;
  playPrevious: () => void;
  playNext: () => void;
  toggleRepeat: () => void;
  toggleShuffle: () => void;
  setPlaylist: (playlist: Song[]) => void;
}

export const useAudioStore = create<AudioState>((set, get) => ({
  currentSong: null,
  isPlaying: false,
  progress: 0,
  duration: 0,
  audioElement: null,
  playlist: [],
  currentIndex: -1,
  isRepeat: false,
  isShuffle: false,
  currentInterval: null,
  
  playSong: (song: Song, playlist?: Song[]) => {
    // 立即获取当前状态并清除定时器
    const currentState = get();
    
    // 停止当前播放的歌曲
    if (currentState.audioElement) {
      currentState.audioElement.pause();
      currentState.audioElement.currentTime = 0;
    }
    
    // 清除定时器，确保没有多个定时器同时运行
    if (currentState.currentInterval) {
      clearInterval(currentState.currentInterval);
    }
    
    // 解析歌曲时长
    const [minutes, seconds] = song.duration.split(':').map(Number);
    const totalSeconds = minutes * 60 + seconds;
    
    // 更新播放列表和当前索引
    let newPlaylist = playlist || currentState.playlist;
    let newIndex = -1;
    if (newPlaylist.length > 0) {
      newIndex = newPlaylist.findIndex(s => s.id === song.id);
      if (newIndex === -1) {
        newPlaylist = [...newPlaylist, song];
        newIndex = newPlaylist.length - 1;
      }
    }
    
    // 立即更新状态，确保进度条重置
    set({ 
      currentSong: song, 
      isPlaying: false, 
      progress: 0, 
      duration: totalSeconds,
      audioElement: null,
      playlist: newPlaylist,
      currentIndex: newIndex,
      currentInterval: null
    });
    
    // 直接开始播放，不使用setTimeout，确保在用户交互上下文中执行
    // 创建新的音频元素
    const newAudio = new Audio();
    // 这里可以设置实际的音频URL，现在使用模拟数据
    newAudio.src = song.audioUrl || '';
    newAudio.preload = 'metadata';
    
    // 监听音频事件
    newAudio.addEventListener('loadedmetadata', () => {
      set({ duration: newAudio.duration || totalSeconds });
      // 确保进度条重置
      set({ progress: 0 });
    });
    
    // 优化timeupdate事件，减少更新频率
    let lastUpdateTime = 0;
    newAudio.addEventListener('timeupdate', () => {
      const currentTime = newAudio.currentTime;
      // 每50ms更新一次，避免过于频繁的状态更新
      if (currentTime - lastUpdateTime >= 0.05) {
        set({ progress: currentTime });
        lastUpdateTime = currentTime;
      }
    });
    
    newAudio.addEventListener('ended', () => {
      const { isRepeat, playNext, currentInterval } = get();
      // 清除定时器
      if (currentInterval) {
        clearInterval(currentInterval);
      }
      if (isRepeat) {
        // 单曲循环
        newAudio.currentTime = 0;
        newAudio.play().catch(() => {
          // 播放失败时使用模拟播放
          get().playSong(song, newPlaylist);
        });
      } else {
        // 播放下一首
        playNext();
      }
      set({ isPlaying: false, progress: 0, currentInterval: null });
    });
    
    newAudio.addEventListener('error', () => {
      console.error('音频加载失败，使用模拟播放');
      // 模拟播放效果
      set({ 
        currentSong: song, 
        isPlaying: true, 
        progress: 0, 
        duration: totalSeconds,
        audioElement: null,
        playlist: newPlaylist,
        currentIndex: newIndex,
        currentInterval: null
      });
      
      // 模拟进度更新
      let currentTime = 0;
      const interval = setInterval(() => {
        currentTime += 0.05; // 每50ms更新一次，使进度条更平滑
        set((state) => {
          if (!state.isPlaying) {
            clearInterval(interval);
            return { progress: currentTime, currentInterval: null };
          }
          if (currentTime >= totalSeconds) {
            clearInterval(interval);
            const { isRepeat, playNext } = get();
            if (isRepeat) {
              // 单曲循环
              get().playSong(song, newPlaylist);
            } else {
              // 播放下一首
              playNext();
            }
            return { 
              progress: totalSeconds,
              isPlaying: false,
              currentInterval: null
            };
          }
          return { progress: currentTime };
        });
      }, 50); // 进一步缩短间隔，使进度条更平滑
      
      // 更新currentInterval状态
      set({ currentInterval: interval });
    });
    
    // 开始播放
    newAudio.play().catch(error => {
      console.error('播放失败，使用模拟播放:', error);
      // 模拟播放效果
      set({ 
        currentSong: song, 
        isPlaying: true, 
        progress: 0, 
        duration: totalSeconds,
        audioElement: null,
        playlist: newPlaylist,
        currentIndex: newIndex,
        currentInterval: null
      });
      
      // 模拟进度更新
      let currentTime = 0;
      const interval = setInterval(() => {
        currentTime += 0.05; // 每50ms更新一次，使进度条更平滑
        set((state) => {
          if (!state.isPlaying) {
            clearInterval(interval);
            return { progress: currentTime, currentInterval: null };
          }
          if (currentTime >= totalSeconds) {
            clearInterval(interval);
            const { isRepeat, playNext } = get();
            if (isRepeat) {
              // 单曲循环
              get().playSong(song, newPlaylist);
            } else {
              // 播放下一首
              playNext();
            }
            return { 
              progress: totalSeconds,
              isPlaying: false,
              currentInterval: null
            };
          }
          return { progress: currentTime };
        });
      }, 50); // 进一步缩短间隔，使进度条更平滑
      
      // 更新currentInterval状态
      set({ currentInterval: interval });
    });
    
    // 先设置音频元素，再设置isPlaying为true
    set({ 
      audioElement: newAudio,
      isPlaying: true
    });
  },
  
  pauseSong: () => {
    const { audioElement } = get();
    if (audioElement) {
      audioElement.pause();
    }
    set({ isPlaying: false });
  },
  
  resumeSong: () => {
    const { audioElement, currentSong, duration, progress, currentInterval } = get();
    
    // 清除之前的定时器
    if (currentInterval) {
      clearInterval(currentInterval);
      set({ currentInterval: null });
    }
    
    if (audioElement) {
      audioElement.play().catch(error => {
        console.error('播放失败:', error);
        // 模拟播放效果
        set({ isPlaying: true });
        
        // 继续模拟进度更新
        const totalSeconds = duration;
        let currentTime = progress;
        const interval = setInterval(() => {
          currentTime += 0.05; // 每50ms更新一次，使进度条更平滑
          set((state) => {
            if (!state.isPlaying) {
              clearInterval(interval);
              return { progress: currentTime, currentInterval: null };
            }
            if (currentTime >= totalSeconds) {
              clearInterval(interval);
              const { isRepeat, playNext } = get();
              if (isRepeat) {
                // 单曲循环
                get().playSong(currentSong!);
              } else {
                // 播放下一首
                playNext();
              }
              return { 
                progress: totalSeconds,
                isPlaying: false,
                currentInterval: null
              };
            }
            return { progress: currentTime };
          });
        }, 50); // 进一步缩短间隔，使进度条更平滑
        
        // 更新currentInterval状态
        set({ currentInterval: interval });
      });
      // 直接设置isPlaying为true，不需要在catch块中重复设置
      set({ isPlaying: true });
    } else if (currentSong) {
      // 模拟播放效果
      set({ isPlaying: true });
      
      // 继续模拟进度更新
      const totalSeconds = duration;
      let currentTime = progress;
      const interval = setInterval(() => {
        currentTime += 0.05; // 每50ms更新一次，使进度条更平滑
        set((state) => {
          if (!state.isPlaying) {
            clearInterval(interval);
            return { progress: currentTime, currentInterval: null };
          }
          if (currentTime >= totalSeconds) {
            clearInterval(interval);
            const { isRepeat, playNext } = get();
            if (isRepeat) {
              // 单曲循环
              get().playSong(currentSong);
            } else {
              // 播放下一首
              playNext();
            }
            return { 
              progress: totalSeconds,
              isPlaying: false,
              currentInterval: null
            };
          }
          return { progress: currentTime };
        });
      }, 50); // 进一步缩短间隔，使进度条更平滑
      
      // 更新currentInterval状态
      set({ currentInterval: interval });
    }
  },
  
  togglePlay: () => {
    const { isPlaying, pauseSong, resumeSong } = get();
    if (isPlaying) {
      pauseSong();
    } else {
      resumeSong();
    }
  },
  
  setProgress: (progress: number) => {
    set({ progress });
  },
  
  seekTo: (time: number) => {
    const { audioElement } = get();
    if (audioElement) {
      audioElement.currentTime = time;
      set({ progress: time });
    }
  },
  
  stopSong: () => {
    const { audioElement, currentInterval } = get();
    if (audioElement) {
      audioElement.pause();
      audioElement.currentTime = 0;
    }
    // 清除定时器
    if (currentInterval) {
      clearInterval(currentInterval);
    }
    set({ 
      isPlaying: false, 
      progress: 0, 
      currentSong: null, 
      audioElement: null,
      currentInterval: null 
    });
  },
  
  playPrevious: () => {
    const { playlist, currentIndex, currentSong } = get();
    if (playlist.length === 0 || !currentSong) return;
    
    let newIndex = currentIndex - 1;
    if (newIndex < 0) {
      newIndex = playlist.length - 1;
    }
    
    get().playSong(playlist[newIndex], playlist);
  },
  
  playNext: () => {
    const { playlist, currentIndex, currentSong, isShuffle } = get();
    if (playlist.length === 0 || !currentSong) return;
    
    let newIndex;
    if (isShuffle) {
      // 随机播放
      newIndex = Math.floor(Math.random() * playlist.length);
      // 确保不是当前歌曲
      if (newIndex === currentIndex && playlist.length > 1) {
        newIndex = (newIndex + 1) % playlist.length;
      }
    } else {
      // 顺序播放
      newIndex = (currentIndex + 1) % playlist.length;
    }
    
    get().playSong(playlist[newIndex], playlist);
  },
  
  toggleRepeat: () => {
    set((state) => ({ isRepeat: !state.isRepeat }));
  },
  
  toggleShuffle: () => {
    set((state) => ({ isShuffle: !state.isShuffle }));
  },
  
  setPlaylist: (playlist: Song[]) => {
    set({ playlist });
  }
}));

export default useAudioStore;