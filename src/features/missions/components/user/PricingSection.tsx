import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Check } from 'lucide-react';
import PricingRequestModal from './PricingRequestModal';

const PricingSection: React.FC = () => {
  const [showPricingModal, setShowPricingModal] = useState(false);

  return (
    <>
    <section className="py-16" style={{ backgroundColor: '#005c97', boxShadow: '0 0 20px rgba(0,0,0,0.3)' }}>
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white mb-4">Pricing</h2>
          <p className="text-lg text-white/90 max-w-3xl mx-auto">
            We believe in making service accessible to everyone. Our short-term mission trips are designed to offer a comprehensive experience at an unbeatable price.
          </p>
        </div>
        
        <div className="max-w-md mx-auto">
          <Card className="text-center" style={{ boxShadow: '0 0 20px rgba(0,0,0,0.3)' }}>
            <CardHeader>
              <CardTitle className="text-2xl">1 Week Trip</CardTitle>
              <CardDescription className="text-lg">6 Serving Days (Mon. – Sat.)</CardDescription>
              <div className="text-3xl font-bold text-primary mt-4">Contact for Pricing</div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-left">
                <p className="text-sm font-medium mb-3">The cost of your mission trip includes:</p>
                <div className="space-y-2">
                  {[
                    'Administration Fees',
                    'Outreach and Program schedule',
                    'Kansas City Dream Center T-Shirt'
                  ].map((item, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-primary" />
                      <span className="text-sm">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              <Button 
                className="w-full mt-6 uppercase font-bold"
                onClick={() => setShowPricingModal(true)}
              >
                Contact Us for Pricing
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
    
    <PricingRequestModal 
      open={showPricingModal}
      onClose={() => setShowPricingModal(false)}
    />
    </>
  );
};

export default PricingSection;