-- 南音平台数据库初始迁移脚本
-- 在 Supabase SQL 编辑器中执行

-- 1. 用户配置文件表
CREATE TABLE IF NOT EXISTS user_profiles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    avatar TEXT,
    join_date DATE DEFAULT CURRENT_DATE,
    level TEXT DEFAULT '初学者',
    learning_time INTEGER DEFAULT 0,
    collected_songs INTEGER DEFAULT 0,
    mastered_scores INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

-- 2. 用户活动记录表
CREATE TABLE IF NOT EXISTS user_activities (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    action TEXT NOT NULL,
    target TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. 用户成就表
CREATE TABLE IF NOT EXISTS user_achievements (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    icon TEXT DEFAULT 'award',
    unlocked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, name)
);

-- 4. 用户学习计划表
CREATE TABLE IF NOT EXISTS user_learning_plans (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
    target_date DATE,
    completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. 用户收藏表
CREATE TABLE IF NOT EXISTS user_collections (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    item_type TEXT NOT NULL CHECK (item_type IN ('song', 'score', 'node')),
    item_id TEXT NOT NULL,
    title TEXT NOT NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, item_type, item_id)
);

-- 6. 南音曲目表
CREATE TABLE IF NOT EXISTS nanyin_songs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    artist TEXT NOT NULL,
    duration TEXT NOT NULL,
    description TEXT,
    audio_url TEXT,
    cover_url TEXT,
    instrument TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. 南音乐谱表
CREATE TABLE IF NOT EXISTS nanyin_scores (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT,
    difficulty TEXT DEFAULT 'beginner' CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. 知识节点表
CREATE TABLE IF NOT EXISTS knowledge_nodes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 9. 知识关系表
CREATE TABLE IF NOT EXISTS knowledge_edges (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    source_id UUID REFERENCES knowledge_nodes(id) ON DELETE CASCADE,
    target_id UUID REFERENCES knowledge_nodes(id) ON DELETE CASCADE,
    relationship TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX idx_user_activities_user_id ON user_activities(user_id);
CREATE INDEX idx_user_activities_created_at ON user_activities(created_at DESC);
CREATE INDEX idx_user_achievements_user_id ON user_achievements(user_id);
CREATE INDEX idx_user_learning_plans_user_id ON user_learning_plans(user_id);
CREATE INDEX idx_user_collections_user_id ON user_collections(user_id);
CREATE INDEX idx_knowledge_edges_source ON knowledge_edges(source_id);
CREATE INDEX idx_knowledge_edges_target ON knowledge_edges(target_id);

-- 启用 Row Level Security (RLS)
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_learning_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE nanyin_songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE nanyin_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_edges ENABLE ROW LEVEL SECURITY;

-- 创建 RLS 策略
-- 用户只能查看和修改自己的数据
CREATE POLICY "Users can view own profile" ON user_profiles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile" ON user_profiles
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile" ON user_profiles
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own activities" ON user_activities
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own activities" ON user_activities
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own achievements" ON user_achievements
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can view own learning plans" ON user_learning_plans
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own learning plans" ON user_learning_plans
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own collections" ON user_collections
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own collections" ON user_collections
    FOR ALL USING (auth.uid() = user_id);

-- 公开数据所有人可查看
CREATE POLICY "Anyone can view songs" ON nanyin_songs
    FOR SELECT USING (true);

CREATE POLICY "Anyone can view scores" ON nanyin_scores
    FOR SELECT USING (true);

CREATE POLICY "Anyone can view knowledge nodes" ON knowledge_nodes
    FOR SELECT USING (true);

CREATE POLICY "Anyone can view knowledge edges" ON knowledge_edges
    FOR SELECT USING (true);

-- 插入示例数据
INSERT INTO nanyin_songs (title, artist, duration, description, instrument) VALUES
('《走马》', '蔡雅艺', '05:20', '南音传统曲目，描写马儿奔腾的场景', '琵琶'),
('《梅花操》', '王大浩', '08:15', '以南音独特韵味表现梅花傲雪精神', '洞箫'),
('《百鸟归巢》', '泉州南音团', '12:00', '描绘百鸟归巢的热闹场面', '合奏'),
('《四时景》', '陈美娥', '06:45', '表现春夏秋冬四季变化', '古筝'),
('《阳关三叠》', '王心心', '09:30', '根据王维《送元二使安西》改编', '三弦'),
('《大八板》', '泉州南音乐团', '07:20', '南音传统套曲之一', '合奏');

INSERT INTO nanyin_scores (title, content, difficulty, description) VALUES
('《走马》工乂谱', '工工六工六 工工六工六...', 'intermediate', '走马传统工乂谱'),
('《梅花操》工乂谱', '乂乂工工六 乂乂工工六...', 'advanced', '梅花操完整工乂谱'),
('南音基础入门', '工六乂一上尺...', 'beginner', '南音基础工乂谱符号');

INSERT INTO knowledge_nodes (name, type, description) VALUES
('琵琶', 'instrument', '南音主要乐器，四弦弹拨乐器'),
('洞箫', 'instrument', '南音主要乐器，十目九节'),
('三弦', 'instrument', '南音主要乐器，三根弦'),
('拍板', 'instrument', '南音指挥乐器，五片木板'),
('工乂谱', 'notation', '南音独特的记谱方式'),
('泉州南音', 'heritage', '联合国教科文组织人类非物质文化遗产'),
('御前清客', 'history', '康熙皇帝御赐称号');

INSERT INTO knowledge_edges (source_id, target_id, relationship) 
SELECT 
    (SELECT id FROM knowledge_nodes WHERE name = '泉州南音'),
    (SELECT id FROM knowledge_nodes WHERE name = '御前清客'),
    'has_title';

INSERT INTO knowledge_edges (source_id, target_id, relationship) 
SELECT 
    (SELECT id FROM knowledge_nodes WHERE name = '泉州南音'),
    (SELECT id FROM knowledge_nodes WHERE name = '工乂谱'),
    'uses_notation';

-- 创建触发器函数：自动更新 updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 创建触发器
CREATE TRIGGER update_user_profiles_updated_at 
    BEFORE UPDATE ON user_profiles 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_learning_plans_updated_at 
    BEFORE UPDATE ON user_learning_plans 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_nanyin_songs_updated_at 
    BEFORE UPDATE ON nanyin_songs 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_nanyin_scores_updated_at 
    BEFORE UPDATE ON nanyin_scores 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
