
import React from 'react';
import { useAuth } from '@/app/providers/AuthContext';
import PantryHero from '@/shared/components/heroes/PantryHero';
import InfoCards from './InfoCards';
import ServicesSection from './ServicesSection';
import BookingModal from './BookingModal';
import BackgroundImageSection from '@/pages/public/Programs/components/BackgroundImageSection';

interface PantryContentProps {
  translations: any;
  bookingModal: {
    isOpen: boolean;
    serviceType: 'food' | 'clothing';
    serviceName: string;
  };
  onBookAppointment: (serviceType: 'food' | 'clothing', serviceName: string) => void;
  onCloseBookingModal: () => void;
}

const PantryContent: React.FC<PantryContentProps> = ({
  translations,
  bookingModal,
  onBookAppointment,
  onCloseBookingModal
}) => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <PantryHero title={translations.heroTitle} description={translations.heroDescription} />
      <InfoCards translations={translations} />
      <ServicesSection
        translations={translations}
        isAuthenticated={isAuthenticated}
        onBookAppointment={onBookAppointment}
      />
      
      <BookingModal
        isOpen={bookingModal.isOpen}
        onClose={onCloseBookingModal}
        serviceType={bookingModal.serviceType}
        serviceName={bookingModal.serviceName}
      />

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

export default PantryContent;
