from flask import Flask, jsonify, request
from flask_cors import CORS
from .database import engine, Base, SessionLocal
from . import models
from .engine import ingest, inference

# Create database tables
Base.metadata.create_all(bind=engine)

app = Flask(__name__)
# Enable CORS so the React frontend can fetch data
CORS(app)

def get_db():
    db = SessionLocal()
    try:
        return db
    finally:
        db.close()

# Helper to convert SQLAlchemy models to dict
def to_dict(obj):
    if obj is None:
        return None
    d = {}
    for column in obj.__table__.columns:
        d[column.name] = getattr(obj, column.name)
    return d

@app.route('/api/kpis', methods=['GET'])
def get_kpis():
    # Hardcoded for now as per api.ts, or fetch from DB if we added a model
    return jsonify([
      { "label": "Active leases", "value": "142", "meta": "9 states · 6 minerals" },
      { "label": "Monitored", "value": "128", "meta": "Weekly revisit cycle" },
      { "label": "Potential encroachments", "value": "17", "meta": "Awaiting verification" },
      { "label": "High priority", "value": "6", "meta": "Inspection recommended" },
      { "label": "Outside boundary", "value": "24.8 ha", "meta": "Rolling 90 days" },
      { "label": "Est. extraction", "value": "1.84M m³", "meta": "Volume from DEM delta" }
    ])

@app.route('/api/leases', methods=['GET'])
def list_leases():
    db = get_db()
    status = request.args.get('status')
    priority = request.args.get('priority')
    search = request.args.get('search')
    
    query = db.query(models.Lease)
    if status and status != 'all':
        query = query.filter(models.Lease.status == status)
    if priority and priority != 'all':
        query = query.filter(models.Lease.priority == priority)
        
    leases = query.all()
    results = []
    for l in leases:
        d = to_dict(l)
        if search and search.lower() not in d['id'].lower() and search.lower() not in d['operator'].lower():
            continue
        # Structure centroid
        d['centroid'] = {"lat": d.pop('centroid_lat'), "lon": d.pop('centroid_lon')}
        results.append(d)
        
    return jsonify(results)

@app.route('/api/leases/<path:lease_id>', methods=['GET'])
def get_lease(lease_id):
    db = get_db()
    lease = db.query(models.Lease).filter(models.Lease.id == lease_id).first()
    if not lease:
        return jsonify({"error": "Not found"}), 404
    d = to_dict(lease)
    d['centroid'] = {"lat": d.pop('centroid_lat'), "lon": d.pop('centroid_lon')}
    return jsonify(d)

@app.route('/api/monitoring/activity', methods=['GET'])
def list_activity():
    db = get_db()
    events = db.query(models.MonitoringEvent).all()
    return jsonify([to_dict(e) for e in events])

@app.route('/api/detection/<path:lease_id>', methods=['GET'])
def get_detection(lease_id):
    db = get_db()
    det = db.query(models.Detection).filter(models.Detection.leaseId == lease_id).first()
    if not det:
        # Fallback to MH-042 if not found as per mock
        det = db.query(models.Detection).filter(models.Detection.leaseId == "MH-042").first()
    if not det:
        return jsonify({"error": "Not found"}), 404
    
    d = to_dict(det)
    return jsonify({
        "leaseId": d["leaseId"],
        "ml": {"confidence": d["ml_confidence"], "detectedHa": d["ml_detectedHa"], "outsideHa": d["ml_outsideHa"]},
        "rule": {"confidence": d["rule_confidence"], "detectedHa": d["rule_detectedHa"], "outsideHa": d["rule_outsideHa"]},
        "combined": {"confidence": d["combined_confidence"], "detectedHa": d["combined_detectedHa"], "outsideHa": d["combined_outsideHa"]},
        "agreement": d["agreement"],
        "scene": d["scene"],
        "capturedAt": d["capturedAt"]
    })

