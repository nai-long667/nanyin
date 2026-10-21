const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

// 获取token
const getToken = () => localStorage.getItem('token');

// 通用请求函数
const request = async (url: string, options: RequestInit = {}) => {
  const token = getToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options.headers as Record<string, string>
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || '请求失败');
  }

  return data;
};

// 文件上传请求
const uploadRequest = async (url: string, formData: FormData) => {
  const token = getToken();

  const headers: Record<string, string> = {};

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${url}`, {
    method: 'POST',
    headers,
    body: formData
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || '上传失败');
  }

  return data;
};

// 认证API
export const authAPI = {
  // 注册
  register: (username: string, email: string, password: string) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password })
    }),

  // 登录
  login: (username: string, password: string) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    }),

  // 获取当前用户
  getMe: () => request('/auth/me'),

  // 修改密码
  changePassword: (currentPassword: string, newPassword: string) =>
    request('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword })
    }),

  // 更新用户信息
  updateProfile: (data: { username?: string; email?: string; notificationSettings?: any; privacySettings?: any }) =>
    request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data)
    }),

  // 发送验证码
  sendVerificationCode: (phone: string) =>
    request('/auth/send-code', {
      method: 'POST',
      body: JSON.stringify({ phone })
    }),

  // 重置密码
  resetPassword: (email: string, newPassword: string) =>
    request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, newPassword })
    })
};

// 申请API
export const applicationAPI = {
  // 提交研究员申请
  submitResearcherApplication: (message: string, file?: File) => {
    const formData = new FormData();
    formData.append('message', message);
    if (file) {
      formData.append('file', file);
    }
    return uploadRequest('/applications/researcher', formData);
  },

  // 提交管理员申请
  submitAdminApplication: (message: string, file?: File) => {
    const formData = new FormData();
    formData.append('message', message);
    if (file) {
      formData.append('file', file);
    }
    return uploadRequest('/applications/admin', formData);
  },

  // 获取申请列表（管理员）
  getApplications: (params?: { type?: string; status?: string }) => {
    const queryParams = new URLSearchParams();
    if (params?.type) queryParams.append('type', params.type);
    if (params?.status) queryParams.append('status', params.status);
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';
    return request(`/applications${query}`);
  },

  // 获取我的申请
  getMyApplications: () => request('/applications/my'),

  // 审核申请
  reviewApplication: (id: string, status: 'approved' | 'rejected', reviewMessage?: string) =>
    request(`/applications/${id}/review`, {
      method: 'POST',
      body: JSON.stringify({ status, reviewMessage })
    }),

  // 下载申请文件
  downloadFile: (id: string) => {
    const token = getToken();
    window.open(`${API_BASE_URL}/applications/${id}/file?token=${token}`, '_blank');
  }
};

// 学习时长API
export const learningTimeAPI = {
  // 心跳接口（每5分钟调用一次）
  heartbeat: () =>
    request('/learning-time/heartbeat', { method: 'POST' }),

  // 获取学习时长统计
  getStats: (period: 'week' | 'month' | 'year' = 'week') =>
    request(`/learning-time/stats?period=${period}`),

  // 获取今日学习时长
  getToday: () =>
    request('/learning-time/today')
};

// 工乂谱API
export const scoreAPI = {
  // 获取工乂谱列表
  getScores: (params?: { search?: string; page?: number; limit?: number }) => {
    const queryParams = new URLSearchParams();
    if (params?.search) queryParams.append('search', params.search);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';
    return request(`/scores${query}`);
  },

  // 获取单个工乂谱
  getScore: (id: string) =>
    request(`/scores/${id}`),

  // 上传工乂谱
  uploadScore: (data: { name: string; cover?: string; description?: string; files: File[] }) => {
    const formData = new FormData();
    formData.append('name', data.name);
    if (data.cover) formData.append('cover', data.cover);
    if (data.description) formData.append('description', data.description);
    data.files.forEach(file => {
      formData.append('files', file);
    });
    return uploadRequest('/scores', formData);
  },

  // 更新工乂谱
  updateScore: (id: string, data: { name?: string; cover?: string; description?: string; isPublic?: boolean }) =>
    request(`/scores/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),

  // 删除工乂谱
  deleteScore: (id: string) =>
    request(`/scores/${id}`, { method: 'DELETE' }),

  // 下载工乂谱文件
  downloadFile: (id: string, fileId: string) => {
    const token = getToken();
    window.open(`${API_BASE_URL}/scores/${id}/file/${fileId}?token=${token}`, '_blank');
  },

  // 获取我上传的工乂谱
  getMyUploads: () =>
    request('/scores/my/uploads')
};

