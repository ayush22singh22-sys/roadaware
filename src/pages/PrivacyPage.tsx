import React from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { CONTACT_EMAIL, CONTACT_PHONE } from '../data/contact';
import { SeoHead } from '../components/SeoHead';

export const PrivacyPage: React.FC = () => {
  return (
    <>
      <SeoHead
        title="Privacy Notice — RoadAware"
        description="Plain-language summary of how RoadAware handles website visits and direct contact via email, phone, and WhatsApp."
        path="/privacy"
      />
      <PageHeader
        breadcrumb="Privacy Notice"
        title="Privacy Notice"
        description="Plain-language summary of how RoadAware handles website visits and direct inquiries."
      />

      <section className="ra-section-py bg-white">
        <div className="ra-container">
          <div className="max-w-[70ch] space-y-6 rounded-xl border border-[#DCE8D8] bg-[#F3F8F1] p-6 sm:p-8">
            <div className="inline-block rounded-md border border-[#3D7A37]/30 bg-white px-3 py-1 text-xs font-semibold text-[#3D7A37]">
              Draft notice — prepared for founder review
            </div>

            <div className="space-y-4 text-sm sm:text-base leading-relaxed text-[#334155]">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0E273C]">
                  1. No Tracking Cookies or Hidden Forms
                </h2>
                <p className="mt-1.5">
                  This website does not set advertising cookies, run third-party ad trackers, or collect personal profiles when you browse pages or use the interactive 3D simulator.
                </p>
              </div>

              <div>
                <h2 className="font-display text-lg font-bold text-[#0E273C]">
                  2. Direct Emails, Calls &amp; WhatsApp Messages
                </h2>
                <p className="mt-1.5">
                  If you reach out via{' '}
                  <a
                    href={CONTACT_EMAIL.href}
                    className="font-medium text-[#3D7A37] underline underline-offset-4"
                  >
                    {CONTACT_EMAIL.display}
                  </a>
                  , phone, or WhatsApp ({CONTACT_PHONE.display}), your contact details and message are used solely to reply to your inquiry and coordinate requested discussions. We do not sell or share inquiry details with unrelated third parties.
                </p>
              </div>

              <div>
                <h2 className="font-display text-lg font-bold text-[#0E273C]">
                  3. External Links
                </h2>
                <p className="mt-1.5">
                  Links to LinkedIn, Instagram, and WhatsApp open those external services, which operate under their own privacy policies.
                </p>
              </div>
            </div>

            <div className="border-t border-[#DCE8D8] pt-4">
              <Link
                to="/contact"
                className="inline-flex items-center text-sm font-semibold text-[#3D7A37] hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3D7A37]"
              >
                Questions? Contact RoadAware →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
