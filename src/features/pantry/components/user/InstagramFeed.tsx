
import React from 'react';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/shared/components/ui/carousel';

const InstagramFeed = () => {
  // Sample Instagram posts - you can replace these with actual Instagram content
  const instagramPosts = [
    {
      id: 1,
      image: "/images/b6a102ec-df67-4c0e-8a9c-99684552e61f.png",
      caption: "Community outreach in action"
    },
    {
      id: 2,
      image: "/images/6e600431-80aa-49a9-b36e-925b51093875.png",
      caption: "Spiritual support and guidance"
    },
    {
      id: 3,
      image: "/images/f01860b5-5ff8-47ea-9c3e-84f69c03d57a.png",
      caption: "Physical needs being met"
    },
    {
      id: 4,
      image: "/images/c64db1dd-f8f4-4f49-a601-afabbedd1056.png",
      caption: "Community gathering"
    },
    {
      id: 5,
      image: "/images/b6a102ec-df67-4c0e-8a9c-99684552e61f.png",
      caption: "Making a difference together"
    }
  ];

  return (
    <section className="w-full bg-white py-8" style={{ height: '400px' }}>
      <div className="container mx-auto px-4 sm:px-8 lg:px-16 max-w-7xl h-full">
        
        {/* Title */}
        <h2 className="text-xl md:text-2xl font-montserrat font-bold text-center text-gray-900 mb-6">
          FOLLOW US ON INSTAGRAM
        </h2>
        
        {/* Instagram Carousel */}
        <div className="relative">
          <Carousel
            opts={{
              align: "start",
              loop: true,
            }}
            className="w-full"
          >
            <CarouselContent className="-ml-2 md:-ml-4">
              {instagramPosts.map((post) => (
                <CarouselItem key={post.id} className="pl-2 md:pl-4 basis-1/2 md:basis-1/3 lg:basis-1/5">
                  <div className="aspect-square overflow-hidden rounded-lg bg-gray-100 cursor-pointer hover:opacity-80 transition-opacity">
                    <img 
                      src={post.image} 
                      alt={post.caption}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="left-2" />
            <CarouselNext className="right-2" />
          </Carousel>
        </div>
        
      </div>
    </section>
  );
};

export default InstagramFeed;