// 曲库API
export const songAPI = {
  // 获取曲库列表
  getSongs: (params?: { search?: string; page?: number; limit?: number }) => {
    const queryParams = new URLSearchParams();
    if (params?.search) queryParams.append('search', params.search);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';
    return request(`/songs${query}`);
  },

  // 获取单个曲目
  getSong: (id: string) =>
    request(`/songs/${id}`),

  // 上传曲目
  uploadSong: (data: {
    title: string;
    artist?: string;
    instrument?: string;
    duration?: string;
    description?: string;
    audio?: File;
    scores?: File[];
  }) => {
    const formData = new FormData();
    formData.append('title', data.title);
    if (data.artist) formData.append('artist', data.artist);
    if (data.instrument) formData.append('instrument', data.instrument);
    if (data.duration) formData.append('duration', data.duration);
    if (data.description) formData.append('description', data.description);
    if (data.audio) formData.append('audio', data.audio);
    if (data.scores) {
      data.scores.forEach(file => {
        formData.append('score', file);
      });
    }
    return uploadRequest('/songs', formData);
  },

  // 删除曲目
  deleteSong: (id: string) =>
    request(`/songs/${id}`, { method: 'DELETE' }),

  // 播放曲目（增加播放次数）
  playSong: (id: string) =>
    request(`/songs/${id}/play`, { method: 'POST' })
};

// 收藏API
export const collectionAPI = {
  // 获取我的收藏
  getCollections: () =>
    request('/collections'),

  // 添加收藏
  addCollection: (songId: string) =>
    request(`/collections/${songId}`, { method: 'POST' }),

  // 取消收藏
  removeCollection: (songId: string) =>
    request(`/collections/${songId}`, { method: 'DELETE' }),

  // 检查是否已收藏
  checkCollection: (songId: string) =>
    request(`/collections/${songId}/check`)
};

// 活动历史API
export const activityAPI = {
  // 记录活动
  logActivity: (data: {
    action: string;
    target?: string;
    targetType?: 'song' | 'score' | 'knowledge' | 'system';
    targetId?: string;
    metadata?: any;
  }) =>
    request('/activities', {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  // 获取活动历史
  getActivities: (params?: { page?: number; limit?: number; type?: string }) => {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.type) queryParams.append('type', params.type);
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';
    return request(`/activities${query}`);
  },

  // 获取最近活动
  getRecentActivities: () =>
    request('/activities/recent')
};



// 知识图谱API
export const knowledgeGraphAPI = {
  // 获取知识图谱
  getGraph: () => request('/knowledge-graph'),

  // 添加节点（需要研究员或管理员权限）
  addNode: (data: { name: string; type: string; description?: string; color?: string; val?: number }) =>
    request('/knowledge-graph/nodes', {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  // 添加关系（需要研究员或管理员权限）
  addLink: (data: { source: string; target: string; type?: string; description?: string }) =>
    request('/knowledge-graph/links', {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  // 删除节点（需要研究员或管理员权限）
  deleteNode: (nodeId: string) =>
    request(`/knowledge-graph/nodes/${nodeId}`, { method: 'DELETE' }),

  // 删除关系（需要研究员或管理员权限）
  deleteLink: (source: string, target: string) =>
    request('/knowledge-graph/links', {
      method: 'DELETE',
      body: JSON.stringify({ source, target })
    })
};



export default {
  auth: authAPI,
  application: applicationAPI,
  learningTime: learningTimeAPI,
  score: scoreAPI,
  song: songAPI,
  collection: collectionAPI,
  activity: activityAPI,
  knowledgeGraph: knowledgeGraphAPI
};
