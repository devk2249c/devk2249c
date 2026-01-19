from fastapi import FastAPI, APIRouter, HTTPException, Depends, UploadFile, File, BackgroundTasks
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import FileResponse, StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt
import aiofiles
import io
import base64

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Config
JWT_SECRET = os.environ.get('JWT_SECRET', 'storywave_secret')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24

# Create directories for audio files
AUDIO_DIR = ROOT_DIR / "audio_files"
AUDIO_DIR.mkdir(exist_ok=True)

app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ==================== MODELS ====================

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    is_premium: bool
    daily_usage: int
    last_usage_date: str

class StoryCreate(BaseModel):
    title: str
    content: str
    genre: str  # fantasy, romance, thriller
    mood: str   # calm, emotional, tense, dark
    voice: str  # male, female

class StoryUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    genre: Optional[str] = None
    mood: Optional[str] = None
    voice: Optional[str] = None

class StoryResponse(BaseModel):
    id: str
    title: str
    content: str
    genre: str
    mood: str
    voice: str
    word_count: int
    audio_url: Optional[str] = None
    share_link: Optional[str] = None
    created_at: str
    user_id: str

class AudioGenerationRequest(BaseModel):
    story_id: str

class AudioGenerationResponse(BaseModel):
    status: str
    message: str
    audio_url: Optional[str] = None
    share_link: Optional[str] = None

