import os
from PIL import Image
import sys

def convert_to_webp(directory):
    print(f"Scanning {directory}...")
    count = 0
    for root, dirs, files in os.walk(directory):
        for file in files:
            if file.lower().endswith(('.png', '.jpg', '.jpeg')):
                file_path = os.path.join(root, file)
                file_name, ext = os.path.splitext(file_path)
                webp_path = f"{file_name}.webp"
                
                # Skip if webp already exists and is newer
                if os.path.exists(webp_path):
                    continue
                
                try:
                    with Image.open(file_path) as img:
                        print(f"Converting {file} to WebP...")
                        img.save(webp_path, 'WEBP', quality=85)
                        count += 1
                except Exception as e:
                    print(f"Error converting {file}: {e}")
    print(f"Finished. Converted {count} images.")

if __name__ == "__main__":
    try:
        import PIL
    except ImportError:
        print("Pillow not installed. Please run 'pip install Pillow'")
        sys.exit(1)
        
    assets_dir = os.path.join(os.getcwd(), 'assets')
    if os.path.exists(assets_dir):
        convert_to_webp(assets_dir)
    else:
        print(f"Assets directory not found at {assets_dir}")
