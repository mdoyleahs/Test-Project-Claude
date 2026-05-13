import React from 'react';
import ContactHero from '@/shared/components/heroes/ContactHero';
import ContactInfo from '@/pages/public/Contact/components/ContactInfo';
import ContactForm from '../components/ContactForm';
import BackgroundImageSection from '@/pages/public/Programs/components/BackgroundImageSection';

const ContactPage = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <ContactHero />
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Contact Information */}
            <ContactInfo />

            {/* Contact Form */}
            <ContactForm />
          </div>
        </div>
      </div>

      {/* Partner To Lead The Change - Background Image Section */}
      <div className="shadow-[0_-8px_16px_rgba(0,0,0,0.1),0_8px_16px_rgba(0,0,0,0.1)]">
        <BackgroundImageSection
          title="Partner To Lead The Change"
          description="Are you or your organization looking to make a substantial impact in the Kansas City community? We invite corporate partners, large donors and community organizations to collaborate with us. Whether through direct financial contributions, employee giving programs, volunteer days, in-kind donations, or event sponsorships, your support can transform lives. Or you can participate in cause marketing, offer pro bono services, or engage in employee-led initiatives. Together, we can extend our reach, deepen our impact and create lasting change."
          backgroundImageUrl="/images/1e387207-e652-4040-8ca7-68bb466f5239.png"
          buttonText="PARTNER TODAY"
          buttonUrl="/partner"
        />
      </div>
    </div>
  );
};

export default ContactPage;
