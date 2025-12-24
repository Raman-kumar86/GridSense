import pandas as pd
import numpy as np
from datetime import datetime, timedelta

def generate_data():
    print("Generating synthetic data...")
    
    # Configuration
    num_days = 30
    hours_total = num_days * 24
    start_date = datetime.now() - timedelta(days=num_days)
    
    dates = [start_date + timedelta(hours=i) for i in range(hours_total)]
    
    # Generate realistic usage pattern with consistent behavior to make anomalies standout
    # Base: Tighter Normal Distribution (Mean=4.0, Std=0.5)
    # This simulates a stable baseline where drops to 0 are statistically impossible
    usage_data = []
    
    for date in dates:
        hour = date.hour
        # Base load: Normal distribution
        val = np.random.normal(4.0, 0.5)
        
        # Evening peak (slight shift)
        if 18 <= hour <= 22:
            val += np.random.uniform(0.5, 1.0)
            
        # Ensure non-negative
        val = max(0.1, val)
        usage_data.append(val)
        
    df = pd.DataFrame({
        'Date': dates,
        'Usage_kWh': usage_data,
        'Customer_ID': ['CUST_001'] * hours_total
    })
    
    # Theft Injection: Drop to almost zero (Meter Bypass)
    # These will be vastly different from the 2.5 mean
    num_theft_cases = 15
    theft_indices = np.random.choice(df.index, num_theft_cases, replace=False)
    
    print(f"Injecting {num_theft_cases} clear theft anomalies (0.01 - 0.05 kWh)...")
    df.loc[theft_indices, 'Usage_kWh'] = np.random.uniform(0.01, 0.05)
    
    # Save to CSV
    output_file = 'demo_data.csv'
    df.to_csv(output_file, index=False)
    print(f"✅ Data saved to {output_file} ({len(df)} rows)")

if __name__ == "__main__":
    generate_data()
