import React, { useState } from 'react';
import { X, Lock, User, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuthStore } from '../../stores/useAuthStore';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMode?: 'login' | 'register';
  lang?: 'zh' | 'en';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  lang = 'zh'
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    account: '',
    password: ''
  });

  const { login, isLoading, error, clearError } = useAuthStore();

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    // 使用账号进行登录
    const success = await login(formData.account, formData.password);

    if (success) {
      onClose();
      setFormData({ account: '', password: '' });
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
        maxWidth: '450px',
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
            南
          </div>
          <h2 style={{
            color: '#FFD700',
            margin: 0,
            fontSize: '24px',
            letterSpacing: '2px'
          }}>
            {lang === 'zh' ? '欢迎回来' : 'Welcome Back'}
          </h2>
          <p style={{
            color: 'rgba(255,215,0,0.8)',
            margin: '10px 0 0 0',
            fontSize: '14px'
          }}>
            {lang === 'zh' ? '登录您的南音传承平台账号' : 'Log in to your Nanyin Heritage Platform account'}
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
            <div style={{
              display: 'flex',
              alignItems: 'center',
              border: '2px solid #ddd',
              borderRadius: '10px',
              padding: '12px 15px',
              backgroundColor: '#fff',
              transition: 'all 0.3s'
            }}>
              <User size={20} color="#B71C1C" />
              <input
                type="text"
                value={formData.account}
                onChange={(e) => setFormData({ ...formData, account: e.target.value })}
                placeholder={lang === 'zh' ? '请输入账号' : 'Please enter account'}
                required
                style={{
                  flex: 1,
                  border: 'none',
                  outline: 'none',
                  marginLeft: '10px',
                  fontSize: '15px',
                  backgroundColor: 'transparent'
                }}
              />
            </div>
          </div>

          {/* 密码 */}
          <div style={{ marginBottom: '25px' }}>
            <label style={{
              display: 'block',
              color: '#333',
              fontSize: '14px',
              marginBottom: '8px',
              fontWeight: 'bold'
            }}>
              {lang === 'zh' ? '密码' : 'Password'}
            </label>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              border: '2px solid #ddd',
              borderRadius: '10px',
              padding: '12px 15px',
              backgroundColor: '#fff',
              transition: 'all 0.3s'
            }}>
              <Lock size={20} color="#B71C1C" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder={lang === 'zh' ? '请输入密码' : 'Please enter password'}
                required
                style={{
                  flex: 1,
                  border: 'none',
                  outline: 'none',
                  marginLeft: '10px',
                  fontSize: '15px',
                  backgroundColor: 'transparent'
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '5px'
                }}
              >
                {showPassword ? (
                  <EyeOff size={20} color="#888" />
                ) : (
                  <Eye size={20} color="#888" />
                )}
              </button>
            </div>
          </div>

          {/* 说明文字 */}
          <div style={{
            backgroundColor: 'rgba(33,150,243,0.1)',
            color: '#1976D2',
            padding: '12px',
            borderRadius: '8px',
            marginBottom: '20px',
            fontSize: '14px',
            textAlign: 'center'
          }}>
            {lang === 'zh' ? '只有研究员和管理员可以登录' : 'Only researchers and administrators can log in'}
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

          {/* 提交按钮 */}
          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: '100%',
              padding: '15px',
              backgroundColor: '#B71C1C',
              color: '#FFD700',
              border: 'none',
              borderRadius: '10px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              opacity: isLoading ? 0.7 : 1,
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
                {lang === 'zh' ? '处理中...' : 'Processing...'}
              </>
            ) : (
              lang === 'zh' ? '登录' : 'Login'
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
              style={{
                background: 'none',
                border: '1px solid #ddd',
                color: '#666',
                padding: '8px 20px',
                borderRadius: '8px',
                cursor: 'pointer',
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
              {lang === 'zh' ? '退出' : 'Exit'}
            </button>
          </div>
        </form>

        {/* 登录按钮 */}
        <button
          type="submit"
          disabled={isLoading}
          style={{
            width: '100%',
            padding: '12px',
            backgroundColor: '#B71C1C',
            color: '#FFD700',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            transition: 'all 0.3s'
          }}
          onMouseEnter={(e) => {
            if (!isLoading) {
              e.currentTarget.style.backgroundColor = '#C62828';
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#B71C1C';
          }}
        >
          {isLoading ? (lang === 'zh' ? '登录中...' : 'Logging in...') : (lang === 'zh' ? '登录' : 'Login')}
        </button>
      </div>
    </div>
  );
};

export default AuthModal;