import serial, struct, time

def calc_crc(data):
    crc = 0xFFFF
    for pos in data:
        crc ^= pos
        for _ in range(8):
            if (crc & 1) != 0: crc = (crc >> 1) ^ 0xA001
            else: crc >>= 1
    return struct.pack('<H', crc)

# Let's inspect by making an HTTP request to /api/live or let's read the serial port
# Wait, server.py is running. Let's see what server.py can tell us, or stop server.py briefly to do deep register dump!
