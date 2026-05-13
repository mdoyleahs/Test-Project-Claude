import React from 'react';
import { useMissions } from '../../hooks/useMissions';

const MissionOpportunities: React.FC = () => {
  const { data: missions, isLoading, error } = useMissions();

  if (isLoading) {
    return (
      <section className="py-16" style={{ backgroundColor: '#f1f1f1', boxShadow: 'inset 0 8px 16px rgba(0,0,0,0.15), inset 0 -8px 16px rgba(0,0,0,0.15)' }}>
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">SERVE WITH US!</h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              Be a part of our mission to transform lives and uplift communities through Christ. Join us for hands-on service in Kansas City and make a lasting impact.
            </p>
          </div>
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            <p className="mt-2 text-gray-600">Loading mission opportunities...</p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-16" style={{ backgroundColor: '#f1f1f1', boxShadow: 'inset 0 8px 16px rgba(0,0,0,0.15), inset 0 -8px 16px rgba(0,0,0,0.15)' }}>
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">SERVE WITH US!</h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              Be a part of our mission to transform lives and uplift communities through Christ. Join us for hands-on service in Kansas City and make a lasting impact.
            </p>
          </div>
          <div className="text-center">
            <p className="text-red-600">Error loading mission opportunities. Please try again later.</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16" style={{ backgroundColor: '#f1f1f1', boxShadow: 'inset 0 8px 16px rgba(0,0,0,0.15), inset 0 -8px 16px rgba(0,0,0,0.15)' }}>
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-4">SERVE WITH US!</h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Be a part of our mission to transform lives and uplift communities through Christ. Join us for hands-on service in Kansas City and make a lasting impact.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {missions?.map((mission) => (
            <div key={mission.id} className="text-center">
              <div className="mb-4">
                <img
                  src={mission.image}
                  alt={mission.title}
                  className="w-full h-48 object-cover rounded-lg"
                  style={{ boxShadow: '0 0 20px rgba(0,0,0,0.3)' }}
                />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-3">{mission.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                {mission.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default MissionOpportunities;