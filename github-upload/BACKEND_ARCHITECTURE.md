# 南音平台后端架构设计

## 1. 技术栈

- **后端服务**: Supabase (PostgreSQL + Auth + Storage)
- **前端集成**: @supabase/supabase-js
- **部署**: Supabase Cloud

## 2. 数据库结构

### 2.1 users 表
| 字段名 | 数据类型 | 描述 |
|-------|---------|------|
| id | uuid | 用户ID (主键) |
| email | text | 邮箱地址 |
| phone | text | 电话号码 |
| password_hash | text | 密码哈希 |
| username | text | 用户名 |
| role | text | 用户角色 (guest, user, researcher, admin) |
| created_at | timestamp | 创建时间 |
| updated_at | timestamp | 更新时间 |

### 2.2 user_profiles 表
| 字段名 | 数据类型 | 描述 |
|-------|---------|------|
| id | uuid | 配置文件ID (主键) |
| user_id | uuid | 用户ID (外键) |
| avatar | text | 头像URL |
| join_date | date | 加入日期 |
| level | text | 用户等级 |
| learning_time | integer | 学习时长(小时) |
| collected_songs | integer | 收藏曲目数 |
| mastered_scores | integer | 掌握乐谱数 |
| created_at | timestamp | 创建时间 |
| updated_at | timestamp | 更新时间 |

### 2.3 nanyin_songs 表
| 字段名 | 数据类型 | 描述 |
|-------|---------|------|
| id | uuid | 歌曲ID (主键) |
| title | text | 歌曲标题 |
| artist | text | 艺术家 |
| duration | text | 时长 |
| description | text | 描述 |
| audio_url | text | 音频URL |
| cover_url | text | 封面URL |
| created_at | timestamp | 创建时间 |
| updated_at | timestamp | 更新时间 |

### 2.4 nanyin_scores 表
| 字段名 | 数据类型 | 描述 |
|-------|---------|------|
| id | uuid | 乐谱ID (主键) |
| title | text | 乐谱标题 |
| content | text | 乐谱内容 |
| difficulty | text | 难度等级 |
| description | text | 描述 |
| created_at | timestamp | 创建时间 |
| updated_at | timestamp | 更新时间 |

### 2.5 user_activities 表
| 字段名 | 数据类型 | 描述 |
|-------|---------|------|
| id | uuid | 活动ID (主键) |
| user_id | uuid | 用户ID (外键) |
| action | text | 活动类型 |
| target | text | 活动目标 |
| created_at | timestamp | 创建时间 |

### 2.6 user_achievements 表
| 字段名 | 数据类型 | 描述 |
|-------|---------|------|
| id | uuid | 成就ID (主键) |
| user_id | uuid | 用户ID (外键) |
| name | text | 成就名称 |
| description | text | 成就描述 |
| icon | text | 成就图标 |
| unlocked_at | timestamp | 解锁时间 |

### 2.7 user_learning_plans 表
| 字段名 | 数据类型 | 描述 |
|-------|---------|------|
| id | uuid | 计划ID (主键) |
| user_id | uuid | 用户ID (外键) |
| title | text | 计划标题 |
| progress | integer | 进度百分比 |
| target_date | date | 目标日期 |
| completed | boolean | 是否完成 |
| created_at | timestamp | 创建时间 |
| updated_at | timestamp | 更新时间 |

### 2.8 knowledge_nodes 表
| 字段名 | 数据类型 | 描述 |
|-------|---------|------|
| id | uuid | 节点ID (主键) |
| name | text | 节点名称 |
| type | text | 节点类型 |
| description | text | 节点描述 |
| created_at | timestamp | 创建时间 |

### 2.9 knowledge_edges 表
| 字段名 | 数据类型 | 描述 |
|-------|---------|------|
| id | uuid | 边ID (主键) |
| source_id | uuid | 源节点ID (外键) |
| target_id | uuid | 目标节点ID (外键) |
| relationship | text | 关系类型 |
| created_at | timestamp | 创建时间 |

## 3. API接口设计

### 3.1 认证相关

#### 3.1.1 登录
- **URL**: /auth/login
- **方法**: POST
- **参数**:
  - identifier: string (邮箱或电话号码)
  - password: string (密码)
- **返回**:
  - user: User对象
  - token: string (JWT令牌)

#### 3.1.2 注册
- **URL**: /auth/register
- **方法**: POST
- **参数**:
  - identifier: string (邮箱或电话号码)
  - password: string (密码)
  - username: string (用户名)
  - code: string (验证码，仅电话注册)
- **返回**:
  - user: User对象
  - token: string (JWT令牌)

#### 3.1.3 发送验证码
- **URL**: /auth/send-code
- **方法**: POST
- **参数**:
  - phone: string (电话号码)
- **返回**:
  - success: boolean
  - message: string

#### 3.1.4 登出
- **URL**: /auth/logout
- **方法**: POST
- **返回**:
  - success: boolean

### 3.2 用户相关

#### 3.2.1 获取用户信息
- **URL**: /users/me
- **方法**: GET
- **返回**:
  - user: User对象
  - profile: UserProfile对象

#### 3.2.2 更新用户信息
- **URL**: /users/me
- **方法**: PUT
- **参数**:
  - username: string (可选)
  - avatar: string (可选)
