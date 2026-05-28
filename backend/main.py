import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database.db import engine, Base
from routes import auth_routes, review_routes, user_routes

# Create database tables automatically
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Code Reviewer API",
    description="Backend services for AI Code Reviewer SaaS application",
    version="1.0.0"
)

# Configure CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for local testing convenience
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routes
app.include_router(auth_routes.router)
app.include_router(review_routes.router)
app.include_router(user_routes.router)

@app.get("/")
def home():
    return {
        "message": "AI Code Reviewer API is running.",
        "documentation": "/docs"
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
