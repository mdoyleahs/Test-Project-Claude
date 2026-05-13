import React from 'react';
import HomeHero from '@/shared/components/heroes/HomeHero';
import ActionSection from '@/features/pantry/components/user/ActionSection';
import TransformingLivesSection from '@/features/pantry/components/user/TransformingLivesSection';
import CommitmentSection from '@/features/pantry/components/user/CommitmentSection';
import PartnersSection from '@/features/pantry/components/user/PartnersSection';
import InstagramFeed from '@/features/pantry/components/user/InstagramFeed';

const HomePage = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <HomeHero />
      <ActionSection />
      <TransformingLivesSection />
      <CommitmentSection />
      <PartnersSection />
      <InstagramFeed />
    </div>
  );
};

export default HomePage;