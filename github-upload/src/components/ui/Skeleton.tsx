import React from 'react';

interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  borderRadius?: string | number;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Skeleton 骨架屏组件
 * 用于在数据加载时显示占位效果
 */
export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = '20px',
  borderRadius = '4px',
  className,
  style
}) => {
  return (
    <div
      className={`skeleton ${className || ''}`}
      style={{
        width,
        height,
        borderRadius,
        background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
        backgroundSize: '200% 100%',
        animation: 'skeleton-loading 1.5s infinite',
        ...style
      }}
    />
  );
};

/**
 * 卡片骨架屏
 */
export const CardSkeleton: React.FC<{ lines?: number }> = ({ lines = 3 }) => {
  return (
    <div style={{
      padding: '20px',
      backgroundColor: '#fff',
      borderRadius: '12px',
      border: '1px solid #eee'
    }}>
      <Skeleton width="60%" height="24px" borderRadius="4px" style={{ marginBottom: '16px' }} />
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          width={i === lines - 1 ? '80%' : '100%'}
          height="16px"
          borderRadius="4px"
          style={{ marginBottom: '12px' }}
        />
      ))}
    </div>
  );
};

/**
 * 列表骨架屏
 */
export const ListSkeleton: React.FC<{ count?: number }> = ({ count = 5 }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px',
            backgroundColor: '#fff',
            borderRadius: '8px'
          }}
        >
          <Skeleton width="40px" height="40px" borderRadius="50%" />
          <div style={{ flex: 1 }}>
            <Skeleton width="40%" height="16px" borderRadius="4px" style={{ marginBottom: '8px' }} />
            <Skeleton width="70%" height="12px" borderRadius="4px" />
          </div>
        </div>
      ))}
    </div>
  );
};

/**
 * 音乐卡片骨架屏
 */
export const MusicCardSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
      gap: '20px'
    }}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={{
            padding: '20px',
            backgroundColor: '#fff',
            borderRadius: '12px',
            border: '1px solid #eee'
          }}
        >
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '8px',
            marginBottom: '16px'
          }}>
            <Skeleton width="100%" height="100%" borderRadius="8px" />
          </div>
          <Skeleton width="70%" height="20px" borderRadius="4px" style={{ marginBottom: '8px' }} />
          <Skeleton width="50%" height="14px" borderRadius="4px" style={{ marginBottom: '12px' }} />
          <div style={{ display: 'flex', gap: '8px' }}>
            <Skeleton width="80px" height="32px" borderRadius="16px" />
            <Skeleton width="80px" height="32px" borderRadius="16px" />
          </div>
        </div>
      ))}
    </div>
  );
};

/**
 * 用户资料骨架屏
 */
export const UserProfileSkeleton: React.FC = () => {
  return (
    <div style={{
      padding: '30px',
      backgroundColor: '#fff',
      borderRadius: '12px',
      border: '1px solid #FFD700'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '24px' }}>
        <Skeleton width="80px" height="80px" borderRadius="50%" />
        <div style={{ flex: 1 }}>
          <Skeleton width="200px" height="24px" borderRadius="4px" style={{ marginBottom: '12px' }} />
          <Skeleton width="150px" height="16px" borderRadius="4px" />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
        <Skeleton width="100%" height="80px" borderRadius="8px" />
        <Skeleton width="100%" height="80px" borderRadius="8px" />
      </div>
    </div>
  );
};

/**
 * 3D 图谱加载骨架屏
 */
export const GraphSkeleton: React.FC = () => {
  return (
    <div style={{
      width: '100%',
      height: '100%',
      backgroundColor: '#1a1a1a',
      borderRadius: '12px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '20px'
    }}>
      <div style={{
        width: '60px',
        height: '60px',
        border: '3px solid rgba(255, 215, 0, 0.3)',
        borderTop: '3px solid #FFD700',
        borderRadius: '50%',
        animation: 'spin 1s linear infinite'
      }} />
      <p style={{ color: '#FFD700', fontSize: '14px' }}>正在加载知识图谱...</p>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Skeleton;
