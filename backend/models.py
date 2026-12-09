from sqlalchemy import Column, Integer, String, Float, ForeignKey, JSON
from sqlalchemy.orm import relationship
from .database import Base

class Lease(Base):
    __tablename__ = "leases"
    id = Column(String, primary_key=True, index=True)
    operator = Column(String)
    location = Column(String)
    district = Column(String)
    mineral = Column(String)
    approvedAreaHa = Column(Float)
    detectedAreaHa = Column(Float)
    outsideAreaHa = Column(Float)
    volumeM3 = Column(Float)
    confidence = Column(Float)
    status = Column(String)
    priority = Column(String)
    lastScan = Column(String)
    satellite = Column(String)
    detection = Column(String)
    centroid_lat = Column(Float)
    centroid_lon = Column(Float)
    maxDepthM = Column(Float)
    meanDepthM = Column(Float)

class MonitoringEvent(Base):
    __tablename__ = "monitoring_events"
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    time = Column(String)
    leaseId = Column(String)
    title = Column(String)
    detail = Column(String)
    kind = Column(String)

class Detection(Base):
    __tablename__ = "detections"
    leaseId = Column(String, primary_key=True, index=True)
    ml_confidence = Column(Float)
    ml_detectedHa = Column(Float)
    ml_outsideHa = Column(Float)
    rule_confidence = Column(Float)
    rule_detectedHa = Column(Float)
    rule_outsideHa = Column(Float)
    combined_confidence = Column(Float)
    combined_detectedHa = Column(Float)
    combined_outsideHa = Column(Float)
    agreement = Column(Float)
    scene = Column(String)
    capturedAt = Column(String)

class TerrainProfile(Base):
    __tablename__ = "terrain_profiles"
    leaseId = Column(String, primary_key=True, index=True)
    maxDepthM = Column(Float)
    meanDepthM = Column(Float)
    affectedHa = Column(Float)
    volumeM3 = Column(Float)
    pitBottomElevationM = Column(Float)
    surfaceElevationM = Column(Float)
    deepestPoint_lat = Column(Float)
    deepestPoint_lon = Column(Float)
    demSource = Column(String)

class PassRecord(Base):
    __tablename__ = "pass_history"
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    leaseId = Column(String, index=True)
    date = Column(String)
    iso = Column(String)
    detectedHa = Column(Float)
    outsideHa = Column(Float)
    volumeM3 = Column(Float)
    maxDepthM = Column(Float)
    confidence = Column(Float)
    cloud = Column(Integer)

class Inspection(Base):
    __tablename__ = "inspections"
    id = Column(String, primary_key=True, index=True)
    leaseId = Column(String)
    operator = Column(String)
    location = Column(String)
    priority = Column(String)
    status = Column(String)
    detectedAt = Column(String)
    satellite = Column(String)
    confidence = Column(Float)
    outsideHa = Column(Float)
    volumeM3 = Column(Float)
    maxDepthM = Column(Float)
    analyst = Column(String, nullable=True)
    note = Column(String)
    audit = Column(JSON) # Store list of audit dicts

class ImageryScene(Base):
    __tablename__ = "imagery_scenes"
    id = Column(String, primary_key=True, index=True)
    leaseId = Column(String, index=True, nullable=True)
    date = Column(String)
    source = Column(String)
    resolution = Column(String)
    cloud = Column(Integer)
    bands = Column(String)
