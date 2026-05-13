import React from 'react';

const CurrentPartners = () => {
  const partners = [
    {
      name: "Christ's Light Co",
      logo: "/images/516b292e-984b-4662-8e72-8961ba88594a.png",
      biography: "Since 1991, Christ's Light Co has been a steadfast partner in our mission to serve the community. Their unwavering support has helped us expand our food pantry services and reach more families in need throughout the Kansas City area."
    },
    {
      name: "HyVee",
      logo: "/images/8dd8bf87-c903-40ae-814a-d79b1bbc90fe.png",
      biography: "HyVee has been instrumental in providing fresh produce and essential food items to our pantry. Their commitment to community wellness aligns perfectly with our mission, and their regular donations help ensure our shelves stay stocked with nutritious options."
    },
    {
      name: "Harvesters Community Food Network",
      logo: "/images/f7ec714e-f231-4a29-980b-b30d63b4bc5b.png",
      biography: "As our primary food distribution partner, Harvesters Community Food Network enables us to access bulk food supplies at reduced costs. This partnership allows us to maximize every donation dollar and serve significantly more families in our community."
    }
  ];

  return (
    <section className="py-16" style={{ backgroundColor: '#ffffff' }}>
      <div className="container mx-auto px-4 max-w-6xl">
        <h2 className="text-3xl font-bold text-center mb-12 text-gray-900">
          Our Valued Partners
        </h2>
        <div className="grid md:grid-cols-2 gap-8">
          {partners.map((partner, index) => {
            const isLastAndOdd = index === partners.length - 1 && partners.length % 2 !== 0;
            return (
              <div 
                key={index} 
                className={`rounded-lg transition-shadow duration-300 p-8 flex flex-col items-center gap-6 border-b-4 ${
                  isLastAndOdd ? 'md:col-span-2' : ''
                }`}
                style={{ backgroundColor: '#f1f1f1', borderBottomColor: '#005c97', boxShadow: '0 0 20px rgba(0,0,0,0.3)' }}
              >
                <div className="flex-shrink-0">
                  <img 
                    src={partner.logo} 
                    alt={`${partner.name} logo`} 
                    className="h-20 w-auto object-contain"
                  />
                </div>
                <div className="flex-1 text-center">
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{partner.name}</h3>
                  <p className="text-gray-600 leading-relaxed">{partner.biography}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CurrentPartners;