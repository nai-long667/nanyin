import { supabase } from './supabase';

/**
 * 用户数据服务
 * 处理与 Supabase 的所有用户数据交互
 */

// 学习活动类型
export interface UserActivity {
  id?: string;
  user_id: string;
  action: string;
  target: string;
  created_at?: string;
}

// 用户成就类型
export interface UserAchievement {
  id?: string;
  user_id: string;
  name: string;
  description: string;
  icon: string;
  unlocked_at?: string;
}

// 学习计划类型
export interface LearningPlan {
  id?: string;
  user_id: string;
  title: string;
  progress: number;
  target_date: string;
  completed: boolean;
  created_at?: string;
  updated_at?: string;
}

// 收藏项目类型
export interface CollectionItem {
  id?: string;
  user_id: string;
  item_type: 'song' | 'score' | 'node';
  item_id: string;
  title: string;
  metadata?: Record<string, string | number | boolean>;
  created_at?: string;
}

/**
 * 记录用户活动
 */
export async function recordUserActivity(
  userId: string,
  action: string,
  target: string
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('user_activities')
      .insert({
        user_id: userId,
        action,
        target,
        created_at: new Date().toISOString()
      });

    if (error) {
      console.error('记录活动失败:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('记录活动错误:', error);
    return false;
  }
}

/**
 * 获取用户活动历史
 */
export async function getUserActivities(
  userId: string,
  limit: number = 20
): Promise<UserActivity[]> {
  try {
    const { data, error } = await supabase
      .from('user_activities')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('获取活动历史失败:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('获取活动历史错误:', error);
    return [];
  }
}

/**
 * 获取用户成就
 */
export async function getUserAchievements(userId: string): Promise<UserAchievement[]> {
  try {
    const { data, error } = await supabase
      .from('user_achievements')
      .select('*')
      .eq('user_id', userId)
      .order('unlocked_at', { ascending: false });

    if (error) {
      console.error('获取成就失败:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('获取成就错误:', error);
    return [];
  }
}

/**
 * 解锁成就
 */
export async function unlockAchievement(
  userId: string,
  achievement: Omit<UserAchievement, 'id' | 'user_id' | 'unlocked_at'>
): Promise<boolean> {
  try {
    // 检查是否已解锁
    const { data: existing } = await supabase
      .from('user_achievements')
      .select('id')
      .eq('user_id', userId)
      .eq('name', achievement.name)
      .single();

    if (existing) {
      return true; // 已经解锁
    }

    const { error } = await supabase
      .from('user_achievements')
      .insert({
        user_id: userId,
        ...achievement,
        unlocked_at: new Date().toISOString()
      });

    if (error) {
      console.error('解锁成就失败:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('解锁成就错误:', error);
    return false;
  }
}

/**
 * 获取用户学习计划
 */
export async function getUserLearningPlans(userId: string): Promise<LearningPlan[]> {
  try {
    const { data, error } = await supabase
      .from('user_learning_plans')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('获取学习计划失败:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('获取学习计划错误:', error);
    return [];
  }
}

/**
 * 创建学习计划
 */
export async function createLearningPlan(
  userId: string,
  plan: Omit<LearningPlan, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<LearningPlan | null> {
  try {
    const { data, error } = await supabase
      .from('user_learning_plans')
      .insert({
        user_id: userId,
        ...plan,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      console.error('创建学习计划失败:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('创建学习计划错误:', error);
    return null;
  }
}

/**
 * 更新学习计划
 */
export async function updateLearningPlan(
  planId: string,
  updates: Partial<LearningPlan>
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('user_learning_plans')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', planId);

    if (error) {
      console.error('更新学习计划失败:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('更新学习计划错误:', error);
    return false;
  }
}

/**
 * 删除学习计划
 */
export async function deleteLearningPlan(planId: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('user_learning_plans')
      .delete()
      .eq('id', planId);

    if (error) {
      console.error('删除学习计划失败:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('删除学习计划错误:', error);
    return false;
  }
}

/**
 * 添加收藏
 */
export async function addToCollection(
  userId: string,
  item: Omit<CollectionItem, 'id' | 'user_id' | 'created_at'>
): Promise<boolean> {
  try {
    // 检查是否已收藏
    const { data: existing } = await supabase
      .from('user_collections')
      .select('id')
      .eq('user_id', userId)
      .eq('item_type', item.item_type)
      .eq('item_id', item.item_id)
      .single();

    if (existing) {
      return true; // 已经收藏
    }

    const { error } = await supabase
      .from('user_collections')
      .insert({
        user_id: userId,
        ...item,
        created_at: new Date().toISOString()
      });

    if (error) {
      console.error('添加收藏失败:', error);
      return false;
    }

    // 更新用户统计
    await updateUserStats(userId);

    return true;
  } catch (error) {
    console.error('添加收藏错误:', error);
    return false;
  }
}

/**
 * 移除收藏
 */
export async function removeFromCollection(
  userId: string,
  itemType: string,
  itemId: string
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('user_collections')
      .delete()
      .eq('user_id', userId)
      .eq('item_type', itemType)
      .eq('item_id', itemId);

    if (error) {
      console.error('移除收藏失败:', error);
      return false;
    }

    // 更新用户统计
    await updateUserStats(userId);

    return true;
  } catch (error) {
    console.error('移除收藏错误:', error);
    return false;
  }
}

/**
 * 获取用户收藏
 */
export async function getUserCollections(
  userId: string,
  itemType?: string
): Promise<CollectionItem[]> {
  try {
    let query = supabase
      .from('user_collections')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (itemType) {
      query = query.eq('item_type', itemType);
    }

    const { data, error } = await query;

    if (error) {
      console.error('获取收藏失败:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('获取收藏错误:', error);
    return [];
  }
}

/**
 * 检查是否已收藏
 */
export async function isInCollection(
  userId: string,
  itemType: string,
  itemId: string
): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from('user_collections')
      .select('id')
      .eq('user_id', userId)
      .eq('item_type', itemType)
      .eq('item_id', itemId)
      .single();

    if (error || !data) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

/**
 * 更新用户统计数据
 */
export async function updateUserStats(userId: string): Promise<boolean> {
  try {
    // 获取收藏数量
    const { count: collectionCount } = await supabase
      .from('user_collections')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    // 获取活动数量
    const { count: activityCount } = await supabase
      .from('user_activities')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    // 更新用户配置文件
    const { error } = await supabase
      .from('user_profiles')
      .update({
        collected_songs: collectionCount || 0,
        learning_time: Math.floor((activityCount || 0) * 0.5), // 估算学习时长
        updated_at: new Date().toISOString()
      })
      .eq('user_id', userId);

    if (error) {
      console.error('更新用户统计失败:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('更新用户统计错误:', error);
    return false;
  }
}

/**
 * 增加学习时长
 */
export async function addLearningTime(
  userId: string,
  minutes: number
): Promise<boolean> {
  try {
    // 获取当前学习时长
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('learning_time')
      .eq('user_id', userId)
      .single();

    const currentTime = profile?.learning_time || 0;
    const newTime = currentTime + Math.floor(minutes / 60);

    const { error } = await supabase
      .from('user_profiles')
      .update({
        learning_time: newTime,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', userId);

    if (error) {
      console.error('增加学习时长失败:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('增加学习时长错误:', error);
    return false;
  }
}

export default {
  recordUserActivity,
  getUserActivities,
  getUserAchievements,
  unlockAchievement,
  getUserLearningPlans,
  createLearningPlan,
  updateLearningPlan,
  deleteLearningPlan,
  addToCollection,
  removeFromCollection,
  getUserCollections,
  isInCollection,
  updateUserStats,
  addLearningTime
};
