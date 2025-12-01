import { createContext, useContext, useEffect, useState } from 'react';
import { COLORS } from '../constants/colors';
import { getTheme, setTheme as saveTheme } from '../services/storage/storageService';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState('light');
  const [colors, setColors] = useState(COLORS.light);

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    const savedTheme = await getTheme();
    setThemeState(savedTheme);
    setColors(COLORS[savedTheme]);
  };

  const setTheme = async (newTheme) => {
    setThemeState(newTheme);
    setColors(COLORS[newTheme]);
    await saveTheme(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, colors, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};
