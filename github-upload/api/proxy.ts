// Vercel Serverless Function - API 代理
// 用于保护敏感 API 密钥，避免暴露在客户端

import type { VercelRequest, VercelResponse } from '@vercel/node';

const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';
const DEEPSEEK_MODEL = 'deepseek-chat';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // 设置 CORS 头
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { prompt, context = '' } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const apiKey = process.env.DEEPSEEK_API_KEY;
    
    if (!apiKey) {
      return res.status(500).json({ 
        error: 'API Key not configured',
        message: '服务器未配置 API Key，请联系管理员' 
      });
    }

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
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(requestData)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('DeepSeek API Error:', errorText);
      return res.status(response.status).json({ 
        error: 'API request failed',
        message: 'AI 服务暂时不可用，请稍后重试' 
      });
    }

    const data = await response.json();
    let content = data.choices[0].message.content;
    
    // 清理响应内容
    content = content.replace(/^\s*(您|你)[，！]\s*/, '');
    content = content.replace(/(.)\1{2,}/g, '$1');

    return res.status(200).json({ content });
  } catch (error) {
    console.error('Proxy Error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      message: '服务器内部错误，请稍后重试' 
    });
  }
}
