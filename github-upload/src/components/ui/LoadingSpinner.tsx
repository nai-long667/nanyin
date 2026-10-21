import React from 'react';

interface LoadingSpinnerProps {
  size?: 'small' | 'medium' | 'large';
  color?: string;
  text?: string;
  fullScreen?: boolean;
}

/**
 * 加载动画组件
 */
export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'medium',
  color = '#B71C1C',
  text,
  fullScreen = false
}) => {
  const sizeMap = {
    small: { spinner: 24, border: 2 },
    medium: { spinner: 40, border: 3 },
    large: { spinner: 60, border: 4 }
  };

  const { spinner, border } = sizeMap[size];

  const content = (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '16px'
    }}>
      <div style={{
        width: spinner,
        height: spinner,
        border: `${border}px solid rgba(183, 28, 28, 0.2)`,
        borderTop: `${border}px solid ${color}`,
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite'
      }} />
      {text && (
        <p style={{
          margin: 0,
          color: '#666',
          fontSize: size === 'small' ? '12px' : '14px'
        }}>
          {text}
        </p>
      )}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );

  if (fullScreen) {
    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(245, 242, 232, 0.9)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999
      }}>
        {content}
      </div>
    );
  }

  return content;
};

/**
 * 按钮加载状态
 */
export const ButtonLoading: React.FC<{ text?: string }> = ({ text = '加载中...' }) => {
  return (
    <span style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px'
    }}>
      <span style={{
        width: '16px',
        height: '16px',
        border: '2px solid rgba(255, 215, 0, 0.3)',
        borderTop: '2px solid #FFD700',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
        display: 'inline-block'
      }} />
      {text}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </span>
  );
};

/**
 * 页面过渡加载
 */
export const PageTransition: React.FC = () => {
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: '#F5F2E8',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      animation: 'fadeIn 0.3s ease-out'
    }}>
      <div style={{
        width: '80px',
        height: '80px',
        border: '4px solid rgba(183, 28, 28, 0.2)',
        borderTop: '4px solid #B71C1C',
        borderRight: '4px solid #FFD700',
        borderRadius: '50%',
        animation: 'spin 1s linear infinite'
      }} />
      <p style={{
        marginTop: '20px',
        color: '#B71C1C',
        fontSize: '16px',
        fontWeight: 'bold'
      }}>
        加载中...
      </p>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default LoadingSpinner;
