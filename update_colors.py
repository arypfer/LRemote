import os

files = [r'd:/LRemote/renderer.js', r'd:/LRemote/styles.css']
old_color = '#007acc'
new_color = '#2680eb'

for file_path in files:
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        if old_color in content:
            new_content = content.replace(old_color, new_color)
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(new_content)
            print(f"Updated {file_path}")
        else:
            print(f"No occurrences found in {file_path}")
    except Exception as e:
        print(f"Error processing {file_path}: {e}")
