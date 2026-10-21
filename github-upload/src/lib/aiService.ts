// AI 服务 - 使用服务端代理保护 API 密钥
const API_PROXY_URL = import.meta.env.VITE_API_PROXY_URL || '/api/proxy';
const DEEPSEEK_API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY;

/**
 * 获取 AI 响应（使用服务端代理或直接调用）
 * @param prompt 用户输入的问题
 * @param context 上下文信息
 * @returns AI 生成的回答
 */
export async function getAIResponse(prompt: string, context: string = '') {
  try {
    // 如果有本地 API 密钥，直接调用 DeepSeek API
    if (DEEPSEEK_API_KEY) {
      const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';
      const DEEPSEEK_MODEL = 'deepseek-chat';

      const requestData = {
        model: DEEPSEEK_MODEL,
        messages: [
          {
            role: 'system',
            content: `你是一个专业的泉州南音文化传承人，精通南音历史、乐谱、演奏技巧。请用中文回答关于南音的问题，保持专业、友好的语气。

背景信息：
${context}

回答要符合泉州南音的文化特点，提供准确的历史和艺术信息。

重要提示：回复开头不要使用"您！"、"您，"、"你！"或"你，"，直接开始内容，保持自然友好的语气。`
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 1000
      };

      const response = await fetch(DEEPSEEK_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
        },
        body: JSON.stringify(requestData)
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('DeepSeek API Error:', errorText);
        throw new Error(`API 请求失败: ${response.status}`);
      }

      const data = await response.json();
      let content = data.choices[0].message.content;

      // 清理响应内容
      content = content.replace(/^\s*(您|你)[，！]\s*/, '');
      content = content.replace(/(.)\1{2,}/g, '$1');

      return content;
    }

    // 否则使用服务端代理
    const response = await fetch(API_PROXY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        context
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `请求失败: ${response.status}`);
    }

    const data = await response.json();
    return data.content;
  } catch (error) {
    console.error('AI Service Error:', error);

    // 如果是网络错误，可能是开发环境没有启动代理服务
    if (error instanceof TypeError && error.message.includes('fetch')) {
      return `🌐 网络连接失败

可能的原因：
1. 开发服务器未启动代理服务
2. 网络连接问题

在开发环境中，你可以：
1. 配置 Vite 代理（vite.config.ts 中已配置）
2. 或者直接在 .env 中配置 VITE_DEEPSEEK_API_KEY 进行本地测试

生产环境请确保已部署 API 代理服务。`;
    }

    // 处理API余额不足的情况，返回模拟响应
    if (error instanceof Error && error.message.includes('Insufficient Balance')) {
      // 模拟AI响应
      const mockResponses = [
        '南音，又称南曲、弦管，是中国福建省泉州地区的传统音乐，被誉为“中国音乐的活化石”。它起源于唐代，发展于宋元时期，是中国现存最古老的乐种之一。',
        '南音主要使用琵琶、洞箫、二弦、三弦等传统乐器演奏，其音乐风格典雅细腻，富有古典韵味。南音的演唱采用泉州方言，歌词多为古典诗词。',
        '南音的乐谱采用工乂谱，是一种独特的记谱方式，已有千年历史。2006年，南音被列入第一批国家级非物质文化遗产名录。',
        '学习南音需要掌握基本的乐理知识和演奏技巧，建议从简单的曲目开始练习，逐步掌握南音的精髓。',
        '南音不仅是一种音乐形式，更是闽南文化的重要组成部分，它承载着丰富的历史文化信息，是中华民族优秀传统文化的瑰宝。'
      ];
      const randomResponse = mockResponses[Math.floor(Math.random() * mockResponses.length)];
      return `🤖 模拟响应（API余额不足）

${randomResponse}`;
    }

    return `❌ 服务暂时不可用

${error instanceof Error ? error.message : '请稍后重试'}`;
  }
}

/**
 * 生成南音相关的推荐内容
 * @param interest 用户兴趣
 * @returns 推荐内容
 */
export async function generateNanyinRecommendations(interest: string) {
  const prompt = `基于用户对"${interest}"的兴趣，推荐3个泉州南音相关的内容，包括：
1. 推荐曲目（带简短介绍）
2. 相关历史知识
3. 学习建议

请用中文回答，保持专业、友好的语气。`;

  return getAIResponse(prompt);
}

/**
 * 检查 AI 服务是否可用
 * @returns 服务状态
 */
export async function checkAIService(): Promise<{ available: boolean; message: string }> {
  try {
    const response = await fetch(API_PROXY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: '你好',
        context: ''
      })
    });

    if (response.ok) {
      return { available: true, message: 'AI 服务正常运行' };
    } else {
      return { available: false, message: 'AI 服务暂时不可用' };
    }
  } catch {
    return { available: false, message: '无法连接到 AI 服务' };
  }
}
