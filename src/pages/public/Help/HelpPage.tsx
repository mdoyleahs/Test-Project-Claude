
import React from 'react';
import HelpHero from '@/shared/components/heroes/HelpHero';

const HelpPage = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <HelpHero />
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          {/* Content section placeholder */}
          <div className="bg-white rounded-lg shadow-sm p-8 min-h-[400px]">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Help & Support</h2>
            <p className="text-gray-600">Content coming soon...</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpPage;
