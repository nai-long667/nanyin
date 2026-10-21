import React, { useEffect, useState } from 'react';
import { X, AlertCircle, CheckCircle, Info } from 'lucide-react';

export type ToastType = 'error' | 'success' | 'info' | 'warning';

interface ErrorToastProps {
  message: string;
  type?: ToastType;
  duration?: number;
  onClose?: () => void;
  visible: boolean;
}

/**
 * 错误提示 Toast 组件
 * 用于显示操作成功/失败的提示信息
 */
export const ErrorToast: React.FC<ErrorToastProps> = ({
  message,
  type = 'error',
  duration = 3000,
  onClose,
  visible
}) => {
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    if (!visible) return;

    // 使用 setTimeout 避免在 useEffect 直接调用 setState
    const timer = setTimeout(() => {
      setProgress(100);
      const startTime = Date.now();
      
      const interval = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
        setProgress(remaining);

        if (remaining <= 0) {
          clearInterval(interval);
          onClose?.();
        }
      }, 16);

      return () => clearInterval(interval);
    }, 0);

    return () => clearTimeout(timer);
  }, [visible, duration, onClose]);

  if (!visible) return null;

  const config = {
    error: {
      bgColor: '#FEE2E2',
      borderColor: '#EF4444',
      iconColor: '#DC2626',
      Icon: AlertCircle
    },
    success: {
      bgColor: '#D1FAE5',
      borderColor: '#10B981',
      iconColor: '#059669',
      Icon: CheckCircle
    },
    info: {
      bgColor: '#DBEAFE',
      borderColor: '#3B82F6',
      iconColor: '#2563EB',
      Icon: Info
    },
    warning: {
      bgColor: '#FEF3C7',
      borderColor: '#F59E0B',
      iconColor: '#D97706',
      Icon: AlertCircle
    }
  };

  const { bgColor, borderColor, iconColor, Icon } = config[type];

  return (
    <div
      style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        zIndex: 9999,
        animation: 'slideIn 0.3s ease-out',
        maxWidth: '400px',
        minWidth: '300px'
      }}
    >
      <div
        style={{
          backgroundColor: bgColor,
          border: `1px solid ${borderColor}`,
          borderRadius: '12px',
          padding: '16px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '12px'
        }}
      >
        <Icon size={20} color={iconColor} style={{ flexShrink: 0, marginTop: '2px' }} />
        
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{
            margin: 0,
            color: '#374151',
            fontSize: '14px',
            lineHeight: '1.5',
            wordBreak: 'break-word'
          }}>
            {message}
          </p>
        </div>

        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            padding: '4px',
            cursor: 'pointer',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            transition: 'background-color 0.2s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.05)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
          }}
        >
          <X size={16} color="#6B7280" />
        </button>
      </div>

      {/* 进度条 */}
      <div
        style={{
          height: '3px',
          backgroundColor: borderColor,
          borderRadius: '0 0 12px 12px',
          width: `${progress}%`,
          transition: 'width 0.1s linear',
          marginTop: '-1px',
          marginLeft: '1px',
          marginRight: '1px'
        }}
      />

      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};

export default ErrorToast;