# ==================== AUTH HELPERS ====================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str) -> str:
    payload = {
        "user_id": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload.get("user_id")
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/signup")
async def signup(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    user = {
        "id": user_id,
        "email": user_data.email,
        "name": user_data.name,
        "password_hash": hash_password(user_data.password),
        "is_premium": False,
        "daily_usage": 0,
        "last_usage_date": datetime.now(timezone.utc).date().isoformat(),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(user)
    
    token = create_token(user_id)
    return {
        "token": token,
        "user": {
            "id": user_id,
            "email": user_data.email,
            "name": user_data.name,
            "is_premium": False,
            "daily_usage": 0,
            "last_usage_date": user["last_usage_date"]
        }
    }

@api_router.post("/auth/login")
async def login(user_data: UserLogin):
    user = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if not user or not verify_password(user_data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user["id"])
    return {
        "token": token,
        "user": {
            "id": user["id"],
            "email": user["email"],
            "name": user["name"],
            "is_premium": user.get("is_premium", False),
            "daily_usage": user.get("daily_usage", 0),
            "last_usage_date": user.get("last_usage_date", "")
        }
    }

@api_router.get("/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    # Reset daily usage if it's a new day
    today = datetime.now(timezone.utc).date().isoformat()
    if current_user.get("last_usage_date") != today:
        await db.users.update_one(
            {"id": current_user["id"]},
            {"$set": {"daily_usage": 0, "last_usage_date": today}}
        )
        current_user["daily_usage"] = 0
        current_user["last_usage_date"] = today
    
    return {
        "id": current_user["id"],
        "email": current_user["email"],
        "name": current_user["name"],
        "is_premium": current_user.get("is_premium", False),
        "daily_usage": current_user.get("daily_usage", 0),
        "last_usage_date": current_user.get("last_usage_date", "")
    }

# ==================== STORY ROUTES ====================

@api_router.post("/stories", response_model=StoryResponse)
async def create_story(story_data: StoryCreate, current_user: dict = Depends(get_current_user)):
    story_id = str(uuid.uuid4())
    word_count = len(story_data.content.split())
    
    story = {
        "id": story_id,
        "title": story_data.title,
        "content": story_data.content,
        "genre": story_data.genre,
        "mood": story_data.mood,
        "voice": story_data.voice,
        "word_count": word_count,
        "audio_url": None,
        "share_link": None,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "user_id": current_user["id"]
    }
    await db.stories.insert_one(story)
    
    return StoryResponse(**story)

@api_router.get("/stories", response_model=List[StoryResponse])
async def get_stories(current_user: dict = Depends(get_current_user)):
    stories = await db.stories.find(
        {"user_id": current_user["id"]}, 
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    return [StoryResponse(**s) for s in stories]

@api_router.get("/stories/{story_id}", response_model=StoryResponse)
async def get_story(story_id: str, current_user: dict = Depends(get_current_user)):
    story = await db.stories.find_one(
        {"id": story_id, "user_id": current_user["id"]}, 
        {"_id": 0}
    )
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")
    return StoryResponse(**story)

@api_router.put("/stories/{story_id}", response_model=StoryResponse)
async def update_story(story_id: str, story_data: StoryUpdate, current_user: dict = Depends(get_current_user)):
    story = await db.stories.find_one({"id": story_id, "user_id": current_user["id"]})
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")
    
    update_data = {k: v for k, v in story_data.model_dump().items() if v is not None}
    if "content" in update_data:
        update_data["word_count"] = len(update_data["content"].split())
    
    if update_data:
        await db.stories.update_one({"id": story_id}, {"$set": update_data})
    
    updated_story = await db.stories.find_one({"id": story_id}, {"_id": 0})
    return StoryResponse(**updated_story)

@api_router.delete("/stories/{story_id}")
async def delete_story(story_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.stories.delete_one({"id": story_id, "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Story not found")
    return {"message": "Story deleted successfully"}

# ==================== AUDIO GENERATION ====================

# Sound effect URLs (royalty-free)
SOUND_EFFECTS = {
    "footsteps": "https://cdn.freesound.org/previews/608/608645_13433814-lq.mp3",
    "wind": "https://cdn.freesound.org/previews/621/621026_14014653-lq.mp3",
    "door": "https://cdn.freesound.org/previews/104/104174_297661-lq.mp3",
    "sword": "https://cdn.freesound.org/previews/131/131135_2398403-lq.mp3",
    "ambient_calm": "https://cdn.freesound.org/previews/462/462723_9312403-lq.mp3",
    "ambient_tense": "https://cdn.freesound.org/previews/352/352659_6687862-lq.mp3",
    "ambient_dark": "https://cdn.freesound.org/previews/442/442651_7019164-lq.mp3",
    "thunder": "https://cdn.freesound.org/previews/334/334621_5809050-lq.mp3",
    "fire": "https://cdn.freesound.org/previews/568/568898_7936034-lq.mp3",
    "water": "https://cdn.freesound.org/previews/467/467919_9564290-lq.mp3"
}

# Keywords for sound effect detection
SOUND_KEYWORDS = {
    "footsteps": ["walk", "walked", "walking", "step", "steps", "footsteps", "ran", "run", "running", "approached", "paced"],
    "wind": ["wind", "breeze", "gust", "storm", "blew", "howling", "whistling"],
    "door": ["door", "opened", "closed", "knock", "knocking", "entrance", "exit", "creaked"],
    "sword": ["sword", "blade", "clash", "fight", "battle", "weapon", "struck", "slashed", "attack"],
    "thunder": ["thunder", "lightning", "storm", "rumble", "crack"],
    "fire": ["fire", "flame", "burning", "blaze", "inferno", "torch"],
    "water": ["water", "rain", "splash", "river", "ocean", "wave", "drip"]
}

def detect_sounds_in_text(text: str, mood: str) -> List[str]:
    """Detect which sound effects should be applied based on text content"""
    text_lower = text.lower()
    detected = []
    
    for sound, keywords in SOUND_KEYWORDS.items():
        for keyword in keywords:
            if keyword in text_lower:
                detected.append(sound)
                break
    
    # Add ambient based on mood
    ambient_map = {
        "calm": "ambient_calm",
        "emotional": "ambient_calm",
        "tense": "ambient_tense",
        "dark": "ambient_dark"
    }
    if mood in ambient_map:
        detected.append(ambient_map[mood])
    
    return list(set(detected))

def get_voice_for_settings(voice: str) -> str:
    """Map voice setting to OpenAI TTS voice"""
    voice_map = {
        "male": "onyx",      # Deep, authoritative
        "female": "nova"     # Energetic, expressive
    }
    return voice_map.get(voice, "nova")

@api_router.post("/generate-audio", response_model=AudioGenerationResponse)
async def generate_audio(request: AudioGenerationRequest, current_user: dict = Depends(get_current_user)):
    # Check usage limits for free users
    today = datetime.now(timezone.utc).date().isoformat()
    
    # Reset daily usage if new day
    if current_user.get("last_usage_date") != today:
        await db.users.update_one(
            {"id": current_user["id"]},
            {"$set": {"daily_usage": 0, "last_usage_date": today}}
        )
        current_user["daily_usage"] = 0
    
    # Check limit for free users
    if not current_user.get("is_premium", False) and current_user.get("daily_usage", 0) >= 2:
        raise HTTPException(
            status_code=403, 
            detail="Daily limit reached. Upgrade to Pro for unlimited generations."
        )
    
    # Get story
    story = await db.stories.find_one(
        {"id": request.story_id, "user_id": current_user["id"]}, 
        {"_id": 0}
    )
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")
    
    try:
        # Import TTS
        from emergentintegrations.llm.openai import OpenAITextToSpeech
        
        api_key = os.environ.get("EMERGENT_LLM_KEY")
        if not api_key:
            raise HTTPException(status_code=500, detail="TTS API key not configured")
        
        tts = OpenAITextToSpeech(api_key=api_key)
        voice = get_voice_for_settings(story["voice"])
        
        # Split content into paragraphs and generate audio
        paragraphs = [p.strip() for p in story["content"].split('\n\n') if p.strip()]
        if not paragraphs:
            paragraphs = [story["content"]]
        
        # Generate audio for each paragraph (limit to avoid timeout)
        audio_segments = []
        for i, para in enumerate(paragraphs[:10]):  # Limit to 10 paragraphs for MVP
            if len(para) > 4000:
                para = para[:4000]  # OpenAI TTS limit
            
            try:
                audio_bytes = await tts.generate_speech(
                    text=para,
                    model="tts-1",
                    voice=voice,
                    response_format="mp3"
                )
                audio_segments.append(audio_bytes)
            except Exception as e:
                logger.error(f"TTS error for paragraph {i}: {e}")
                continue
        
        if not audio_segments:
            raise HTTPException(status_code=500, detail="Failed to generate audio")
        
        # Combine audio segments (simple concatenation for MP3)
        combined_audio = b''.join(audio_segments)
        
        # Save audio file
        audio_filename = f"{story['id']}.mp3"
        audio_path = AUDIO_DIR / audio_filename
        
        async with aiofiles.open(audio_path, 'wb') as f:
            await f.write(combined_audio)
        
        # Generate share link
        share_link = str(uuid.uuid4())[:8]
        
        # Update story with audio URL
        audio_url = f"/api/audio/{audio_filename}"
        await db.stories.update_one(
            {"id": story["id"]},
            {"$set": {"audio_url": audio_url, "share_link": share_link}}
        )
        
        # Increment usage counter
        await db.users.update_one(
            {"id": current_user["id"]},
            {"$inc": {"daily_usage": 1}, "$set": {"last_usage_date": today}}
        )
        
        # Detect sounds that would be added (for display purposes)
        detected_sounds = detect_sounds_in_text(story["content"], story["mood"])
        
        return AudioGenerationResponse(
            status="success",
            message=f"Audio generated successfully. Detected ambience: {', '.join(detected_sounds)}",
            audio_url=audio_url,
            share_link=share_link
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Audio generation error: {e}")
        raise HTTPException(status_code=500, detail=f"Audio generation failed: {str(e)}")

@api_router.get("/audio/{filename}")
async def get_audio(filename: str):
    audio_path = AUDIO_DIR / filename
    if not audio_path.exists():
        raise HTTPException(status_code=404, detail="Audio file not found")
    return FileResponse(audio_path, media_type="audio/mpeg", filename=filename)

@api_router.get("/share/{share_link}")
async def get_shared_audio(share_link: str):
    story = await db.stories.find_one({"share_link": share_link}, {"_id": 0})
    if not story or not story.get("audio_url"):
        raise HTTPException(status_code=404, detail="Shared audio not found")
    
    return {
        "title": story["title"],
        "genre": story["genre"],
        "mood": story["mood"],
        "audio_url": story["audio_url"],
        "word_count": story["word_count"]
    }

# ==================== FILE UPLOAD ====================

@api_router.post("/upload-text")
async def upload_text_file(file: UploadFile = File(...), current_user: dict = Depends(get_current_user)):
    if not file.filename.endswith(('.txt', '.docx')):
        raise HTTPException(status_code=400, detail="Only .txt and .docx files are supported")
    
    content = ""
    if file.filename.endswith('.txt'):
        content = (await file.read()).decode('utf-8')
    elif file.filename.endswith('.docx'):
        # Basic docx handling
        import zipfile
        from xml.etree import ElementTree
        
        content_bytes = await file.read()
        with zipfile.ZipFile(io.BytesIO(content_bytes)) as z:
            with z.open('word/document.xml') as doc_xml:
                tree = ElementTree.parse(doc_xml)
                root = tree.getroot()
                ns = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
                paragraphs = root.findall('.//w:p', ns)
                text_parts = []
                for p in paragraphs:
                    texts = p.findall('.//w:t', ns)
                    para_text = ''.join(t.text for t in texts if t.text)
                    if para_text:
                        text_parts.append(para_text)
                content = '\n\n'.join(text_parts)
    
    word_count = len(content.split())
    return {
        "content": content,
        "word_count": word_count,
        "filename": file.filename
    }

# ==================== HEALTH CHECK ====================

@api_router.get("/")
async def root():
    return {"message": "StoryWave API", "status": "healthy"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now(timezone.utc).isoformat()}

# Include router and middleware
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
