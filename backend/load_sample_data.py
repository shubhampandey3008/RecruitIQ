import json
import requests
from pathlib import Path

def load_sample_data():
    """Load sample candidate data into the database"""
    
    # Read sample data
    sample_data_path = Path(__file__).parent / "sample_data.json"
    with open(sample_data_path, 'r') as f:
        candidates = json.load(f)
    
    # Send to API
    api_url = "http://localhost:8000/candidates/bulk"
    
    try:
        response = requests.post(api_url, json=candidates)
        response.raise_for_status()
        
        print(f"Successfully loaded {len(candidates)} candidates")
        print("Response:", response.json())
        
    except requests.exceptions.RequestException as e:
        print(f"Error loading data: {e}")
        if hasattr(e, 'response') and e.response is not None:
            print("Response content:", e.response.text)

if __name__ == "__main__":
    load_sample_data()
