from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import base64
from io import BytesIO
from PIL import Image
import torch
import torchvision.transforms as transforms
import torchvision.models as models
import torch.nn as nn
import numpy as np

app = FastAPI(title="Breed Recognition AI Service")

class ImageRequest(BaseModel):
    image: str  # base64 encoded image

# Load model (replace with your trained model)
def load_model():
    model = models.resnet50(pretrained=True)
    
    # Indian cattle and buffalo breeds
    num_classes = 17  # Adjust based on your dataset
    model.fc = nn.Linear(model.fc.in_features, num_classes)
    
    # TODO: Load your trained weights here
    # model.load_state_dict(torch.load('path/to/your/trained_model.pth'))
    
    model.eval()
    return model

# Image preprocessing
transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

# Breed mapping (update with your actual classes)
BREED_CLASSES = [
    'Gir', 'Holstein Friesian', 'Jersey', 'Red Sindhi', 'Sahiwal',
    'Tharparkar', 'Kankrej', 'Murrah', 'Mehsana', 'Jaffarabadi',
    'Surti', 'Nagpuri', 'Pandharpuri', 'Toda', 'Banni', 'Chilika', 'Other'
]

# Load model once at startup
model = load_model()

@app.post("/predict")
async def predict_breed(request: ImageRequest):
    try:
        # Decode base64 image
        image_data = base64.b64decode(request.image.split(',')[-1])  # Remove data:image/jpeg;base64, prefix if present
        image = Image.open(BytesIO(image_data)).convert('RGB')
        
        # Preprocess image
        input_tensor = transform(image).unsqueeze(0)
        
        # Make prediction
        with torch.no_grad():
            outputs = model(input_tensor)
            probabilities = torch.nn.functional.softmax(outputs[0], dim=0)
            
            # Get top 3 predictions
            top_prob, top_indices = torch.topk(probabilities, 3)
            
            predictions = []
            for i in range(3):
                predictions.append({
                    "breed": BREED_CLASSES[top_indices[i].item()],
                    "confidence": float(top_prob[i].item())
                })
        
        return {
            "success": True,
            "predictions": predictions
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")

@app.get("/health")
async def health_check():
    return {"status": "AI service running", "model_loaded": True}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)
