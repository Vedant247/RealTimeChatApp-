import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../context/ThemeContext';
import { ROUTES } from '../../utils/constants';

export default function Header() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  async function enableNotifications() {
    if (typeof Notification === 'undefined') return;
    await Notification.requestPermission();
  }

  return (
    <header className="app-header">
      <Link to={ROUTES.CHAT} className="brand">
        ChatApp
      </Link>

      <div className="header-actions">
        {user && (
          <span className="user-greeting" title={user.email}>
            {user.name}
          </span>
        )}
        <button
          type="button"
          className="btn btn-ghost btn-icon"
          onClick={enableNotifications}
          title="Enable notifications"
          aria-label="Enable notifications"
        >
          🔔
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-icon"
          onClick={toggleTheme}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
        <button type="button" className="btn btn-ghost" onClick={logout}>
          Log out
        </button>
      </div>
    </header>
  );
}
