import time
import random

def run_inference(ingest_data: dict, lease_id: str):
    """
    Simulates running the dual-detector (RandomForest + Rule-based) pipeline 
    over the ingested satellite multi-band array.
    """
    print(f"[Inference Engine] Loading model weights for segmentation...")
    time.sleep(1)
    
    print(f"[Inference Engine] Running ML change detection on scene {ingest_data['scene_id']}...")
    time.sleep(2)
    
    print(f"[Inference Engine] Running Rule-based boundary + NDVI loss thresholds...")
    time.sleep(1.5)
    
    # Generate some slightly random but realistic metrics
    ml_conf = round(random.uniform(0.75, 0.95), 3)
    rule_conf = round(random.uniform(0.70, 0.90), 3)
    
    ml_detected = round(random.uniform(20.0, 50.0), 1)
    ml_outside = round(random.uniform(2.0, 10.0), 1)
    
    rule_detected = ml_detected * round(random.uniform(0.9, 1.1), 2)
    rule_outside = ml_outside * round(random.uniform(0.85, 1.15), 2)
    
    # Final fusion
    combined_conf = round((ml_conf * 0.6) + (rule_conf * 0.4) + 0.02, 3)
    agreement = round(min(ml_conf, rule_conf) / max(ml_conf, rule_conf), 2)
    
    print(f"[Inference Engine] Fusion complete. Agreement: {agreement}")
    
    return {
        "ml": {"confidence": ml_conf, "detectedHa": ml_detected, "outsideHa": ml_outside},
        "rule": {"confidence": rule_conf, "detectedHa": round(rule_detected, 1), "outsideHa": round(rule_outside, 1)},
        "combined": {"confidence": combined_conf, "detectedHa": ml_detected, "outsideHa": ml_outside},
        "agreement": agreement,
        "scene": ingest_data["scene_id"],
        "capturedAt": ingest_data["captured_at"]
    }
