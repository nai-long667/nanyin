import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authAPI, applicationAPI } from '../services/api';

// 用户角色类型
export const UserRole = {
  GUEST: 'guest' as const,
  USER: 'user' as const,
  RESEARCHER: 'researcher' as const,
  ADMIN: 'admin' as const
} as const;

export type UserRole = typeof UserRole[keyof typeof UserRole];

// 用户接口
export interface User {
  id: string;
  email: string;
  phone?: string;
  username: string;
  role: UserRole;
  avatar?: string;
  profile: {
    joinDate: string;
    level: string;
    learningTime: number;
    collectedSongs: number;
    masteredScores: number;
  };
}

// 认证状态接口
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (account: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, username: string) => Promise<boolean>;
  logout: () => void;
  sendVerificationCode: (phone: string) => Promise<boolean>;
  updateUser: (userData: Partial<User>) => Promise<boolean>;
  resetPassword: (email: string, newPassword: string) => Promise<boolean>;
  applyForResearcher: (message: string, file?: File, account?: string, password?: string) => Promise<boolean>;
  getApplications: () => Promise<any[]>;
  getAllApplications: () => Promise<any[]>;
  reviewApplication: (id: string, status: 'approved' | 'rejected', reviewMessage?: string) => Promise<boolean>;
  clearError: () => void;
}

// 权限检查辅助函数
export const hasPermission = (user: User | null, requiredRole: UserRole): boolean => {
  if (!user) return requiredRole === 'guest';

  const roleHierarchy: Record<UserRole, number> = {
    guest: 0,
    user: 1,
    researcher: 2,
    admin: 3
  };

  return roleHierarchy[user.role] >= roleHierarchy[requiredRole];
};

// 获取角色显示名称
export const getRoleDisplayName = (role: UserRole): string => {
  const roleNames: Record<UserRole, string> = {
    guest: '访客',
    user: '注册用户',
    researcher: '文化研究者',
    admin: '管理员'
  };
  return roleNames[role];
};

