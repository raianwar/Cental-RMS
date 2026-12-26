with open('app.js', 'r', encoding='utf-8', errors='replace') as f:
    lines = f.readlines()

for i, l in enumerate(lines):
    if 'function updatesimpleoperatorview' in l.lower():
        for j in range(i, min(len(lines), i+80)):
            print(f"{j+1}: {lines[j].strip()}")
        break

