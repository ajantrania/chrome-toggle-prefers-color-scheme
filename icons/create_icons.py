#!/usr/bin/env python3
"""
Script to create PNG icon files for Chrome extension
Creates 4 sets of icons in different sizes (16x16, 32x32, 48x48, 128x128)
Enhanced version with thicker borders and letter indicators (D/L)
"""

from PIL import Image, ImageDraw, ImageFont
import os

# Define colors
COLORS = {
    'off_circle': '#CCCCCC',
    'off_line': '#666666', 
    'off_border': '#999999',
    'system_light': '#FFFFFF',
    'system_dark': '#333333',
    'system_accent': '#007ACC',
    'dark_fill': '#1a1a1a',
    'dark_border': '#CCCCCC',  # Light border for dark icons
    'light_fill': '#FFFFFF',
    'light_border': '#888888',  # Medium gray border for light icons
    'light_accent': '#FFD700'
}

def hex_to_rgb(hex_color):
    """Convert hex color to RGB tuple"""
    hex_color = hex_color.lstrip('#')
    return tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4))

def create_off_icon(size):
    """Create OFF state icon - gray circle with diagonal line"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Circle with border
    margin = max(1, size // 16)
    circle_coords = [margin, margin, size - margin, size - margin]
    
    # Draw circle fill
    draw.ellipse(circle_coords, fill=hex_to_rgb(COLORS['off_circle']))
    
    # Draw circle border
    border_width = max(1, size // 32)
    for i in range(border_width):
        draw.ellipse([margin + i, margin + i, size - margin - i, size - margin - i], 
                    outline=hex_to_rgb(COLORS['off_border']))
    
    # Draw diagonal line
    line_width = max(2, size // 8)
    line_margin = size // 4
    draw.line([(line_margin, line_margin), (size - line_margin, size - line_margin)], 
              fill=hex_to_rgb(COLORS['off_line']), width=line_width)
    
    return img

def create_system_icon(size):
    """Create SYSTEM state icon - split circle with accent"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    margin = max(1, size // 16)
    center_x = size // 2
    
    # Left half (light)
    draw.pieslice([margin, margin, size - margin, size - margin], 
                  90, 270, fill=hex_to_rgb(COLORS['system_light']))
    
    # Right half (dark)
    draw.pieslice([margin, margin, size - margin, size - margin], 
                  270, 90, fill=hex_to_rgb(COLORS['system_dark']))
    
    # Add accent based on size
    if size <= 32:
        # Small blue dot in center
        dot_size = max(2, size // 8)
        dot_coords = [center_x - dot_size, size//2 - dot_size, 
                     center_x + dot_size, size//2 + dot_size]
        draw.ellipse(dot_coords, fill=hex_to_rgb(COLORS['system_accent']))
    else:
        # Blue border accent for larger sizes
        border_width = max(1, size // 32)
        for i in range(border_width):
            draw.ellipse([margin + i, margin + i, size - margin - i, size - margin - i], 
                        outline=hex_to_rgb(COLORS['system_accent']))
    
    return img

def get_font_for_size(size):
    """Get appropriate font for the given icon size"""
    try:
        # Try to use Arial Bold, fallback to default if not available
        font_size = {16: 11, 32: 22, 48: 34, 128: 85}.get(size, size // 1.5)
        try:
            # Try Arial Bold first
            font = ImageFont.truetype("Arial Bold.ttf", font_size)
        except:
            try:
                # Try Arial.ttf with bold simulation
                font = ImageFont.truetype("Arial.ttf", font_size)
            except:
                try:
                    # Try system fonts on macOS
                    font = ImageFont.truetype("/System/Library/Fonts/Arial.ttf", font_size)
                except:
                    try:
                        # Try Helvetica on macOS as fallback
                        font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", font_size)
                    except:
                        # Use default font as last resort
                        font = ImageFont.load_default()
        return font
    except:
        return ImageFont.load_default()

def create_dark_icon(size):
    """Create DARK state icon - dark circle with thicker light border and 'D' letter"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Use minimal padding but account for thicker border
    margin = 2 if size <= 32 else 3
    circle_coords = [margin, margin, size - margin, size - margin]
    
    # Draw dark circle fill
    draw.ellipse(circle_coords, fill=hex_to_rgb(COLORS['dark_fill']))
    
    # Draw thicker light border (50% thicker than before)
    border_width = 2 if size <= 32 else 3
    for i in range(border_width):
        draw.ellipse([margin + i, margin + i, size - margin - i, size - margin - i], 
                    outline=hex_to_rgb(COLORS['dark_border']))
    
    # Add "D" letter in the center
    font = get_font_for_size(size)
    letter = "D"
    
    # Get text bounding box for centering
    bbox = draw.textbbox((0, 0), letter, font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]
    
    # Calculate position to center the text
    text_x = (size - text_width) // 2
    text_y = (size - text_height) // 2 - bbox[1]  # Account for font baseline
    
    # Draw the letter in light color for contrast
    draw.text((text_x, text_y), letter, fill=hex_to_rgb('#DDDDDD'), font=font)
    
    return img

def create_light_icon(size):
    """Create LIGHT state icon - white circle with thicker gray border and 'L' letter"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Use minimal padding but account for thicker border
    margin = 2 if size <= 32 else 3
    circle_coords = [margin, margin, size - margin, size - margin]
    
    # Draw white circle fill
    draw.ellipse(circle_coords, fill=hex_to_rgb(COLORS['light_fill']))
    
    # Draw thicker gray border (50% thicker than before)
    border_width = 2 if size <= 32 else 3
    for i in range(border_width):
        draw.ellipse([margin + i, margin + i, size - margin - i, size - margin - i], 
                    outline=hex_to_rgb(COLORS['light_border']))
    
    # Add "L" letter in the center
    font = get_font_for_size(size)
    letter = "L"
    
    # Get text bounding box for centering
    bbox = draw.textbbox((0, 0), letter, font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]
    
    # Calculate position to center the text
    text_x = (size - text_width) // 2
    text_y = (size - text_height) // 2 - bbox[1]  # Account for font baseline
    
    # Draw the letter in dark color for contrast
    draw.text((text_x, text_y), letter, fill=hex_to_rgb('#333333'), font=font)
    
    return img

def main():
    """Create optimized dark and light icon files"""
    sizes = [16, 32, 48, 128]
    states = {
        'dark': create_dark_icon,
        'light': create_light_icon
    }
    
    script_dir = os.path.dirname(os.path.abspath(__file__))
    
    print("Creating enhanced icons with thicker borders and letter indicators...")
    print("DARK icons: Very dark circle (#1a1a1a) with thicker light border (#CCCCCC) and 'D' letter")
    print("LIGHT icons: White circle (#FFFFFF) with thicker gray border (#888888) and 'L' letter")
    print("Using thicker borders and centered letter indicators for better identification\n")
    
    for state_name, create_func in states.items():
        for size in sizes:
            filename = f"{state_name}-{size}.png"
            filepath = os.path.join(script_dir, filename)
            
            print(f"Creating {filename}...")
            icon = create_func(size)
            icon.save(filepath, 'PNG')
            print(f"Saved {filepath}")
    
    print(f"\nAll 8 optimized PNG icon files created successfully!")
    print("Files created:")
    for state in states.keys():
        for size in sizes:
            print(f"  {state}-{size}.png")

if __name__ == "__main__":
    main()