import React from 'react';
import { PageHeader } from '../components/PageHeader';
import { ContactUsSection } from '../components/FounderAndContactSection';
import { SeoHead } from '../components/SeoHead';

export const ContactPage: React.FC = () => {
  return (
    <>
      <SeoHead
        title="Contact Us — RoadAware Highway Safety"
        description="Contact RoadAware directly via email, phone, WhatsApp, or LinkedIn for highway corridor pilots, research collaboration, and inquiries."
        path="/contact"
      />
      <PageHeader
        breadcrumb="Contact"
        title="Reach RoadAware"
        description="Connect directly via email, phone, WhatsApp, or official social channels for pilot corridors and institutional inquiries."
      />

      <ContactUsSection />
    </>
  );
};