- **返回**:
  - user: User对象

### 3.3 南音曲库相关

#### 3.3.1 获取歌曲列表
- **URL**: /songs
- **方法**: GET
- **参数**:
  - page: integer (可选)
  - limit: integer (可选)
- **返回**:
  - songs: Song对象数组
  - total: integer

#### 3.3.2 获取歌曲详情
- **URL**: /songs/:id
- **方法**: GET
- **返回**:
  - song: Song对象

### 3.4 乐谱相关

#### 3.4.1 获取乐谱列表
- **URL**: /scores
- **方法**: GET
- **参数**:
  - page: integer (可选)
  - limit: integer (可选)
- **返回**:
  - scores: Score对象数组
  - total: integer

#### 3.4.2 获取乐谱详情
- **URL**: /scores/:id
- **方法**: GET
- **返回**:
  - score: Score对象

### 3.5 知识图谱相关

#### 3.5.1 获取知识节点
- **URL**: /knowledge/nodes
- **方法**: GET
- **返回**:
  - nodes: Node对象数组

#### 3.5.2 获取知识边
- **URL**: /knowledge/edges
- **方法**: GET
- **返回**:
  - edges: Edge对象数组

### 3.6 用户活动相关

#### 3.6.1 获取用户活动
- **URL**: /users/me/activities
- **方法**: GET
- **参数**:
  - limit: integer (可选)
- **返回**:
  - activities: Activity对象数组

#### 3.6.2 记录用户活动
- **URL**: /users/me/activities
- **方法**: POST
- **参数**:
  - action: string
  - target: string
- **返回**:
  - activity: Activity对象

### 3.7 成就系统相关

#### 3.7.1 获取用户成就
- **URL**: /users/me/achievements
- **方法**: GET
- **返回**:
  - achievements: Achievement对象数组

### 3.8 学习计划相关

#### 3.8.1 获取用户学习计划
- **URL**: /users/me/plans
- **方法**: GET
- **返回**:
  - plans: LearningPlan对象数组

#### 3.8.2 创建学习计划
- **URL**: /users/me/plans
- **方法**: POST
- **参数**:
  - title: string
  - target_date: date
- **返回**:
  - plan: LearningPlan对象

#### 3.8.3 更新学习计划
- **URL**: /users/me/plans/:id
- **方法**: PUT
- **参数**:
  - progress: integer
  - completed: boolean (可选)
- **返回**:
  - plan: LearningPlan对象

## 4. 前端集成

### 4.1 Supabase初始化

```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

### 4.2 认证集成

```typescript
// 登录
export const login = async (identifier: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: identifier.includes('@') ? identifier : '',
    phone: identifier.includes('@') ? '' : identifier,
    password
  });
  
  if (error) throw error;
  return data;
};

// 注册
export const register = async (identifier: string, password: string, username: string) => {
  const { data, error } = await supabase.auth.signUp({
    email: identifier.includes('@') ? identifier : '',
    phone: identifier.includes('@') ? '' : identifier,
    password,
    options: {
      data: { username }
    }
  });
  
  if (error) throw error;
  return data;
};

// 发送验证码
export const sendVerificationCode = async (phone: string) => {
  const { error } = await supabase.auth.signInWithOtp({
    phone,
    options: {
      shouldCreateUser: false
    }
  });
  
  if (error) throw error;
  return true;
};
```

## 5. 部署计划

1. **创建Supabase项目**
2. **设置环境变量**
3. **执行数据库迁移**
4. **部署前端应用**
5. **测试所有功能**

## 6. 安全性考虑

1. **密码加密**: 使用Supabase Auth的内置密码加密
2. **JWT验证**: 使用Supabase生成的JWT令牌进行API认证
3. **HTTPS**: 确保所有请求使用HTTPS
4. **CORS配置**: 正确配置CORS策略
5. **输入验证**: 前端和后端都进行输入验证
6. **速率限制**: 对敏感API进行速率限制
7. **日志记录**: 记录关键操作和错误

## 7. 性能优化

1. **数据库索引**: 为常用查询字段创建索引
2. **缓存策略**: 对静态数据使用缓存
3. **分页查询**: 实现分页以减少数据传输
4. **批量操作**: 对多个操作使用批量API
5. **图片优化**: 优化图片大小和格式
6. **代码分割**: 前端代码分割以减少初始加载时间

## 8. 监控和维护

1. **错误监控**: 集成错误监控服务
2. **性能监控**: 监控API响应时间
3. **日志管理**: 集中管理日志
4. **定期备份**: 定期备份数据库
5. **更新策略**: 制定版本更新策略

## 9. 扩展性考虑

1. **模块化设计**: 采用模块化设计以便于扩展
2. **微服务架构**: 考虑未来拆分为微服务
3. **API版本控制**: 实现API版本控制
4. **多语言支持**: 设计支持多语言的架构
5. **国际化**: 考虑国际化和本地化需求

## 10. 开发计划

1. **阶段1**: 搭建基础架构和数据库
2. **阶段2**: 实现认证系统
3. **阶段3**: 实现核心功能
4. **阶段4**: 集成AI功能
5. **阶段5**: 测试和优化
6. **阶段6**: 部署和上线
