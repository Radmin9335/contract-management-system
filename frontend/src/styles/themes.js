export const theme = {
  // رنگ‌های اصلی Mashable-style
  colors: {
    primary: '#0088CC',      // آبی Mashable
    primaryLight: '#E6F7FF',
    primaryDark: '#006699',
    
    secondary: '#FF4E33',    // قرمز Mashable
    secondaryLight: '#FFECE8',
    secondaryDark: '#CC3E29',
    
    success: '#4CAF50',
    warning: '#FFC107',
    danger: '#DC3545',
    info: '#17A2B8',
    
    // خاکستری‌ها
    gray50: '#F8F9FA',
    gray100: '#E9ECEF',
    gray200: '#DEE2E6',
    gray300: '#CED4DA',
    gray400: '#ADB5BD',
    gray500: '#6C757D',
    gray600: '#495057',
    gray700: '#343A40',
    gray800: '#212529',
    
    // پس‌زمینه‌ها
    bgLight: '#FFFFFF',
    bgDark: '#F5F7FA',
    bgCard: '#FFFFFF',
    
    // متن
    textPrimary: '#212529',
    textSecondary: '#6C757D',
    textLight: '#FFFFFF',
  },
  
  // تایپوگرافی
  typography: {
    fontFamily: `'Vazir', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif`,
    fontSize: {
      xs: '0.75rem',    // 12px
      sm: '0.875rem',   // 14px
      base: '1rem',     // 16px
      lg: '1.125rem',   // 18px
      xl: '1.25rem',    // 20px
      '2xl': '1.5rem',  // 24px
      '3xl': '1.875rem',// 30px
      '4xl': '2.25rem', // 36px
    },
    fontWeight: {
      light: 300,
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    }
  },
  
  // سایه‌ها
  shadows: {
    sm: '0 1px 3px rgba(0,0,0,0.12)',
    md: '0 4px 6px rgba(0,0,0,0.1)',
    lg: '0 10px 25px rgba(0,0,0,0.1)',
    xl: '0 20px 40px rgba(0,0,0,0.15)',
    inner: 'inset 0 2px 4px rgba(0,0,0,0.06)',
  },
  
  // گردی گوشه‌ها
  borderRadius: {
    none: '0',
    sm: '0.375rem',  // 6px
    md: '0.5rem',    // 8px
    lg: '0.75rem',   // 12px
    xl: '1rem',      // 16px
    full: '9999px',
  },
  
  // اسپیسینگ
  spacing: {
    0: '0',
    1: '0.25rem',   // 4px
    2: '0.5rem',    // 8px
    3: '0.75rem',   // 12px
    4: '1rem',      // 16px
    5: '1.25rem',   // 20px
    6: '1.5rem',    // 24px
    8: '2rem',      // 32px
    10: '2.5rem',   // 40px
    12: '3rem',     // 48px
    16: '4rem',     // 64px
    20: '5rem',     // 80px
  }
};

// تابع helper برای دسترسی آسان
export const getColor = (color) => theme.colors[color] || color;
export const getSpacing = (size) => theme.spacing[size] || size;