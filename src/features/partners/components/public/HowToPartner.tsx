import React from 'react';
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";

const HowToPartner = () => {
  const handleDonate = () => {
    window.location.href = '/donations';
  };

  const handlePartnerToday = () => {
    window.location.href = '/contact';
  };

  return (
    <section className="py-16" style={{ backgroundColor: '#f1f1f1', boxShadow: 'inset 0 10px 15px -10px rgba(0,0,0,0.2), inset 0 -10px 15px -10px rgba(0,0,0,0.2)' }}>
      <div className="container mx-auto px-4 max-w-4xl">
        <h2 className="text-3xl font-bold text-center mb-12 text-gray-900">
          How to Partner with Us
        </h2>
        
        <div className="grid md:grid-cols-2 gap-8 items-start">
          {/* Become a Partner Card */}
          <div className="flex flex-col h-full space-y-6">
            <Card 
              className="flex-1 rounded-lg border-b-4"
              style={{ 
                backgroundColor: '#ffffff', 
                borderBottomColor: '#005c97', 
                boxShadow: '0 0 20px rgba(0,0,0,0.3)'
              }}
            >
              <CardHeader className="text-center">
                <CardTitle className="text-xl">Become a Partner</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <CardDescription className="text-base leading-relaxed">
                  Partner with us through various opportunities, from event sponsorship to employee volunteering. 
                  Fill out our partnership form to explore how your organization can make a difference.
                </CardDescription>
              </CardContent>
            </Card>
            <Button
              onClick={handlePartnerToday}
              className="font-bold uppercase"
              style={{ backgroundColor: '#005c97', color: 'white' }}
              size="lg"
            >
              Partner Today
            </Button>
          </div>

          {/* Give Financially Card */}
          <div className="flex flex-col h-full space-y-6">
            <Card 
              className="flex-1 rounded-lg border-b-4"
              style={{ 
                backgroundColor: '#ffffff', 
                borderBottomColor: '#005c97', 
                boxShadow: '0 0 20px rgba(0,0,0,0.3)'
              }}
            >
              <CardHeader className="text-center">
                <CardTitle className="text-xl">Give Financially</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <CardDescription className="text-base leading-relaxed">
                  Your monetary donation allows us to continue our vital programs and services. 
                  Every dollar goes directly toward making a lasting impact on the lives of those we serve.
                </CardDescription>
              </CardContent>
            </Card>
            <Button 
              onClick={handleDonate}
              className="font-bold uppercase"
              style={{ backgroundColor: '#005c97', color: 'white' }}
              size="lg"
            >
              Donate
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowToPartner;