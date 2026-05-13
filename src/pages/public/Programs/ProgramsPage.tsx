
import React from 'react';
import ProgramsHero from '@/shared/components/heroes/ProgramsHero';
import RightImageProgram from './components/RightImageProgram';
import LeftImageProgram from './components/LeftImageProgram';
import WaysToGetInvolved from './components/WaysToGetInvolved';

const ProgramsPage = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <ProgramsHero />
      
      {/* Clothing Pantry - Right Image */}
      <RightImageProgram
        title="Clothing Pantry"
        description="Step into our Clothing Pantry, a place where individuals and families can access free clothing and accessories that make a difference. From business attire for interviews to comfortable everyday outfits, our goal is to meet a variety of needs within our community. Access to clean, well-fitting clothing helps those we serve feel empowered and dignified. Volunteers are needed to assist and build relationships to ensure everyone feels welcome and supported."
        imageUrl="/images/195056c7-05dd-43c0-9995-9b279580e187.png"
        imageAlt="Clothing Pantry volunteer with Free Food sign"
        buttonText="LEARN MORE"
        buttonUrl="/clothing-pantry"
      />

      {/* Food Pantry - Left Image */}
      <LeftImageProgram
        title="Food Pantry"
        description="Stocked with a wide variety of free food, our Dream Center Pantry ensures basic necessities are within reach for anyone in need. Serving as a lifeline for those facing financial challenges, the pantry supplies fresh produce, canned goods and other essentials to help ease the strain of food insecurity. Additionally, we provide guidance on nutrition and healthy eating, encouraging recipients to make positive choices for their health. To give, receive, or volunteer, click the link below."
        imageUrl="/images/195056c7-05dd-43c0-9995-9b279580e187.png"
        imageAlt="Food Pantry volunteer with Free Food sign"
        buttonText="LEARN MORE"
        buttonUrl="/food-pantry"
      />

      {/* Street Outreach - Right Image */}
      <RightImageProgram
        title="Street Outreach"
        description="Searching for people living on the streets, under bridges and in homeless camps, our Street Outreach program delivers food, snacks, water and offers support to those in need. Our teams build trust and rapport with the homeless community, providing not only essential supplies but also information about available services and resources. With consistent engagement, we create pathways to more stable living conditions and offer hope to people in vulnerable situations."
        imageUrl="/images/195056c7-05dd-43c0-9995-9b279580e187.png"
        imageAlt="Street Outreach volunteer with Free Food sign"
        buttonText="LEARN MORE"
        buttonUrl="#"
      />

      {/* Mobile Food Distribution - Left Image */}
      <LeftImageProgram
        title="Mobile Food Distribution"
        description="Hundreds of cars line up on the first Saturday of every month for our drive-thru, Mobile Food Distribution. We provide fresh, healthy food to families including fruits, vegetables, dairy and non-perishable items. Our goal is to support the well-being of our community members and make sure no one goes hungry. Volunteers work tirelessly to organize, distribute and ensure that each family receives the assistance they need."
        imageUrl="/images/195056c7-05dd-43c0-9995-9b279580e187.png"
        imageAlt="Mobile Food Distribution volunteer with Free Food sign"
        buttonText="LEARN MORE"
        buttonUrl="#"
      />

      {/* Community Events - Right Image */}
      <RightImageProgram
        title="Community Events"
        description="Our Community Events bring neighbors together to celebrate, support, and grow as a community. From holiday celebrations like Thanksgiving and Christmas giveaways to back-to-school drives, barbecues, and kids' activities, these events are designed to serve and uplift. Each event provides resources, connection, and joy, fostering a sense of unity and hope among participants. Join us as we create lasting memories and meaningful change in our community."
        imageUrl="/images/195056c7-05dd-43c0-9995-9b279580e187.png"
        imageAlt="Community Events volunteer with Free Food sign"
        buttonText="EXPLORE OUR EVENTS"
        buttonUrl="/events"
      />

      {/* Adopt-A-Block - Left Image */}
      <LeftImageProgram
        title="Adopt-A-Block"
        description="Block by block, street by street, we are dedicated to revitalizing under-resourced neighborhoods through monthly visits. Our Adopt-A-Block program helps build relationships, clean up the community and distribute essential resources such as food. Our team also provides emotional, physical and spiritual support to meet both immediate and long-term needs. By engaging directly with residents, we foster a sense of community and collaboration, working together to create a safer and more supportive environment for everyone."
        imageUrl="/images/195056c7-05dd-43c0-9995-9b279580e187.png"
        imageAlt="Adopt-A-Block volunteer with Free Food sign"
        buttonText="LEARN MORE"
        buttonUrl="#"
      />

      {/* Kidz Jam - Right Image */}
      <RightImageProgram
        title="Kidz Jam"
        description="Bringing some fun and entertainment to kids in our service neighborhoods, our Kidz Jam events provide them with a consistent, positive presence in their lives. By building trust and offering engaging educational activities, Kidz Jam establishes a secure environment where children can be themselves and have fun. Our volunteers take on the role of mentors and role models for these kids, nurturing their personal growth and a sense of community spirit."
        imageUrl="/images/195056c7-05dd-43c0-9995-9b279580e187.png"
        imageAlt="Kidz Jam volunteer with Free Food sign"
        buttonText="LEARN MORE"
        buttonUrl="#"
      />

      {/* Ways to Get Involved */}
      <WaysToGetInvolved
        volunteerButtonUrl="/volunteer-opportunities"
        donateButtonUrl="/donations"
      />
    </div>
  );
};

export default ProgramsPage;
