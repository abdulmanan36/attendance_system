import torch
import numpy as np
from facenet_pytorch import MTCNN, InceptionResnetV1
from PIL import Image
import io
import base64
from typing import Optional, Tuple, List
import cv2


class FaceRecognitionModel:
    """Face recognition model using FaceNet (InceptionResnetV1)"""
    
    def __init__(self):
        """Initialize MTCNN for face detection and InceptionResnetV1 for embeddings"""
        self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        print(f"Using device: {self.device}")
        
        # Initialize MTCNN for face detection
        self.mtcnn = MTCNN(
            image_size=160,
            margin=0,
            min_face_size=20,
            thresholds=[0.6, 0.7, 0.7],
            factor=0.709,
            post_process=True,
            device=self.device
        )
        
        # Initialize InceptionResnetV1 for face embeddings
        self.model = InceptionResnetV1(pretrained='vggface2').eval().to(self.device)
        print("FaceNet model loaded successfully")
    
    def preprocess_image(self, image_data: str) -> Optional[Image.Image]:
        """
        Preprocess image from base64 string
        
        Args:
            image_data: Base64 encoded image string
            
        Returns:
            PIL Image or None if invalid
        """
        try:
            # Remove data URL prefix if present
            if ',' in image_data:
                image_data = image_data.split(',')[1]
            
            # Decode base64
            image_bytes = base64.b64decode(image_data)
            image = Image.open(io.BytesIO(image_bytes))
            
            # Convert to RGB if needed
            if image.mode != 'RGB':
                image = image.convert('RGB')
            
            return image
        except Exception as e:
            print(f"Error preprocessing image: {e}")
            return None
    
    def detect_face(self, image: Image.Image) -> Optional[torch.Tensor]:
        """
        Detect face in image and return aligned face tensor
        
        Args:
            image: PIL Image
            
        Returns:
            Face tensor (160x160) or None if no face detected
        """
        try:
            # Detect and align face
            face_tensor = self.mtcnn(image)
            
            if face_tensor is None:
                print("No face detected in image")
                return None
            
            return face_tensor
        except Exception as e:
            print(f"Error detecting face: {e}")
            return None
    
    def generate_embedding(self, face_tensor: torch.Tensor) -> np.ndarray:
        """
        Generate 512-dimensional face embedding
        
        Args:
            face_tensor: Aligned face tensor from MTCNN
            
        Returns:
            512-dimensional embedding as numpy array
        """
        try:
            # Add batch dimension if needed
            if face_tensor.dim() == 3:
                face_tensor = face_tensor.unsqueeze(0)
            
            # Move to device
            face_tensor = face_tensor.to(self.device)
            
            # Generate embedding
            with torch.no_grad():
                embedding = self.model(face_tensor)
            
            # Convert to numpy and normalize
            embedding = embedding.cpu().numpy()[0]
            embedding = embedding / np.linalg.norm(embedding)
            
            return embedding
        except Exception as e:
            print(f"Error generating embedding: {e}")
            return None
    
    def process_image_to_embedding(self, image_data: str) -> Tuple[Optional[np.ndarray], str]:
        """
        Complete pipeline: image -> face detection -> embedding
        
        Args:
            image_data: Base64 encoded image string
            
        Returns:
            Tuple of (embedding array, error message)
        """
        # Preprocess image
        image = self.preprocess_image(image_data)
        if image is None:
            return None, "Invalid image data"
        
        # Detect face
        face_tensor = self.detect_face(image)
        if face_tensor is None:
            return None, "No face detected in image"
        
        # Generate embedding
        embedding = self.generate_embedding(face_tensor)
        if embedding is None:
            return None, "Failed to generate face embedding"
        
        return embedding, ""
    
    def compare_embeddings(self, embedding1: np.ndarray, embedding2: np.ndarray) -> float:
        """
        Compare two face embeddings using cosine similarity
        
        Args:
            embedding1: First face embedding
            embedding2: Second face embedding
            
        Returns:
            Similarity score (0-1, higher is more similar)
        """
        # Cosine similarity
        similarity = np.dot(embedding1, embedding2)
        return float(similarity)
    
    def find_best_match(
        self, 
        query_embedding: np.ndarray, 
        stored_embeddings: List[dict],
        threshold: float = 0.6
    ) -> Tuple[Optional[str], float]:
        """
        Find best matching employee from stored embeddings
        
        Args:
            query_embedding: Embedding from captured image
            stored_embeddings: List of dicts with 'employee_id' and 'embedding'
            threshold: Minimum similarity threshold for match
            
        Returns:
            Tuple of (employee_id, confidence_score) or (None, 0.0)
        """
        best_match_id = None
        best_score = 0.0
        
        for stored in stored_embeddings:
            try:
                employee_id = stored['employee_id']
                stored_embedding = np.array(stored['embedding'])
                
                # Calculate similarity
                similarity = self.compare_embeddings(query_embedding, stored_embedding)
                
                if similarity > best_score:
                    best_score = similarity
                    best_match_id = employee_id
            except Exception as e:
                print(f"Error comparing with employee {stored.get('employee_id')}: {e}")
                continue
        
        # Return match only if above threshold
        if best_score >= threshold:
            return best_match_id, best_score
        else:
            return None, best_score


# Singleton instance
face_model = FaceRecognitionModel()
