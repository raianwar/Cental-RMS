with open('app.js', 'r', encoding='utf-8', errors='replace') as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if any(k in line.lower() for k in ['sensorstable', 'sensor-card', 'sensortable', 'sensor_table', 'weather-card', 'device-weather', 'renderdevice']):
        for j in range(max(0, i-2), min(len(lines), i+15)):
            print(f"{j+1}: {lines[j]}", end="")
        print("-" * 50)

