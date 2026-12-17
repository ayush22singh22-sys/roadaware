import React from 'react';
import { Link } from 'react-router-dom';
import { RoadAwareLogo } from './RoadAwareLogo';
import { IconLink } from './IconLink';
import { ALL_CONTACT_ICON_LINKS } from '../data/contact';
import { FOOTER_SITEMAP_COLUMNS } from '../data/nav';

export const SiteFooter: React.FC = () => {
  return (
    <footer className="bg-[#173D22] border-t border-[#255732] text-[#DCFCE7]/90">
      <div className="ra-container py-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Brand Summary + Social Icons */}
          <div className="lg:col-span-4 space-y-4">
            <div>
              <Link
                to="/"
                aria-label="RoadAware Home"
                className="inline-block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <RoadAwareLogo variant="dark" className="h-7" />
              </Link>
              <p className="mt-2.5 text-sm text-[#DCFCE7]/85">
                One step ahead of accidents.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {ALL_CONTACT_ICON_LINKS.map((item) => (
                <IconLink
                  key={item.id}
                  brand={item.id}
                  href={item.href}
                  ariaLabel={item.ariaLabel}
                  title={item.tooltip}
                  external={item.external}
                  surface="dark"
                  className="h-9 w-9"
                />
              ))}
            </div>
          </div>

          {/* 4-Column Sitemap Links */}
          <div className="lg:col-span-8 grid grid-cols-2 gap-8 sm:grid-cols-4">
            {FOOTER_SITEMAP_COLUMNS.map((col) => (
              <div key={col.title}>
                <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#86EFAC]">
                  {col.title}
                </h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {col.links.map((link) => (
                    <li key={link.to}>
                      <Link
                        to={link.to}
                        className="text-[#DCFCE7]/85 hover:text-white hover:underline underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 border-t border-[#255732] pt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-[#DCFCE7]/80">
          <div className="flex flex-wrap items-center gap-4">
            <span>© 2026 RoadAware</span>
            <Link
              to="/privacy"
              className="hover:text-white hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Privacy
            </Link>
          </div>
          <span className="font-semibold text-white">
            हादसों से पहले, RoadAware.
          </span>
        </div>
      </div>
    </footer>
  );
};
