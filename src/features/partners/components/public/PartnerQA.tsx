import React from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/shared/components/ui/accordion";

const PartnerQA = () => {
  const qaData = [
    {
      question: "Match Your Employees' Gifts",
      answer: "Enhance your company's impact by matching your employees' donations to the Kansas City Dream Center. If you have an existing matching program, please include us in your list of eligible charities. Interested in starting one? Contact our Corporate Relations team."
    },
    {
      question: "United Way Giving",
      answer: "Companies participating in the United Way Campaign can allow employees to designate their gifts to the Kansas City Dream Center. Simply include our United Way agency number on your pledge card. We're happy to send a speaker for your campaign kickoff upon request."
    },
    {
      question: "Grant Funding",
      answer: "As a 501(c)(3) non-profit, our programs align with many corporate giving initiatives. If your organization offers grants or is interested in inviting us to submit a proposal, please get in touch with us."
    },
    {
      question: "Event or Outreach Sponsorship",
      answer: "Make a difference by sponsoring one of our events or outreach programs, from holiday gift drives to community dinners. Sponsorship not only supports those in need but also builds your brand's charitable reputation. Contact us for current sponsorship opportunities."
    },
    {
      question: "Corporate Volunteering",
      answer: "Volunteering as a team at the Kansas City Dream Center is a fantastic way to build camaraderie while making a meaningful difference. Whether it's helping with maintenance, food distribution, or organizing a unique project, your team's involvement is invaluable."
    },
    {
      question: "Gifts-In-Kind",
      answer: "Donations of home goods, appliances, and other surplus inventory are always needed and appreciated. These contributions help us reduce costs and provide for those in need. We also welcome ongoing donations of toiletries, diapers, and cleaning supplies."
    }
  ];

  return (
    <section className="py-16" style={{ backgroundColor: '#ffffff' }}>
      <div className="container mx-auto px-4 max-w-4xl">
        <h2 className="text-3xl font-bold text-center mb-12 text-gray-900">
          Ways You Can Partner with Us
        </h2>
        <Accordion type="single" collapsible className="w-full space-y-4">
          {qaData.map((item, index) => (
            <AccordionItem 
              key={index} 
              value={`item-${index}`} 
              className="rounded-lg border-b-4 px-6 py-2 transition-shadow duration-300"
              style={{ 
                backgroundColor: '#f1f1f1', 
                borderBottomColor: '#005c97', 
                boxShadow: '0 0 20px rgba(0,0,0,0.3)'
              }}
            >
              <AccordionTrigger className="text-left text-base font-semibold hover:no-underline py-1" style={{ color: '#666666' }}>
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="text-gray-600 text-base leading-relaxed pt-2">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
};

export default PartnerQA;