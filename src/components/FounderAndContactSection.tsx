import React, { useState } from 'react';
import { FOUNDER_PROFILE } from '../data/siteSectionsData';
import {
  CONTACT_CARDS,
  CONTACT_PHONE,
  CONTACT_SECTION_COPY,
  FOUNDER_LINKEDIN,
} from '../data/contact';
import { BrandIcon } from './BrandIcon';
import { IconLink } from './IconLink';
import { ContactLinkCard } from './ContactLinkCard';

export const FounderSection: React.FC = () => {
  const [photoFailed, setPhotoFailed] = useState(false);

  return (
    <section id="founder" className="ra-section-py bg-white">
      <div className="ra-container">
        <div className="rounded-xl border border-[#DCE8D8] bg-[#F3F8F1] p-6 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start">
            {/* Left Column: 4:5 Portrait + Compact LinkedIn Pill */}
            <div className="md:col-span-4 lg:col-span-3 flex flex-col items-center">
              <div className="w-full max-w-[240px] aspect-[4/5] overflow-hidden rounded-[16px] border border-[#DCE8D8] bg-[#1F4D2B] shadow-sm">
                {photoFailed ? (
                  <div
                    role="img"
                    aria-label="Gyan Sharma initials avatar"
                    className="flex h-full w-full items-center justify-center font-display text-4xl font-extrabold text-white"
                  >
                    {FOUNDER_PROFILE.initials}
                  </div>
                ) : (
                  <img
                    src="/assets/founder.jpg"
                    alt="Gyan Sharma, Founder & Chief Architect of RoadAware"
                    width={800}
                    height={1000}
                    loading="lazy"
                    onError={() => setPhotoFailed(true)}
                    className="h-full w-full object-cover object-[center_35%]"
                  />
                )}
              </div>

              <a
                href={FOUNDER_LINKEDIN.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={FOUNDER_LINKEDIN.ariaLabel}
                className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#DCE8D8] bg-white px-3 py-1 text-xs font-medium text-[#0E273C] hover:border-[#3D7A37] hover:text-[#3D7A37] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D7A37]"
              >
                <BrandIcon brand="linkedin" className="h-3.5 w-3.5 shrink-0" />
                <span>{FOUNDER_LINKEDIN.label}</span>
              </a>
            </div>

            {/* Right Column: Founder Bio, Origin Story & Phone Icon Row */}
            <div className="md:col-span-8 lg:col-span-9 space-y-3 md:border-l md:border-[#DCE8D8] md:pl-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#3D7A37]">
                  Founder
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#0E273C] sm:text-3xl">
                  {FOUNDER_PROFILE.name}
                </h2>
                <p className="mt-0.5 text-sm font-semibold text-[#334155]">
                  {FOUNDER_PROFILE.role}
                </p>
                <p className="mt-1 text-xs text-[#64748B]">
                  {FOUNDER_PROFILE.education} · {FOUNDER_PROFILE.location}
                </p>
              </div>

              <div className="pt-1 text-xs font-mono font-semibold text-[#3D7A37]">
                {FOUNDER_PROFILE.originDate}
              </div>

              <div className="space-y-2.5 max-w-[70ch]">
                {FOUNDER_PROFILE.story.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="text-base leading-relaxed text-[#334155]"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              {/* Compact Call + WhatsApp Icon Links */}
              <div className="pt-3 flex flex-wrap items-center gap-2.5 border-t border-[#DCE8D8]">
                <span className="text-xs font-medium text-[#334155] select-text">
                  {CONTACT_PHONE.display}
                </span>
                <IconLink
                  brand="call"
                  href={CONTACT_PHONE.callHref}
                  ariaLabel={`Call ${FOUNDER_PROFILE.name} at ${CONTACT_PHONE.display}`}
                  title={`Call ${CONTACT_PHONE.display}`}
                  surface="light"
                />
                <IconLink
                  brand="whatsapp"
                  href={CONTACT_PHONE.whatsappHref}
                  ariaLabel={`Message ${FOUNDER_PROFILE.name} on WhatsApp at ${CONTACT_PHONE.display}`}
                  title="Message on WhatsApp"
                  external
                  surface="light"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export const ContactUsSection: React.FC = () => (
  <section id="contact" className="ra-section-py bg-white">
    <div className="ra-container">
      <div className="rounded-xl border border-[#DCE8D8] bg-[#1F4D2B] p-6 sm:p-10 text-white">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#86EFAC]">
            Contact Us
          </p>
          <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl [text-wrap:balance]">
            {CONTACT_SECTION_COPY.heading}
          </h2>
          <p className="mt-2 text-sm text-[#DCFCE7]/85">
            {CONTACT_SECTION_COPY.subtext}
          </p>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CONTACT_CARDS.map((entry) => (
            <ContactLinkCard key={entry.id} entry={entry} />
          ))}
        </div>
      </div>
    </div>
  </section>
);

export const FounderAndContactSection: React.FC = () => (
  <>
    <FounderSection />
    <ContactUsSection />
  </>
);
