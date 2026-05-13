
import React from 'react';
import { Link } from 'react-router-dom';

const ActionSection = () => {
  return (
    <section className="w-full" style={{ boxShadow: 'inset 0 0 30px rgba(0,0,0,0.08)' }}>
      <div className="w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 w-full">
          
          <Link to="/partner" className="bg-[#16659f] text-white p-8 flex flex-col items-center justify-center text-center min-h-[120px]">
            <div className="flex items-center gap-4 max-w-xs mx-auto">
              <div className="flex-shrink-0">
                <img 
                  src="/images/b1121805-bccb-4afb-a166-b54fd374d965.png" 
                  alt="Handshake" 
                  className="h-8 object-contain" 
                />
              </div>
              <div className="text-left">
                <h3 className="text-lg font-bold mb-1">Partner</h3>
                <p className="text-sm leading-tight">
                  Become a partner today<br />
                  and make a difference.
                </p>
              </div>
            </div>
          </Link>

          <Link to="/volunteer-opportunities" className="bg-[#015c9e] text-white p-8 flex flex-col items-center justify-center text-center min-h-[120px]">
            <div className="flex items-center gap-4 max-w-xs mx-auto">
              <div className="flex-shrink-0">
                <img 
                  src="/images/75b19287-33c3-4578-9017-5f12ae1cd947.png" 
                  alt="People carrying box" 
                  className="h-8 object-contain" 
                />
              </div>
              <div className="text-left">
                <h3 className="text-lg font-bold mb-1">Volunteer</h3>
                <p className="text-sm leading-tight">
                  Volunteer today to<br />
                  change lives!
                </p>
              </div>
            </div>
          </Link>

          <Link to="/pantry" className="bg-[#16659f] text-white p-8 flex flex-col items-center justify-center text-center min-h-[120px]">
            <div className="flex items-center gap-4 max-w-xs mx-auto">
              <div className="flex-shrink-0">
                <img 
                  src="/images/155bd030-008c-4901-809e-75a0121df75b.png" 
                  alt="Medical hand" 
                  className="h-8 object-contain" 
                />
              </div>
              <div className="text-left">
                <h3 className="text-lg font-bold mb-1">Pantry / Despensa</h3>
                <p className="text-sm leading-tight">
                  Book an Appointment<br />
                  Today!
                </p>
              </div>
            </div>
          </Link>

        </div>
      </div>
    </section>
  );
};

export default ActionSection;
