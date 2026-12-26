import urllib.request, json

# Check the raw r580 registers or let's read them
# We can read /api/live or inspect registers 580..603 directly
with urllib.request.urlopen('http://localhost:8080/api/live') as resp:
    data = json.loads(resp.read().decode('utf-8'))

# Let's see what is inside inverter 1
inv1 = data['inverters'][0]
print("Inv 1 keys:", inv1.keys())
print("Inv 1:", json.dumps(inv1, indent=2))
