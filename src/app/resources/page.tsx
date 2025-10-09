"use client";

import React, { useEffect, useRef, useState } from 'react';

// Helper function to dynamically import Leaflet on the client side only
const useLeaflet = () => {
  const [L, setL] = useState(null);
  useEffect(() => {
    if (typeof window !== 'undefined') {
      import('leaflet').then(module => {
        setL(module);
      }).catch(err => {
        console.error("Failed to load Leaflet:", err);
      });
    }
  }, []);
  return L;
};

// Haversine formula to calculate distance
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

const FOURSQUARE_API_KEY = "PKBYC4SYQ30VWHS14ZNQD04XUK52RCUCEECVS2TMAS4O1TQR";

export default function Resources() {
  const L = useLeaflet();
  const mapRef = useRef(null);
  const [pincode, setPincode] = useState('');
  const [places, setPlaces] = useState([]);
  const [mapInstance, setMapInstance] = useState(null);
  const [markers, setMarkers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Initialize Map
  useEffect(() => {
    if (L && mapRef.current && !mapInstance) {
      const initialMap = L.map(mapRef.current).setView([20.5937, 78.9629], 5);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(initialMap);
      setMapInstance(initialMap);
    }

    return () => {
      if (mapInstance) {
        mapInstance.remove();
      }
    };
  }, [L, mapInstance]);

  // Search Logic
  const findPsychiatrists = async () => {
    if (!pincode || !L || !mapInstance) {
      console.error("Map not ready or pincode missing.");
      return;
    }
    
    setIsLoading(true);
    markers.forEach(m => mapInstance.removeLayer(m));
    setMarkers([]);
    setPlaces([]);

    try {
      const geoRes = await fetch(`https://nominatim.openstreetmap.org/search?postalcode=${pincode}&country=India&format=json`);
      const geoData = await geoRes.json();

      if (!geoData || geoData.length === 0) {
        console.error("Could not find coordinates for this pincode");
        return;
      }

      const lat = parseFloat(geoData[0].lat);
      const lon = parseFloat(geoData[0].lon);

      mapInstance.setView([lat, lon], 14);

      let foundPlaces = [];
      
      try {
        const fsRes = await fetch(`https://api.foursquare.com/v3/places/search?query=psychiatrist&ll=${lat},${lon}&limit=20`, {
          headers: { "Accept": "application/json", "Authorization": FOURSQUARE_API_KEY }
        });
        const fsData = await fsRes.json();
        if (fsData.results && fsData.results.length > 0) {
          foundPlaces = fsData.results.map(place => ({
            name: place.name,
            lat: place.geocodes.main.latitude,
            lon: place.geocodes.main.longitude,
            address: place.location.formatted_address
          }));
        }
      } catch (err) {
        console.log("Foursquare error:", err);
      }

      if (foundPlaces.length === 0) {
        const radius = 5000;
        const overpassQuery = `[out:json];(node["healthcare"="psychiatrist"](around:${radius},${lat},${lon});node["amenity"="clinic"](around:${radius},${lat},${lon});node["amenity"="hospital"](around:${radius},${lat},${lon}););out center;`;
        const osmRes = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(overpassQuery)}`);
        const osmData = await osmRes.json();
        foundPlaces = osmData.elements.map(el => ({
          name: el.tags.name || "Psychiatrist/Clinic",
          lat: el.lat,
          lon: el.lon,
          address: el.tags.address || ""
        }));
      }

      if (foundPlaces.length === 0) {
        console.log("No psychiatrists found near this pincode");
      }

      foundPlaces.forEach(p => p.distance = getDistance(lat, lon, p.lat, p.lon));
      foundPlaces.sort((a, b) => a.distance - b.distance);

      const newMarkers = [];
      foundPlaces.forEach((p, index) => {
        const marker = L.marker([p.lat, p.lon]).addTo(mapInstance)
          .bindPopup(`<b>${p.name}</b><br>${p.address}<br>Distance: ${p.distance.toFixed(2)} km`);

        if (index === 0) {
          marker.openPopup(); 
        }
        newMarkers.push(marker);
      });
      setMarkers(newMarkers);
      setPlaces(foundPlaces);

      if (newMarkers.length > 0) {
        const group = new L.featureGroup(newMarkers);
        mapInstance.fitBounds(group.getBounds().pad(0.5));
      }

    } catch (error) {
        console.error("An error occurred during the search:", error);
    } finally {
        setIsLoading(false);
    }
  };
  
  const showOnMap = (place, index) => {
    if (mapInstance && markers[index]) {
        mapInstance.setView([place.lat, place.lon], 16);
        markers[index].openPopup();
    }
  };

  const categories = [
    {
      title: "Understanding ADHD",
      desc: "Learn about symptoms, diagnosis, and the science behind ADHD in children and adults."
    },
    {
      title: "Parenting Strategies",
      desc: "Evidence-based techniques for managing behavior and supporting your child's growth."
    },
    {
      title: "School Support",
      desc: "Advocate for your child with IEPs, 504 plans, and classroom accommodations."
    },
    {
      title: "Daily Routines",
      desc: "Create structure with effective schedules, time management, and organizational systems."
    },
    {
      title: "Common Questions",
      desc: "Get answers to frequently asked questions from parents and caregivers."
    },
    {
      title: "Expert Insights",
      desc: "Access research-backed articles and perspectives from mental health professionals."
    }
  ];

  const articles = [
    {
      title: "Recognizing ADHD in Young Children",
      desc: "Early signs and symptoms to watch for, plus when to seek professional evaluation."
    },
    {
      title: "Homework Without the Hassle",
      desc: "Practical tips to make homework time less stressful and more productive for everyone."
    },
    {
      title: "Building Executive Function Skills",
      desc: "Activities and strategies to strengthen planning, organization, and self-control."
    },
    {
      title: "Managing Emotions and Meltdowns",
      desc: "Understanding emotional regulation challenges and tools to help your child cope better."
    },
    {
      title: "ADHD Medication: What to Know",
      desc: "A balanced look at medication options, benefits, side effects, and making informed decisions."
    },
    {
      title: "Celebrating Strengths and Talents",
      desc: "Focus on your child's unique abilities, creativity, and positive qualities beyond the diagnosis."
    }
  ];

  return (
    <>
      <link rel="stylesheet" href="https://unpkg.com/leaflet/dist/leaflet.css" />

      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
        
        {/* Hero Header */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-900/30 border-2 border-blue-300 dark:border-blue-700 rounded-3xl p-8 sm:p-12 text-center mb-12 shadow-lg">
          <div className="inline-block px-4 py-1 bg-blue-200 dark:bg-blue-800 rounded-full text-sm font-medium text-blue-800 dark:text-blue-200 mb-4">
            Knowledge Hub
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-4 text-gray-900 dark:text-white">
            Your Guide to Understanding ADHD
          </h1>
          <p className="text-lg text-gray-700 dark:text-gray-300 max-w-2xl mx-auto">
            Expert resources, practical strategies, and compassionate support for families navigating ADHD together.
          </p>
        </div>

        {/* Find Psychiatrists Section */}
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border-2 border-purple-300 dark:border-purple-700 rounded-3xl p-6 sm:p-10 mb-12 shadow-xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-purple-600 dark:bg-purple-500 rounded-full flex items-center justify-center text-2xl">
              🩺
            </div>
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-purple-900 dark:text-purple-200">
                Find Mental Health Professionals Near You
              </h2>
            </div>
          </div>
          
          <p className="text-gray-700 dark:text-gray-300 mb-6 text-base sm:text-lg">
            Connect with qualified psychiatrists and mental health specialists in your area. Enter your pincode to discover nearby professionals who can provide assessment, diagnosis, and treatment support.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <input
              type="text"
              id="pincode"
              placeholder="Enter your pincode (e.g., 400001)"
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              className="flex-1 p-4 border-2 border-purple-300 dark:border-purple-600 rounded-xl text-base focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white transition-all"
              disabled={isLoading || !L}
            />
            <button
              onClick={findPsychiatrists}
              disabled={isLoading || !L}
              className="px-8 py-4 bg-purple-600 text-white font-semibold rounded-xl hover:bg-purple-700 active:scale-95 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Searching...' : L ? 'Search Nearby' : 'Loading Map...'}
            </button>
          </div>

          {/* Map Container */}
          <div 
            ref={mapRef} 
            className="w-full rounded-2xl border-2 border-purple-200 dark:border-purple-700 shadow-2xl overflow-hidden"
            style={{ height: '500px' }}
          >
            {!L && (
              <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                  <p>Loading map library...</p>
                </div>
              </div>
            )}
          </div>

          {/* Results Section */}
          {(places.length > 0 || isLoading) && (
            <div className="mt-8">
              <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
                <span className="text-2xl">📍</span>
                Search Results 
                <span className="text-purple-600 dark:text-purple-400">({places.length} found)</span>
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {places.map((p, index) => (
                  <div
                    key={index}
                    className={`relative rounded-xl p-5 shadow-md hover:shadow-xl transition-all hover:-translate-y-1 ${
                      index === 0 
                        ? 'bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/30 border-2 border-green-400 dark:border-green-600' 
                        : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700'
                    }`}
                  >
                    {index === 0 && (
                      <div className="absolute -top-2 -right-2 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow">
                        Nearest
                      </div>
                    )}
                    <h4 className="font-bold text-lg mb-2 text-gray-900 dark:text-white">{p.name}</h4>
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-2 min-h-[40px]">
                      📍 {p.address || 'Address not available'}
                    </p>
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-purple-700 dark:text-purple-400">
                        🚗 {p.distance.toFixed(2)} km away
                      </p>
                      <button
                        onClick={() => showOnMap(p, index)}
                        className="px-4 py-2 text-sm bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 active:scale-95 transition-all shadow"
                      >
                        View on Map
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              {places.length === 0 && !isLoading && (
                <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                  Enter a pincode and click "Search Nearby" to find mental health professionals in your area.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Resource Categories */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold mb-3 text-gray-900 dark:text-white">
            Explore Resource Categories
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8 text-lg">
            Navigate through different topics to find the information and support you need.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat) => (
              <div
                key={cat.title}
                className="group bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-md hover:shadow-2xl hover:-translate-y-2 hover:border-blue-400 dark:hover:border-blue-500 transition-all cursor-pointer"
              >
                <h3 className="font-bold text-xl mb-3 text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {cat.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                  {cat.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Featured Articles */}
        <div>
          <h2 className="text-3xl font-bold mb-3 text-gray-900 dark:text-white">
            Featured Articles & Guides
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8 text-lg">
            In-depth articles with actionable advice from experts and experienced parents.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article, i) => (
              <article
                key={i}
                className="group bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-md hover:shadow-2xl hover:-translate-y-2 hover:border-purple-400 dark:hover:border-purple-500 transition-all cursor-pointer"
              >
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/50 rounded-full flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">
                  📚
                </div>
                <h3 className="font-bold text-xl mb-3 text-gray-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                  {article.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                  {article.desc}
                </p>
              </article>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-8 sm:p-12 text-center shadow-2xl">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Need More Support?
          </h2>
          <p className="text-blue-100 text-lg mb-6 max-w-2xl mx-auto">
            Join our community, connect with other families, and access additional resources to help your journey.
          </p>
          <button className="px-8 py-4 bg-white text-purple-600 font-bold rounded-xl hover:bg-gray-100 active:scale-95 transition-all shadow-lg">
            Explore Community Resources
          </button>
        </div>
      </section>
    </>
  );
}