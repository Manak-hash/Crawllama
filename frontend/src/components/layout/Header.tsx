import { useState } from 'react';
import { Menu, X, Moon, Sun, Monitor } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';

interface HeaderProps {
  onToggleSidebar: () => void;
  sidebarCollapsed: boolean;
}

export function Header({ onToggleSidebar, sidebarCollapsed }: HeaderProps) {
  const { theme, setTheme } = useTheme();
  const { logout } = useAuth();
  const [showThemeMenu, setShowThemeMenu] = useState(false);

  const themes = [
    { value: 'light' as const, icon: Sun, label: 'Light' },
    { value: 'dark' as const, icon: Moon, label: 'Dark' },
    { value: 'system' as const, icon: Monitor, label: 'System' },
  ];

  const currentTheme = themes.find((t) => t.value === theme);

  return (
    <div className="flex items-center justify-between px-4 py-3">
      {/* Left side - Logo and sidebar toggle */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          aria-label="Toggle sidebar"
        >
          {sidebarCollapsed ? (
            <Menu className="w-5 h-5 text-gray-700 dark:text-gray-300" />
          ) : (
            <X className="w-5 h-5 text-gray-700 dark:text-gray-300" />
          )}
        </button>

        <div className="flex items-center gap-2">
          <img src="/logo.ico" alt="CrawlLama" className="w-8 h-8" />
          <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
            CrawlLama
          </h1>
        </div>
      </div>

      {/* Right side - Actions */}
      <div className="flex items-center gap-2">
        {/* Theme selector */}
        <div className="relative">
          <button
            onClick={() => setShowThemeMenu(!showThemeMenu)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            aria-label="Change theme"
          >
            {currentTheme && (
              <currentTheme.icon className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            )}
          </button>

          {showThemeMenu && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setShowThemeMenu(false)}
              />
              <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-20">
                {themes.map((t) => (
                  <button
                    key={t.value}
                    onClick={() => {
                      setTheme(t.value);
                      setShowThemeMenu(false);
                    }}
                    className={`
                      w-full flex items-center gap-3 px-4 py-2 text-left
                      hover:bg-gray-100 dark:hover:bg-gray-700
                      transition-colors
                      ${
                        theme === t.value
                          ? 'bg-gray-100 dark:bg-gray-700 text-primary-600 dark:text-primary-400'
                          : 'text-gray-700 dark:text-gray-300'
                      }
                    `}
                  >
                    <t.icon className="w-4 h-4" />
                    <span className="text-sm">{t.label}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Logout button */}
        <button
          onClick={logout}
          className="px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
