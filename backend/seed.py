"""Database seeder – creates default categories and admin user for Xpense Tracker."""
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from app.database import SessionLocal
from app.models import User, Category
from app.utils.auth import hash_password


def seed():
    db = SessionLocal()
    try:
        # ── Admin user ───────────────────────────────────────────
        admin = db.query(User).filter(User.email == "admin@xpensetracker.com").first()
        if not admin:
            admin = User(
                name="Admin",
                email="admin@xpensetracker.com",
                password_hash=hash_password("Admin@123"),
                role="admin",
            )
            db.add(admin)
            print("[SUCCESS] Admin user created: admin@xpensetracker.com / Admin@123")
        else:
            print("[INFO] Admin user already exists")

        # ── Default categories ───────────────────────────────────
        defaults = [
            ("Food & Dining", "expense", "#FF6B6B", "Food"),
            ("Transportation", "expense", "#4ECDC4", "Transport"),
            ("Housing", "expense", "#45B7D1", "House"),
            ("Entertainment", "expense", "#96C93D", "Fun"),
            ("Shopping", "expense", "#DDA0DD", "Shop"),
            ("Healthcare", "expense", "#FF8C42", "Health"),
            ("Education", "expense", "#6C5CE7", "Edu"),
            ("Utilities", "expense", "#00B894", "Util"),
            ("Salary", "income", "#00B894", "Salary"),
            ("Freelance", "income", "#6C5CE7", "Freelance"),
            ("Investments", "income", "#FDCB6E", "Invest"),
            ("Other Income", "income", "#74B9FF", "Other"),
        ]

        existing = db.query(Category).filter(Category.is_default == True).count()
        if existing == 0:
            for name, cat_type, color, icon in defaults:
                db.add(Category(name=name, type=cat_type, color=color, icon=icon, is_default=True))
            print(f"[SUCCESS] Created {len(defaults)} default categories")
        else:
            print(f"[INFO] {existing} default categories already exist")

        db.commit()
        print("\n[FINISH] Database seeded successfully!")

    except Exception as e:
        db.rollback()
        print(f"[ERROR] Error seeding database: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
