import React, { useState, useEffect } from 'react';

const LocationTime = () => {
  const [time, setTime] = useState(new Date());
  const [location, setLocation] = useState('Loading...');

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    
    // Get user's location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${position.coords.latitude}&longitude=${position.coords.longitude}&localityLanguage=en`)
            .then(res => res.json())
            .then(data => setLocation(data.city || data.locality || 'Unknown Location'))
            .catch(() => setLocation('Location unavailable'));
        },
        () => setLocation('Location unavailable')
      );
    } else {
      setLocation('Location not supported');
    }

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="fixed bottom-4 right-4 bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-3 text-white text-sm">
      <div className="flex items-center gap-2 mb-1">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <span>{location}</span>
      </div>
      <div className="flex items-center gap-2">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>{time.toLocaleTimeString()}</span>
      </div>
    </div>
  );
};

export default LocationTime;