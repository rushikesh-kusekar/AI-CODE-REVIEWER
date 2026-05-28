import os
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# Determine the absolute directory where db.py is located
DB_DIR = os.path.dirname(os.path.abspath(__file__))
# Put the SQLite database in the parent 'backend/' folder absolutely
DATABASE_PATH = os.path.join(os.path.dirname(DB_DIR), "sql_app.db")
DATABASE_URL = f"sqlite:///{DATABASE_PATH}"

engine = create_engine(
    DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
