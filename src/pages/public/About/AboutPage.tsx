import React from 'react';
import AboutHero from '@/shared/components/heroes/AboutHero';
import RightImageProgram from '../Programs/components/RightImageProgram';
import LeftImageProgram from '../Programs/components/LeftImageProgram';
import BackgroundImageSection from '../Programs/components/BackgroundImageSection';

const AboutPage = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <AboutHero />
      
      {/* Who We Are - Right Image */}
      <RightImageProgram
        title="Who We Are"
        description="The Kansas City Dream Center is committed to building long-lasting relationships that transform lives and create new beginnings. We focus on holistic care, addressing both immediate and long-term needs to foster sustainable change in our community."
        imageUrl="/images/195056c7-05dd-43c0-9995-9b279580e187.png"
        imageAlt="Kansas City Dream Center team"
      />

      {/* Our Mission And Impact - Left Image */}
      <LeftImageProgram
        title="Our Mission And Impact"
        description="We are committed to building long-lasting relationships to transform lives and create new beginnings. Our vision is to work toward ending homelessness, human trafficking, and hunger. Since 2018, we've impacted thousands of lives by developing meaningful relationships with those we help, addressing both their immediate and long-term needs."
        imageUrl="/images/195056c7-05dd-43c0-9995-9b279580e187.png"
        imageAlt="Mission impact illustration"
        buttonText="SUPPORT OUR MISSION"
        buttonUrl="/partner"
      />

      {/* Our Story - Right Image */}
      <RightImageProgram
        title="Our Story"
        description="Established in 2018, the Kansas City Dream Center is part of the Los Angeles Dream Center Network which consists of over 100+ Dream Centers worldwide! Our journey began with the simple mission of finding needs and filling them. In 2020, we moved our primary office to La Fe Church, continuing the legacy of H.W. Barnett, who served this community in the 1950s. Our programs include a food pantry, clothing closet, and monthly outreaches, all aimed at supporting our neighbors and those experiencing homelessness."
        imageUrl="/images/195056c7-05dd-43c0-9995-9b279580e187.png"
        imageAlt="Our story timeline"
        buttonText="BECOME A PART OF OUR STORY"
        buttonUrl="/volunteer-opportunities"
      />

      {/* Our Vision For The Future - Left Image */}
      <LeftImageProgram
        title="Our Vision For The Future"
        description="We envision a future where poverty is eradicated, hunger is reduced, and homelessness is no longer a reality in Kansas City. By partnering with multiple churches and organizations, we aim to provide both short-term relief and long-term solutions. Future plans include expanding outreach programs, adding mobile food pantries, foster care interventions, human trafficking rescue, disaster relief, and establishing cold weather shelters and transitional housing programs."
        imageUrl="/images/195056c7-05dd-43c0-9995-9b279580e187.png"
        imageAlt="Vision for the future"
      />

      {/* Our Staff - Right Image */}
      <RightImageProgram
        title="Our Staff"
        description="Our staff is the heartbeat of the Kansas City Dream Center. With unwavering dedication and a shared passion for service, they lead programs, support volunteers, and ensure that every effort reflects our mission to uplift the Kansas City community. Together, they work tirelessly to bring hope, build relationships, and create lasting change."
        imageUrl="/images/195056c7-05dd-43c0-9995-9b279580e187.png"
        imageAlt="Our dedicated staff"
        buttonText="OUR STAFF"
        buttonUrl="/staff"
      />

      {/* Our Programs - Left Image */}
      <LeftImageProgram
        title="Our Programs"
        description="Our programs are designed to meet the diverse needs of our community, from alleviating hunger and providing clothing to hosting community events and outreach initiatives. Through services like our food pantry, clothing closet, and monthly outreaches, we address immediate needs while creating pathways for long-term stability and empowerment."
        imageUrl="/images/195056c7-05dd-43c0-9995-9b279580e187.png"
        imageAlt="Our community programs"
        buttonText="OUR PROGRAMS"
        buttonUrl="/programs"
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

export default AboutPage;