import { HiOutlineSun, HiOutlineMoon } from 'react-icons/hi2';
import { useTheme } from '../../contexts/ThemeContext.jsx';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="w-10 h-10 flex items-center justify-center border-2 text-text-muted transition-all duration-300 group"
      style={{ borderColor: 'var(--color-border)' }}
      title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
    >
      <span className="group-hover:scale-110 transition-transform duration-300">
        {theme === 'dark' ? (
          <HiOutlineSun className="text-lg text-text-muted group-hover:text-primary" />
        ) : (
          <HiOutlineMoon className="text-lg text-text-muted group-hover:text-primary" />
        )}
      </span>
    </button>
  );
}
