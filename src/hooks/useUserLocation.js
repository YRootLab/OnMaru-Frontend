'use client';

import { useCallback, useEffect, useState } from 'react';




export function cityOf(latitude) {
  if (latitude >= 37.8) return '강원';
  if (latitude >= 37.1) return '서울·경기';
  if (latitude >= 36.3) return '대전·세종·충청';
  if (latitude >= 35.1) return '전라·경북';
  return '부산·경남';
}

const DEFAULT_LAT = 37.5665;

export default function useUserLocation() {
  const [latitude, setLatitude] = useState(DEFAULT_LAT);

  const [locationState, setLocationState] = useState('idle');


  const [isSecure] = useState(() => typeof window === 'undefined' || window.isSecureContext);


  useEffect(() => {
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions
        .query({ name: 'geolocation' })
        .then((result) => {
          if (result.state === 'granted') {
            navigator.geolocation.getCurrentPosition(
              (pos) => {
                const lat = pos.coords.latitude;
                setLatitude(lat);
                setLocationState('granted');
              },
              () => {
                setLocationState('denied');
              },
              { timeout: 5000, maximumAge: 600000 },
            );
          } else if (result.state === 'denied') {
            setLocationState('denied');
          }

        })
        .catch(() => {

        });
    }
  }, []);


  const requestLocation = useCallback(() => {
    if (!navigator.geolocation || locationState === 'requesting') return;

    setLocationState('requesting');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        setLatitude(lat);
        setLocationState('granted');
      },
      () => {
        setLocationState('denied');
      },
      { timeout: 5000, maximumAge: 600000 },
    );
  }, [locationState]);

  const cityName = locationState === 'granted' ? cityOf(latitude) : '서울';

  return {
    latitude,
    cityName,
    locationState,
    isSecure,
    requestLocation,
  };
}