// 创建认证状态管理
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // 登录
      login: async (account: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          // 尝试调用后端 API 登录
          try {
            const user = await authAPI.login(account, password);
            // 检查用户角色，只有研究员和管理员可以登录
            if (user.role !== UserRole.RESEARCHER && user.role !== UserRole.ADMIN) {
              set({ error: '只有研究员和管理员可以登录', isLoading: false });
              return false;
            }
            set({ user, isAuthenticated: true, isLoading: false });
            return true;
          } catch (apiError) {
            // 后端 API 调用失败，使用本地存储和模拟数据进行登录
            console.warn('后端 API 调用失败，使用本地存储和模拟数据进行登录');

            // 从本地存储获取研究员用户
            const storedUsers = JSON.parse(localStorage.getItem('researcherUsers') || '[]');

            // 查找匹配的用户
            const storedUser = storedUsers.find((user: any) => user.email === account && user.password === password);

            if (storedUser) {
              // 确保 storedUser 对象结构正确，特别是 username 字段
              // 无论是否存在，都将研究员用户的名字设置为"研究员"
              storedUser.username = '研究员';

              // 确保 profile 字段存在
              if (!storedUser.profile) {
                storedUser.profile = {
                  joinDate: new Date().toISOString(),
                  level: '1',
                  learningTime: 0,
                  collectedSongs: 0,
                  masteredScores: 0
                };
              }

              // 确保 role 字段存在
              if (!storedUser.role) {
                storedUser.role = UserRole.RESEARCHER;
              }

              console.log('使用本地存储的用户登录:', storedUser);

              // 使用本地存储的用户登录
              set({ user: storedUser, isAuthenticated: true, isLoading: false });
              return true;
            }

            // 模拟用户数据
            const mockUsers: Record<string, any> = {
              'researcher@nanyin.com': {
                id: 'researcher-1',
                email: 'researcher@nanyin.com',
                username: '研究员',
                role: UserRole.RESEARCHER,
                profile: {
                  joinDate: new Date().toISOString(),
                  level: '3',
                  learningTime: 1200,
                  collectedSongs: 50,
                  masteredScores: 20
                }
              },
              'admin@nanyin.com': {
                id: 'admin-1',
                email: 'admin@nanyin.com',
                username: '管理员',
                role: UserRole.ADMIN,
                profile: {
                  joinDate: new Date().toISOString(),
                  level: '5',
                  learningTime: 3600,
                  collectedSongs: 100,
                  masteredScores: 50
                }
              },
              'admin1@nanyin.com': {
                id: 'admin-2',
                email: 'admin1@nanyin.com',
                username: '管理员1',
                role: UserRole.ADMIN,
                profile: {
                  joinDate: new Date().toISOString(),
                  level: '5',
                  learningTime: 3600,
                  collectedSongs: 100,
                  masteredScores: 50
                }
              },
              'admin2@nanyin.com': {
                id: 'admin-3',
                email: 'admin2@nanyin.com',
                username: '管理员2',
                role: UserRole.ADMIN,
                profile: {
                  joinDate: new Date().toISOString(),
                  level: '5',
                  learningTime: 3600,
                  collectedSongs: 100,
                  masteredScores: 50
                }
              }
            };

            // 检查账号和密码
            if (mockUsers[account] && password === '123456') {
              const user = mockUsers[account];
              set({ user, isAuthenticated: true, isLoading: false });
              return true;
            } else {
              set({ error: '账号或密码错误', isLoading: false });
              return false;
            }
          }
        } catch (error: any) {
          set({ error: error.message || '登录失败', isLoading: false });
          return false;
        }
      },

      // 注册
      register: async (_email: string, _password: string, _username: string) => {
        set({ isLoading: true, error: null });
        try {
          // 禁用注册功能，只有研究员和管理员可以登录
          set({ error: '注册功能已禁用，只有研究员和管理员可以登录', isLoading: false });
          return false;
        } catch (error: any) {
          set({ error: error.message || '注册失败', isLoading: false });
          return false;
        }
      },

      // 登出
      logout: () => {
        set({ user: null, isAuthenticated: false });
        localStorage.removeItem('auth-token');
      },

      // 发送验证码
      sendVerificationCode: async (phone: string) => {
        set({ isLoading: true, error: null });
        try {
          await authAPI.sendVerificationCode(phone);
          set({ isLoading: false });
          return true;
        } catch (error: any) {
          set({ error: error.message || '发送验证码失败', isLoading: false });
          return false;
        }
      },

      // 更新用户信息
      updateUser: async (userData: Partial<User>) => {
        set({ isLoading: true, error: null });
        try {
          const updatedUser = await authAPI.updateProfile(userData);
          set({ user: updatedUser, isLoading: false });
          return true;
        } catch (error: any) {
          set({ error: error.message || '更新用户信息失败', isLoading: false });
          return false;
        }
      },

      // 重置密码
      resetPassword: async (email: string, newPassword: string) => {
        set({ isLoading: true, error: null });
        try {
          await authAPI.resetPassword(email, newPassword);
          set({ isLoading: false });
          return true;
        } catch (error: any) {
          set({ error: error.message || '重置密码失败', isLoading: false });
          return false;
        }
      },

      // 申请成为研究员
      applyForResearcher: async (message: string, file?: File, account?: string, password?: string) => {
        set({ isLoading: true, error: null });
        try {
          // 尝试调用后端 API 提交申请
          try {
            await applicationAPI.submitResearcherApplication(message, file);
            set({ isLoading: false });
            return true;
          } catch (apiError) {
            // 后端 API 调用失败，使用本地存储进行处理
            console.warn('后端 API 调用失败，使用本地存储进行处理');

            // 从本地存储获取现有申请
            const existingApplications = JSON.parse(localStorage.getItem('researcherApplications') || '[]');

            // 创建新申请
            const newApplication = {
              _id: 'app-' + Date.now(),
              type: 'researcher',
              user: {
                id: get().user?.id || 'user-' + Date.now(),
                username: get().user?.username || 'Unknown User',
                email: get().user?.email || 'unknown@example.com',
                role: get().user?.role || 'user'
              },
              account: account || get().user?.email || 'unknown@example.com',
              password: password || '123456',
              message: message,
              status: 'pending',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            };

            // 添加新申请到现有申请列表
            const updatedApplications = [...existingApplications, newApplication];

            // 保存到本地存储
            localStorage.setItem('researcherApplications', JSON.stringify(updatedApplications));

            set({ isLoading: false });
            return true;
          }
        } catch (error: any) {
          set({ error: error.message || '申请失败', isLoading: false });
          return false;
        }
      },

      // 获取申请列表
      getApplications: async () => {
        set({ isLoading: true, error: null });
        try {
          const applications = await applicationAPI.getMyApplications();
          set({ isLoading: false });
          return applications;
        } catch (error: any) {
          set({ error: error.message || '获取申请列表失败', isLoading: false });
          return [];
        }
      },

      // 获取所有申请列表（管理员）
      getAllApplications: async () => {
        set({ isLoading: true, error: null });
        try {
          // 尝试调用后端 API 获取申请列表
          try {
            const applications = await applicationAPI.getApplications();
            set({ isLoading: false });
            return applications;
          } catch (apiError) {
            // 后端 API 调用失败，从本地存储获取申请
            console.warn('后端 API 调用失败，从本地存储获取申请');

            // 从本地存储获取申请
            const applications = JSON.parse(localStorage.getItem('researcherApplications') || '[]');

            set({ isLoading: false });
            return applications;
          }
        } catch (error: any) {
          // 发生其他错误，返回空数组
          console.warn('获取申请列表失败，返回空申请列表');
          set({ error: error.message || '获取申请列表失败', isLoading: false });
          return [];
        }
      },

      // 审核申请
      reviewApplication: async (id: string, status: 'approved' | 'rejected', reviewMessage?: string) => {
        set({ isLoading: true, error: null });
        try {
          // 尝试调用后端 API 审核申请
          try {
            await applicationAPI.reviewApplication(id, status, reviewMessage);
            set({ isLoading: false });
            return true;
          } catch (apiError) {
            // 后端 API 调用失败，更新本地存储中的申请状态
            console.warn('后端 API 调用失败，更新本地存储中的申请状态');

            // 从本地存储获取现有申请
            const existingApplications = JSON.parse(localStorage.getItem('researcherApplications') || '[]');

            // 找到被审核的申请
            const applicationToReview = existingApplications.find((app: any) => app._id === id);

            // 更新申请状态
            const updatedApplications = existingApplications.map((app: any) => {
              if (app._id === id) {
                return {
                  ...app,
                  status: status,
                  updatedAt: new Date().toISOString(),
                  reviewMessage: reviewMessage
                };
              }
              return app;
            });

            // 保存到本地存储
            localStorage.setItem('researcherApplications', JSON.stringify(updatedApplications));

            // 如果审核通过，创建研究员账号
            if (status === 'approved' && applicationToReview) {
              // 从本地存储获取现有用户
              const existingUsers = JSON.parse(localStorage.getItem('researcherUsers') || '[]');

              // 创建新的研究员用户，确保名字为"研究员"
              const newUser = {
                id: 'researcher-' + Date.now(),
                email: applicationToReview.account,
                username: '研究员',
                role: UserRole.RESEARCHER,
                password: applicationToReview.password,
                profile: {
                  joinDate: new Date().toISOString(),
                  level: '1',
                  learningTime: 0,
                  collectedSongs: 0,
                  masteredScores: 0
                }
              };

              // 确保 newUser 对象结构正确
              console.log('创建研究员账号:', newUser);

              // 添加新用户到现有用户列表
              const updatedUsers = [...existingUsers, newUser];

              // 保存到本地存储
              localStorage.setItem('researcherUsers', JSON.stringify(updatedUsers));

              console.log('研究员账号创建成功:', newUser);
            }

            set({ isLoading: false });
            return true;
          }
        } catch (error: any) {
          set({ error: error.message || '审核申请失败', isLoading: false });
          return false;
        }
      },

      // 清除错误
      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user }),
    }
  )
);

export default useAuthStore;
