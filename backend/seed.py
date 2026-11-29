# Copyright (c) 2026 Khoa Cao. All rights reserved.

import os
from core.database import Base, SessionLocal, engine
from core.security import hash_pass
from models.user import User
from models.mission import Mission
from models.drone import Drone

def seed_data():

    # Force to create 2 table Users and Missions
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    admin_default = os.getenv("SEED_ADMIN_PASSWORD", "admin123")
    pilot_default = os.getenv("SEED_PILOT_PASSWORD", "pilot123")

    test_users = [
        {"email": "admin@flyby.com", "password": admin_default, "role": "ADMIN"},
        {"email": "pilot1@flyby.com", "password": pilot_default, "role": "PILOT"},
        {"email": "pilot2@flyby.com", "password": pilot_default, "role": "PILOT"},
    ]

    MODEL_F11 = "Flyby F-11 Tactical"
    MODEL_RECON = "Flyby Recon Survey"
    MODEL_CARGO = "Flyby Cargo H1"
    MODEL_INTERCEPTOR = "Flyby Interceptor S2"
    MODEL_THERMAL = "Flyby Thermal Eye T4"

    test_drones = [
        {"name": "Flyby F-11 Alpha", "model": MODEL_F11, "serial_number": "FB-AL-001", "status": "AVAILABLE"},
        {"name": "Flyby F-11 Bravo", "model": MODEL_F11, "serial_number": "FB-BR-002", "status": "AVAILABLE"},
        {"name": "Flyby F-11 Charlie", "model": MODEL_F11, "serial_number": "FB-CH-003", "status": "AVAILABLE"},
        {"name": "Flyby F-11 Delta", "model": MODEL_F11, "serial_number": "FB-DL-004", "status": "MAINTENANCE"},
        {"name": "Flyby Recon X1", "model": MODEL_RECON, "serial_number": "FB-RC-005", "status": "AVAILABLE"},
        {"name": "Flyby Recon X2", "model": MODEL_RECON, "serial_number": "FB-RC-006", "status": "AVAILABLE"},
        {"name": "Flyby Recon X3", "model": MODEL_RECON, "serial_number": "FB-RC-007", "status": "AVAILABLE"},
        {"name": "Flyby Heavy Lifter H1", "model": MODEL_CARGO, "serial_number": "FB-HL-008", "status": "MAINTENANCE"},
        {"name": "Flyby Heavy Lifter H2", "model": MODEL_CARGO, "serial_number": "FB-HL-009", "status": "AVAILABLE"},
        {"name": "Flyby Heavy Lifter H3", "model": MODEL_CARGO, "serial_number": "FB-HL-010", "status": "AVAILABLE"},
        {"name": "Flyby Interceptor S1", "model": MODEL_INTERCEPTOR, "serial_number": "FB-IN-011", "status": "AVAILABLE"},
        {"name": "Flyby Interceptor S2", "model": MODEL_INTERCEPTOR, "serial_number": "FB-IN-012", "status": "AVAILABLE"},
        {"name": "Flyby Thermal Eye T1", "model": MODEL_THERMAL, "serial_number": "FB-TH-013", "status": "AVAILABLE"},
        {"name": "Flyby Thermal Eye T2", "model": MODEL_THERMAL, "serial_number": "FB-TH-014", "status": "MAINTENANCE"},
        {"name": "Flyby Thermal Eye T3", "model": MODEL_THERMAL, "serial_number": "FB-TH-015", "status": "AVAILABLE"},
    ]

    try:
        for u in test_users:
            existing_user = db.query(User).filter(User.email == u["email"]).first()
            if not existing_user:
                new_user = User(
                    email=u["email"],
                    hashed_password=hash_pass(u["password"]),
                    role=u["role"],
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
                        status=d["status"]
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