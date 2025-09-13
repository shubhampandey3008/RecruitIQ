import google.generativeai as genai
import numpy as np
from typing import List, Optional
import os
from dotenv import load_dotenv

load_dotenv()

class EmbeddingService:
    def __init__(self):
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            raise ValueError("GEMINI_API_KEY environment variable is required")
        
        genai.configure(api_key=api_key)
        self.model = 'models/embedding-001'
    
    def create_embedding(self, text: str) -> Optional[List[float]]:
        """Create embedding for given text using Gemini"""
        try:
            if not text or not text.strip():
                return None
                
            result = genai.embed_content(
                model=self.model,
                content=text,
                task_type="semantic_similarity"
            )
            return result['embedding']
        except Exception as e:
            print(f"Error creating embedding: {e}")
            return None
    
    def calculate_similarity(self, embedding1: List[float], embedding2: List[float]) -> float:
        """Calculate cosine similarity between two embeddings"""
        try:
            if not embedding1 or not embedding2:
                return 0.0
                
            vec1 = np.array(embedding1)
            vec2 = np.array(embedding2)
            
            # Cosine similarity
            dot_product = np.dot(vec1, vec2)
            norm_product = np.linalg.norm(vec1) * np.linalg.norm(vec2)
            
            if norm_product == 0:
                return 0.0
                
            similarity = dot_product / norm_product
            return float(similarity)
        except Exception as e:
            print(f"Error calculating similarity: {e}")
            return 0.0
    
    def embedding_to_string(self, embedding: List[float]) -> str:
        """Convert embedding list to comma-separated string for storage"""
        if not embedding:
            return ""
        return ",".join(map(str, embedding))
    
    def string_to_embedding(self, embedding_str: str) -> Optional[List[float]]:
        """Convert comma-separated string back to embedding list"""
        try:
            if not embedding_str or not embedding_str.strip():
                return None
            return [float(x) for x in embedding_str.split(",")]
        except Exception as e:
            print(f"Error converting string to embedding: {e}")
            return None
