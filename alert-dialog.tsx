import { FileText, Home, LayoutGrid, Mail, Moon, Settings, Sun } from 'lucide-react';
import lightLogo from '../../assets/acp-dark-on-light.png';
import darkLogo from '../../assets/acp-light-on-dark.png';
import type { ThemeMode } from '../types';

interface SidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
}

export function Sidebar({ activeView, onViewChange, theme, onThemeChange }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'site-setup', label: 'Site Setup', icon: Settings },
    { id: 'templates', label: 'Email Template', icon: Mail },
    { id: 'preview', label: 'Preview & Review', icon: FileText },
    { id: 'analytics', label: 'Analytics', icon: LayoutGrid },
  ];

  return (
    <div className="w-64 h-full bg-sidebar border-r border-sidebar-border flex flex-col">
      <div className="p-6 border-b border-sidebar-border">
        <img
          src={theme === 'dark' ? darkLogo : lightLogo}
          alt="Alturas Capital Partners"
          className="h-12 w-auto max-w-[190px] object-contain"
        />
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-lg shadow-sidebar-primary/20'
                  : 'text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-sm">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted/40 border border-sidebar-border p-1">
          <button
            onClick={() => onThemeChange('light')}
            className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
              theme === 'light' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Sun className="w-4 h-4" />
            Light
          </button>
          <button
            onClick={() => onThemeChange('dark')}
            className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
              theme === 'dark' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Moon className="w-4 h-4" />
            Dark
          </button>
        </div>
      </div>
    </div>
  );
}
