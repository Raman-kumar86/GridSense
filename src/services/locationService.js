// Location Service
export const getUserLocation = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        });
      },
      (error) => {
        reject(error);
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0
      }
    );
  });
};

// Default location (New York City) if geolocation fails
export const getDefaultLocation = () => {
  return {
    latitude: 28.6139,
    longitude: 77.2090,
    accuracy: null
  };
};

// Calculate energy cost based on usage and rates
export const calculateEnergyCost = (usageKwh, ratePerKwh) => {
  return usageKwh * ratePerKwh;
};

// Generate realistic energy usage data based on location and time
export const generateRealisticUsageData = (location, utilityRate) => {
  const baseUsage = 30; // kWh per day base
  const seasonalFactor = Math.sin((Date.now() / 1000 / 60 / 60 / 24 / 365) * 2 * Math.PI) * 0.3 + 1;
  const randomFactor = 0.8 + Math.random() * 0.4;
  
  const dailyUsage = baseUsage * seasonalFactor * randomFactor;
  const dailyCost = dailyUsage * utilityRate.residential;
  
  return {
    dailyUsage: Math.round(dailyUsage * 10) / 10,
    dailyCost: Math.round(dailyCost * 100) / 100,
    monthlyUsage: Math.round(dailyUsage * 30 * 10) / 10,
    monthlyCost: Math.round(dailyCost * 30 * 100) / 100,
    utilityCompany: utilityRate.utility_name
  };
};

export default {
  getUserLocation,
  getDefaultLocation,
  calculateEnergyCost,
  generateRealisticUsageData
};