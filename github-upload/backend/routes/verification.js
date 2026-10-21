const express = require('express');
const router = express.Router();
const VerificationCode = require('../models/VerificationCode');
const { strictLimiter } = require('../middleware/security');

// 腾讯云短信配置
const tencentcloud = require('tencentcloud-sdk-nodejs');
const SmsClient = tencentcloud.sms.v20210111.Client;

const secretId = process.env.TENCENTCLOUD_SECRET_ID || 'your-secret-id';
const secretKey = process.env.TENCENTCLOUD_SECRET_KEY || 'your-secret-key';
const smsSdkAppId = process.env.TENCENTCLOUD_SMS_APP_ID || 'your-sms-app-id';
const signName = process.env.TENCENTCLOUD_SMS_SIGN_NAME || '南音平台';
const templateId = process.env.TENCENTCLOUD_SMS_TEMPLATE_ID || 'your-template-id';

// 初始化腾讯云短信客户端
const client = new SmsClient({
  credential: {
    secretId,
    secretKey
  },
  region: 'ap-guangzhou',
  profile: {
    httpProfile: {
      endpoint: 'sms.tencentcloudapi.com'
    }
  }
});

// 发送短信函数
const sendSms = async (phone, code) => {
  try {
    // 模拟短信发送（生产环境使用真实API）
    console.log(`模拟发送短信到手机: ${phone}`);
    console.log(`验证码: ${code}`);
    
    // 生产环境使用以下代码
    /*
    const params = {
      SmsSdkAppId: smsSdkAppId,
      SignName: signName,
      TemplateId: templateId,
      PhoneNumberSet: [`+86${phone}`],
      TemplateParamSet: [code]
    };
    
    const result = await client.SendSms(params);
    return result;
    */
    
    return { success: true };
  } catch (error) {
    console.error('短信发送失败:', error);
    throw error;
  }
};

// 生成6位随机验证码
const generateCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// 发送验证码（使用严格速率限制）
router.post('/send', strictLimiter, async (req, res) => {
  try {
    const { phone, type = 'register' } = req.body;
    
    // 验证手机号格式
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      return res.status(400).json({ message: '手机号码格式不正确' });
    }
    
    // 检查是否已有未过期的验证码
    const existingCode = await VerificationCode.findOne({
      phone,
      type,
      isUsed: false,
      expiresAt: { $gt: new Date() }
    });
    
    if (existingCode) {
      // 如果验证码在1分钟内发送过，拒绝重复发送
      const timeDiff = Date.now() - existingCode.createdAt.getTime();
      if (timeDiff < 60000) {
        const remainingSeconds = Math.ceil((60000 - timeDiff) / 1000);
        return res.status(429).json({ 
          message: `请${remainingSeconds}秒后再试`,
          remainingSeconds 
        });
      }
    }
    
    // 生成新验证码
    const code = generateCode();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10分钟过期
    
    // 保存验证码到数据库
    await VerificationCode.create({
      phone,
      code,
      type,
      expiresAt
    });
    
    // 发送验证码
    try {
      const smsResult = await sendSms(phone, code);
      console.log(`========================================`);
      console.log(`发送验证码到手机: ${phone}`);
      console.log(`验证码: ${code}`);
      console.log(`类型: ${type}`);
      console.log(`短信发送结果:`, smsResult);
      console.log(`========================================`);
    } catch (smsError) {
      // 短信发送失败但不影响验证码生成，仍然返回成功
      console.warn('短信发送失败，但验证码已生成:', smsError.message);
    }
    
    // 开发环境返回验证码（生产环境请删除）
    const isDev = process.env.NODE_ENV !== 'production';
    
    res.json({
      message: '验证码已发送',
      ...(isDev && { code }) // 开发环境返回验证码
    });
  } catch (error) {
    console.error('发送验证码错误:', error);
    res.status(500).json({ message: '发送验证码失败', error: error.message });
  }
});

// 验证验证码
router.post('/verify', async (req, res) => {
  try {
    const { phone, code, type = 'register' } = req.body;
    
    if (!phone || !code) {
      return res.status(400).json({ message: '请提供手机号和验证码' });
    }
    
    // 查找验证码
    const verification = await VerificationCode.findOne({
      phone,
      code,
      type,
      isUsed: false,
      expiresAt: { $gt: new Date() }
    });
    
    if (!verification) {
      return res.status(400).json({ message: '验证码错误或已过期' });
    }
    
    // 标记验证码为已使用
    verification.isUsed = true;
    await verification.save();
    
    res.json({ message: '验证成功' });
  } catch (error) {
    console.error('验证验证码错误:', error);
    res.status(500).json({ message: '验证失败', error: error.message });
  }
});

module.exports = router;
