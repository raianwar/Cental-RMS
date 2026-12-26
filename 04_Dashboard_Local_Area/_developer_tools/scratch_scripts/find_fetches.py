import re

with open('app.js', 'r', encoding='utf-8', errors='replace') as f:
    text = f.read()

fetches = re.findall(r'fetch\([\'"`]([^\'"`]+)[\'"`]\)', text)
for fe in sorted(set(fetches)):
    print(fe)

