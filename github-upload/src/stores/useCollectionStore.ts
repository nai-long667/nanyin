import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Song } from './useAudioStore';

interface CollectionState {
  collectedSongs: Song[];
  
  // actions
  addToCollection: (song: Song) => void;
  removeFromCollection: (songId: string) => void;
  isInCollection: (songId: string) => boolean;
  clearCollection: () => void;
}

export const useCollectionStore = create<CollectionState>()(
  persist(
    (set, get) => ({
      collectedSongs: [],

      // 添加歌曲到收藏
      addToCollection: (song: Song) => {
        const currentSongs = get().collectedSongs;
        if (!currentSongs.some(s => s.id === song.id)) {
          set({ collectedSongs: [...currentSongs, song] });
        }
      },

      // 从收藏中移除歌曲
      removeFromCollection: (songId: string) => {
        set(state => ({
          collectedSongs: state.collectedSongs.filter(song => song.id !== songId)
        }));
      },

      // 检查歌曲是否在收藏中
      isInCollection: (songId: string) => {
        return get().collectedSongs.some(song => song.id === songId);
      },

      // 清空收藏
      clearCollection: () => {
        set({ collectedSongs: [] });
      }
    }),
    {
      name: 'collection-storage'
    }
  )
);

export default useCollectionStore;