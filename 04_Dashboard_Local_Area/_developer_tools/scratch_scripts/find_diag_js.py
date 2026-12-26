with open('setup.html', 'r', encoding='utf-8', errors='replace') as f:
    lines = f.readlines()

for i, l in enumerate(lines):
    if 'serial' in l.lower() and ('carddiag' in l.lower() or 'msgdiag' in l.lower() or 'badgediag' in l.lower() or 'results' in l.lower()):
        for j in range(max(0, i-2), min(len(lines), i+10)):
            print(f"{j+1}: {lines[j].strip()}")
        print("-" * 50)

