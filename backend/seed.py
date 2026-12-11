# Copyright (c) 2026 Khoa Cao. All rights reserved.

import os
from core.database import Base, SessionLocal, engine
from core.security import hash_pass
from models.user import User
from models.organization import Organization
from models.mission import Mission
from models.drone import Drone

def seed_data():

    # Force to create 2 table Users and Missions
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    admin_default = os.getenv("SEED_ADMIN_PASSWORD", "admin123")
    pilot_default = os.getenv("SEED_PILOT_PASSWORD", "pilot123")

    ORG_FLYBY = "Flyby Operations"
    ORG_SKYGU = "SkyGuard Corp"

    test_users = [
        {"email": "admin@flyby.com", "password": admin_default, "role": "ADMIN", "org": ORG_FLYBY, "is_licensed": False},
        {"email": "admin-sk@skyguard.com", "password": admin_default, "role": "ADMIN", "org": ORG_SKYGU, "is_licensed": False},
        {"email": "pilot1@flyby.com", "password": pilot_default, "role": "PILOT", "org": ORG_FLYBY, "is_licensed": True},
        {"email": "pilot2@flyby.com", "password": pilot_default, "role": "PILOT", "org": ORG_FLYBY, "is_licensed": False},
        {"email": "pilot1-sk@skyguard.com", "password": pilot_default, "role": "PILOT", "org": ORG_SKYGU, "is_licensed": False},
        {"email": "pilot2-sk@skyguard.com", "password": pilot_default, "role": "PILOT", "org": ORG_SKYGU, "is_licensed": False},
    ]

    MODEL_F11 = "Flyby F-11 Tactical"
    MODEL_RECON = "Flyby Recon Survey"
    MODEL_CARGO = "Flyby Cargo H1"
    MODEL_INTERCEPTOR = "Flyby Interceptor S2"
    MODEL_THERMAL = "Flyby Thermal Eye T4"

    test_drones = [
        # --- 15 Drones for Flyby Operations ---
        {"name": "Flyby F-11 Alpha", "model": MODEL_F11, "serial_number": "FB-AL-001", "status": "AVAILABLE", "org": ORG_FLYBY},
        {"name": "Flyby F-11 Bravo", "model": MODEL_F11, "serial_number": "FB-BR-002", "status": "AVAILABLE", "org": ORG_FLYBY},
        {"name": "Flyby F-11 Charlie", "model": MODEL_F11, "serial_number": "FB-CH-003", "status": "AVAILABLE", "org": ORG_FLYBY},
        {"name": "Flyby F-11 Delta", "model": MODEL_F11, "serial_number": "FB-DL-004", "status": "MAINTENANCE", "org": ORG_FLYBY},
        {"name": "Flyby Recon X1", "model": MODEL_RECON, "serial_number": "FB-RC-005", "status": "AVAILABLE", "org": ORG_FLYBY},
        {"name": "Flyby Recon X2", "model": MODEL_RECON, "serial_number": "FB-RC-006", "status": "AVAILABLE", "org": ORG_FLYBY},
        {"name": "Flyby Recon X3", "model": MODEL_RECON, "serial_number": "FB-RC-007", "status": "AVAILABLE", "org": ORG_FLYBY},
        {"name": "Flyby Heavy Lifter H1", "model": MODEL_CARGO, "serial_number": "FB-HL-008", "status": "MAINTENANCE", "org": ORG_FLYBY},
        {"name": "Flyby Heavy Lifter H2", "model": MODEL_CARGO, "serial_number": "FB-HL-009", "status": "AVAILABLE", "org": ORG_FLYBY},
        {"name": "Flyby Heavy Lifter H3", "model": MODEL_CARGO, "serial_number": "FB-HL-010", "status": "AVAILABLE", "org": ORG_FLYBY},
        {"name": "Flyby Interceptor S1", "model": MODEL_INTERCEPTOR, "serial_number": "FB-IN-011", "status": "AVAILABLE", "org": ORG_FLYBY},
        {"name": "Flyby Interceptor S2", "model": MODEL_INTERCEPTOR, "serial_number": "FB-IN-012", "status": "AVAILABLE", "org": ORG_FLYBY},
        {"name": "Flyby Thermal Eye T1", "model": MODEL_THERMAL, "serial_number": "FB-TH-013", "status": "AVAILABLE", "org": ORG_FLYBY},
        {"name": "Flyby Thermal Eye T2", "model": MODEL_THERMAL, "serial_number": "FB-TH-014", "status": "MAINTENANCE", "org": ORG_FLYBY},
        {"name": "Flyby Thermal Eye T3", "model": MODEL_THERMAL, "serial_number": "FB-TH-015", "status": "AVAILABLE", "org": ORG_FLYBY},

        # --- 10 Drones for SkyGuard Corp ---
        {"name": "SkyGuard Hawk A1", "model": MODEL_F11, "serial_number": "SG-HK-001", "status": "AVAILABLE", "org": ORG_SKYGU},
        {"name": "SkyGuard Hawk A2", "model": MODEL_F11, "serial_number": "SG-HK-002", "status": "AVAILABLE", "org": ORG_SKYGU},
        {"name": "SkyGuard Hawk A3", "model": MODEL_F11, "serial_number": "SG-HK-003", "status": "MAINTENANCE", "org": ORG_SKYGU},
        {"name": "SkyGuard Scout R1", "model": MODEL_RECON, "serial_number": "SG-SC-004", "status": "AVAILABLE", "org": ORG_SKYGU},
        {"name": "SkyGuard Scout R2", "model": MODEL_RECON, "serial_number": "SG-SC-005", "status": "AVAILABLE", "org": ORG_SKYGU},
        {"name": "SkyGuard Lifter C1", "model": MODEL_CARGO, "serial_number": "SG-LF-006", "status": "AVAILABLE", "org": ORG_SKYGU},
        {"name": "SkyGuard Lifter C2", "model": MODEL_CARGO, "serial_number": "SG-LF-007", "status": "MAINTENANCE", "org": ORG_SKYGU},
        {"name": "SkyGuard Viper S1", "model": MODEL_INTERCEPTOR, "serial_number": "SG-VP-008", "status": "AVAILABLE", "org": ORG_SKYGU},
        {"name": "SkyGuard Viper S2", "model": MODEL_INTERCEPTOR, "serial_number": "SG-VP-009", "status": "AVAILABLE", "org": ORG_SKYGU},
        {"name": "SkyGuard NightEye T1", "model": MODEL_THERMAL, "serial_number": "SG-NE-010", "status": "AVAILABLE", "org": ORG_SKYGU},
    ]

    test_orgs = [
        {"name": "Flyby Operations", "total_licenses": 2},
        {"name": "SkyGuard Corp", "total_licenses": 3},
    ]

    try:

        org_map = {}

        for o in test_orgs:
            org = db.query(Organization).filter(Organization.name == o["name"]).first()
            if not org:
                org = Organization(
                    name=o["name"],
                    total_licenses=o["total_licenses"]
                )
                db.add(org)
                db.flush()
                print(f"Created {o['name']} {o['total_licenses']}")
            else:
                print(f"Created {o['name']} already exists!")
            org_map[org.name] = org.id


        for u in test_users:
            existing_user = db.query(User).filter(User.email == u["email"]).first()
            if not existing_user:
                new_user = User(
                    email=u["email"],
                    hashed_password=hash_pass(u["password"]),
                    role=u["role"],
                    organization_id=org_map[u["org"]],
                    is_licensed=u["is_licensed"]
                )
                db.add(new_user)
                print(f"Created {u['role']}: {u['email']} / {u['password']}")
            else:
                print(f"User {u['email']} already exists!")

        for d in test_drones:
                existing_drone = db.query(Drone).filter(Drone.serial_number == d["serial_number"]).first()
                if not existing_drone:
                    new_drone = Drone(
                        name=d["name"],
                        model=d["model"],
                        serial_number=d["serial_number"],
                        status=d["status"],
                        organization_id=org_map[d["org"]]
                    )
                    db.add(new_drone)
                    print(f"Created drone {d['name']}: {d['model']}")
                else:
                    print(f"Drone {d['serial_number']} already exists!")
                db.commit()
                print("-> Seeding drones completed successfully!")
        db.commit()
    
        print("-> Seeding users and drones completed successfully!")
    finally:
        db.close()
        
if __name__ == "__main__":
    seed_data()