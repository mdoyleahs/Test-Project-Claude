import React from 'react';
import UniversalHero from '@/shared/components/ui/universal-hero';
import RightImageProgram from '@/pages/public/Programs/components/RightImageProgram';
import LeftImageProgram from '@/pages/public/Programs/components/LeftImageProgram';
import BackgroundImageSection from '@/pages/public/Programs/components/BackgroundImageSection';

const ExperiencePage = () => {
  return (
    <>
      <UniversalHero 
        title="GAIN WORLD-CHANGING EXPERIENCE"
        description="Make a lasting impact while gaining valuable experience through our Short Term Missions or Volunteer programs. Each opportunity is tailored to help you grow and contribute meaningfully to our community. Although we don't offer room and board, we provide hands-on experiences and personal growth opportunities that align with your passions and goals. Dedicate your time to making a difference in Kansas City. Ready to support our mission? Consider making a donation today."
        images={[
          "/images/372b9e55-975a-43da-8061-5b6591f3bfed.png",
          "/images/064fb1d1-794b-4719-90c9-3f8ade60468f.png",
          "/images/c64db1dd-f8f4-4f49-a601-afabbedd1056.png"
        ]}
      />

      <RightImageProgram
        title="Volunteer"
        description="Join our team of dedicated volunteers and make a tangible difference in the lives of those in need. Whether you're mentoring children, distributing food, or helping with community outreach, your time and effort will have a lasting impact on our community. Volunteering with the Kansas City Dream Center is not just an opportunity to give back, but a chance to grow personally and connect with like-minded individuals who share your passion for service."
        buttonText="Volunteer Today"
        buttonUrl="/volunteer-opportunities"
        imageUrl="/images/372b9e55-975a-43da-8061-5b6591f3bfed.png"
        imageAlt="Volunteers helping in the community"
      />

      <LeftImageProgram
        title="Short Term Missions"
        description="Ready to make an impact in just one to two weeks? Our Short Term Missions program invites individuals, churches, and groups to serve alongside us, immersing themselves in the heart of Kansas City Dream Center's outreach. During your stay, you'll work hand-in-hand with our team, contributing to programs like Adopt-A-Block, Kidz Jam, and more. This is a transformative experience where you'll help change lives while gaining valuable insights and skills. Sign up today to embark on a mission that matters."
        buttonText="Book a Trip Today"
        buttonUrl="/contact"
        imageUrl="/images/064fb1d1-794b-4719-90c9-3f8ade60468f.png"
        imageAlt="Short term mission volunteers working together"
        backgroundColor="#f8f9fa"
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
    </>
  );
};

export default ExperiencePage;