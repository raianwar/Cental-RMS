with open('index.html', 'r', encoding='utf-8', errors='replace') as f:
    lines = f.readlines()

for i, l in enumerate(lines):
    if any(k in l.lower() for k in ['irrad', 'pyrano', 'weather', 'wp-2s']):
        print(f"{i+1}: {l.strip()[:110]}")

