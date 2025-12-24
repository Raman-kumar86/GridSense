// Hardcoded data for demonstration purposes
// This simulates what the API would return for different locations in India only

export const mockUtilityData = {
  "Delhi": {
    utility_name: "BSES Rajdhani / BYPL / Tata Power Delhi",
    residential: 6.5,
    commercial: 8.0,
    industrial: 7.5,
    lat: 28.6139,
    lon: 77.2090,
    avg_demand_mw: 7500,
    renewable_share: 15,
    avg_outage_minutes: 35,
    grid_frequency_hz: 50,
    peak_hours: "6–10 PM",
    tariff_notes: "Subsidy up to 200 units"
  },
  "Kolkata": {
    utility_name: "CESC Limited",
    residential: 6.2,
    commercial: 7.8,
    industrial: 7.2,
    lat: 22.5726,
    lon: 88.3639,
    avg_demand_mw: 2000,
    renewable_share: 12,
    avg_outage_minutes: 45,
    grid_frequency_hz: 50,
    peak_hours: "5–9 PM",
    tariff_notes: "Fixed + energy charges"
  },
  "Mumbai": {
    utility_name: "Tata Power / Adani Electricity",
    residential: 7.1,
    commercial: 9.0,
    industrial: 8.3,
    lat: 19.0760,
    lon: 72.8777,
    avg_demand_mw: 3800,
    renewable_share: 18,
    avg_outage_minutes: 25,
    grid_frequency_hz: 50,
    peak_hours: "6–11 PM",
    tariff_notes: "TOU pilots ongoing"
  },
  "Bengaluru": {
    utility_name: "BESCOM",
    residential: 6.8,
    commercial: 8.6,
    industrial: 7.9,
    lat: 12.9716,
    lon: 77.5946,
    avg_demand_mw: 3200,
    renewable_share: 26,
    avg_outage_minutes: 40,
    grid_frequency_hz: 50,
    peak_hours: "7–10 PM",
    tariff_notes: "Solar rooftop incentives"
  },
  "Chennai": {
    utility_name: "TANGEDCO",
    residential: 6.0,
    commercial: 7.5,
    industrial: 7.0,
    lat: 13.0827,
    lon: 80.2707,
    avg_demand_mw: 2800,
    renewable_share: 24,
    avg_outage_minutes: 50,
    grid_frequency_hz: 50,
    peak_hours: "6–9 PM",
    tariff_notes: "Seasonal surcharges"
  },
  "Hyderabad": {
    utility_name: "TSSPDCL",
    residential: 6.4,
    commercial: 8.2,
    industrial: 7.6,
    lat: 17.3850,
    lon: 78.4867,
    avg_demand_mw: 3000,
    renewable_share: 20,
    avg_outage_minutes: 42,
    grid_frequency_hz: 50,
    peak_hours: "6–10 PM",
    tariff_notes: "Industrial rebates"
  },
  "Pune": {
    utility_name: "MSEDCL",
    residential: 6.5,
    commercial: 8.1,
    industrial: 7.4,
    lat: 18.5204,
    lon: 73.8567,
    avg_demand_mw: 2200,
    renewable_share: 22,
    avg_outage_minutes: 38,
    grid_frequency_hz: 50,
    peak_hours: "6–10 PM",
    tariff_notes: "Agricultural rebates available"
  },
  "Ahmedabad": {
    utility_name: "Torrent Power",
    residential: 6.3,
    commercial: 7.9,
    industrial: 7.3,
    lat: 23.0225,
    lon: 72.5714,
    avg_demand_mw: 2800,
    renewable_share: 28,
    avg_outage_minutes: 30,
    grid_frequency_hz: 50,
    peak_hours: "6–10 PM",
    tariff_notes: "Solar rooftop incentives"
  },
  "Jaipur": {
    utility_name: "JVVNL",
    residential: 6.1,
    commercial: 7.6,
    industrial: 7.0,
    lat: 26.9124,
    lon: 75.7873,
    avg_demand_mw: 1800,
    renewable_share: 35,
    avg_outage_minutes: 45,
    grid_frequency_hz: 50,
    peak_hours: "6–10 PM",
    tariff_notes: "Agricultural priority"
  },
  "Lucknow": {
    utility_name: "UPPCL",
    residential: 5.9,
    commercial: 7.4,
    industrial: 6.8,
    lat: 26.8467,
    lon: 80.9462,
    avg_demand_mw: 1600,
    renewable_share: 18,
    avg_outage_minutes: 55,
    grid_frequency_hz: 50,
    peak_hours: "6–10 PM",
    tariff_notes: "Rural subsidies available"
  },
  "Bhopal": {
    utility_name: "MPPKVVCL",
    residential: 6.2,
    commercial: 7.7,
    industrial: 7.1,
    lat: 23.2599,
    lon: 77.4126,
    avg_demand_mw: 1400,
    renewable_share: 32,
    avg_outage_minutes: 40,
    grid_frequency_hz: 50,
    peak_hours: "6–10 PM",
    tariff_notes: "Industrial growth incentives"
  },
  "Patna": {
    utility_name: "NBPDCL",
    residential: 5.8,
    commercial: 7.2,
    industrial: 6.6,
    lat: 25.5941,
    lon: 85.1376,
    avg_demand_mw: 1200,
    renewable_share: 15,
    avg_outage_minutes: 65,
    grid_frequency_hz: 50,
    peak_hours: "6–10 PM",
    tariff_notes: "Infrastructure development focus"
  },
  "Chandigarh": {
    utility_name: "Electricity Department Chandigarh",
    residential: 6.4,
    commercial: 8.0,
    industrial: 7.4,
    lat: 30.7333,
    lon: 76.7794,
    avg_demand_mw: 400,
    renewable_share: 40,
    avg_outage_minutes: 20,
    grid_frequency_hz: 50,
    peak_hours: "6–10 PM",
    tariff_notes: "Smart city initiatives"
  }
};

