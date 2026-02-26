from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime
from bson import ObjectId


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class ShiftBase(BaseModel):
    date: str  # ISO date string YYYY-MM-DD
    start_time: str  # HH:MM format
    end_time: str  # HH:MM format
    department: str
    location: str
    shift_type: str  # "day", "night", "swing"
    notes: Optional[str] = ""
    status: str = "scheduled"  # "scheduled", "completed", "cancelled"

class ShiftCreate(ShiftBase):
    pass

class ShiftUpdate(BaseModel):
    date: Optional[str] = None
    start_time: Optional[str] = None
    end_time: Optional[str] = None
    department: Optional[str] = None
    location: Optional[str] = None
    shift_type: Optional[str] = None
    notes: Optional[str] = None
    status: Optional[str] = None

class Shift(ShiftBase):
    id: str
    created_at: datetime
    updated_at: datetime

class StatusCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class StatusCheckCreate(BaseModel):
    client_name: str

# Helper function to convert MongoDB document to Shift
def shift_helper(shift) -> dict:
    return {
        "id": str(shift["_id"]),
        "date": shift["date"],
        "start_time": shift["start_time"],
        "end_time": shift["end_time"],
        "department": shift["department"],
        "location": shift["location"],
        "shift_type": shift["shift_type"],
        "notes": shift.get("notes", ""),
        "status": shift.get("status", "scheduled"),
        "created_at": shift.get("created_at", datetime.utcnow()),
        "updated_at": shift.get("updated_at", datetime.utcnow())
    }

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Nurse Shift Planner API"}

# Shift CRUD Endpoints
@api_router.post("/shifts", response_model=Shift)
async def create_shift(shift: ShiftCreate):
    shift_dict = shift.dict()
    shift_dict["created_at"] = datetime.utcnow()
    shift_dict["updated_at"] = datetime.utcnow()
    
    result = await db.shifts.insert_one(shift_dict)
    created_shift = await db.shifts.find_one({"_id": result.inserted_id})
    return shift_helper(created_shift)

@api_router.get("/shifts", response_model=List[Shift])
async def get_all_shifts():
    shifts = await db.shifts.find().sort("date", 1).to_list(1000)
    return [shift_helper(shift) for shift in shifts]

@api_router.get("/shifts/{shift_id}", response_model=Shift)
async def get_shift(shift_id: str):
    try:
        shift = await db.shifts.find_one({"_id": ObjectId(shift_id)})
        if shift is None:
            raise HTTPException(status_code=404, detail="Shift not found")
        return shift_helper(shift)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@api_router.put("/shifts/{shift_id}", response_model=Shift)
async def update_shift(shift_id: str, shift_update: ShiftUpdate):
    try:
        update_data = {k: v for k, v in shift_update.dict().items() if v is not None}
        update_data["updated_at"] = datetime.utcnow()
        
        result = await db.shifts.update_one(
            {"_id": ObjectId(shift_id)},
            {"$set": update_data}
        )
        
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Shift not found")
        
        updated_shift = await db.shifts.find_one({"_id": ObjectId(shift_id)})
        return shift_helper(updated_shift)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@api_router.delete("/shifts/{shift_id}")
async def delete_shift(shift_id: str):
    try:
        result = await db.shifts.delete_one({"_id": ObjectId(shift_id)})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Shift not found")
        return {"message": "Shift deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@api_router.get("/shifts/date/{date}", response_model=List[Shift])
async def get_shifts_by_date(date: str):
    shifts = await db.shifts.find({"date": date}).to_list(100)
    return [shift_helper(shift) for shift in shifts]

@api_router.get("/shifts/month/{year}/{month}", response_model=List[Shift])
async def get_shifts_by_month(year: int, month: int):
    month_str = f"{year}-{month:02d}"
    shifts = await db.shifts.find({
        "date": {"$regex": f"^{month_str}"}
    }).sort("date", 1).to_list(1000)
    return [shift_helper(shift) for shift in shifts]

# Status endpoints for health check
@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.dict()
    status_obj = StatusCheck(**status_dict)
    _ = await db.status_checks.insert_one(status_obj.dict())
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find().to_list(1000)
    return [StatusCheck(**status_check) for status_check in status_checks]

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