@app.route('/api/terrain/<path:lease_id>', methods=['GET'])
def get_terrain(lease_id):
    db = get_db()
    t = db.query(models.TerrainProfile).filter(models.TerrainProfile.leaseId == lease_id).first()
    if not t:
        t = db.query(models.TerrainProfile).filter(models.TerrainProfile.leaseId == "MH-042").first()
    if not t:
        return jsonify({"error": "Not found"}), 404
    d = to_dict(t)
    d['deepestPoint'] = {"lat": d.pop('deepestPoint_lat'), "lon": d.pop('deepestPoint_lon')}
    return jsonify(d)

@app.route('/api/inspections', methods=['GET'])
def list_inspections():
    db = get_db()
    inspections = db.query(models.Inspection).all()
    return jsonify([to_dict(i) for i in inspections])

@app.route('/api/inspections/<inspection_id>', methods=['GET'])
def get_inspection(inspection_id):
    db = get_db()
    i = db.query(models.Inspection).filter(models.Inspection.id == inspection_id).first()
    if not i:
        return jsonify({"error": "Not found"}), 404
    return jsonify(to_dict(i))

@app.route('/api/history/<path:lease_id>', methods=['GET'])
def get_history(lease_id):
    db = get_db()
    history = db.query(models.PassRecord).filter(models.PassRecord.leaseId == lease_id).all()
    if not history:
        history = db.query(models.PassRecord).filter(models.PassRecord.leaseId == "MH-042").all()
    return jsonify([to_dict(h) for h in history])

@app.route('/api/imagery/<path:lease_id>', methods=['GET'])
def list_imagery(lease_id):
    db = get_db()
    # Mock filtering
    scenes = db.query(models.ImageryScene).filter(
        (models.ImageryScene.leaseId == lease_id) | (models.ImageryScene.leaseId == None)
    ).all()
    return jsonify([to_dict(s) for s in scenes])

@app.route('/api/reports', methods=['POST'])
def generate_report():
    data = request.json
    import random
    from datetime import datetime
    
    return jsonify({
        "reportId": f"MSR-{random.randint(1000, 9999)}",
        "generatedAt": datetime.utcnow().isoformat() + "Z",
        "leaseId": data.get("leaseId"),
        "sections": data.get("sections", [])
    })

@app.route('/api/scan/<path:lease_id>', methods=['POST'])
def scan_lease(lease_id):
    db = get_db()
    # 1. Trigger Ingestion
    ingest_data = ingest.ingest_scene(lease_id)
    
    # 2. Trigger ML Inference
    inference_data = inference.run_inference(ingest_data, lease_id)
    
    # 3. Update Database (Detection)
    det = db.query(models.Detection).filter(models.Detection.leaseId == lease_id).first()
    if not det:
        det = models.Detection(leaseId=lease_id)
        db.add(det)
        
    det.ml_confidence = inference_data["ml"]["confidence"]
    det.ml_detectedHa = inference_data["ml"]["detectedHa"]
    det.ml_outsideHa = inference_data["ml"]["outsideHa"]
    
    det.rule_confidence = inference_data["rule"]["confidence"]
    det.rule_detectedHa = inference_data["rule"]["detectedHa"]
    det.rule_outsideHa = inference_data["rule"]["outsideHa"]
    
    det.combined_confidence = inference_data["combined"]["confidence"]
    det.combined_detectedHa = inference_data["combined"]["detectedHa"]
    det.combined_outsideHa = inference_data["combined"]["outsideHa"]
    
    det.agreement = inference_data["agreement"]
    det.scene = inference_data["scene"]
    det.capturedAt = inference_data["capturedAt"]
    
    # 4. Update Database (MonitoringEvent)
    import datetime
    event = models.MonitoringEvent(
        time=datetime.datetime.utcnow().strftime("%d %b · %H:%M"),
        leaseId=lease_id,
        title=f"Scan complete (Conf: {det.combined_confidence*100:.1f}%)",
        detail=f"{det.combined_outsideHa} ha outside sanctioned boundary",
        kind="scan"
    )
    db.add(event)
    
    db.commit()
    
    return jsonify({
        "status": "success",
        "ingest": ingest_data,
        "inference": inference_data
    })

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8000, debug=True)
