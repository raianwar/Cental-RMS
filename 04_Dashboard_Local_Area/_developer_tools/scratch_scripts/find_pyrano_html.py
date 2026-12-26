with open('index.html', 'r', encoding='utf-8', errors='replace') as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if any(k in line.lower() for k in ['pyrano', 'weather station', 'radiasi', 'wp-2s', 'sensor cuaca']):
        for j in range(max(0, i-1), min(len(lines), i+8)):
            print(f"{j+1}: {lines[j]}", end="")
        print("-" * 50)

