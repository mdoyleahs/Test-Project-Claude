
import React from 'react';
import PartnerHero from '@/shared/components/heroes/PartnerHero';
import CurrentPartners from '../../components/public/CurrentPartners';
import HowToPartner from '../../components/public/HowToPartner';
import PartnerQA from '../../components/public/PartnerQA';

const PartnerPage = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <PartnerHero />
      <PartnerQA />
      <HowToPartner />
      <CurrentPartners />
    </div>
  );
};

export default PartnerPage;
