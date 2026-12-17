import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { ENABLE_VERCEL_ANALYTICS } from './config';
import { SiteHeader } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';
import { BackToTopButton } from './components/BackToTopButton';
import { HomePage } from './pages/HomePage';
import { TechnologyPage } from './pages/TechnologyPage';
import { CoveragePage } from './pages/CoveragePage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { NotFoundPage } from './pages/NotFoundPage';

const STICKY_HEADER_OFFSET_PX = 76;

const ScrollManager: React.FC = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1);
      let attempts = 0;

      const tryScrollToAnchor = () => {
        const el = document.getElementById(targetId);
        if (el) {
          const top =
            el.getBoundingClientRect().top + window.scrollY - STICKY_HEADER_OFFSET_PX;
          window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
          return;
        }
        attempts += 1;
        if (attempts < 10) {
          window.setTimeout(tryScrollToAnchor, 50);
        }
      };

      window.requestAnimationFrame(tryScrollToAnchor);
      return;
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
};

const AppShell: React.FC = () => {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#334155] overflow-x-clip">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-lg focus:bg-[#3D7A37] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg focus:outline-2 focus:outline-offset-2 focus:outline-white"
      >
        Skip to main content
      </a>

      <ScrollManager />
      <SiteHeader />

      <main
        id="main-content"
        key={location.pathname}
        tabIndex={-1}
        className="flex-1 ra-page-fade outline-none"
      >
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/technology" element={<TechnologyPage />} />
          <Route path="/coverage" element={<CoveragePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <SiteFooter />
      <BackToTopButton />
      {ENABLE_VERCEL_ANALYTICS && <Analytics />}
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
