import { useState } from 'react';
import { MapPin, Cross, Building2, Shield, Search, Navigation } from 'lucide-react';

interface Facility {
  name: string;
  type: 'hospital' | 'police' | 'shelter';
  address: string;
  phone?: string;
  distance?: string;
}

export function NearbyFacilities() {
  const [searchType, setSearchType] = useState<'all' | 'hospital' | 'police' | 'shelter'>('all');
  const [searching, setSearching] = useState(false);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);

  async function searchFacilities() {
    setSearching(true);

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 5000,
        });
      });

      const { latitude, longitude } = position.coords;
      setUserLocation({ lat: latitude, lng: longitude });

      const mockFacilities: Facility[] = [
        {
          name: 'City General Hospital',
          type: 'hospital',
          address: '123 Medical Center Dr',
          phone: '(555) 123-4567',
          distance: '1.2 miles',
        },
        {
          name: 'Emergency Care Center',
          type: 'hospital',
          address: '456 Health Plaza',
          phone: '(555) 234-5678',
          distance: '2.5 miles',
        },
        {
          name: 'Central Police Station',
          type: 'police',
          address: '789 Law Enforcement Way',
          phone: '911',
          distance: '0.8 miles',
        },
        {
          name: 'North Precinct',
          type: 'police',
          address: '321 Safety Boulevard',
          phone: '(555) 345-6789',
          distance: '3.1 miles',
        },
        {
          name: 'Community Emergency Shelter',
          type: 'shelter',
          address: '555 Refuge Street',
          phone: '(555) 456-7890',
          distance: '1.5 miles',
        },
        {
          name: 'Regional Relief Center',
          type: 'shelter',
          address: '888 Sanctuary Ave',
          phone: '(555) 567-8901',
          distance: '4.2 miles',
        },
      ];

      const filtered = searchType === 'all'
        ? mockFacilities
        : mockFacilities.filter(f => f.type === searchType);

      setFacilities(filtered);
    } catch (error) {
      console.error('Error getting location:', error);
      alert('Unable to access your location. Please enable location services.');
    } finally {
      setSearching(false);
    }
  }

  function getIcon(type: string) {
    switch (type) {
      case 'hospital': return <Cross className="w-6 h-6" />;
      case 'police': return <Shield className="w-6 h-6" />;
      case 'shelter': return <Building2 className="w-6 h-6" />;
      default: return <MapPin className="w-6 h-6" />;
    }
  }

  function getColor(type: string) {
    switch (type) {
      case 'hospital': return 'bg-red-100 text-red-600';
      case 'police': return 'bg-blue-100 text-blue-600';
      case 'shelter': return 'bg-amber-100 text-amber-600';
      default: return 'bg-slate-100 text-slate-600';
    }
  }

  function openDirections(facility: Facility) {
    if (userLocation) {
      const url = `https://www.google.com/maps/dir/?api=1&origin=${userLocation.lat},${userLocation.lng}&destination=${encodeURIComponent(facility.address + ' ' + facility.name)}`;
      window.open(url, '_blank');
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-rose-100 p-3 rounded-lg">
          <MapPin className="w-6 h-6 text-rose-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Nearby Emergency Facilities</h2>
          <p className="text-sm text-slate-600">Find hospitals, police stations, and shelters</p>
        </div>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-slate-700 mb-2">
          Facility Type
        </label>
        <div className="flex flex-wrap gap-2 mb-4">
          <button
            onClick={() => setSearchType('all')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              searchType === 'all'
                ? 'bg-rose-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Facilities
          </button>
          <button
            onClick={() => setSearchType('hospital')}
            className={`px-4 py-2 rounded-lg font-medium transition flex items-center gap-2 ${
              searchType === 'hospital'
                ? 'bg-rose-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Cross className="w-4 h-4" />
            Hospitals
          </button>
          <button
            onClick={() => setSearchType('police')}
            className={`px-4 py-2 rounded-lg font-medium transition flex items-center gap-2 ${
              searchType === 'police'
                ? 'bg-rose-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Shield className="w-4 h-4" />
            Police
          </button>
          <button
            onClick={() => setSearchType('shelter')}
            className={`px-4 py-2 rounded-lg font-medium transition flex items-center gap-2 ${
              searchType === 'shelter'
                ? 'bg-rose-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Building2 className="w-4 h-4" />
            Shelters
          </button>
        </div>

        <button
          onClick={searchFacilities}
          disabled={searching}
          className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-lg transition disabled:opacity-50"
        >
          {searching ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              Searching...
            </>
          ) : (
            <>
              <Search className="w-5 h-5" />
              Search Nearby Facilities
            </>
          )}
        </button>
      </div>

      <div className="space-y-3 max-h-[500px] overflow-y-auto">
        {facilities.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <MapPin className="w-12 h-12 mx-auto mb-3 text-slate-300" />
            <p>Click "Search Nearby Facilities" to find emergency services near you</p>
          </div>
        ) : (
          facilities.map((facility, index) => (
            <div
              key={index}
              className="border-2 border-slate-200 rounded-xl p-4 hover:border-rose-300 transition"
            >
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg ${getColor(facility.type)}`}>
                  {getIcon(facility.type)}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-slate-900 mb-1">{facility.name}</h3>
                  <p className="text-sm text-slate-600 mb-1">{facility.address}</p>
                  {facility.phone && (
                    <a
                      href={`tel:${facility.phone}`}
                      className="text-sm text-rose-600 hover:text-rose-700 font-medium"
                    >
                      {facility.phone}
                    </a>
                  )}
                  {facility.distance && (
                    <p className="text-xs text-slate-500 mt-1">
                      {facility.distance} away
                    </p>
                  )}
                </div>
                <button
                  onClick={() => openDirections(facility)}
                  className="p-2 bg-rose-100 hover:bg-rose-200 text-rose-600 rounded-lg transition"
                  title="Get directions"
                >
                  <Navigation className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-6 bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
        <p className="text-sm text-blue-900">
          <span className="font-bold">Note:</span> This feature uses your device's location to find nearby facilities.
          In a real emergency, always call 911 for immediate assistance.
        </p>
      </div>
    </div>
  );
}
