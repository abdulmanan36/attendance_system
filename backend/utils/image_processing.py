import base64
import io
from PIL import Image
import numpy as np
from typing import Optional, Tuple


def validate_base64_image(image_data: str) -> Tuple[bool, str]:
    """
    Validate base64 encoded image
    
    Args:
        image_data: Base64 encoded image string
        
    Returns:
        Tuple of (is_valid, error_message)
    """
    try:
        # Remove data URL prefix if present
        if ',' in image_data:
            image_data = image_data.split(',')[1]
        
        # Try to decode
        image_bytes = base64.b64decode(image_data)
        
        # Try to open as image
        image = Image.open(io.BytesIO(image_bytes))
        
        # Check image size (should be reasonable)
        if image.size[0] < 50 or image.size[1] < 50:
            return False, "Image too small (minimum 50x50 pixels)"
        
        if image.size[0] > 4000 or image.size[1] > 4000:
            return False, "Image too large (maximum 4000x4000 pixels)"
        
        return True, ""
    except Exception as e:
        return False, f"Invalid image data: {str(e)}"


def decode_base64_image(image_data: str) -> Optional[Image.Image]:
    """
    Decode base64 string to PIL Image
    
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
        print(f"Error decoding image: {e}")
        return None


def resize_image(image: Image.Image, max_size: int = 1024) -> Image.Image:
    """
    Resize image while maintaining aspect ratio
    
    Args:
        image: PIL Image
        max_size: Maximum dimension size
        
    Returns:
        Resized PIL Image
    """
    # Get current size
    width, height = image.size
    
    # Check if resize needed
    if width <= max_size and height <= max_size:
        return image
    
    # Calculate new size
    if width > height:
        new_width = max_size
        new_height = int(height * (max_size / width))
    else:
        new_height = max_size
        new_width = int(width * (max_size / height))
    
    # Resize
    return image.resize((new_width, new_height), Image.Resampling.LANCZOS)


def image_to_base64(image: Image.Image, format: str = "JPEG") -> str:
    """
    Convert PIL Image to base64 string
    
    Args:
        image: PIL Image
        format: Image format (JPEG, PNG, etc.)
        
    Returns:
        Base64 encoded string
    """
    buffer = io.BytesIO()
    image.save(buffer, format=format)
    image_bytes = buffer.getvalue()
    return base64.b64encode(image_bytes).decode('utf-8')
