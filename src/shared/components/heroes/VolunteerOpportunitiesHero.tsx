
import React from 'react';
import UniversalHero from '@/shared/components/ui/universal-hero';

const VolunteerOpportunitiesHero: React.FC = () => {
  return (
    <UniversalHero 
      title="Volunteer Opportunities"
      description="Make a difference in your community! Join our team of dedicated volunteers and help us serve families through food distribution, clothing pantry, youth programs, and more."
      images={[
        "/images/372b9e55-975a-43da-8061-5b6591f3bfed.png",
        "/images/064fb1d1-794b-4719-90c9-3f8ade60468f.png",
        "/images/c64db1dd-f8f4-4f49-a601-afabbedd1056.png"
      ]}
    />
  );
};

export default VolunteerOpportunitiesHero;