export const getMockUtilityData = (location) => {
  // Default to Delhi rates if no location specified
  const locationKey = location || "Delhi";
  return mockUtilityData[locationKey] || mockUtilityData["Delhi"];
};

export const suggestMockLocation = (lat, lon) => {
  if (lat == null || lon == null) return "Delhi";
  // Basic bounding boxes for Indian metros and cities
  const regions = [
    { name: "Delhi", box: { minLat: 28.3, maxLat: 28.9, minLon: 76.8, maxLon: 77.6 } },
    { name: "Kolkata", box: { minLat: 22.3, maxLat: 22.7, minLon: 88.2, maxLon: 88.6 } },
    { name: "Mumbai", box: { minLat: 18.8, maxLat: 19.3, minLon: 72.6, maxLon: 73.1 } },
    { name: "Bengaluru", box: { minLat: 12.8, maxLat: 13.2, minLon: 77.3, maxLon: 77.8 } },
    { name: "Chennai", box: { minLat: 12.9, maxLat: 13.2, minLon: 80.1, maxLon: 80.4 } },
    { name: "Hyderabad", box: { minLat: 17.2, maxLat: 17.6, minLon: 78.3, maxLon: 78.7 } },
    { name: "Pune", box: { minLat: 18.4, maxLat: 18.6, minLon: 73.7, maxLon: 74.0 } },
    { name: "Ahmedabad", box: { minLat: 22.9, maxLat: 23.1, minLon: 72.4, maxLon: 72.7 } },
    { name: "Jaipur", box: { minLat: 26.8, maxLat: 27.0, minLon: 75.6, maxLon: 75.9 } },
    { name: "Lucknow", box: { minLat: 26.7, maxLat: 26.9, minLon: 80.8, maxLon: 81.1 } },
    { name: "Bhopal", box: { minLat: 23.1, maxLat: 23.4, minLon: 77.3, maxLon: 77.5 } },
    { name: "Patna", box: { minLat: 25.5, maxLat: 25.7, minLon: 85.0, maxLon: 85.3 } },
    { name: "Chandigarh", box: { minLat: 30.6, maxLat: 30.8, minLon: 76.7, maxLon: 77.0 } }
  ];
  const hit = regions.find(r => lat >= r.box.minLat && lat <= r.box.maxLat && lon >= r.box.minLon && lon <= r.box.maxLon);
  if (hit) return hit.name;
  // If roughly in India, default to Delhi
  if (lat >= 8 && lat <= 37 && lon >= 68 && lon <= 97) return "Delhi";
  return "Delhi";
};

export const getMockUtilityDataByCoords = (lat, lon) => {
  const name = suggestMockLocation(lat, lon);
  return getMockUtilityData(name);
};

// Simulated API response format
export const createMockApiResponse = (location) => {
  const data = getMockUtilityData(location);
  return {
    inputs: {
      lat: "28.6139",
      lon: "77.2090"
    },
    errors: [],
    warnings: [],
    version: "3.1.0",
    metadata: {
      sources: ["Indian Power Grid API Simulation"]
    },
    outputs: data
  };
};

export default {
  mockUtilityData,
  getMockUtilityData,
  createMockApiResponse
};