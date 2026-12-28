import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import {
  MapIcon,
  CalendarDaysIcon,
  UsersIcon,
  MapPinIcon,
  ShieldCheckIcon,
  ClipboardIcon,
} from '@heroicons/react/24/outline';
import '../assets/css/template.css';
import { MenuContainer } from '../components/ui/menu';
import { CustomNavbar } from './header';
import { ChatWidget } from '../components/ui/chat-widget';

const iconProps = {
  style: { width: '1.125rem', height: '1.125rem' },
  strokeWidth: 1.75,
  'aria-hidden': true,
};

const MENU_SECTIONS = [
  {
    label: 'Championship',
    items: [
      { to: '/statistics', label: 'Statistics', icon: <ClipboardIcon {...iconProps} /> },
      { to: '/stages', label: 'Stages & Courses', icon: <MapIcon {...iconProps} /> },
      { to: '/seasons', label: 'Seasons', icon: <CalendarDaysIcon {...iconProps} /> },
      { to: '/rules', label: 'Points & Rules', icon: <ShieldCheckIcon {...iconProps} /> },
    ],
  },
  {
    label: 'Fleet & Logistics',
    items: [
      { to: '/crews', label: 'Crews & Sponsors', icon: <UsersIcon {...iconProps} /> },
      { to: '/ports', label: 'Ports & Distances', icon: <MapPinIcon {...iconProps} /> },
    ],
  },
];

export function Template({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [lang, setLang] = useState('en');
  const { pathname } = useLocation();

  const isHomePage = pathname === '/';
  const closeSidebar = () => setSidebarOpen(false);

  // Close mobile drawer when route changes
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  // Lock background scroll while mobile drawer is open
  useEffect(() => {
    if (!sidebarOpen) return;

    document.body.classList.add('rf-scroll-locked');
    return () => {
      document.body.classList.remove('rf-scroll-locked');
    };
  }, [sidebarOpen]);

  return (
    <div className="rf-shell">
      {/* Fixed Glassmorphic Header */}
      <CustomNavbar
        sidebarOpen={sidebarOpen}
        onOpenSidebar={setSidebarOpen}
        onCloseSidebar={closeSidebar}
        lang={lang}
        onLang={setLang}
      />

      {/* Mobile Collapsible Navigation Drawer + Backdrop */}
      {sidebarOpen && (
        <>
          <div
            className="rf-mobile-backdrop is-hidden-desktop"
            onClick={closeSidebar}
            aria-hidden="true"
          />
          <div className="rf-mobile-drawer is-hidden-desktop">
            {MENU_SECTIONS.map((section) => (
              <MenuContainer
                key={section.label}
                label={section.label}
                items={section.items}
                onItemClick={closeSidebar}
              />
            ))}
          </div>
        </>
      )}

      {/* Main Workspace: Fixed-Width Desktop Sidebar + Fluid Content */}
      <div className="is-flex is-flex-grow-1">
        <aside className="rf-sidebar is-hidden-touch">
          {MENU_SECTIONS.map((section) => (
            <MenuContainer
              key={section.label}
              label={section.label}
              items={section.items}
              onItemClick={closeSidebar}
            />
          ))}
        </aside>

        <main className="rf-main">{children}</main>
      </div>

      {isHomePage && (
        <footer className="rf-footer">
          <div
            className="is-flex is-flex-wrap-wrap is-justify-content-space-between is-align-items-center"
            style={{ maxWidth: '1440px', margin: '0 auto', gap: '0.5rem' }}
          >
            <span>
              <strong style={{ color: '#0f172a' }}>RegattaFlow</strong> — Championship &amp; Fleet Telemetry
            </span>
            <span>High-Point Scoring • Official Race Timing</span>
          </div>
        </footer>
      )}

      <ChatWidget />
    </div>
  );
}
