import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('truepayid_theme') || 'light';
  });

  const [elderlyMode, setElderlyMode] = useState(() => {
    return localStorage.getItem('truepayid_elderly') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('truepayid_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    if (document.body) {
      if (theme === 'dark') {
        document.body.style.backgroundColor = '#0f172a';
        document.body.style.color = '#f1f5f9';
      } else {
        document.body.style.backgroundColor = '#ffffff';
        document.body.style.color = '#1e293b';
      }
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('truepayid_elderly', elderlyMode);
    document.documentElement.setAttribute('data-elderly', elderlyMode);
    if (elderlyMode) {
      document.body.style.fontSize = '18px';
    } else {
      document.body.style.fontSize = '16px';
    }
  }, [elderlyMode]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const toggleElderlyMode = () => {
    setElderlyMode(prev => !prev);
  };

  return (
    <ThemeContext.Provider value={{ 
      theme, 
      toggleTheme, 
      elderlyMode, 
      toggleElderlyMode,
      isDark: theme === 'dark'
    }}>
      {children}
    </ThemeContext.Provider>
  );
}
