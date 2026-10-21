const express = require('express');
const router = express.Router();

// 导入模型
const Score = require('../models/Score');
const Song = require('../models/Song');
const KnowledgeGraph = require('../models/KnowledgeGraph');

/**
 * 生成动态Sitemap XML
 * 包含所有工乂谱、曲库和知识图谱节点
 */
router.get('/sitemap.xml', async (req, res) => {
  try {
    // 基础URL
    const baseUrl = process.env.BASE_URL || 'https://nanyin-platform.com';
    const today = new Date().toISOString().split('T')[0];
    
    // 获取所有工乂谱
    const scores = await Score.find({}, '_id title');
    
    // 获取所有曲库
    const songs = await Song.find({}, '_id title');
    
    // 获取所有知识图谱节点
    const graphNodes = await KnowledgeGraph.find({}, '_id name_cn entity_type');
    
    // 生成XML
    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <!-- 主页 -->
  <url>
    <loc>${baseUrl}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  
  <!-- 知识图谱页面 -->
  <url>
    <loc>${baseUrl}/graph</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  
  <!-- 南音曲库页面 -->
  <url>
    <loc>${baseUrl}/library</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  
  <!-- 工乂谱展示页面 -->
  <url>
    <loc>${baseUrl}/score</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  
  <!-- 个人中心页面 -->
  <url>
    <loc>${baseUrl}/user</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>
`;
    
    // 添加工乂谱
    scores.forEach(score => {
      const slug = score.title.replace(/\s+/g, '-').toLowerCase();
      xml += `  <!-- 工乂谱: ${score.title} -->
  <url>
    <loc>${baseUrl}/score/${score._id}-${slug}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>
`;
    });
    
    // 添加曲库
    songs.forEach(song => {
      const slug = song.title.replace(/\s+/g, '-').toLowerCase();
      xml += `  <!-- 曲库: ${song.title} -->
  <url>
    <loc>${baseUrl}/library/${song._id}-${slug}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>
`;
    });
    
    // 添加知识图谱节点
    graphNodes.forEach(node => {
      const slug = node.name_cn.replace(/\s+/g, '-').toLowerCase();
      xml += `  <!-- 知识图谱节点: ${node.name_cn} -->
  <url>
    <loc>${baseUrl}/graph/node/${node._id}-${slug}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
`;
    });
    
    xml += `</urlset>`;
    
    // 设置响应头
    res.set('Content-Type', 'application/xml');
    res.send(xml);
    
  } catch (error) {
    console.error('生成Sitemap失败:', error);
    res.status(500).json({ message: '生成Sitemap失败' });
  }
});

module.exports = router;
