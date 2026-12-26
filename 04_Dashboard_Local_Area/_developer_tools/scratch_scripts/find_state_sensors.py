with open('app.js', 'r', encoding='utf-8', errors='replace') as f:
    lines = f.readlines()

for i, l in enumerate(lines):
    if 'state.sensors' in l:
        print(f"{i+1}: {l.strip()}")

