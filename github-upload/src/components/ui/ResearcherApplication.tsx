import React, { useState } from 'react';
import { useAuthStore } from '../../stores/useAuthStore';
import { X, File, Send, Loader2, CheckCircle } from 'lucide-react';

interface ResearcherApplicationProps {
  isOpen: boolean;
  onClose: () => void;
  lang?: 'zh' | 'en';
}

export const ResearcherApplication: React.FC<ResearcherApplicationProps> = ({
  isOpen,
  onClose,
  lang = 'zh'
}) => {
  const [message, setMessage] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const { applyForResearcher, isLoading, error, clearError } = useAuthStore();
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setSuccess(false);

    if (!message.trim()) {
      alert(lang === 'zh' ? '请填写申请理由' : 'Please fill in the application reason');
      return;
    }

    if (!account.trim()) {
      alert(lang === 'zh' ? '请输入账号' : 'Please enter account');
      return;
    }

    if (!password.trim()) {
      alert(lang === 'zh' ? '请输入密码' : 'Please enter password');
      return;
    }

    const success = await applyForResearcher(message, file || undefined, account, password);
    if (success) {
      setSuccess(true);
      setMessage('');
      setFile(null);
      setAccount('');
      setPassword('');
      // 3秒后关闭
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 3000);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.7)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      backdropFilter: 'blur(5px)'
    }}>
      <div style={{
        backgroundColor: '#F5F2E8',
        borderRadius: '16px',
        width: '90%',
        maxWidth: '500px',
        maxHeight: '90vh',
        overflow: 'auto',
        position: 'relative',
        border: '3px solid #B71C1C',
        boxShadow: '0 20px 60px rgba(0,0,0,0.5)'
      }}>
        {/* 关闭按钮 */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '15px',
            right: '15px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '5px',
            borderRadius: '50%',
            transition: 'all 0.3s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(183,28,28,0.1)'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          <X size={24} color="#B71C1C" />
        </button>

        {/* 头部 */}
        <div style={{
          backgroundColor: '#B71C1C',
          padding: '30px',
          textAlign: 'center',
          borderBottom: '2px solid #FFD700'
        }}>
          <div style={{
            width: '70px',
            height: '70px',
            borderRadius: '50%',
            backgroundColor: '#FFD700',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 15px',
            fontSize: '32px'
          }}>
            研
          </div>
          <h2 style={{
            color: '#FFD700',
            margin: 0,
            fontSize: '24px',
            letterSpacing: '2px'
          }}>
            {lang === 'zh' ? '研究员认证' : 'Researcher Certification'}
          </h2>
          <p style={{
            color: 'rgba(255,215,0,0.8)',
            margin: '10px 0 0 0',
            fontSize: '14px'
          }}>
            {lang === 'zh' ? '申请成为南音文化研究者' : 'Apply to become a Nanyin culture researcher'}
          </p>
        </div>

        {/* 表单 */}
        <form onSubmit={handleSubmit} style={{ padding: '30px' }}>
          {/* 账号输入 */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              color: '#333',
              fontSize: '14px',
              marginBottom: '8px',
              fontWeight: 'bold'
            }}>
              {lang === 'zh' ? '账号' : 'Account'}
            </label>
            <input
              type="text"
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              placeholder={lang === 'zh' ? '请输入您要注册的账号' : 'Please enter the account you want to register'}
              required
              style={{
                width: '100%',
                padding: '12px 15px',
                border: '2px solid #ddd',
                borderRadius: '10px',
                fontSize: '15px',
                backgroundColor: '#fff'
              }}
            />
          </div>

          {/* 密码输入 */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              color: '#333',
              fontSize: '14px',
              marginBottom: '8px',
              fontWeight: 'bold'
            }}>
              {lang === 'zh' ? '密码' : 'Password'}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={lang === 'zh' ? '请输入您要设置的密码' : 'Please enter the password you want to set'}
              required
              style={{
                width: '100%',
                padding: '12px 15px',
                border: '2px solid #ddd',
                borderRadius: '10px',
                fontSize: '15px',
                backgroundColor: '#fff'
              }}
            />
          </div>

          {/* 申请理由 */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              color: '#333',
              fontSize: '14px',
              marginBottom: '8px',
              fontWeight: 'bold'
            }}>
              {lang === 'zh' ? '申请理由' : 'Application Reason'}
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={lang === 'zh' ? '请详细说明您的研究背景、专业领域和申请理由...' : 'Please detail your research background, professional field, and application reasons...'}
              required
              style={{
                width: '100%',
                height: '150px',
                padding: '15px',
                border: '2px solid #ddd',
                borderRadius: '10px',
                fontSize: '15px',
                resize: 'vertical',
                backgroundColor: '#fff',
                fontFamily: 'inherit'
              }}
            />
          </div>

          {/* 附件上传 */}
          <div style={{ marginBottom: '25px' }}>
            <label style={{
              display: 'block',
              color: '#333',
              fontSize: '14px',
              marginBottom: '8px',
              fontWeight: 'bold'
            }}>
              {lang === 'zh' ? '相关证明材料（可选）' : 'Relevant Certificates (Optional)'}
            </label>
            <div style={{
              border: '2px dashed #ddd',
              borderRadius: '10px',
              padding: '20px',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all 0.3s',
              backgroundColor: '#f9f9f9'
            }}
              onClick={() => document.getElementById('file-input')?.click()}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#B71C1C';
                e.currentTarget.style.backgroundColor = 'rgba(183,28,28,0.05)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#ddd';
                e.currentTarget.style.backgroundColor = '#f9f9f9';
              }}>
              <input
                id="file-input"
                type="file"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
              <File size={48} color="#B71C1C" />
              <p style={{ margin: '10px 0 0 0', color: '#666', fontSize: '14px' }}>
                {file ? (
                  lang === 'zh' ? `已选择文件: ${file.name}` : `Selected file: ${file.name}`
                ) : (
                  lang === 'zh' ? '点击上传证明材料' : 'Click to upload certificates'
                )}
              </p>
            </div>
          </div>

          {/* 错误提示 */}
          {error && (
            <div style={{
              backgroundColor: 'rgba(183,28,28,0.1)',
              color: '#B71C1C',
              padding: '12px',
              borderRadius: '8px',
              marginBottom: '20px',
              fontSize: '14px',
              textAlign: 'center'
            }}>
              {error}
            </div>
          )}

          {/* 成功提示 */}
          {success && (
            <div style={{
              backgroundColor: 'rgba(76,175,80,0.1)',
              color: '#4CAF50',
              padding: '12px',
              borderRadius: '8px',
              marginBottom: '20px',
              fontSize: '14px',
              textAlign: 'center',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px'
            }}>
              <CheckCircle size={20} />
              {lang === 'zh' ? '申请提交成功，我们将尽快审核！' : 'Application submitted successfully, we will review it soon!'}
            </div>
          )}

          {/* 提交按钮 */}
          <button
            type="submit"
            disabled={isLoading || success}
            style={{
              width: '100%',
              padding: '15px',
              backgroundColor: '#B71C1C',
              color: '#FFD700',
              border: 'none',
              borderRadius: '10px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: isLoading || success ? 'not-allowed' : 'pointer',
              opacity: isLoading || success ? 0.7 : 1,
              transition: 'all 0.3s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px'
            }}
          >
            {isLoading ? (
              <>
                <Loader2 size={20} style={{ transform: 'rotate(0deg)', transition: 'transform 1s linear' }} />
                {lang === 'zh' ? '提交中...' : 'Submitting...'}
              </>
            ) : success ? (
              <>
                <CheckCircle size={20} />
                {lang === 'zh' ? '已提交' : 'Submitted'}
              </>
            ) : (
              <>
                <Send size={20} />
                {lang === 'zh' ? '提交申请' : 'Submit Application'}
              </>
            )}
          </button>

          {/* 退出按钮 */}
          <div style={{
            textAlign: 'center',
            marginTop: '20px'
          }}>
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              style={{
                background: 'none',
                border: '1px solid #ddd',
                color: '#666',
                padding: '8px 20px',
                borderRadius: '8px',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                fontSize: '14px',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#B71C1C';
                e.currentTarget.style.color = '#B71C1C';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#ddd';
                e.currentTarget.style.color = '#666';
              }}
            >
              {lang === 'zh' ? '取消' : 'Cancel'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResearcherApplication;