import React from 'react';
import UniversalHero from '@/shared/components/ui/universal-hero';
import LeftImageProgram from '@/pages/public/Programs/components/LeftImageProgram';
import RightImageProgram from '@/pages/public/Programs/components/RightImageProgram';
import { Button } from '@/shared/components/ui/button';
import { Link } from 'react-router-dom';

const ServicesPage = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
        <UniversalHero 
          title="EMPOWERING OUR COMMUNITY THROUGH SERVICE"
          description="Discover how we serve Kansas City through practical and impactful programs designed to meet essential needs and foster meaningful connections. From distributing food and clothing to hosting engaging community events, each service is tailored to uplift and empower individuals and families. Explore how you can join us in making a difference."
        />

      {/* Food and Clothing Section */}
      <LeftImageProgram
        title="Meeting Essential Needs Through Food and Clothing"
        description="Our Pantry services provide free food and clothing to individuals and families facing hardships. From fresh produce and essential groceries to professional attire and everyday clothing, we ensure access to life's necessities with care and dignity. Volunteers and staff offer support and guidance to empower recipients to overcome challenges and thrive."
        imageUrl="/images/7a4bb500-c3c1-4bb8-b9fb-11dff1213ba6.png"
        imageAlt="Food and clothing pantry services"
        buttonText="Schedule Pantry Appointment"
        buttonUrl="/pantry"
      />

      {/* Community Events Section */}
      <RightImageProgram
        title="Engaging Community Events That Inspire and Unite"
        description="Discover upcoming events at the Dream Center designed to serve and uplift our community! From holiday giveaways like Thanksgiving meals and Christmas gifts to back-to-school programs and community barbecues, there's something for everyone. Stay connected and join us as we make a difference together!"
        imageUrl="/images/6638b9db-64c6-40fe-a218-e53db3c3b910.png"
        imageAlt="Community events and gatherings"
        buttonText="Explore Events"
        buttonUrl="/events"
      />
    </div>
  );
};

export default ServicesPage;