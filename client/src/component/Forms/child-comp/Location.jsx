import React, { useState } from 'react';
import '../Form.css'

// Turns GPS coordinates into district and state using BigDataCloud's free
// client-side lookup (no API key needed; meant for a browser looking up its
// own location). India's districts are administrative level 5.
async function lookUpPlace(latitude, longitude) {
  const response = await fetch(
    `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
  );
  if (!response.ok) throw new Error(`Lookup failed (${response.status})`);
  const data = await response.json();
  const admin = data.localityInfo?.administrative || [];
  const district = admin.find((a) => a.adminLevel === 5)?.name || '';
  return { district, state: data.principalSubdivision || '' };
}

const GEO_ERRORS = {
  1: 'Location permission was denied. Allow location access for this site in your browser settings and try again.',
  2: 'Your location could not be found. Check that location (GPS) is turned on and try again.',
  3: 'Finding your location took too long. Please try again.',
};

const LocationButton = ({ setter, name, heading }) => {
  const [coordinates, setCoordinates] = useState({ latitude: null, longitude: null });
  const [locationDetails, setLocationDetails] = useState({ district: '', state: '' });
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const getLocation = () => {
    setError('');
    if (!navigator.geolocation) {
      setError('This browser cannot share your location.');
      return;
    }
    setStatus('Finding your location...');
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setCoordinates({ latitude, longitude });
        setter((prev) => ({ ...prev, [name]: { latitude, longitude } }));

        setStatus('Looking up district and state...');
        try {
          const place = await lookUpPlace(latitude, longitude);
          setLocationDetails(place);
          setter((prev) => ({ ...prev, [name]: { latitude, longitude, ...place } }));
          setStatus('');
        } catch {
          setStatus('');
          setError('The location was saved, but the district and state could not be looked up. You can continue.');
        }
      },
      (geoError) => {
        setStatus('');
        setError(GEO_ERRORS[geoError.code] || 'Your location could not be found. Please try again.');
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 60000 }
    );
  };

  return (
    <div className="location-button-container">
      <h3>{heading} : Location :</h3>
      <button type="button" className="location-button" onClick={getLocation} disabled={!!status}>
        {status ? 'Please wait...' : 'Get Current Location'}
      </button>
      {status && <p>{status}</p>}
      {error && <p style={{ color: '#b42318' }}>{error}</p>}
      {coordinates.latitude && coordinates.longitude && (
        <div className="coordinates-display">
          <p>Latitude: {coordinates.latitude}</p>
          <p>Longitude: {coordinates.longitude}</p>
        </div>
      )}
      {(locationDetails.district || locationDetails.state) && (
        <div className="location-details-display">
          <p>District: {locationDetails.district}</p>
          <p>State: {locationDetails.state}</p>
        </div>
      )}
    </div>
  );
};

export default LocationButton;
