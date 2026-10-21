/**
 * 响应式样式工具
 * 提供常用的响应式样式配置
 */

import { breakpoints } from '../hooks/useResponsive';

// 响应式容器
export const responsiveContainer = {
  width: '100%',
  maxWidth: {
    xs: '100%',
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px'
  },
  margin: '0 auto',
  padding: {
    xs: '0 16px',
    sm: '0 24px',
    md: '0 32px',
    lg: '0 48px'
  }
};

// 响应式网格
export const responsiveGrid = {
  display: 'grid',
  gap: {
    xs: '12px',
    sm: '16px',
    md: '20px',
    lg: '24px'
  },
  gridTemplateColumns: {
    xs: '1fr',
    sm: 'repeat(2, 1fr)',
    md: 'repeat(3, 1fr)',
    lg: 'repeat(4, 1fr)'
  }
};

// 响应式字体大小
export const responsiveFontSize = {
  h1: {
    xs: '24px',
    sm: '28px',
    md: '32px',
    lg: '36px',
    xl: '40px'
  },
  h2: {
    xs: '20px',
    sm: '22px',
    md: '24px',
    lg: '28px',
    xl: '32px'
  },
  h3: {
    xs: '16px',
    sm: '18px',
    md: '20px',
    lg: '22px',
    xl: '24px'
  },
  body: {
    xs: '14px',
    sm: '14px',
    md: '15px',
    lg: '16px',
    xl: '16px'
  },
  small: {
    xs: '12px',
    sm: '12px',
    md: '13px',
    lg: '14px',
    xl: '14px'
  }
};

// 响应式间距
export const responsiveSpacing = {
  xs: '4px',
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '24px',
  '2xl': '32px',
  '3xl': '48px',
  '4xl': '64px'
};

// 响应式导航栏高度
export const responsiveHeaderHeight = {
  xs: '60px',
  sm: '70px',
  md: '80px',
  lg: '80px'
};

// 响应式侧边栏宽度
export const responsiveSidebarWidth = {
  xs: '100%',
  sm: '280px',
  md: '300px',
  lg: '320px'
};

// 隐藏/显示工具
export const responsiveVisibility = {
  hideOnMobile: {
    '@media (max-width: 767px)': {
      display: 'none !important'
    }
  },
  hideOnTablet: {
    '@media (min-width: 768px) and (max-width: 1023px)': {
      display: 'none !important'
    }
  },
  hideOnDesktop: {
    '@media (min-width: 1024px)': {
      display: 'none !important'
    }
  },
  showOnlyOnMobile: {
    display: 'none',
    '@media (max-width: 767px)': {
      display: 'block !important'
    }
  },
  showOnlyOnTablet: {
    display: 'none',
    '@media (min-width: 768px) and (max-width: 1023px)': {
      display: 'block !important'
    }
  },
  showOnlyOnDesktop: {
    display: 'none',
    '@media (min-width: 1024px)': {
      display: 'block !important'
    }
  }
};

// 响应式布局方向
export const responsiveFlexDirection = {
  rowOnDesktop: {
    flexDirection: 'column',
    '@media (min-width: 768px)': {
      flexDirection: 'row'
    }
  },
  columnOnMobile: {
    flexDirection: 'row',
    '@media (max-width: 767px)': {
      flexDirection: 'column'
    }
  }
};

// 媒体查询工具函数
export const mediaQueries = {
  xs: `@media (max-width: ${breakpoints.xs - 1}px)`,
  sm: `@media (min-width: ${breakpoints.sm}px)`,
  md: `@media (min-width: ${breakpoints.md}px)`,
  lg: `@media (min-width: ${breakpoints.lg}px)`,
  xl: `@media (min-width: ${breakpoints.xl}px)`,
  '2xl': `@media (min-width: ${breakpoints['2xl']}px)`,
  
  // 范围查询
  smOnly: `@media (min-width: ${breakpoints.sm}px) and (max-width: ${breakpoints.md - 1}px)`,
  mdOnly: `@media (min-width: ${breakpoints.md}px) and (max-width: ${breakpoints.lg - 1}px)`,
  lgOnly: `@media (min-width: ${breakpoints.lg}px) and (max-width: ${breakpoints.xl - 1}px)`,
  
  // 移动端/桌面端
  mobile: `@media (max-width: ${breakpoints.md - 1}px)`,
  tablet: `@media (min-width: ${breakpoints.md}px) and (max-width: ${breakpoints.lg - 1}px)`,
  desktop: `@media (min-width: ${breakpoints.lg}px)`,
  
  // 触摸设备
  touch: '@media (hover: none) and (pointer: coarse)',
  hover: '@media (hover: hover)'
};

export default {
  responsiveContainer,
  responsiveGrid,
  responsiveFontSize,
  responsiveSpacing,
  responsiveHeaderHeight,
  responsiveSidebarWidth,
  responsiveVisibility,
  responsiveFlexDirection,
  mediaQueries
};
