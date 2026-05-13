import React from 'react';
import StaffHero from '@/shared/components/heroes/StaffHero';
import RightImageStaff from './components/RightImageStaff';
import LeftImageStaff from './components/LeftImageStaff';
import BackgroundImageSection from '../Programs/components/BackgroundImageSection';

const StaffPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <StaffHero />
      
      {/* Brian Hughes - Right Image */}
      <RightImageStaff
        name="Brian Hughes"
        position="Executive Director"
        biography="After 25 years in corporate transportation, and more than ten years of helping others, Brian knew he had to do more. In 2018 he founded the Kansas City Dream Center to pursue his true calling: to transform lives and create new beginnings. As the president of the Kansas City Dream Center, he oversees daily operations with a heart full of compassion. Married to his wife, Shelly, for 27 years, they have one son who actually served the homeless before Brian. A fun fact about Brian is that he is proficient in Spanish, conversational in Arabic and excessively enjoys experiencing other cultures."
        imageUrl="/api/placeholder/600/600"
        imageAlt="Brian Hughes in a blue Kansas City Dream Center shirt, smiling"
      />

      {/* Luke Vaughan - Left Image */}
      <LeftImageStaff
        name="Luke Vaughan"
        position="Director of Community Outreach"
        biography="The driving force behind our outreach efforts, Luke manages our food and clothing pantry, oversees volunteers, and runs our social media. Born and raised in the San Francisco Bay Area, he and his wife Melissa relocated to Kansas City in January 2024, following a call from God. With a background in full-time youth ministry, Luke is passionate about serving those in need and embodying the hands and feet of Jesus. In his free time he enjoys watching sports, movies, and spending quality time with Melissa."
        imageUrl="/api/placeholder/600/600"
        imageAlt="Luke in a blue Kansas City Dream Center polo shirt, smiling"
      />

      {/* Patty Finn - Right Image */}
      <RightImageStaff
        name="Patty Finn"
        position="Pantry Coordinator"
        biography="Beginning her journey with the Dream Center in 2018, Patty began volunteering alongside her husband, John. With a deep passion for serving others, she embraced her role within the community. After retiring as an occupational therapist in the spring, Patty joined the staff as the Food and Clothing Pantry Coordinator, striving to make the pantry accessible to all and meet the community's needs. Outside the Dream Center, she enjoys time with her husband, five adult children and grandkids. Patty is also an active member of her church in Kansas City, Kansas."
        imageUrl="/api/placeholder/600/600"
        imageAlt="Patty in a grey Kansas City Dream Center polo shirt, smiling"
      />

      {/* Jen Jones - Left Image */}
      <LeftImageStaff
        name="Jen Jones"
        position="Outreach Coordinator"
        biography="Pursuing her true passion in mission work, Jen joined the Kansas City Dream Center as Outreach Coordinator in 2024 after a successful career in retail management. Inspired by a strong calling to serve others that she felt in 2021, she began volunteering with the Dream Center, which eventually guided her into her current role. As Outreach Coordinator, Jen dedicates her time and energy to helping those in need across the community. Outside of her work, she loves spending time with her daughter, playing board games, and going on mission trips to support communities beyond Kansas City."
        imageUrl="/api/placeholder/600/600"
        imageAlt="Picture of Jen Jones the outreach coordinator at the Kansas City Dream Center"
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

export default StaffPage;