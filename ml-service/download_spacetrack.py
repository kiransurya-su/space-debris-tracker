import requests
import pandas as pd
import sys

# Query for up to 10,000 recent Conjunction Data Messages (CDM)
query_url = "https://www.space-track.org/basicspacedata/query/class/cdm_public/LIMIT/10000/format/csv/emptyresult/show"

def download_data():
    username = "inbox.kiran123@gmail.com"
    password = "KiranSurya_2512"

    session = requests.Session()
    login_data = {
        'identity': username,
        'password': password
    }

    print("\nAuthenticating with Space-Track.org...")
    
    # 1. Send Login POST Request
    login_req = session.post("https://www.space-track.org/ajaxauth/login", data=login_data)
    
    if login_req.status_code != 200:
         print(f"❌ Login Failed! HTTP Status: {login_req.status_code}")
         sys.exit(1)
         
    print("✅ Authenticated successfully!")

    # 2. Download the CDM data
    print("Downloading 10,000 real satellite conjunction records... (this may take a minute)")
    response = session.get(query_url)
    
    if response.status_code != 200:
        print(f"❌ Failed to download data. HTTP Status: {response.status_code}")
        print(response.text[:500])
        sys.exit(1)

    # 3. Save the RAW CSV response
    filename = "real_space_track_cdm.csv"
    with open(filename, 'w') as file:
        file.write(response.text)
        
    print(f"✅ Success! Downloaded real collision data to: {filename}")
    
    # Logout cleanly
    session.get("https://www.space-track.org/ajaxauth/logout")

if __name__ == "__main__":
    download_data()
