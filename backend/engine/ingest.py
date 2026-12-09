import time
from datetime import datetime

def ingest_scene(lease_id: str):
    """
    Simulates querying Sentinel Hub API for the latest scene
    over a bounding box, checking cloud cover, and downloading L2A arrays.
    """
    print(f"[Ingest Engine] Querying latest Sentinel-2 scene for lease {lease_id}...")
    # Simulate network/processing delay
    time.sleep(2)
    
    scene_id = f"S2A_MSIL2A_{datetime.utcnow().strftime('%Y%m%dT%H%M%S')}"
    print(f"[Ingest Engine] Found scene {scene_id} with < 10% cloud cover.")
    print(f"[Ingest Engine] Downloading multi-band arrays (B02, B03, B04, B08)...")
    
    time.sleep(1.5)
    
    return {
        "scene_id": scene_id,
        "captured_at": datetime.utcnow().strftime("%d %b %Y · %H:%M IST"),
        "resolution": "10m",
        "bands": ["B02", "B03", "B04", "B08"],
        "simulated_array_size": (1024, 1024, 4)
    }
