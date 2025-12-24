import { useState, useEffect } from 'react';
import { getUtilityRates } from './nrelApi';
import { getUserLocation, getDefaultLocation, generateRealisticUsageData } from './locationService';

// Custom hook for energy data
export const useEnergyData = (apiKey) => {
  const [energyData, setEnergyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [location, setLocation] = useState(null);

  useEffect(() => {
    const fetchEnergyData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Get user location
        let userLocation;
        try {
          userLocation = await getUserLocation();
        } catch (locationError) {
          console.warn('Geolocation failed, using default location:', locationError);
          userLocation = getDefaultLocation();
        }
        
        setLocation(userLocation);

        // Get utility rates (with fallback to mock data if no API key)
        let utilityRates;
        if (apiKey) {
          try {
            utilityRates = await getUtilityRates(userLocation.latitude, userLocation.longitude, apiKey);
          } catch (apiError) {
            console.warn('API call failed, using mock data:', apiError);
            utilityRates = {
              utility_name: "Local Electric Utility",
              residential: 0.12,
              commercial: 0.10,
              industrial: 0.08
            };
          }
        } else {
          // Use mock data if no API key provided
          utilityRates = {
            utility_name: "Demo Electric Company",
            residential: 0.12,
            commercial: 0.10,
            industrial: 0.08
          };
        }

        // Generate realistic usage data
        const usageData = generateRealisticUsageData(userLocation, utilityRates);

        // Create comprehensive energy data object
        const energyData = {
          location: userLocation,
          utility: utilityRates,
          usage: usageData,
          costPredicted: {
            total: usageData.monthlyCost,
            electricity: usageData.monthlyCost * 0.85,
            gas: usageData.monthlyCost * 0.15
          },
          changeInCost: {
            yesterday: usageData.dailyCost * 1.15,
            today: usageData.dailyCost,
            decrease: 15.07
          },
          usageEstimate: {
            tillNow: usageData.dailyUsage * 0.75,
            predicted: usageData.dailyUsage,
            unit: "kWh"
          },
          activeAppliances: [
            { name: "Heating & AC", usage: (usageData.dailyUsage * 0.45).toFixed(1), unit: "kWh" },
            { name: "Water Heater", usage: (usageData.dailyUsage * 0.25).toFixed(1), unit: "kWh" },
            { name: "Refrigerator", usage: (usageData.dailyUsage * 0.15).toFixed(1), unit: "kWh" }
          ],
          energyIntensity: {
            current: (Math.random() * 20 + 30).toFixed(1),
            unit: "W/m²"
          },
          carbonFootprint: {
            emission: (usageData.dailyUsage * 0.5).toFixed(1),
            predicted: (usageData.dailyUsage * 0.6).toFixed(1),
            unit: "kg CO₂"
          }
        };

        setEnergyData(energyData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (apiKey !== undefined) {
      fetchEnergyData();
    }
  }, [apiKey]);

  return {
    energyData,
    loading,
    error,
    location,
    refetch: () => fetchEnergyData()
  };
};

export default useEnergyData;