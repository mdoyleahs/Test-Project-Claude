
import React from 'react';
import ServiceCard from './ServiceCard';

interface ServicesSectionProps {
  translations: any;
  isAuthenticated: boolean;
  onBookAppointment: (serviceType: 'food' | 'clothing', serviceName: string) => void;
}

const ServicesSection: React.FC<ServicesSectionProps> = ({
  translations: t,
  isAuthenticated,
  onBookAppointment
}) => {
  const foodFeatures = [
    "Fresh produce & dairy",
    "Pantry staples & canned goods", 
    "Baby food (when available)"
  ];

  const clothingFeatures = [
    "Professional interview attire",
    "Everyday clothing for all ages",
    "Personal styling assistance"
  ];

  return (
    <section className="py-16 bg-gradient-to-b from-white/5 via-white to-gray-50">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          <ServiceCard
            title={t.foodPantryTitle}
            description={t.foodPantryDescription}
            imageSrc="/images/7a4bb500-c3c1-4bb8-b9fb-11dff1213ba6.png"
            badgeText="10 min"
            badgeColor="bg-green-500"
            features={foodFeatures}
            isAuthenticated={isAuthenticated}
            onBookAppointment={() => onBookAppointment('food', t.foodPantryTitle)}
            loginText={t.login}
            registerText={t.registerToBook}
            bookAppointmentText={t.bookAppointment}
          />
          
          <ServiceCard
            title={t.clothingPantryTitle}
            description={t.clothingPantryDescription}
            imageSrc="/images/4dcc1c3a-9d27-4c99-a862-c68eec37582e.png"
            badgeText="30 min"
            badgeColor="bg-blue-500"
            features={clothingFeatures}
            isAuthenticated={isAuthenticated}
            onBookAppointment={() => onBookAppointment('clothing', t.clothingPantryTitle)}
            loginText={t.login}
            registerText={t.registerToBook}
            bookAppointmentText={t.bookAppointment}
          />
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
