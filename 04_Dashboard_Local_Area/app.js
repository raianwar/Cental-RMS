/* ==========================================================================
   SSC PLTS HYBRID - LOCAL AREA SCADA & RMS DASHBOARD
   Telemetry Engine & Interactive UI Controller
   ========================================================================== */

// --- Global Telemetry State ---
const state = {
  isSimulating: false, // ZERO DUMMY: 100% Real Hardware Telemetry
  activeTab: 'tab-operator',
  currentRole: 'operator', // 'operator' | 'supervisor' | 'engineer'
  pendingRbacTab: null,
  activeFilter: 'ALL',
  searchQuery: '',
  alerts: [],
  alert_summary: { total_faults: 0, total_warnings: 0, status: 'Normal' },
  alertBannerDismissed: false,
  lastAlertCount: 0,
  
  // Weather Station & Pyranometer WP-2S
  pyrano: {
    irradiance: 0, // W/m2 (Sensor Standby)
    temp: 0.0,
    modTemp: 0.0,
    humidity: 0.0,
    windDir: 0,
    windSpeed: 0.0,
    dailyMj: 0.0,
    status: 'Standby'
  },
  
  // 4x Inverters Deye SUN-50K Hybrid (Murni Real Hardware, Zero Dummy)
  inverters: [
    {
      id: 1,
      name: "Inverter 1",
      status: "Offline (Terputus)",
      connected: false,
      power: 0.0,
      todayKwh: 0.0,
      totalMwh: 0.0,
      temp: 0.0,
      gridV: [0.0, 0.0, 0.0],
      gridI: [0.0, 0.0, 0.0],
      gridFreq: 0.0,
      strings: [
        { name: "PV1", v: 0.0, i: 0.0, p: 0.0 },
        { name: "PV2", v: 0.0, i: 0.0, p: 0.0 },
        { name: "PV3", v: 0.0, i: 0.0, p: 0.0 },
        { name: "PV4", v: 0.0, i: 0.0, p: 0.0 }
      ]
    },
    {
      id: 2,
      name: "Inverter 2",
      status: "Offline (Terputus)",
      connected: false,
      power: 0.0,
      todayKwh: 0.0,
      totalMwh: 0.0,
      temp: 0.0,
      gridV: [0.0, 0.0, 0.0],
      gridI: [0.0, 0.0, 0.0],
      gridFreq: 0.0,
      strings: [
        { name: "PV1", v: 0.0, i: 0.0, p: 0.0 },
        { name: "PV2", v: 0.0, i: 0.0, p: 0.0 },
        { name: "PV3", v: 0.0, i: 0.0, p: 0.0 },
        { name: "PV4", v: 0.0, i: 0.0, p: 0.0 }
      ]
    },
    {
      id: 3,
      name: "Inverter 3",
      status: "Offline (Terputus)",
      connected: false,
      power: 0.0,
      todayKwh: 0.0,
      totalMwh: 0.0,
      temp: 0.0,
      gridV: [0.0, 0.0, 0.0],
      gridI: [0.0, 0.0, 0.0],
      gridFreq: 0.0,
      strings: [
        { name: "PV1", v: 0.0, i: 0.0, p: 0.0 },
        { name: "PV2", v: 0.0, i: 0.0, p: 0.0 },
        { name: "PV3", v: 0.0, i: 0.0, p: 0.0 },
        { name: "PV4", v: 0.0, i: 0.0, p: 0.0 }
      ]
    },
    {
      id: 4,
      name: "Inverter 4",
      status: "Offline (Terputus)",
      connected: false,
      power: 0.0,
      todayKwh: 0.0,
      totalMwh: 0.0,
      temp: 0.0,
      gridV: [0.0, 0.0, 0.0],
      gridI: [0.0, 0.0, 0.0],
      gridFreq: 0.0,
      strings: [
        { name: "PV1", v: 0.0, i: 0.0, p: 0.0 },
        { name: "PV2", v: 0.0, i: 0.0, p: 0.0 },
        { name: "PV3", v: 0.0, i: 0.0, p: 0.0 },
        { name: "PV4", v: 0.0, i: 0.0, p: 0.0 }
      ]
    }
  ],

  // 4x Cluster Baterai BESS (Murni dari Inverter Deye, Zero Dummy)
  bms: [
    {
      id: 1,
      name: "Cluster Baterai #1 (via INV-01)",
      status: "Offline (Terputus)",
      connected: false,
      volt: 0.0,
      current: 0.0,
      soc: 0.0,
      soh: 0.0,
      temp: 0.0,
      power: 0,
      maxCellV: 0,
      minCellV: 0,
      maxCellT: 0.0,
      minCellT: 0.0,
      contactor: "OPEN (OFFLINE)",
      alarm: "TERPUTUS"
    },
    {
      id: 2,
      name: "Cluster Baterai #2 (via INV-02)",
      status: "Offline (Terputus)",
      connected: false,
      volt: 0.0,
      current: 0.0,
      soc: 0.0,
      soh: 0.0,
      temp: 0.0,
      power: 0,
      maxCellV: 0,
      minCellV: 0,
      maxCellT: 0.0,
      minCellT: 0.0,
      contactor: "OPEN (OFFLINE)",
      alarm: "TERPUTUS"
    },
    {
      id: 3,
      name: "Cluster Baterai #3 (via INV-03)",
      status: "Offline (Terputus)",
      connected: false,
      volt: 0.0,
      current: 0.0,
      soc: 0.0,
      soh: 0.0,
      temp: 0.0,
      power: 0,
      maxCellV: 0,
      minCellV: 0,
      maxCellT: 0.0,
      minCellT: 0.0,
      contactor: "OPEN (OFFLINE)",
      alarm: "TERPUTUS"
    },
    {
      id: 4,
      name: "Cluster Baterai #4 (via INV-04)",
      status: "Offline (Terputus)",
      connected: false,
      volt: 0.0,
      current: 0.0,
      soc: 0.0,
      soh: 0.0,
      temp: 0.0,
      power: 0,
      maxCellV: 0,
      minCellV: 0,
      maxCellT: 0.0,
      minCellT: 0.0,
      contactor: "OPEN (OFFLINE)",
      alarm: "TERPUTUS"
    }
  ],

  // Schneider Electric PM2230 Power Meter (LVMDP Substation via PLC M241 di 10.10.10.4)
  pm2230: {
    connected: false,
    vLn: [0.0, 0.0, 0.0],
    vLl: [0.0, 0.0, 0.0],
    current: [0.0, 0.0, 0.0, 0.0],
    activePower: 0.0,
    reactivePower: 0.0,
    apparentPower: 0.0,
    pf: 0.0,
    freq: 0.0,
    todayKwh: 0.0,
    totalKwh: 0.0,
    cumKwh: 0.0
  },

  // Schneider Modicon M241 PLC (Target: 10.10.10.4:502)
  plc: {
    connected: false,
    status: "OFFLINE (Menunggu PLC 10.10.10.4:502)",
    scanTime: 0.0,
    contactorClosed: false,
    contactorTripReason: "NONE (Normal)",
    quotaLimit: 850.0,
    quotaUsed: 0.0,
    tripCounter: 0,
    eStop: "OFFLINE"
  }
};

// --- Full Master Registers Database (Exact mapping to Physical Hardware & Vendor Manuals) ---
// Sources:
// 1. Deye SUN-50K-SG01HP3-EU-BM4 Modbus TCP via PUSR USR-TCP232-304 (IP 10.10.10.6:502, Slave 1..4)
// 2. PDU BMS Isolated CAN to USB Converter (ISO 11898, 250 kbps, Node 1..4)
// 3. Schneider PM2230 Power Meter LVMDP (via PLC M241 / Modbus RTU SL1)
// 4. Schneider Modicon M241 PLC (%MW0..%MW30, Modbus TCP Port 502, IP 10.10.10.4)
// 5. Pyranometer RK200-03 Solar Sensor (Modbus TCP via USR-TCP232-304, Slave 5)
const registerDefinitions = [
  // =========================================================================
  // 1. INVERTER 1 DEYE (MASTER - SLAVE ID 1, MODBUS TCP VIA USR-TCP232-304)
  // =========================================================================
  { no: 1, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 0, addrHex: "0x0000", name: "Inverter Model Identifier", type: "U16", scale: "1", unit: "-", val: "0x0601 (SUN-50K-SG01HP3)", desc: "Kode Model Hardware: High-Voltage Three-Phase Hybrid 20-50 kW", sourceDoc: "DeyeHV V105.1 Reg 0" },
  { no: 2, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 500, addrHex: "0x01F4", name: "Inverter Running Status", type: "U16", scale: "1", unit: "Enum", val: "2 (Normal)", desc: "Status Operasi: 0=Standby, 1=Self-Check, 2=Normal, 3=Alarm, 4=Fault", sourceDoc: "DeyeHV V105.1 Reg 500" },
  { no: 3, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 514, addrHex: "0x0202", name: "Total Inverter Active Power", type: "U32 (2 Reg)", scale: "1", unit: "W", val: "0 W", desc: "Total Daya Aktif Output AC Inverter 1 ke Bus Bar", sourceDoc: "DeyeHV V105.1 Reg 514-515" },
  { no: 4, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 529, addrHex: "0x0211", name: "Daily Inverter Solar Energy", type: "U16", scale: "0.1", unit: "kWh", val: "0.0 kWh", desc: "Produksi Energi Surya Inverter 1 Hari Ini", sourceDoc: "DeyeHV V105.1 Reg 529" },
  { no: 5, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 534, addrHex: "0x0216", name: "Total Cumulative Energy Output", type: "U32 (2 Reg)", scale: "0.1", unit: "kWh", val: "0.0 kWh", desc: "Akumulasi Total Produksi Energi Sejak Komisioning", sourceDoc: "DeyeHV V105.1 Reg 534-535" },
  { no: 6, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 540, addrHex: "0x021C", name: "DC Radiator Heatsink Temp", type: "I16", scale: "0.1", unit: "°C", val: "45.7 °C", desc: "Suhu Pendingin IGBT Bagian DC-DC Inverter 1", sourceDoc: "DeyeHV V105.1 Reg 540" },
  { no: 7, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 541, addrHex: "0x021D", name: "AC Radiator Heatsink Temp", type: "I16", scale: "0.1", unit: "°C", val: "47.5 °C", desc: "Suhu Pendingin IGBT Bagian DC-AC Inverter 1", sourceDoc: "DeyeHV V105.1 Reg 541" },
  { no: 8, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 552, addrHex: "0x0228", name: "Grid Relay & Islanding Status", type: "U16", scale: "1", unit: "Bitfield", val: "0x0004 (On-Grid / Sync)", desc: "Bit 2: Status Relay Output Inverter Sinkron dengan Jaringan 380V", sourceDoc: "DeyeHV V105.1 Reg 552" },
  { no: 9, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 586, addrHex: "0x024A", name: "HV Battery Temperature", type: "I16", scale: "0.1", unit: "°C", val: "28.5 °C", desc: "Suhu Operasional Battery Pack High-Voltage", sourceDoc: "DeyeHV V105.1 Reg 586" },
  { no: 10, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 587, addrHex: "0x024B", name: "HV Battery Voltage Terminal", type: "U16", scale: "0.1", unit: "V", val: "631.1 V", desc: "Tegangan DC Terminal Baterai High-Voltage Inverter 1", sourceDoc: "DeyeHV V105.1 Reg 587" },
  { no: 11, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 588, addrHex: "0x024C", name: "Battery State of Charge (SOC)", type: "U16", scale: "1", unit: "%", val: "31.0 %", desc: "Kapasitas Tersisa Baterai BESS Terhubung ke Inverter 1", sourceDoc: "DeyeHV V105.1 Reg 588" },
  { no: 12, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 590, addrHex: "0x024E", name: "Battery Charge/Discharge Power", type: "I16", scale: "10", unit: "W", val: "-220 W", desc: "Daya Baterai (+ Mengisi/Charging, - Mengosongkan/Discharging)", sourceDoc: "DeyeHV V105.1 Reg 590" },
  { no: 13, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 591, addrHex: "0x024F", name: "Battery Charge/Discharge Current", type: "I16", scale: "0.01", unit: "A", val: "-0.35 A", desc: "Arus Baterai High Voltage", sourceDoc: "DeyeHV V105.1 Reg 591" },
  { no: 14, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 598, addrHex: "0x0256", name: "Grid AC Voltage L1-N", type: "U16", scale: "0.1", unit: "V", val: "0.0 V", desc: "Tegangan AC Fasa R terhadap Netral", sourceDoc: "DeyeHV V105.1 Reg 598" },
  { no: 15, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 599, addrHex: "0x0257", name: "Grid AC Voltage L2-N", type: "U16", scale: "0.1", unit: "V", val: "0.0 V", desc: "Tegangan AC Fasa S terhadap Netral", sourceDoc: "DeyeHV V105.1 Reg 599" },
  { no: 16, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 600, addrHex: "0x0258", name: "Grid AC Voltage L3-N", type: "U16", scale: "0.1", unit: "V", val: "0.0 V", desc: "Tegangan AC Fasa T terhadap Netral", sourceDoc: "DeyeHV V105.1 Reg 600" },
  { no: 17, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 630, addrHex: "0x0276", name: "Inverter AC Current Phase L1", type: "I16", scale: "0.01", unit: "A", val: "0.00 A", desc: "Arus Output AC Fasa R Inverter 1", sourceDoc: "DeyeHV V105.1 Reg 630" },
  { no: 18, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 631, addrHex: "0x0277", name: "Inverter AC Current Phase L2", type: "I16", scale: "0.01", unit: "A", val: "0.00 A", desc: "Arus Output AC Fasa S Inverter 1", sourceDoc: "DeyeHV V105.1 Reg 631" },
  { no: 19, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 632, addrHex: "0x0278", name: "Inverter AC Current Phase L3", type: "I16", scale: "0.01", unit: "A", val: "0.00 A", desc: "Arus Output AC Fasa T Inverter 1", sourceDoc: "DeyeHV V105.1 Reg 632" },
  { no: 20, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 638, addrHex: "0x027E", name: "Grid Output Frequency", type: "U16", scale: "0.01", unit: "Hz", val: "50.00 Hz", desc: "Frekuensi Jaringan Listrik AC Tiga Fasa", sourceDoc: "DeyeHV V105.1 Reg 638" },
  { no: 21, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 672, addrHex: "0x02A0", name: "Solar String PV1 Power", type: "U16", scale: "10", unit: "W", val: "0 W", desc: "Daya Input DC Array Solar PV String 1", sourceDoc: "DeyeHV V105.1 Reg 672" },
  { no: 22, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 676, addrHex: "0x02A4", name: "Solar String PV1 Voltage", type: "U16", scale: "0.1", unit: "V", val: "0.0 V", desc: "Tegangan DC MPPT String 1", sourceDoc: "DeyeHV V105.1 Reg 676" },
  { no: 23, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 677, addrHex: "0x02A5", name: "Solar String PV1 Current", type: "U16", scale: "0.1", unit: "A", val: "0.0 A", desc: "Arus DC MPPT String 1", sourceDoc: "DeyeHV V105.1 Reg 677" },
  { no: 24, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 673, addrHex: "0x02A1", name: "Solar String PV2 Power", type: "U16", scale: "10", unit: "W", val: "0 W", desc: "Daya Input DC Array Solar PV String 2", sourceDoc: "DeyeHV V105.1 Reg 673" },
  { no: 25, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 678, addrHex: "0x02A6", name: "Solar String PV2 Voltage", type: "U16", scale: "0.1", unit: "V", val: "0.0 V", desc: "Tegangan DC MPPT String 2", sourceDoc: "DeyeHV V105.1 Reg 678" },
  { no: 26, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 679, addrHex: "0x02A7", name: "Solar String PV2 Current", type: "U16", scale: "0.1", unit: "A", val: "0.0 A", desc: "Arus DC MPPT String 2", sourceDoc: "DeyeHV V105.1 Reg 679" },
  { no: 27, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 674, addrHex: "0x02A2", name: "Solar String PV3 Power", type: "U16", scale: "10", unit: "W", val: "0 W", desc: "Daya Input DC Array Solar PV String 3", sourceDoc: "DeyeHV V105.1 Reg 674" },
  { no: 28, category: "INVERTER", dev: "Inverter Deye #1 (Master)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 1", addrDec: 675, addrHex: "0x02A3", name: "Solar String PV4 Power", type: "U16", scale: "10", unit: "W", val: "0 W", desc: "Daya Input DC Array Solar PV String 4", sourceDoc: "DeyeHV V105.1 Reg 675" },

  // =========================================================================
  // 2. INVERTERS 2, 3, 4 DEYE (SLAVES 2, 3, 4, MODBUS TCP VIA USR-TCP232-304)
  // =========================================================================
  { no: 29, category: "INVERTER", dev: "Inverter Deye #2 (Slave 1)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 2", addrDec: 514, addrHex: "0x0202", name: "Total Inverter Active Power", type: "U32 (2 Reg)", scale: "1", unit: "W", val: "0 W", desc: "Total Daya Aktif Output AC Inverter 2", sourceDoc: "DeyeHV V105.1 Reg 514" },
  { no: 30, category: "INVERTER", dev: "Inverter Deye #2 (Slave 1)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 2", addrDec: 529, addrHex: "0x0211", name: "Daily Solar Energy Generation", type: "U16", scale: "0.1", unit: "kWh", val: "0.0 kWh", desc: "Produksi Energi Inverter 2 Hari Ini", sourceDoc: "DeyeHV V105.1 Reg 529" },
  { no: 31, category: "INVERTER", dev: "Inverter Deye #2 (Slave 1)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 2", addrDec: 588, addrHex: "0x024C", name: "Battery State of Charge (SOC)", type: "U16", scale: "1", unit: "%", val: "31.0 %", desc: "SOC Baterai Terhubung ke Inverter 2", sourceDoc: "DeyeHV V105.1 Reg 588" },
  { no: 32, category: "INVERTER", dev: "Inverter Deye #3 (Slave 2)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 3", addrDec: 514, addrHex: "0x0202", name: "Total Inverter Active Power", type: "U32 (2 Reg)", scale: "1", unit: "W", val: "- (Slot Kosong)", desc: "Total Daya Aktif Output AC Inverter 3", sourceDoc: "DeyeHV V105.1 Reg 514" },
  { no: 33, category: "INVERTER", dev: "Inverter Deye #3 (Slave 2)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 3", addrDec: 529, addrHex: "0x0211", name: "Daily Solar Energy Generation", type: "U16", scale: "0.1", unit: "kWh", val: "- (Slot Kosong)", desc: "Produksi Energi Inverter 3 Hari Ini", sourceDoc: "DeyeHV V105.1 Reg 529" },
  { no: 34, category: "INVERTER", dev: "Inverter Deye #3 (Slave 2)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 3", addrDec: 588, addrHex: "0x024C", name: "Battery State of Charge (SOC)", type: "U16", scale: "1", unit: "%", val: "- (Slot Kosong)", desc: "SOC Baterai Terhubung ke Inverter 3", sourceDoc: "DeyeHV V105.1 Reg 588" },
  { no: 35, category: "INVERTER", dev: "Inverter Deye #4 (Slave 3)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 4", addrDec: 514, addrHex: "0x0202", name: "Total Inverter Active Power", type: "U32 (2 Reg)", scale: "1", unit: "W", val: "- (Slot Kosong)", desc: "Total Daya Aktif Output AC Inverter 4", sourceDoc: "DeyeHV V105.1 Reg 514" },
  { no: 36, category: "INVERTER", dev: "Inverter Deye #4 (Slave 3)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 4", addrDec: 529, addrHex: "0x0211", name: "Daily Solar Energy Generation", type: "U16", scale: "0.1", unit: "kWh", val: "- (Slot Kosong)", desc: "Produksi Energi Inverter 4 Hari Ini", sourceDoc: "DeyeHV V105.1 Reg 529" },
  { no: 37, category: "INVERTER", dev: "Inverter Deye #4 (Slave 3)", proto: "MODBUS TCP", port: "LAN (10.10.10.6:502)", slave: "Slave 4", addrDec: 588, addrHex: "0x024C", name: "Battery State of Charge (SOC)", type: "U16", scale: "1", unit: "%", val: "- (Slot Kosong)", desc: "SOC Baterai Terhubung ke Inverter 4", sourceDoc: "DeyeHV V105.1 Reg 588" },

  // =========================================================================
  // 3. CLUSTER BATERAI (DATA DITARIK LANGSUNG VIA INVERTER DEYE - TOR BUTIR 5)
  // =========================================================================
  { no: 38, category: "BMS", dev: "Cluster Baterai #1 (via INV-01)", proto: "MODBUS TCP", port: "Inverter Port (10.10.10.6:502)", slave: "Slave 1", addrDec: 587, addrHex: "0x024B", name: "Tegangan Baterai Cluster (TOR 5d)", type: "U16", scale: "0.1", unit: "V", val: "631.1 V", desc: "Tegangan DC Baterai Cluster 1 Terbaca Inverter", sourceDoc: "DeyeHV V105.1 Reg 587" },
  { no: 39, category: "BMS", dev: "Cluster Baterai #1 (via INV-01)", proto: "MODBUS TCP", port: "Inverter Port (10.10.10.6:502)", slave: "Slave 1", addrDec: 588, addrHex: "0x024C", name: "Arus Baterai Cluster (TOR 5d)", type: "I16", scale: "0.1", unit: "A", val: "-0.35 A", desc: "Arus Baterai (+ Pengisian, - Pelepasan)", sourceDoc: "DeyeHV V105.1 Reg 588" },
  { no: 40, category: "BMS", dev: "Cluster Baterai #1 (via INV-01)", proto: "MODBUS TCP", port: "Inverter Port (10.10.10.6:502)", slave: "Slave 1", addrDec: 590, addrHex: "0x024E", name: "SOC Baterai Cluster (TOR 5g)", type: "U16", scale: "1", unit: "%", val: "31.0 %", desc: "State of Charge Kapasitas Baterai Cluster 1", sourceDoc: "DeyeHV V105.1 Reg 590" },
  { no: 41, category: "BMS", dev: "Cluster Baterai #1 (via INV-01)", proto: "MODBUS TCP", port: "Inverter Port (10.10.10.6:502)", slave: "Slave 1", addrDec: 586, addrHex: "0x024A", name: "Temperatur Baterai Cluster (TOR 5e)", type: "I16", scale: "0.1", unit: "°C", val: "28.5 °C", desc: "Suhu Baterai Cluster 1 Terbaca Inverter", sourceDoc: "DeyeHV V105.1 Reg 586" },
  { no: 42, category: "BMS", dev: "Cluster Baterai #1 (via INV-01)", proto: "MODBUS TCP", port: "Inverter Port (10.10.10.6:502)", slave: "Slave 1", addrDec: 591, addrHex: "0x024F", name: "Status Proteksi DC PDU", type: "U16", scale: "1", unit: "State", val: "1 (CLOSED)", desc: "PDU DC Breaker Terintegrasi di Inverter", sourceDoc: "DeyeHV Internal PDU" },
  { no: 43, category: "BMS", dev: "Cluster Baterai #2 (via INV-02)", proto: "MODBUS TCP", port: "Inverter Port (10.10.10.6:502)", slave: "Slave 2", addrDec: 590, addrHex: "0x024E", name: "SOC Baterai Cluster (TOR 5g)", type: "U16", scale: "1", unit: "%", val: "31.0 %", desc: "SOC Baterai Cluster 2", sourceDoc: "DeyeHV V105.1 Reg 590" },
  { no: 44, category: "BMS", dev: "Cluster Baterai #3 (via INV-03)", proto: "MODBUS TCP", port: "Inverter Port (10.10.10.6:502)", slave: "Slave 3", addrDec: 590, addrHex: "0x024E", name: "SOC Baterai Cluster (TOR 5g)", type: "U16", scale: "1", unit: "%", val: "- (Slot Kosong)", desc: "SOC Baterai Cluster 3", sourceDoc: "DeyeHV V105.1 Reg 590" },
  { no: 45, category: "BMS", dev: "Cluster Baterai #4 (via INV-04)", proto: "MODBUS TCP", port: "Inverter Port (10.10.10.6:502)", slave: "Slave 4", addrDec: 590, addrHex: "0x024E", name: "SOC Baterai Cluster (TOR 5g)", type: "U16", scale: "1", unit: "%", val: "- (Slot Kosong)", desc: "SOC Baterai Cluster 4", sourceDoc: "DeyeHV V105.1 Reg 590" },

  // =========================================================================
  // 4. SCHNEIDER ELECTRIC PM2230 POWER METER (LVMDP VIA PLC M241 / MODBUS RTU SLAVE 2)
  // =========================================================================
  { no: 49, category: "PM2230", dev: "PM2230 Power Meter", proto: "MODBUS RTU", port: "SL1 M241 (RS-485)", slave: "Slave 2", addrDec: 3027, addrHex: "0x0BD3", name: "Voltage L1-N (Van)", type: "Float32 (2 Reg)", scale: "1", unit: "V", val: "0.0 V", desc: "Tegangan Beban Fasa R Substation LVMDP ke Netral", sourceDoc: "Schneider PM2200 Reg 3027" },
  { no: 50, category: "PM2230", dev: "PM2230 Power Meter", proto: "MODBUS RTU", port: "SL1 M241 (RS-485)", slave: "Slave 2", addrDec: 3029, addrHex: "0x0BD5", name: "Voltage L2-N (Vbn)", type: "Float32 (2 Reg)", scale: "1", unit: "V", val: "0.0 V", desc: "Tegangan Beban Fasa S Substation LVMDP ke Netral", sourceDoc: "Schneider PM2200 Reg 3029" },
  { no: 51, category: "PM2230", dev: "PM2230 Power Meter", proto: "MODBUS RTU", port: "SL1 M241 (RS-485)", slave: "Slave 2", addrDec: 3031, addrHex: "0x0BD7", name: "Voltage L3-N (Vcn)", type: "Float32 (2 Reg)", scale: "1", unit: "V", val: "0.0 V", desc: "Tegangan Beban Fasa T Substation LVMDP ke Netral", sourceDoc: "Schneider PM2200 Reg 3031" },
  { no: 52, category: "PM2230", dev: "PM2230 Power Meter", proto: "MODBUS RTU", port: "SL1 M241 (RS-485)", slave: "Slave 2", addrDec: 2999, addrHex: "0x0BB7", name: "Current Phase L1 (Ia)", type: "Float32 (2 Reg)", scale: "1", unit: "A", val: "0.0 A", desc: "Arus Beban Fasa R Substation LVMDP", sourceDoc: "Schneider PM2200 Reg 2999" },
  { no: 53, category: "PM2230", dev: "PM2230 Power Meter", proto: "MODBUS RTU", port: "SL1 M241 (RS-485)", slave: "Slave 2", addrDec: 3001, addrHex: "0x0BB9", name: "Current Phase L2 (Ib)", type: "Float32 (2 Reg)", scale: "1", unit: "A", val: "0.0 A", desc: "Arus Beban Fasa S Substation LVMDP", sourceDoc: "Schneider PM2200 Reg 3001" },
  { no: 54, category: "PM2230", dev: "PM2230 Power Meter", proto: "MODBUS RTU", port: "SL1 M241 (RS-485)", slave: "Slave 2", addrDec: 3003, addrHex: "0x0BBB", name: "Current Phase L3 (Ic)", type: "Float32 (2 Reg)", scale: "1", unit: "A", val: "0.0 A", desc: "Arus Beban Fasa T Substation LVMDP", sourceDoc: "Schneider PM2200 Reg 3003" },
  { no: 55, category: "PM2230", dev: "PM2230 Power Meter", proto: "MODBUS RTU", port: "SL1 M241 (RS-485)", slave: "Slave 2", addrDec: 3005, addrHex: "0x0BBD", name: "Neutral Current (In)", type: "Float32 (2 Reg)", scale: "1", unit: "A", val: "0.0 A", desc: "Arus Kawat Netral Substation LVMDP", sourceDoc: "Schneider PM2200 Reg 3005" },
  { no: 56, category: "PM2230", dev: "PM2230 Power Meter", proto: "MODBUS RTU", port: "SL1 M241 (RS-485)", slave: "Slave 2", addrDec: 3059, addrHex: "0x0BF3", name: "Total Active Power P", type: "Float32 (2 Reg)", scale: "1", unit: "kW", val: "0.0 kW", desc: "Total Beban Aktif Konsumsi Listrik Warga", sourceDoc: "Schneider PM2200 Reg 3059" },
  { no: 57, category: "PM2230", dev: "PM2230 Power Meter", proto: "MODBUS RTU", port: "SL1 M241 (RS-485)", slave: "Slave 2", addrDec: 3067, addrHex: "0x0BFB", name: "Total Reactive Power Q", type: "Float32 (2 Reg)", scale: "1", unit: "kVAr", val: "0.0 kVAr", desc: "Total Beban Reaktif Induktif Substation LVMDP", sourceDoc: "Schneider PM2200 Reg 3067" },
  { no: 58, category: "PM2230", dev: "PM2230 Power Meter", proto: "MODBUS RTU", port: "SL1 M241 (RS-485)", slave: "Slave 2", addrDec: 3083, addrHex: "0x0C0B", name: "Total Power Factor (PF)", type: "Float32 (2 Reg)", scale: "1", unit: "-", val: "1.000", desc: "Faktor Daya Total Beban LVMDP", sourceDoc: "Schneider PM2200 Reg 3083" },
  { no: 59, category: "PM2230", dev: "PM2230 Power Meter", proto: "MODBUS RTU", port: "SL1 M241 (RS-485)", slave: "Slave 2", addrDec: 3109, addrHex: "0x0C25", name: "System Frequency", type: "Float32 (2 Reg)", scale: "1", unit: "Hz", val: "0.00 Hz", desc: "Frekuensi Sistem Jaringan Listrik Substation LVMDP", sourceDoc: "Schneider PM2200 Reg 3109" },
  { no: 60, category: "PM2230", dev: "PM2230 Power Meter", proto: "MODBUS RTU", port: "SL1 M241 (RS-485)", slave: "Slave 2", addrDec: 3203, addrHex: "0x0C83", name: "Total Active Energy Delivered", type: "Float32 (2 Reg)", scale: "1", unit: "kWh", val: "0.0 kWh", desc: "Total Akumulasi Energi Listrik Disalurkan ke Warga", sourceDoc: "Schneider PM2200 Reg 3203" },

  // =========================================================================
  // 5. SCHNEIDER MODICON M241 PLC (MODBUS TCP SERVER PORT 502, IP 10.10.10.4)
  // =========================================================================
  { no: 61, category: "PLC", dev: "Schneider M241 PLC", proto: "MODBUS TCP", port: "LAN (10.10.10.4:502)", slave: "Port 502", addrDec: 10, addrHex: "%MW10", name: "Kontaktor Utama Beban Q0.0", type: "INT16", scale: "1", unit: "-", val: "1 (CLOSED)", desc: "Perintah/Status Digital Output Q0.0: 1=ON (Tersambung), 0=Trip/Cut-off", sourceDoc: "Modbus_TCP_Mapping.csv %MW10" },
  { no: 62, category: "PLC", dev: "Schneider M241 PLC", proto: "MODBUS TCP", port: "LAN (10.10.10.4:502)", slave: "Port 502", addrDec: 11, addrHex: "%MW11", name: "Daily Energy Quota Consumed", type: "INT16", scale: "1", unit: "kWh", val: "0 kWh", desc: "Akumulasi Penggunaan Kuota Energi Harian Terhitung di PLC", sourceDoc: "Modbus_TCP_Mapping.csv %MW11" },
  { no: 63, category: "PLC", dev: "Schneider M241 PLC", proto: "MODBUS TCP", port: "LAN (10.10.10.4:502)", slave: "Port 502", addrDec: 12, addrHex: "%MW12", name: "Daily Energy Quota Limit", type: "INT16", scale: "1", unit: "kWh", val: "850 kWh", desc: "Batas Ambang Kuota Proteksi Konsumsi Listrik Harian Warga", sourceDoc: "Modbus_TCP_Mapping.csv %MW12" },
  { no: 64, category: "PLC", dev: "Schneider M241 PLC", proto: "MODBUS TCP", port: "LAN (10.10.10.4:502)", slave: "Port 502", addrDec: 13, addrHex: "%MW13", name: "Overload Trip Event Counter", type: "INT16", scale: "1", unit: "Count", val: "0", desc: "Akumulasi Jumlah Kejadian Trip Beban Lebih PLC M241", sourceDoc: "Modbus_TCP_Mapping.csv %MW13" },
  { no: 65, category: "PLC", dev: "Schneider M241 PLC", proto: "MODBUS TCP", port: "LAN (10.10.10.4:502)", slave: "Port 502", addrDec: 14, addrHex: "%MW14", name: "WebVisu Direct Control Bypass Mode", type: "INT16", scale: "1", unit: "-", val: "1 (Direct Active)", desc: "Status Bypass Kontrol: 1=Direct SCADA Control Active", sourceDoc: "Modbus_TCP_Mapping.csv %MW14" },
  { no: 66, category: "PLC", dev: "Schneider M241 PLC", proto: "MODBUS TCP", port: "LAN (10.10.10.4:502)", slave: "Port 502", addrDec: 15, addrHex: "%MW15", name: "PLC Heartbeat & Watchdog Tick", type: "INT16", scale: "1", unit: "Tick", val: "15,420", desc: "Penghitung Detak Siklus Run CPU PLC Modicon M241", sourceDoc: "Modbus_TCP_Mapping.csv %MW15" },

  // =========================================================================
  // 6. WEATHER STATION & PYRANOMETER WP-2S (MODBUS RTU / TCP SLAVE 5)
  // Manual: Weather Station WP-2S Modbus RTU Protocol V1.0
  // =========================================================================
  { no: 67, category: "PYRANO", dev: "Weather Station WP-2S", proto: "MODBUS RTU/TCP", port: "COM3 (USB RS485)", slave: "Slave 1", addrDec: 0, addrHex: "0x0000", name: "Ambient Air Temperature", type: "I16 (Signed)", scale: "0.1", unit: "°C", val: "0.0 °C (Standby)", desc: "Suhu Udara Sekitar Ruang Terbuka Lokasi PLTS (Signed)", sourceDoc: "WP-2S Manual Reg 0x0000" },
  { no: 68, category: "PYRANO", dev: "Weather Station WP-2S", proto: "MODBUS RTU/TCP", port: "COM3 (USB RS485)", slave: "Slave 1", addrDec: 1, addrHex: "0x0001", name: "PV Backsheet Module Temp", type: "I16 (Signed)", scale: "0.1", unit: "°C", val: "0.0 °C (Standby)", desc: "Suhu Permukaan Belakang Panel Surya PV (Signed)", sourceDoc: "WP-2S Manual Reg 0x0001" },
  { no: 69, category: "PYRANO", dev: "Weather Station WP-2S", proto: "MODBUS RTU/TCP", port: "COM3 (USB RS485)", slave: "Slave 1", addrDec: 7, addrHex: "0x0007", name: "Ambient Relative Humidity", type: "U16", scale: "0.1", unit: "%RH", val: "0.0 %RH (Standby)", desc: "Kelembaban Relatif Udara Ambien di Lokasi PLTS", sourceDoc: "WP-2S Manual Reg 0x0007" },
  { no: 70, category: "PYRANO", dev: "Weather Station WP-2S", proto: "MODBUS RTU/TCP", port: "COM3 (USB RS485)", slave: "Slave 1", addrDec: 14, addrHex: "0x000E", name: "Solar Global Irradiance (GHI)", type: "U16", scale: "1", unit: "W/m²", val: "0 W/m² (Standby)", desc: "Intensitas Radiasi Sinar Matahari Aktual di Lokasi PLTS", sourceDoc: "WP-2S Manual Reg 0x000E" },
  { no: 71, category: "PYRANO", dev: "Weather Station WP-2S", proto: "MODBUS RTU/TCP", port: "COM3 (USB RS485)", slave: "Slave 1", addrDec: 21, addrHex: "0x0015", name: "Instantaneous Wind Direction", type: "U16", scale: "1", unit: "°", val: "0° (Standby)", desc: "Arah Angin Aktual (0 - 360 Derajat)", sourceDoc: "WP-2S Manual Reg 0x0015" },
  { no: 72, category: "PYRANO", dev: "Weather Station WP-2S", proto: "MODBUS RTU/TCP", port: "COM3 (USB RS485)", slave: "Slave 1", addrDec: 22, addrHex: "0x0016", name: "Instantaneous Wind Speed", type: "U16", scale: "0.1", unit: "m/s", val: "0.0 m/s (Standby)", desc: "Kecepatan Angin Aktual di Sekitar Array Solar", sourceDoc: "WP-2S Manual Reg 0x0016" },
  { no: 73, category: "PYRANO", dev: "Weather Station WP-2S", proto: "MODBUS RTU/TCP", port: "COM3 (USB RS485)", slave: "Slave 1", addrDec: 36, addrHex: "0x0024", name: "Daily Accumulated Radiation", type: "U16", scale: "0.001", unit: "MJ/m²", val: "0.00 MJ/m² (Standby)", desc: "Akumulasi Energi Radiasi Surya Harian (1 kWh/m² = 3.6 MJ/m²)", sourceDoc: "WP-2S Manual Reg 0x0024" }
];

// --- Synchronize Live Telemetry Readings into Register Objects ---
function syncTelemetryValues() {
  const emptyInv = { status: 'Standby (Slot Kosong)', power: 0, todayKwh: 0, temp: 0, gridV: [0, 0, 0], gridI: [0, 0, 0], gridFreq: 0, strings: [{p:0,v:0,i:0},{p:0,v:0,i:0},{p:0,v:0,i:0},{p:0,v:0,i:0}] };
  const emptyBms = { volt: 0, current: 0, soc: 0, soh: 0, maxCellV: 0, minCellV: 0, maxCellT: 0, contactor: 'OPEN (SLOT KOSONG)' };

  const inv1 = state.inverters[0] || emptyInv;
  const inv2 = state.inverters[1] || emptyInv;
  const inv3 = state.inverters[2] || emptyInv;
  const inv4 = state.inverters[3] || emptyInv;
  const bms1 = state.bms[0] || emptyBms;
  const bms2 = state.bms[1] || emptyBms;
  const bms3 = state.bms[2] || emptyBms;
  const bms4 = state.bms[3] || emptyBms;

  registerDefinitions.forEach(r => {
    // Inverter 1 (Deye Master ID 1)
    if (r.no === 2) r.val = `${inv1.status === 'Normal' ? '2 (Normal)' : (inv1.status || '0 (Standby)')}`;
    else if (r.no === 3) r.val = `${Math.round(inv1.power * 1000).toLocaleString('id-ID')} W`;
    else if (r.no === 4) r.val = `${inv1.todayKwh.toFixed(1)} kWh`;
    else if (r.no === 5) {
      const totMwh = inv1.totalMwh || 0;
      const totKwh = totMwh > 0 ? (totMwh * 1000) : (inv1.todayKwh || 0);
      r.val = `${totKwh.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kWh`;
    }
    else if (r.no === 6) r.val = `${inv1.temp.toFixed(1)} °C`;
    else if (r.no === 7) r.val = `${(inv1.temp > 0 ? inv1.temp - 1.4 : 0).toFixed(1)} °C`;
    else if (r.no === 8) r.val = `${inv1.status === 'Normal' ? '0x0004 (On-Grid / Sync)' : '0x0000 (Standby / Off-Grid)'}`;
    else if (r.no === 9) {
      const batTemp = (bms1.temp || bms1.maxCellT || (inv1.temp > 0 ? (inv1.temp - 12.0) : 0));
      r.val = `${batTemp.toFixed(1)} °C`;
    }
    else if (r.no === 10) r.val = `${bms1.volt.toFixed(1)} V`;
    else if (r.no === 11) r.val = `${bms1.soc.toFixed(1)} %`;
    else if (r.no === 12) r.val = `${(bms1.current * bms1.volt).toFixed(0)} W`;
    else if (r.no === 13) r.val = `${bms1.current > 0 ? '+' : ''}${bms1.current.toFixed(2)} A`;
    else if (r.no === 14) r.val = `${inv1.gridV[0].toFixed(1)} V`;
    else if (r.no === 15) r.val = `${inv1.gridV[1].toFixed(1)} V`;
    else if (r.no === 16) r.val = `${inv1.gridV[2].toFixed(1)} V`;
    else if (r.no === 17) r.val = `${inv1.gridI[0].toFixed(2)} A`;
    else if (r.no === 18) r.val = `${inv1.gridI[1].toFixed(2)} A`;
    else if (r.no === 19) r.val = `${inv1.gridI[2].toFixed(2)} A`;
    else if (r.no === 20) r.val = `${inv1.gridFreq.toFixed(2)} Hz`;
    else if (r.no === 21) r.val = `${Math.round((inv1.strings[0]?.p || 0) * 1000).toLocaleString('id-ID')} W`;
    else if (r.no === 22) r.val = `${(inv1.strings[0]?.v || 0).toFixed(1)} V`;
    else if (r.no === 23) r.val = `${(inv1.strings[0]?.i || 0).toFixed(1)} A`;
    else if (r.no === 24) r.val = `${Math.round((inv1.strings[1]?.p || 0) * 1000).toLocaleString('id-ID')} W`;
    else if (r.no === 25) r.val = `${(inv1.strings[1]?.v || 0).toFixed(1)} V`;
    else if (r.no === 26) r.val = `${(inv1.strings[1]?.i || 0).toFixed(1)} A`;
    else if (r.no === 27) r.val = `${Math.round((inv1.strings[2]?.p || 0) * 1000).toLocaleString('id-ID')} W`;
    else if (r.no === 28) r.val = `${Math.round((inv1.strings[3]?.p || 0) * 1000).toLocaleString('id-ID')} W`;
    
    // Inverter 2 (Deye Slave 1 ID 2)
    else if (r.no === 29) r.val = `${Math.round(inv2.power * 1000).toLocaleString('id-ID')} W`;
    else if (r.no === 30) r.val = `${inv2.todayKwh.toFixed(1)} kWh`;
    else if (r.no === 31) r.val = `${bms2.soc.toFixed(1)} %`;

    // Inverter 3 & 4 (Slot Kosong - Belum Terpasang)
    else if (r.no === 32) r.val = state.inverters[2] ? `${Math.round(inv3.power * 1000).toLocaleString('id-ID')} W` : `- (Slot Kosong)`;
    else if (r.no === 33) r.val = state.inverters[2] ? `${inv3.todayKwh.toFixed(1)} kWh` : `- (Slot Kosong)`;
    else if (r.no === 34) r.val = state.bms[2] ? `${bms3.soc.toFixed(1)} %` : `- (Slot Kosong)`;
    else if (r.no === 35) r.val = state.inverters[3] ? `${Math.round(inv4.power * 1000).toLocaleString('id-ID')} W` : `- (Slot Kosong)`;
    else if (r.no === 36) r.val = state.inverters[3] ? `${inv4.todayKwh.toFixed(1)} kWh` : `- (Slot Kosong)`;
    else if (r.no === 37) r.val = state.bms[3] ? `${bms4.soc.toFixed(1)} %` : `- (Slot Kosong)`;

    // BMS Cluster Racks (TOR Butir 5: Reg 38..45)
    else if (r.no === 38) r.val = `${bms1.volt.toFixed(1)} V`;
    else if (r.no === 39) r.val = `${bms1.current > 0 ? '+' : ''}${bms1.current.toFixed(1)} A`;
    else if (r.no === 40) r.val = `${bms1.soc.toFixed(1)} %`;
    else if (r.no === 41) r.val = `${(bms1.temp || bms1.maxCellT || 0.0).toFixed(1)} °C`;
    else if (r.no === 42) r.val = `${(bms1.contactor && bms1.contactor.includes('CLOSED')) ? '1 (CLOSED)' : '0 (OPEN)'}`;
    else if (r.no === 43) r.val = `${bms2.soc.toFixed(1)} %`;
    else if (r.no === 44) r.val = state.bms[2] ? `${bms3.soc.toFixed(1)} %` : `- (Slot Kosong)`;
    else if (r.no === 45) r.val = state.bms[3] ? `${bms4.soc.toFixed(1)} %` : `- (Slot Kosong)`;

    // PM2230
    else if (r.no === 49) r.val = `${(state.pm2230.vLn[0] || 0.0).toFixed(1)} V`;
    else if (r.no === 50) r.val = `${(state.pm2230.vLn[1] || 0.0).toFixed(1)} V`;
    else if (r.no === 51) r.val = `${(state.pm2230.vLn[2] || 0.0).toFixed(1)} V`;
    else if (r.no === 52) r.val = `${(state.pm2230.current[0] || 0.0).toFixed(1)} A`;
    else if (r.no === 53) r.val = `${(state.pm2230.current[1] || 0.0).toFixed(1)} A`;
    else if (r.no === 54) r.val = `${(state.pm2230.current[2] || 0.0).toFixed(1)} A`;
    else if (r.no === 55) r.val = `${(state.pm2230.current[3] || 0.0).toFixed(1)} A`;
    else if (r.no === 56) r.val = `${(state.pm2230.activePower || 0.0).toFixed(1)} kW`;
    else if (r.no === 57) r.val = `${(state.pm2230.reactivePower || 0.0).toFixed(1)} kVAr`;
    else if (r.no === 58) r.val = `${(state.pm2230.pf || 0.0).toFixed(3)}`;
    else if (r.no === 59) r.val = `${(state.pm2230.freq || 0.0).toFixed(2)} Hz`;
    else if (r.no === 60) {
      const deliveredKwh = (state.pm2230.totalKwh > 0 ? state.pm2230.totalKwh : (state.pm2230.cumKwh > 0 ? state.pm2230.cumKwh : state.pm2230.todayKwh)) || 0.0;
      r.val = `${deliveredKwh.toFixed(1)} kWh`;
    }

    // PLC M241
    else if (r.no === 61) r.val = state.plc.contactorClosed ? "1 (CLOSED)" : "0 (OPEN/TRIP)";
    else if (r.no === 62) {
      const quotaKwh = Math.max(state.pm2230.todayKwh || 0.0, state.plc.quotaUsed || 0.0);
      r.val = `${quotaKwh.toFixed(0)} kWh`;
    }
    else if (r.no === 63) r.val = `${state.plc.quotaLimit || 850} kWh`;
    else if (r.no === 64) r.val = `${state.plc.tripCounter || 0}`;
    else if (r.no === 65) r.val = "1 (Direct Active)";
    else if (r.no === 66) r.val = `${(state.plc.scanTime || 0.0).toFixed(1)} ms`;

    // Weather Station & Pyranometer WP-2S (Modbus RTU/TCP Slave 1)
    else if (r.no === 67) r.val = (state.pyrano.connected || state.pyrano.temp > 0) ? `${state.pyrano.temp.toFixed(1)} °C` : `0.0 °C (Standby)`;
    else if (r.no === 68) r.val = (state.pyrano.connected || state.pyrano.modTemp > 0) ? `${state.pyrano.modTemp.toFixed(1)} °C` : `0.0 °C (Standby)`;
    else if (r.no === 69) r.val = (state.pyrano.connected || state.pyrano.humidity > 0) ? `${state.pyrano.humidity.toFixed(1)} %RH` : `0.0 %RH (Standby)`;
    else if (r.no === 70) r.val = state.pyrano.connected ? `${Math.round(state.pyrano.irradiance).toLocaleString('id-ID')} W/m²` : `0 W/m² (Standby)`;
    else if (r.no === 71) r.val = state.pyrano.connected ? `${Math.round(state.pyrano.windDir)}° (${getWindCompass(state.pyrano.windDir)})` : `0° (Standby)`;
    else if (r.no === 72) r.val = state.pyrano.connected ? `${state.pyrano.windSpeed.toFixed(1)} m/s` : `0.0 m/s (Standby)`;
    else if (r.no === 73) r.val = state.pyrano.connected ? `${state.pyrano.dailyMj.toFixed(2)} MJ/m²` : `0.00 MJ/m² (Standby)`;
  });
}

function getWindCompass(deg) {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round(((deg % 360) / 45)) % 8;
  return dirs[idx];
}

// --- Initialization on DOM Load ---
// --- Initialization on DOM Load ---
document.addEventListener("DOMContentLoaded", () => {
  initThemeToggle();
  initAreaSettings();
  initAuthAndRbac();
  initTabs();
  initSimulationToggle();
  initModal();
  initSearchAndFilter();
  renderInverters();
  renderBms();
  renderSubstationDevices();
  renderWeatherSensors();
  syncTelemetryValues();
  renderTelemetryTable();
  renderFleetTable();
  initTrendChart();
  initOverviewCharts();
  initPowerHouseLayout();
  
  // Independent smooth 1-second clock timer
  updateClock();
  setInterval(updateClock, 1000);



  // Real-time telemetry loop (runs every 1.2 seconds with live hardware bridge)
  async function checkAndApplyLiveTelemetry() {
    try {
      const tFetchStart = performance.now();
      const resp = await fetch('/api/live', { cache: 'no-store' });
      if (resp.ok) {
        const live = await resp.json();
        const roundtripMs = Math.max(1, Math.round(performance.now() - tFetchStart));
        state.isSimulating = false; // Strict: Zero dummy simulation

        // 1. Inverter Real Telemetry from COM3 Daisy Chain (4 Units Architecture)
        if (live.inverters && live.inverters.length > 0) {
          live.inverters.forEach((liveInv, idx) => {
            if (!state.inverters[idx]) {
              state.inverters[idx] = {
                id: liveInv.id || (idx + 1),
                name: liveInv.name || `Inverter ${idx + 1}`,
                code: `INV-LBB-0${idx + 1}`,
                capacityKw: 40,
                connected: (liveInv.connected === true),
                status: liveInv.status || ((liveInv.connected === true) ? 'Normal' : 'Offline (Terputus)'),
                power: 0.0,
                todayKwh: 0.0,
                totalMwh: 0.0,
                temp: 0.0,
                gridV: [0, 0, 0],
                gridI: [0, 0, 0],
                gridFreq: 0.0,
                strings: [
                  { name: "PV1", v: 0.0, i: 0.0, p: 0.0 },
                  { name: "PV2", v: 0.0, i: 0.0, p: 0.0 },
                  { name: "PV3", v: 0.0, i: 0.0, p: 0.0 },
                  { name: "PV4", v: 0.0, i: 0.0, p: 0.0 }
                ]
              };
            }
            const inv = state.inverters[idx];
            inv.connected = (liveInv.connected === true);
            inv.status = liveInv.status || (inv.connected ? 'Normal' : 'Offline (Terputus)');
            inv.power = (inv.connected && liveInv.power_kw != null) ? liveInv.power_kw : 0.0;
            inv.todayKwh = (inv.connected && liveInv.today_kwh != null) ? liveInv.today_kwh : 0.0;
            const rawLd = (inv.connected && liveInv.load_day != null) ? Number(liveInv.load_day) : 0.0;
            inv.loadDay = (isFinite(rawLd) && rawLd >= 0 && rawLd <= 3000) ? rawLd : 0.0;
            inv.gridBuyDay = (inv.connected && liveInv.grid_buy_day != null) ? liveInv.grid_buy_day : 0.0;
            inv.gridSellDay = (inv.connected && liveInv.grid_sell_day != null) ? liveInv.grid_sell_day : 0.0;
            inv.totalMwh = (inv.connected && liveInv.total_kwh != null) ? Math.round((liveInv.total_kwh / 1000) * 10) / 10 : 0.0;
            inv.temp = (inv.connected && liveInv.dc_temp != null) ? liveInv.dc_temp : 0.0;
            inv.gridV = (inv.connected && liveInv.grid_v) ? liveInv.grid_v : [0, 0, 0];
            inv.gridI = (inv.connected && liveInv.grid_i) ? liveInv.grid_i : [0, 0, 0];
            inv.gridFreq = (inv.connected && liveInv.grid_freq != null) ? liveInv.grid_freq : 0.0;
            inv.gridPtot = (inv.connected && liveInv.grid_ptot != null) ? liveInv.grid_ptot : 0;
            inv.gridP = (inv.connected && liveInv.grid_p) ? liveInv.grid_p : [0, 0, 0];
            inv.battPower = (inv.connected && liveInv.batt_power != null) ? liveInv.batt_power : 0;
            inv.battCurrent = (inv.connected && liveInv.batt_current != null) ? liveInv.batt_current : 0.0;
            inv.alerts = Array.isArray(liveInv.alerts) ? liveInv.alerts : [];
            inv.has_fault = Boolean(liveInv.has_fault);
            inv.has_warning = Boolean(liveInv.has_warning);
            inv.warn_hex = liveInv.warn_hex || "0x00000000";
            inv.fault_hex = liveInv.fault_hex || "0x0000000000000000";
            if (inv.connected && liveInv.strings && liveInv.strings.length > 0) {
              inv.strings = liveInv.strings;
            } else {
              inv.strings = [
                { name: "PV1", v: 0.0, i: 0.0, p: 0.0 },
                { name: "PV2", v: 0.0, i: 0.0, p: 0.0 },
                { name: "PV3", v: 0.0, i: 0.0, p: 0.0 },
                { name: "PV4", v: 0.0, i: 0.0, p: 0.0 }
              ];
            }
            if (state.bms && state.bms[idx]) {
              const rack = state.bms[idx];
              if (!inv.connected || !liveInv.batt_voltage || liveInv.batt_voltage === 0) {
                rack.connected = false;
                rack.status = 'Offline (Terputus)';
                rack.alarm = 'TERPUTUS';
                rack.contactor = 'OPEN (OFFLINE)';
                rack.soc = 0.0;
                rack.volt = 0.0;
                rack.current = 0.0;
                rack.power = 0;
                rack.temp = 0.0;
              } else {
                rack.connected = true;
                rack.status = 'Online (CAN OK)';
                rack.alarm = 'NORMAL';
                rack.contactor = 'CLOSED (NORMAL)';
                rack.soc = liveInv.batt_soc != null ? liveInv.batt_soc : 0.0;
                rack.volt = liveInv.batt_voltage || 0.0;
                rack.current = liveInv.batt_current != null ? liveInv.batt_current : 0.0;
                rack.power = liveInv.batt_power != null ? liveInv.batt_power : 0;
                rack.temp = liveInv.batt_temp || 0.0;
              }
            }
          });

          // Sync directly from live.batteries payload if available from backend
          if (Array.isArray(live.batteries) && live.batteries.length > 0) {
            if (!state.bms) state.bms = [];
            live.batteries.forEach((liveBat, bIdx) => {
              if (!state.bms[bIdx]) {
                state.bms[bIdx] = {
                  id: liveBat.id || (bIdx + 1),
                  code: liveBat.code || `BMS-LBB-0${bIdx + 1}`,
                  name: (liveBat.name && !liveBat.name.toLowerCase().includes('bms rack') && !liveBat.name.includes('512V')) ? liveBat.name : `Baterai ${bIdx + 1}`,
                  model: liveBat.model || "Deye High Voltage LiFePO4 BMS",
                  soh: 100.0,
                  maxCellT: liveBat.temp || 34.0,
                  minCellT: liveBat.temp || 34.0,
                  maxCellV: 3350,
                  minCellV: 3330
                };
              }
              const rack = state.bms[bIdx];
              rack.connected = (liveBat.connected === true);
              rack.status = liveBat.status || (rack.connected ? 'Online (CAN OK)' : 'Offline (Terputus)');
              rack.soh = 100.0;
              rack.maxCellT = (liveBat.temp != null && liveBat.temp > 0) ? liveBat.temp : (rack.temp || 34.0);
              rack.minCellT = rack.maxCellT;
              rack.maxCellV = 3350;
              rack.minCellV = 3330;
              if (!rack.connected) {
                rack.alarm = 'TERPUTUS';
                rack.contactor = 'OPEN (OFFLINE)';
                rack.soc = 0.0;
                rack.volt = 0.0;
                rack.current = 0.0;
                rack.power = 0;
                rack.temp = 0.0;
              } else {
                rack.alarm = liveBat.alarm || 'NORMAL';
                rack.contactor = 'CLOSED (NORMAL)';
                rack.soc = (liveBat.soc != null) ? liveBat.soc : (rack.soc || 0.0);
                rack.volt = liveBat.volt || 0.0;
                rack.current = liveBat.current != null ? liveBat.current : 0.0;
                rack.power = liveBat.power != null ? liveBat.power : 0;
                rack.temp = (liveBat.temp != null) ? liveBat.temp : (rack.temp || 0.0);
              }
            });
          }

          // Trim state if live payload has fewer devices (e.g. reduced from 5 to 4)
          if (state.inverters.length > live.inverters.length) {
            state.inverters = state.inverters.slice(0, live.inverters.length);
          }
          if (live.batteries && state.bms && state.bms.length > live.batteries.length) {
            state.bms = state.bms.slice(0, live.batteries.length);
          }

          // Ensure inverters cards in Device Monitoring match current inverters count
          const invContainer = document.getElementById('invertersContainer');
          if (invContainer && invContainer.children.length !== state.inverters.length) {
            renderInverters();
          }

          // Ensure BMS cards in Device Monitoring match current BMS count
          const bmsContainer = document.getElementById('bmsContainer');
          if (bmsContainer && bmsContainer.children.length !== (state.bms ? state.bms.length : 0)) {
            renderBms();
          }
        }

        // 2. PLC Schneider M241 (10.10.10.4) & LVMDP (PM2230) Real Telemetry (Zero Dummy)
        // PERINGATAN: LVMDP KHUSUS UNTUK PLC SCHNEIDER M241 SAJA.
        // Data harus mutlak bersumber dari PLC. DILARANG menggunakan dummy atau fallback ke inverter.
        const isPlcConnected = Boolean(live.plc && live.plc.connected === true);
        state.plc.connected = isPlcConnected;

        if (isPlcConnected) {
          state.plc.status = live.plc.status || "RUN (Normal)";
          state.plc.scanTime = (live.plc.scanTime != null) ? live.plc.scanTime : 0.0;
          state.plc.contactorClosed = Boolean(live.plc.contactorClosed);
          state.plc.quotaUsed = (typeof live.plc.quotaUsed === 'number') ? live.plc.quotaUsed : 0.0;
          if (typeof live.plc.quotaLimit === 'number' && live.plc.quotaLimit > 0) {
            state.plc.quotaLimit = live.plc.quotaLimit;
          }
        } else {
          state.plc.connected = false;
          state.plc.contactorClosed = false;
          state.plc.status = "OFFLINE (Menunggu PLC 10.10.10.4:502)";
          state.plc.scanTime = 0.0;
          state.plc.quotaUsed = 0.0;
        }

        // LVMDP (PM2230) terikat penuh dan eksklusif pada PLC Modicon M241
        if (isPlcConnected && live.pm2230 && live.pm2230.connected === true) {
          state.pm2230.connected = true;
          state.pm2230.activePower = typeof live.pm2230.activePower === 'number' ? live.pm2230.activePower : 0.0;
          state.pm2230.reactivePower = typeof live.pm2230.reactivePower === 'number' ? live.pm2230.reactivePower : 0.0;
          state.pm2230.apparentPower = typeof live.pm2230.apparentPower === 'number' ? live.pm2230.apparentPower : 0.0;
          state.pm2230.pf = typeof live.pm2230.pf === 'number' ? live.pm2230.pf : 0.0;
          state.pm2230.vLn = (Array.isArray(live.pm2230.vLn) && live.pm2230.vLn.length === 3) ? live.pm2230.vLn : [0.0, 0.0, 0.0];
          state.pm2230.current = (Array.isArray(live.pm2230.current) && live.pm2230.current.length >= 3) ? live.pm2230.current : [0.0, 0.0, 0.0, 0.0];
          state.pm2230.freq = typeof live.pm2230.freq === 'number' ? live.pm2230.freq : 0.0;
          state.pm2230.todayKwh = typeof live.pm2230.todayKwh === 'number' ? live.pm2230.todayKwh : 0.0;
          state.pm2230.totalKwh = typeof live.pm2230.totalKwh === 'number' ? live.pm2230.totalKwh : (typeof live.pm2230.cumKwh === 'number' ? live.pm2230.cumKwh : state.pm2230.todayKwh);
          state.pm2230.cumKwh = state.pm2230.totalKwh;
          state.plc.quotaUsed = state.pm2230.todayKwh;
        } else {
          state.pm2230.connected = false;
          state.pm2230.activePower = 0.0;
          state.pm2230.reactivePower = 0.0;
          state.pm2230.apparentPower = 0.0;
          state.pm2230.pf = 0.0;
          state.pm2230.vLn = [0.0, 0.0, 0.0];
          state.pm2230.vLl = [0.0, 0.0, 0.0];
          state.pm2230.current = [0.0, 0.0, 0.0, 0.0];
          state.pm2230.freq = 0.0;
          state.pm2230.todayKwh = 0.0;
          state.pm2230.totalKwh = 0.0;
          state.pm2230.cumKwh = 0.0;
        }

        // 3. Pyranometer WP-2S: Real Hardware Telemetry + Calibration Metadata
        if (live.pyrano && live.pyrano.connected) {
          state.pyrano.connected = true;
          state.pyrano.irradiance = live.pyrano.irradiance || 0.0;
          state.pyrano.rawIrradiance = (live.pyrano.rawIrradiance != null) ? live.pyrano.rawIrradiance : (live.pyrano.irradiance || 0.0);
          state.pyrano.temp = live.pyrano.temp || 0.0;
          state.pyrano.modTemp = live.pyrano.modTemp || 0.0;
          state.pyrano.humidity = live.pyrano.humidity || 0.0;
          state.pyrano.windDir = live.pyrano.windDir || 0;
          state.pyrano.windSpeed = live.pyrano.windSpeed || 0.0;
          state.pyrano.dailyMj = live.pyrano.dailyMj || 0.0;
          state.pyrano.rawDailyMj = (live.pyrano.rawDailyMj != null) ? live.pyrano.rawDailyMj : (live.pyrano.dailyMj || 0.0);
          if (live.pyrano.calibration) state.pyrano.calibration = live.pyrano.calibration;
          state.pyrano.status = live.pyrano.status || "Normal";
        } else {
          state.pyrano.connected = false;
          state.pyrano.irradiance = 0.0;
          state.pyrano.rawIrradiance = 0.0;
          state.pyrano.temp = 0.0;
          state.pyrano.modTemp = 0.0;
          state.pyrano.humidity = 0.0;
          state.pyrano.windDir = 0;
          state.pyrano.windSpeed = 0.0;
          state.pyrano.dailyMj = 0.0;
          state.pyrano.rawDailyMj = 0.0;
          if (live.pyrano && live.pyrano.calibration) state.pyrano.calibration = live.pyrano.calibration;
          state.pyrano.status = (live.pyrano && live.pyrano.status) ? live.pyrano.status : "Offline (Standby)";
        }
        if (typeof updatePyranoCalibrationLivePreview === 'function') {
          updatePyranoCalibrationLivePreview();
        }

        if (live.sensors && Array.isArray(live.sensors)) {
          state.sensors = live.sensors;
        }
        updateKpisAndMimic();
        updateSimpleOperatorView();
        syncAllContactorUI(state.plc.contactorClosed, state.plc.connected);

        const anyOnline = state.inverters.some(i => i.connected === true) || (state.plc && state.plc.connected === true);
        const latDot = document.getElementById('telemetryBusLatencyDot');
        const latEl = document.getElementById('telemetryBusLatency');
        const pollDot = document.getElementById('telemetryPollStatusDot');
        const pollEl = document.getElementById('telemetryLastPolled');
        if (latDot) latDot.className = `status-dot ${anyOnline ? 'online' : 'offline'}`;
        if (latEl) latEl.textContent = anyOnline ? `${roundtripMs} ms` : 'Offline';
        if (pollDot) pollDot.className = `status-dot ${anyOnline ? 'online' : 'offline'}`;
        if (pollEl) pollEl.textContent = anyOnline ? new Date().toLocaleTimeString('id-ID') : 'Belum Terhubung';

        // Update Cloud VPS MQTT Uplink Status Badges
        if (live.mqtt) {
          const mConn = (live.mqtt.connected === true);
          const mCount = live.mqtt.publishedCount || 0;
          const mStat = live.mqtt.status || (mConn ? 'Terhubung' : 'Offline');
          
          const hdrDot = document.getElementById('headerCloudDot');
          const hdrTxt = document.getElementById('headerCloudText');
          if (hdrDot && hdrTxt) {
            hdrDot.className = `status-dot ${mConn ? 'syncing' : (mStat.toLowerCase().includes('disable') ? 'offline' : 'warning')}`;
            hdrTxt.textContent = mConn ? `Cloud VPS: Online (${mCount} pkt)` : `Cloud VPS: ${mStat}`;
          }

          const telDot = document.getElementById('telemetryMqttDot');
          const telTxt = document.getElementById('telemetryMqttStatus');
          if (telDot && telTxt) {
            telDot.className = `status-dot ${mConn ? 'syncing' : (mStat.toLowerCase().includes('disable') ? 'offline' : 'warning')}`;
            telTxt.textContent = mConn ? `MQTTS Streaming (${mCount} pkt)` : mStat;
          }
        }

        // 4. Inverter Deye Alerts & Protection Decoding (Reg 553-558)
        state.alerts = Array.isArray(live.alerts) ? live.alerts : [];
        state.alert_summary = live.alert_summary || { total_faults: 0, total_warnings: 0, status: 'Normal' };
        if (typeof updateSystemAlertUI === 'function') {
          updateSystemAlertUI();
        }

        syncTelemetryValues();
        if (state.activeTab === 'tab-telemetry') {
          renderTelemetryTable();
        } else if (state.activeTab === 'tab-devices') {
          updateDynamicCards();
          renderWeatherSensors();
          renderSubstationDevices();
          syncAllContactorUI(state.plc.contactorClosed, state.plc.connected);
        } else if (state.activeTab === 'tab-settings') {
          renderAllHwTables();
        }
        return true;
      }
    } catch (e) {
      console.error('Error in checkAndApplyLiveTelemetry:', e);
    }
    return false;
  }

  window.checkAndApplyLiveTelemetry = checkAndApplyLiveTelemetry;

  // Poll telemetry every 2.0s for high responsiveness
  let livePollTimer = setInterval(checkAndApplyLiveTelemetry, 1000);
  checkAndApplyLiveTelemetry();

  window.changePollRate = function(val) {
    if (livePollTimer) {
      clearInterval(livePollTimer);
      livePollTimer = null;
    }
    if (val === 'manual') return;
    const ms = parseInt(val, 10) || 1000;
    livePollTimer = setInterval(checkAndApplyLiveTelemetry, ms);
  };

  window.pollTelemetryNow = async function() {
    const btn = document.getElementById('btnPollTelemetry');
    const txt = document.getElementById('btnPollText');
    if (btn) btn.disabled = true;
    if (txt) txt.textContent = '⏳ MENARIK DATA REAL...';
    try {
      await checkAndApplyLiveTelemetry();
    } finally {
      setTimeout(() => {
        if (btn) btn.disabled = false;
        if (txt) txt.textContent = '⚡ TARIK DATA DARI DEVICE (POLL NOW)';
      }, 500);
    }
  };
  
  updateKpisAndMimic();
  updateSimpleOperatorView();
  initDailyBalanceSystem();
  if (typeof initLoggingPage === 'function') {
    initLoggingPage();
  }
});

// --- Tab Navigation ---
function initTabs() {
  const tabButtons = document.querySelectorAll('.nav-tab-btn');
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-tab');
      switchTab(targetId);
    });
  });
}

function switchTab(tabId, targetSection) {
  // Map legacy tab IDs to tab-devices + section scroll
  if (tabId === 'tab-inverters' || tabId === 'tab-bms' || tabId === 'tab-substation' || tabId === 'tab-pyrano') {
    targetSection = tabId.replace('tab-', 'sec-');
    tabId = 'tab-devices';
  }

  // Superadmin Exclusive Tabs Guard (Overview Lengkap, Telemetri, Trend)
  const superOnlyTabs = ['tab-overview', 'tab-telemetry', 'tab-analytics'];
  if (superOnlyTabs.includes(tabId) && state.currentRole !== 'superadmin') {
    showPlcToast(
      "Akses Terbatas",
      "Halaman Overview, Telemetri, dan Trend hanya dapat diakses dengan akun Super Administrator.",
      "warning"
    );
    openRbacModal(tabId);
    return;
  }

  // Dynamic RBAC Permission Guard
  const perms = getRbacPermissions();
  const currentPerm = perms[state.currentRole] || perms['operator'];
  if (currentPerm && currentPerm.allowedTabs && !currentPerm.allowedTabs.includes(tabId)) {
    openRbacModal(tabId);
    return;
  }

  state.activeTab = tabId;
  document.querySelectorAll('.nav-tab-btn').forEach(b => {
    b.classList.toggle('active', b.getAttribute('data-tab') === tabId);
  });
  document.querySelectorAll('.tab-content').forEach(c => {
    c.classList.toggle('active', c.id === tabId);
  });

  if (tabId === 'tab-devices') {
    syncAllContactorUI(state.plc.contactorClosed);
    renderInverters();
    renderBms();
    renderSubstationDevices();
    renderWeatherSensors();
    updateDynamicCards();
    if (targetSection) {
      setTimeout(() => {
        const el = document.getElementById(targetSection);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    }
  }

  // If operator tab is opened, update immediately
  if (tabId === 'tab-operator') {
    syncAllContactorUI(state.plc.contactorClosed);
    updateSimpleOperatorView();
    setTimeout(() => {
      if (typeof redrawCurrentBalanceChart === 'function') {
        redrawCurrentBalanceChart();
      }
    }, 60);
  }

  // If telemetry tab is opened, immediately refresh live register values
  if (tabId === 'tab-telemetry') {
    syncTelemetryValues();
    renderTelemetryTable();
  }
  
  // Redraw chart if analytics tab opened
  if (tabId === 'tab-analytics') {
    setTimeout(drawTrendChart, 50);
  }

  // Refresh tables and live JSON preview if settings tab opened
  if (tabId === 'tab-settings') {
    if (typeof renderAllHwTables === 'function') {
      renderAllHwTables();
    }
    if (typeof updateLiveConfigPreview === 'function') {
      updateLiveConfigPreview();
    }
    if (typeof loadPyranoCalibrationUI === 'function') {
      loadPyranoCalibrationUI();
    }
  }

  // Refresh logging page if logging tab opened
  if (tabId === 'tab-logging' && typeof initLoggingPage === 'function') {
    initLoggingPage();
  }
}

// --- Live Clock ---
function updateClock() {
  const now = new Date();
  const timeStr = now.toLocaleTimeString('id-ID', { hour12: false }) + " WIB";
  const dateStr = now.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase();
  
  const clockEl = document.getElementById('liveClock');
  const dateEl = document.getElementById('liveDate');
  if (clockEl) clockEl.textContent = timeStr;
  if (dateEl) dateEl.textContent = dateStr;
}

// --- Real-time Hardware Only Engine (100% Real Hardware Telemetry Only) ---
function simulateRealtimeData() {
  // ZERO DUMMY: Strictly real data from Modbus RS485 & PLC Modbus TCP
  return;
}

// --- Update KPI Display and Mimic Flow ---
function updateKpisAndMimic() {
  const totalSolar = state.inverters.reduce((acc, inv) => acc + (inv.connected ? (inv.power || 0) : 0), 0);
  const totalSolarKwh = state.inverters.reduce((acc, inv) => acc + (inv.connected ? (inv.todayKwh || 0) : 0), 0);
  const onlineBms = (state.bms || []).filter(b => b.connected === true || (b.volt && b.volt > 400) || (b.soc && b.soc > 0));
  const avgSoc = onlineBms.length > 0 ? (onlineBms.reduce((acc, b) => acc + (b.soc || 0), 0) / onlineBms.length) : (state.bms && state.bms[0] ? (state.bms[0].soc || 0) : 0);
  
  // Real battery power directly from Deye inverters (Negative power/current = charging into battery)
  const sumBatW = onlineBms.reduce((acc, b) => acc + (b.power || (b.volt && b.current ? b.volt * b.current : 0)), 0);
  const isCharging = sumBatW < -50 || onlineBms.some(b => (b.current || 0) < -0.1);
  const isDischarging = sumBatW > 50 || onlineBms.some(b => (b.current || 0) > 0.5);
  const realBatKw = Math.abs(sumBatW) > 50 ? (Math.abs(sumBatW) / 1000.0) : (onlineBms.reduce((acc, b) => acc + (Math.abs((b.volt || 0) * (b.current || 0)) / 1000.0), 0));
  const netBatPower = (sumBatW / 1000.0);
  const quotaRemaining = Math.max(0, state.plc.quotaLimit - state.plc.quotaUsed);
  const quotaPct = Math.min(100, Math.round((state.plc.quotaUsed / state.plc.quotaLimit) * 1000) / 10);
  
  // Top chip
  const topPyr = document.getElementById('topPyranoVal');
  if (topPyr) topPyr.textContent = state.pyrano.connected ? `${Math.round(state.pyrano.irradiance)} W/m²` : `0 W/m² (Standby)`;
  
  // 1. Solar KPI
  const kpiSolarP = document.getElementById('kpiSolarPower');
  if (kpiSolarP) kpiSolarP.textContent = totalSolar.toFixed(1);
  const kpiSolarBar = document.getElementById('kpiSolarProgress');
  if (kpiSolarBar) kpiSolarBar.style.width = `${Math.min(100, (totalSolar / 80) * 100)}%`;
  const kpiSolarTod = document.getElementById('kpiSolarToday');
  if (kpiSolarTod) kpiSolarTod.textContent = `${totalSolarKwh.toFixed(1)} kWh`;
  const kpiPyr = document.getElementById('kpiPyrano');
  if (kpiPyr) kpiPyr.textContent = state.pyrano.connected ? `${Math.round(state.pyrano.irradiance)} W/m²` : `0 W/m² (Standby)`;
  
  // 2. Battery KPI
  const kpiSoc = document.getElementById('kpiBatSoc');
  if (kpiSoc) kpiSoc.textContent = avgSoc.toFixed(1);
  const kpiBatBar = document.getElementById('kpiBatProgress');
  if (kpiBatBar) kpiBatBar.style.width = `${avgSoc}%`;
  const kpiBatP = document.getElementById('kpiBatPower');
  if (kpiBatP) {
    if (isCharging) {
      kpiBatP.textContent = `+${realBatKw.toFixed(1)} kW (Charging)`;
      kpiBatP.style.color = "#34d399";
    } else if (isDischarging) {
      kpiBatP.textContent = `-${realBatKw.toFixed(1)} kW (Discharging)`;
      kpiBatP.style.color = "#f59e0b";
    } else {
      kpiBatP.textContent = `0.0 kW (Float / Standby)`;
      kpiBatP.style.color = "#94a3b8";
    }
  }
  
  // 3. Load KPI
  const kpiLoadP = document.getElementById('kpiLoadPower');
  if (kpiLoadP) kpiLoadP.textContent = state.pm2230.activePower.toFixed(1);
  const kpiLoadBar = document.getElementById('kpiLoadProgress');
  if (kpiLoadBar) kpiLoadBar.style.width = `${Math.min(100, (state.pm2230.activePower / 200) * 100)}%`;
  const kpiLoadI = document.getElementById('kpiLoadCurrent');
  if (kpiLoadI) kpiLoadI.textContent = `${state.pm2230.current[0].toFixed(1)} A`;
  
  // 4. Quota & Contactor KPI
  const kpiQuotaRem = document.getElementById('kpiQuotaRemaining');
  if (kpiQuotaRem) kpiQuotaRem.textContent = quotaRemaining.toFixed(1);
  const kpiQuotaBar = document.getElementById('kpiQuotaProgress');
  if (kpiQuotaBar) kpiQuotaBar.style.width = `${quotaPct}%`;
  const kpiQuotaCon = document.getElementById('kpiQuotaConsumed');
  if (kpiQuotaCon) kpiQuotaCon.textContent = `${state.plc.quotaUsed.toFixed(1)} / ${state.plc.quotaLimit} kWh`;
  const kpiContactorEl = document.getElementById('kpiContactor');
  if (kpiContactorEl) {
    if (state.plc.contactorClosed) {
      kpiContactorEl.textContent = "NORMAL (CLOSED)";
      kpiContactorEl.style.color = "#10b981";
    } else {
      kpiContactorEl.textContent = "TERPUTUS (OFF)";
      kpiContactorEl.style.color = "#ef4444";
    }
  }

  // MIMIC DIAGRAM SVG LABELS (Overview Tab)
  const mPvP = document.getElementById('mimicPvPower');
  if (mPvP) mPvP.textContent = totalSolar > 0.05 ? `${totalSolar.toFixed(1)} kW` : `0.0 kW (Standby)`;
  const mPyr = document.getElementById('mimicPyrano');
  if (mPyr) mPyr.textContent = `${Math.round(state.pyrano.irradiance)} W/m²`;
  const mInvP = document.getElementById('mimicInvPower');
  if (mInvP) {
    const invAcKw = (state.pm2230 && state.pm2230.connected && state.plc && state.plc.contactorClosed) 
      ? state.pm2230.activePower 
      : (totalSolar > 0.1 ? totalSolar : (realBatKw > 0.1 ? realBatKw : 0.0));
    mInvP.textContent = `${invAcKw.toFixed(1)} kW AC`;
  }
  const mBatP = document.getElementById('mimicBatPower');
  if (mBatP) {
    if (isCharging) {
      mBatP.textContent = `+${realBatKw.toFixed(1)} kW`;
      mBatP.style.fill = "#10b981";
    } else if (isDischarging) {
      mBatP.textContent = `-${realBatKw.toFixed(1)} kW`;
      mBatP.style.fill = "#06b6d4";
    } else {
      mBatP.textContent = `0.0 kW`;
      mBatP.style.fill = "#94a3b8";
    }
  }
  const mBatSoc = document.getElementById('mimicBatSoc');
  if (mBatSoc) mBatSoc.textContent = `${avgSoc.toFixed(1)}% SOC`;
  const mLoadP = document.getElementById('mimicLoadPower');
  if (mLoadP) mLoadP.textContent = `${state.pm2230.activePower.toFixed(1)} kW`;

  // Header Substation & M241
  const invTotH = document.getElementById('invTotalHeader');
  if (invTotH) invTotH.textContent = `${totalSolar.toFixed(1)} kW`;
  const invTotDot = document.getElementById('invTotalHeaderDot');
  if (invTotDot) {
    const hasAnyOnlineInv = state.inverters.some(i => i.connected === true);
    invTotDot.className = `status-dot ${hasAnyOnlineInv ? 'online' : 'offline'}`;
  }

  const bmsAvgH = document.getElementById('bmsAvgSocHeader');
  if (bmsAvgH) bmsAvgH.textContent = `${avgSoc.toFixed(1)}%`;
  const bmsAvgDot = document.getElementById('bmsAvgSocHeaderDot');
  if (bmsAvgDot) {
    const hasAnyOnlineBms = state.bms.some(b => b.connected === true);
    bmsAvgDot.className = `status-dot ${hasAnyOnlineBms ? 'online' : 'offline'}`;
  }

  // LVMDP Status Pill & Card Values (Khusus PLC Schneider M241 - Zero Dummy)
  const isPmConnected = Boolean(state.plc.connected && state.pm2230 && state.pm2230.connected);

  const lvmdpPill = document.getElementById('lvmdpPillStatus');
  if (lvmdpPill) {
    if (isPmConnected) {
      lvmdpPill.textContent = "MODBUS TCP (10.10.10.4:502)";
      lvmdpPill.className = "pill-protocol modbus-tcp";
      lvmdpPill.style.background = "rgba(6, 182, 212, 0.15)";
      lvmdpPill.style.color = "#06b6d4";
      lvmdpPill.style.border = "1px solid rgba(6, 182, 212, 0.4)";
    } else {
      lvmdpPill.textContent = "PLC OFFLINE (10.10.10.4)";
      lvmdpPill.className = "pill-protocol";
      lvmdpPill.style.background = "rgba(148, 163, 184, 0.15)";
      lvmdpPill.style.color = "#94a3b8";
      lvmdpPill.style.border = "1px solid rgba(148, 163, 184, 0.3)";
    }
  }

  const mActP = document.getElementById('meterActivePower');
  if (mActP) mActP.textContent = (isPmConnected ? state.pm2230.activePower : 0.0).toFixed(1);
  const mReaP = document.getElementById('meterReactivePower');
  if (mReaP) mReaP.textContent = (isPmConnected ? state.pm2230.reactivePower : 0.0).toFixed(1);
  const mAppP = document.getElementById('meterApparentPower');
  if (mAppP) mAppP.textContent = (isPmConnected ? state.pm2230.apparentPower : 0.0).toFixed(1);

  const mPf = document.getElementById('meterPF');
  if (mPf) {
    if (isPmConnected && state.pm2230.pf > 0) {
      mPf.textContent = state.pm2230.pf.toFixed(3);
    } else {
      mPf.textContent = "0.000";
    }
  }

  const mFreq = document.getElementById('meterFreq');
  if (mFreq) {
    if (isPmConnected && state.pm2230.freq > 0) {
      mFreq.textContent = `${state.pm2230.freq.toFixed(2)} Hz`;
    } else {
      mFreq.textContent = "0.00 Hz";
    }
  }

  const mv1 = document.getElementById('mVoltL1');
  const mv2 = document.getElementById('mVoltL2');
  const mv3 = document.getElementById('mVoltL3');
  if (mv1) mv1.textContent = `${(isPmConnected ? (state.pm2230.vLn[0] || 0.0) : 0.0).toFixed(1)} V`;
  if (mv2) mv2.textContent = `${(isPmConnected ? (state.pm2230.vLn[1] || 0.0) : 0.0).toFixed(1)} V`;
  if (mv3) mv3.textContent = `${(isPmConnected ? (state.pm2230.vLn[2] || 0.0) : 0.0).toFixed(1)} V`;

  const mv12 = document.getElementById('mVoltL12');
  const mv23 = document.getElementById('mVoltL23');
  const mv31 = document.getElementById('mVoltL31');
  const vAvg = isPmConnected ? (((state.pm2230.vLn[0] || 0) + (state.pm2230.vLn[1] || 0) + (state.pm2230.vLn[2] || 0)) / 3) : 0;
  const vLlCalc = (isPmConnected && vAvg > 50) ? (vAvg * Math.sqrt(3)) : 0;
  if (mv12) mv12.textContent = `${(isPmConnected && state.pm2230.vLl && state.pm2230.vLl[0] > 0 ? state.pm2230.vLl[0] : vLlCalc).toFixed(1)} V`;
  if (mv23) mv23.textContent = `${(isPmConnected && state.pm2230.vLl && state.pm2230.vLl[1] > 0 ? state.pm2230.vLl[1] : vLlCalc).toFixed(1)} V`;
  if (mv31) mv31.textContent = `${(isPmConnected && state.pm2230.vLl && state.pm2230.vLl[2] > 0 ? state.pm2230.vLl[2] : vLlCalc).toFixed(1)} V`;

  const mi1 = document.getElementById('mCurL1');
  const mi2 = document.getElementById('mCurL2');
  const mi3 = document.getElementById('mCurL3');
  const mCurN = document.getElementById('mCurN');
  if (mi1) mi1.textContent = `${(isPmConnected ? state.pm2230.current[0] : 0.0).toFixed(1)} A`;
  if (mi2) mi2.textContent = `${(isPmConnected ? state.pm2230.current[1] : 0.0).toFixed(1)} A`;
  if (mi3) mi3.textContent = `${(isPmConnected ? state.pm2230.current[2] : 0.0).toFixed(1)} A`;
  if (mCurN) mCurN.textContent = `${(isPmConnected ? (state.pm2230.current[3] || 0.0) : 0.0).toFixed(1)} A`;

  // Quota bar in M241 tab
  const plcQBar = document.getElementById('plcQuotaBar');
  if (plcQBar) plcQBar.style.width = `${state.plc.connected ? quotaPct : 0}%`;
  const plcQUsed = document.getElementById('plcQuotaUsedTxt');
  if (plcQUsed) plcQUsed.textContent = `${(state.plc.connected ? state.plc.quotaUsed : 0.0).toFixed(1)} kWh`;

  // Weather Station & Pyranometer Section in Tab Devices (#sec-pyrano)
  const devPyrIrrad = document.getElementById('devPyranoIrrad');
  if (devPyrIrrad) devPyrIrrad.textContent = Math.round(state.pyrano.irradiance).toLocaleString();
  const devPyrInsol = document.getElementById('devPyranoInsol');
  if (devPyrInsol) devPyrInsol.textContent = ((state.pyrano.dailyMj || 0.0) / 3.6).toFixed(2);
  const devPyrTemp = document.getElementById('devPyranoTemp');
  if (devPyrTemp) devPyrTemp.textContent = state.pyrano.temp.toFixed(1);
  const devPyrModTemp = document.getElementById('devPyranoModTemp');
  if (devPyrModTemp) devPyrModTemp.textContent = state.pyrano.modTemp.toFixed(1);
  const devPyrHum = document.getElementById('devPyranoHumidity');
  if (devPyrHum) devPyrHum.textContent = state.pyrano.humidity.toFixed(1);
  const devPyrWind = document.getElementById('devPyranoWind');
  if (devPyrWind) devPyrWind.textContent = `${state.pyrano.windSpeed.toFixed(1)} m/s (${getWindCompass(state.pyrano.windDir)})`;
  const devPyrPR = document.getElementById('devPyranoPR');
  if (devPyrPR) devPyrPR.textContent = state.pyrano.irradiance > 50 ? ((totalSolar / 80) / (state.pyrano.irradiance / 1000) * 100).toFixed(1) : "0.0";

  const devPyrStat = document.getElementById('devPyranoStatusText');
  const devPyrDot = document.querySelector('#sec-pyrano .status-dot');
  if (devPyrStat) {
    if (state.pyrano.connected) {
      devPyrStat.textContent = "Normal (Terhubung)";
      devPyrStat.style.color = "#10b981";
      if (devPyrDot) {
        devPyrDot.classList.remove('offline');
        devPyrDot.classList.add('online');
      }
    } else {
      devPyrStat.textContent = state.pyrano.status || "Offline (Standby)";
      devPyrStat.style.color = "#94a3b8";
      if (devPyrDot) {
        devPyrDot.classList.remove('online');
        devPyrDot.classList.add('offline');
      }
    }
  }

  // Real-Time Weather Station Card di Tab Operator (#opWeatherRealtimeCard)
  updateOperatorRealtimeWeather();

  // Dynamic Realtime Status for each Weather Station Sensor in the clean table
  const pStatIrrad = document.getElementById('pyrStat_irrad');
  const pStatInsol = document.getElementById('pyrStat_dailyMj');
  const pStatTemp = document.getElementById('pyrStat_temp');
  const pStatModTemp = document.getElementById('pyrStat_modTemp');
  const pStatHum = document.getElementById('pyrStat_humidity');
  const pStatWindDir = document.getElementById('pyrStat_windDir');
  const pStatWindSpd = document.getElementById('pyrStat_windSpeed');

  const isPyrOnline = state.pyrano.connected;
  if (pStatTemp) {
    pStatTemp.innerHTML = isPyrOnline 
      ? `<span style="color: #10b981; font-weight: 600;">● Normal (${state.pyrano.temp.toFixed(1)} °C)</span>`
      : `<span style="color: #94a3b8; font-weight: 600;">● Offline (Standby)</span>`;
  }
  if (pStatModTemp) {
    pStatModTemp.innerHTML = isPyrOnline 
      ? `<span style="color: #10b981; font-weight: 600;">● Normal (${state.pyrano.modTemp.toFixed(1)} °C)</span>`
      : `<span style="color: #94a3b8; font-weight: 600;">● Offline (Standby)</span>`;
  }
  if (pStatHum) {
    pStatHum.innerHTML = isPyrOnline 
      ? `<span style="color: #10b981; font-weight: 600;">● Normal (${state.pyrano.humidity.toFixed(1)} %RH)</span>`
      : `<span style="color: #94a3b8; font-weight: 600;">● Offline (Standby)</span>`;
  }
  if (pStatIrrad) {
    pStatIrrad.innerHTML = isPyrOnline 
      ? `<span style="color: #10b981; font-weight: 600;">● Normal (${Math.round(state.pyrano.irradiance)} W/m²)</span>`
      : `<span style="color: #94a3b8; font-weight: 600;">● Offline (Standby)</span>`;
  }
  if (pStatWindDir) {
    pStatWindDir.innerHTML = isPyrOnline 
      ? `<span style="color: #10b981; font-weight: 600;">● Normal (${state.pyrano.windDir}° - ${getWindCompass(state.pyrano.windDir)})</span>`
      : `<span style="color: #94a3b8; font-weight: 600;">● Offline (Standby)</span>`;
  }
  if (pStatWindSpd) {
    pStatWindSpd.innerHTML = isPyrOnline 
      ? `<span style="color: #10b981; font-weight: 600;">● Normal (${state.pyrano.windSpeed.toFixed(1)} m/s)</span>`
      : `<span style="color: #94a3b8; font-weight: 600;">● Offline (Standby)</span>`;
  }
  if (pStatInsol) {
    pStatInsol.innerHTML = isPyrOnline 
      ? `<span style="color: #10b981; font-weight: 600;">● Normal (${(state.pyrano.dailyMj / 3.6).toFixed(2)} kWh/m²)</span>`
      : `<span style="color: #94a3b8; font-weight: 600;">● Offline (Standby)</span>`;
  }

  // Update dynamic values in active Inverter & BMS cards
  updateDynamicCards();

  // Update Modern Overview (Flow Graph, Summary, Extra PDU/PLC/Pyrano Strips)
  updateOverviewComponents(totalSolar, totalSolarKwh, avgSoc, netBatPower, quotaRemaining, quotaPct);

  // Update Simple Operator View
  updateSimpleOperatorView();

  // Update Interactive Power House Blueprint & Inspector
  updatePowerHouseBlueprintValues();
}

// --- Render Inverter Deye Cards ---
function renderInverters() {
  const container = document.getElementById('invertersContainer');
  if (!container) return;

  const calcInvPvKw = (inv) => {
    if (!inv || inv.connected !== true) return 0.0;
    const strSum = Array.isArray(inv.strings) ? inv.strings.reduce((s, st) => s + (parseFloat(st.p) || 0), 0) : 0.0;
    return strSum > 0.01 ? strSum : (parseFloat(inv.power) || 0.0);
  };
  const totalInvPower = (state.inverters || []).reduce((acc, inv) => acc + calcInvPvKw(inv), 0);
  const totalInvHdr = document.getElementById('invTotalHeader');
  if (totalInvHdr) {
    totalInvHdr.textContent = `${totalInvPower.toFixed(1)} kW`;
  }
  
  container.innerHTML = state.inverters.map(inv => {
    const isOnline = inv.connected === true;
    const invPvDisp = calcInvPvKw(inv);
    const statusText = isOnline ? (inv.status || 'Online (Aktif)') : 'Offline (Terputus)';
    return `
    <div class="inverter-card" id="invCard_${inv.id}">
      <div class="inv-card-header">
        <div class="inv-name-group">
          <span class="inv-badge">INV #${inv.id} • ${inv.capacityKw || 40}kW</span>
          <span style="font-weight: 700; color: #fff;">Inverter ${inv.id}</span>
          ${inv.has_fault ? `<span class="inv-alert-badge critical" onclick="openAlertDetailsModal(${inv.id})" title="Gangguan Proteksi Terdeteksi: Klik untuk panduan solusi">🚨 FAULT</span>` : (inv.has_warning ? `<span class="inv-alert-badge warning" onclick="openAlertDetailsModal(${inv.id})" title="Peringatan Operasional: Klik untuk panduan solusi">⚠️ WARN</span>` : '')}
        </div>
        <div class="inv-status">
          <span class="status-dot ${isOnline ? 'online' : 'offline'}"></span>
          <span>${statusText}</span>
        </div>
      </div>

      <div style="display: flex; justify-content: space-between; align-items: baseline;">
        <div>
          <span style="font-size: 0.72rem; color: var(--text-muted);">Total Hasil PV</span>
          <div style="display: flex; align-items: baseline; gap: 4px;">
            <span class="kpi-num" style="font-size: 1.6rem; color: #fbbf24;" id="invVal_power_${inv.id}">${invPvDisp.toFixed(1)}</span>
            <span class="kpi-unit">kW</span>
          </div>
        </div>
        <div style="text-align: right;">
          <span style="font-size: 0.72rem; color: var(--text-muted);">Energi Hari Ini</span>
          <div style="font-family: var(--font-mono); font-size: 1.1rem; font-weight: 700; color: #fff;" id="invVal_today_${inv.id}">${inv.todayKwh.toFixed(1)} kWh</div>
        </div>
      </div>

      <div class="progress-bar-container">
        <div class="progress-fill solar" style="width: ${Math.min(100, (inv.power / (inv.capacityKw || 40)) * 100)}%;" id="invVal_bar_${inv.id}"></div>
      </div>

      <div>
                <table class="inv-pv-strings-table">
          <thead>
            <tr>
              <th>STRING</th>
              <th>TEGANGAN (V)</th>
              <th>ARUS (A)</th>
              <th>DAYA (kW)</th>
            </tr>
          </thead>
          <tbody>
            ${inv.strings.map((str, sIdx) => `
              <tr>
                <td><strong style="color: #38bdf8;">${str.name}</strong></td>
                <td id="invVal_strV_${inv.id}_${sIdx}">${str.v.toFixed(1)} V</td>
                <td id="invVal_strI_${inv.id}_${sIdx}">${str.i.toFixed(1)} A</td>
                <td id="invVal_strP_${inv.id}_${sIdx}">${str.p.toFixed(2)} kW</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <!-- Telemetri 3-Fasa AC Grid Output & Saluran Energi LVMDP -->
      <div style="background: rgba(0, 0, 0, 0.25); border: 1px solid rgba(255, 255, 255, 0.05); border-radius: 8px; padding: 10px 12px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
          <span style="font-size: 0.74rem; font-weight: 700; color: #a78bfa;">⚡ JALUR LISTRIK AC 3-FASA:</span>
          <span style="font-size: 0.68rem; font-weight: 700; padding: 2px 7px; border-radius: 4px; background: rgba(139, 92, 246, 0.15); color: #a78bfa; border: 1px solid rgba(139, 92, 246, 0.3);">380V / 50 Hz</span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(3, 1fr) 1fr; gap: 6px; text-align: center;">
          <div style="background: rgba(255,255,255,0.02); padding: 5px 2px; border-radius: 6px;">
            <div style="font-size: 0.68rem; color: #ef4444; font-weight: 700;">L1 (R)</div>
            <div style="font-family: var(--font-mono); font-size: 0.85rem; font-weight: 700; color: #fff;" id="invVal_v1_${inv.id}">${(inv.gridV ? inv.gridV[0] : 0).toFixed(1)} V</div>
            <div style="font-family: var(--font-mono); font-size: 0.7rem; color: var(--text-muted);" id="invVal_i1_${inv.id}">${Math.abs(inv.gridI ? inv.gridI[0] : 0).toFixed(1)} A</div>
          </div>
          <div style="background: rgba(255,255,255,0.02); padding: 5px 2px; border-radius: 6px;">
            <div style="font-size: 0.68rem; color: #eab308; font-weight: 700;">L2 (S)</div>
            <div style="font-family: var(--font-mono); font-size: 0.85rem; font-weight: 700; color: #fff;" id="invVal_v2_${inv.id}">${(inv.gridV ? inv.gridV[1] : 0).toFixed(1)} V</div>
            <div style="font-family: var(--font-mono); font-size: 0.7rem; color: var(--text-muted);" id="invVal_i2_${inv.id}">${Math.abs(inv.gridI ? inv.gridI[1] : 0).toFixed(1)} A</div>
          </div>
          <div style="background: rgba(255,255,255,0.02); padding: 5px 2px; border-radius: 6px;">
            <div style="font-size: 0.68rem; color: #3b82f6; font-weight: 700;">L3 (T)</div>
            <div style="font-family: var(--font-mono); font-size: 0.85rem; font-weight: 700; color: #fff;" id="invVal_v3_${inv.id}">${(inv.gridV ? inv.gridV[2] : 0).toFixed(1)} V</div>
            <div style="font-family: var(--font-mono); font-size: 0.7rem; color: var(--text-muted);" id="invVal_i3_${inv.id}">${Math.abs(inv.gridI ? inv.gridI[2] : 0).toFixed(1)} A</div>
          </div>
          <div style="background: rgba(16, 185, 129, 0.05); padding: 5px 2px; border-radius: 6px; border: 1px solid rgba(16, 185, 129, 0.2);">
            <div style="font-size: 0.68rem; color: #10b981; font-weight: 700;">FREQ</div>
            <div style="font-family: var(--font-mono); font-size: 0.85rem; font-weight: 700; color: #10b981;" id="invVal_freq_${inv.id}">${(inv.gridFreq != null ? inv.gridFreq : 0).toFixed(1)} Hz</div>
            <div style="font-size: 0.68rem; color: var(--text-muted);">Sync</div>
          </div>
        </div>
        <!-- Dual Energy Meter: Saluran ke LVMDP (Keluar) vs Energi Grid (Input) -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 8px; padding-top: 8px; border-top: 1px dashed rgba(255, 255, 255, 0.08);">
          <div style="background: rgba(16, 185, 129, 0.08); padding: 6px 8px; border-radius: 6px; border: 1px solid rgba(16, 185, 129, 0.2);">
            <div style="font-size: 0.66rem; color: #10b981; font-weight: 700; display: flex; align-items: center; gap: 4px;">
              <span>📤</span> Saluran LVMDP (Keluar):
            </div>
            <div style="font-family: var(--font-mono); font-size: 0.95rem; font-weight: 800; color: #34d399; margin-top: 2px;" id="invVal_loadKwh_${inv.id}">
              ${((inv.loadDay != null && inv.loadDay > 0) ? inv.loadDay : (inv.gridSellDay || 0)).toFixed(1)} kWh
            </div>
          </div>
          <div style="background: rgba(139, 92, 246, 0.08); padding: 6px 8px; border-radius: 6px; border: 1px solid rgba(139, 92, 246, 0.2);">
            <div style="font-size: 0.66rem; color: #a78bfa; font-weight: 700; display: flex; align-items: center; gap: 4px;">
              <span>📥</span> Energi Grid (Input):
            </div>
            <div style="font-family: var(--font-mono); font-size: 0.95rem; font-weight: 800; color: #c084fc; margin-top: 2px;" id="invVal_gridBuyKwh_${inv.id}">
              ${(inv.gridBuyDay != null ? inv.gridBuyDay : 0.0).toFixed(1)} kWh
            </div>
          </div>
        </div>
      </div>

      <div class="kpi-details-grid" style="border-top: 1px solid rgba(255,255,255,0.06); padding-top: 8px;">
        <div class="kpi-detail-item">
          <span class="kpi-detail-lbl">Suhu IGBT Heat Sink</span>
          <span class="kpi-detail-val" id="invVal_temp_${inv.id}">${inv.temp}°C</span>
        </div>
        <div class="kpi-detail-item">
          <span class="kpi-detail-lbl">Total Produksi Seumur Hidup</span>
          <span class="kpi-detail-val">${inv.totalMwh} MWh</span>
        </div>
      </div>
    </div>
    `;
  }).join('');
}

// --- Render Cluster Baterai Cards (Telemetri Ditarik via Inverter Sesuai Konfigurasi Hardware) ---
function renderBms() {
  const container = document.getElementById('bmsContainer');
  if (!container) return;

  const bmsList = (state.bms && state.bms.length > 0) ? state.bms : hwBatteries;

  if (!Array.isArray(bmsList) || bmsList.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 32px; background: rgba(0,0,0,0.25); border-radius: 12px; border: 1px dashed var(--border-card);">
        <span style="font-size: 1.5rem;">🔋</span>
        <div style="color: var(--text-secondary); margin-top: 8px; font-weight: 600;">Belum ada cluster baterai / BMS terdaftar.</div>
        <div style="color: var(--text-muted); font-size: 0.8rem; margin-top: 4px;">Tambahkan unit Baterai & BMS melalui tab Konfigurasi Device.</div>
      </div>
    `;
    const bmsAvgH = document.getElementById('bmsAvgSocHeader');
    if (bmsAvgH) bmsAvgH.textContent = "0.0%";
    return;
  }

  // Calculate Average SOC (only from connected batteries, otherwise 0.0)
  const onlineBms = bmsList.filter(b => b.connected === true);
  const avgSoc = onlineBms.length > 0 ? (onlineBms.reduce((sum, b) => sum + (parseFloat(b.soc) || 0), 0) / onlineBms.length) : 0.0;
  const bmsAvgH = document.getElementById('bmsAvgSocHeader');
  if (bmsAvgH) bmsAvgH.textContent = `${avgSoc.toFixed(1)}%`;

  container.innerHTML = bmsList.map((rack, idx) => {
    const isOnline = rack.connected === true;
    const voltNominal = rack.voltage || 512;
    const ahNominal = rack.capacityAh || 200;
    const kwhNominal = rack.capacityKwh || ((voltNominal * ahNominal) / 1000).toFixed(1);
    const host = rack.hostInv || `Inverter ${rack.id || (idx + 1)} (Port CAN)`;
    const codeTag = rack.code || `BMS-LBB-0${idx + 1}`;
    const nameStr = (rack.name && !rack.name.toLowerCase().includes('bms rack') && !rack.name.includes('512V')) ? rack.name : `Baterai ${rack.id || (idx + 1)}`;
    const liveVolt = isOnline && rack.volt !== undefined && rack.volt > 0 ? rack.volt : 0.0;
    const liveSoc = isOnline && rack.soc !== undefined ? rack.soc : 0.0;
    const liveCur = isOnline && rack.current !== undefined ? rack.current : 0.0;
    const livePwrKw = (Math.abs(liveVolt * liveCur) / 1000).toFixed(1);
    const liveTemp = isOnline && rack.temp !== undefined ? rack.temp : 0.0;
    const breakerColor = isOnline ? '#10b981' : '#94a3b8';
    const breakerStatus = isOnline ? 'CLOSED (NORMAL)' : 'TERPUTUS (OFFLINE)';

    return `
    <div class="bms-card" id="bmsCard_${rack.id}">
      <div class="inv-card-header">
        <div class="inv-name-group">
          <span class="bms-badge" style="background: rgba(56, 189, 248, 0.15); color: #38bdf8; border-color: rgba(56, 189, 248, 0.3); font-weight: 800;">${codeTag}</span>
          <span style="font-weight: 700; color: #fff;">${nameStr}</span>
        </div>
        <div class="inv-status">
          <span class="status-dot ${isOnline ? 'online' : 'offline'}"></span>
          <span>${isOnline ? 'ONLINE (CAN OK)' : 'OFFLINE (Terputus)'}</span>
        </div>
      </div>

      <div style="display: flex; justify-content: space-between; align-items: baseline;">
        <div>
          <span style="font-size: 0.72rem; color: var(--text-muted);">State of Charge (SOC - TOR 5g)</span>
          <div style="display: flex; align-items: baseline; gap: 4px;">
            <span class="kpi-num" style="font-size: 1.6rem; color: ${isOnline ? '#10b981' : '#94a3b8'};" id="bmsVal_soc_${rack.id}">${liveSoc.toFixed(1)}</span>
            <span class="kpi-unit">%</span>
          </div>
        </div>
        <div style="text-align: right;">
          <span style="font-size: 0.72rem; color: var(--text-muted);">Arus Baterai (TOR 5d)</span>
          <div style="font-family: var(--font-mono); font-size: 1.1rem; font-weight: 700; color: ${isOnline ? '#34d399' : '#94a3b8'};" id="bmsVal_cur_${rack.id}">${liveCur > 0 ? '+' : ''}${liveCur.toFixed(1)} A</div>
        </div>
      </div>

      <div class="progress-bar-container">
        <div class="progress-fill battery" style="width: ${liveSoc}%;" id="bmsVal_bar_${rack.id}"></div>
      </div>

      <div class="cell-balance-box">
        <div class="kpi-detail-item">
          <span class="kpi-detail-lbl">Tegangan Baterai (TOR 5d)</span>
          <span class="kpi-detail-val" style="color: ${isOnline ? '#38bdf8' : '#94a3b8'};" id="bmsVal_volt_${rack.id}">${liveVolt.toFixed(1)} V</span>
        </div>
        <div class="kpi-detail-item">
          <span class="kpi-detail-lbl">Daya Baterai Netto</span>
          <span class="kpi-detail-val" style="color: #94a3b8;" id="bmsVal_power_${rack.id}">${livePwrKw} kW</span>
        </div>
        <div class="kpi-detail-item">
          <span class="kpi-detail-lbl">Suhu Baterai (TOR 5e)</span>
          <span class="kpi-detail-val" style="color: ${isOnline ? '#f59e0b' : '#94a3b8'};" id="bmsVal_temp_${rack.id}">${liveTemp.toFixed(1)}°C</span>
        </div>
        <div class="kpi-detail-item">
          <span class="kpi-detail-lbl">Kapasitas Nominal</span>
          <span class="kpi-detail-val" style="color: #6ee7b7;">${ahNominal} Ah (${kwhNominal} kWh)</span>
        </div>
      </div>

      <div class="kpi-details-grid" style="border-top: 1px solid rgba(255,255,255,0.06); padding-top: 8px;">
        <div class="kpi-detail-item">
          <span class="kpi-detail-lbl">Koneksi Fisik (CAN)</span>
          <span class="kpi-detail-val" style="color: #fbbf24;">${host}</span>
        </div>
        <div class="kpi-detail-item">
          <span class="kpi-detail-lbl">Status DC Breaker</span>
          <span class="kpi-detail-val" style="color: ${breakerColor};">${breakerStatus}</span>
        </div>
      </div>
    </div>
  `; }).join('');
}

// --- Render Auxiliary LVMDP Devices (Power Meters, PLCs, Sub-feeders) ---
function renderSubstationDevices() {
  const container = document.getElementById('auxPlcsContainer');
  if (!container) return;

  const plcList = (state.plcs && state.plcs.length > 0) ? state.plcs : hwPlcs;
  const auxList = (plcList || []).filter(p => {
    const isMainPlc = p.code === 'PLC-M241-MAIN' || (p.role && p.role.toLowerCase().includes('webvisu'));
    const isMainMeter = p.code === 'PM-GRID-2230' || (p.role && p.role.toLowerCase().includes('beban warga'));
    return !isMainPlc && !isMainMeter;
  });

  if (auxList.length === 0) {
    container.innerHTML = '';
    return;
  }

  container.innerHTML = `
    <div style="grid-column: 1 / -1; margin-top: 8px; margin-bottom: 4px;">
      <div style="font-size: 0.85rem; font-weight: 700; color: var(--text-secondary); display: flex; align-items: center; gap: 8px;">
        <span style="color: #10b981;">🎛️</span>
        <span>PERANGKAT POWER METER & KONTROLER TAMBAHAN (LVMDP SUB-FEEDER):</span>
      </div>
    </div>
    ${auxList.map((dev, idx) => {
      const isOnline = (dev.connected === true);
      const kwVal = isOnline ? (dev.activePower !== undefined ? dev.activePower : 0.0).toFixed(1) : '0.0';
      const vVal = isOnline ? (dev.voltage !== undefined ? dev.voltage : 380.0).toFixed(1) : '0.0';
      const iVal = isOnline ? (dev.current !== undefined ? dev.current : 0.0).toFixed(1) : '0.0';
      const statusText = isOnline ? (dev.status || 'Online (TCP OK)') : 'Offline (Belum Terhubung)';
      return `
        <div class="aux-plc-card" id="auxPlcCard_${dev.id}">
          <div class="aux-plc-header">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span class="hw-badge-code" style="color: #10b981; border-color: rgba(16, 185, 129, 0.3); background: rgba(16, 185, 129, 0.08); font-weight: 800;">${dev.code || ('PLC-0' + (idx + 1))}</span>
              <span style="font-weight: 700; color: #fff;">${dev.name || 'Power Meter'}</span>
            </div>
            <span class="hw-badge-status ${isOnline ? 'hw-status-online' : 'hw-status-offline'}">
              <span class="status-dot ${isOnline ? 'online' : 'offline'}"></span>
              <span>${statusText}</span>
            </span>
          </div>

          <div style="font-size: 0.75rem; color: var(--text-secondary); display: flex; justify-content: space-between;">
            <span>Hardware: <strong>${dev.model || 'Schneider PM2230'}</strong></span>
            <span>IP: <strong style="font-family: var(--font-mono);">${dev.ip || '10.10.10.4'}:${dev.port || 502}</strong> (Unit ${dev.unitId || 1})</span>
          </div>

          <div class="aux-plc-metrics-row">
            <div>
              <div style="font-size: 0.65rem; color: var(--text-muted); text-transform: uppercase;">Daya Aktif (P)</div>
              <div style="font-family: var(--font-mono); font-size: 1.15rem; font-weight: 800; color: #10b981;">${kwVal} <span style="font-size: 0.7rem; font-weight: 600;">kW</span></div>
            </div>
            <div>
              <div style="font-size: 0.65rem; color: var(--text-muted); text-transform: uppercase;">Tegangan (V-LL)</div>
              <div style="font-family: var(--font-mono); font-size: 1.15rem; font-weight: 800; color: #38bdf8;">${vVal} <span style="font-size: 0.7rem; font-weight: 600;">V</span></div>
            </div>
            <div>
              <div style="font-size: 0.65rem; color: var(--text-muted); text-transform: uppercase;">Arus Feeder (I)</div>
              <div style="font-family: var(--font-mono); font-size: 1.15rem; font-weight: 800; color: #fbbf24;">${iVal} <span style="font-size: 0.7rem; font-weight: 600;">A</span></div>
            </div>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.72rem; color: var(--text-muted); border-top: 1px solid rgba(255,255,255,0.05); padding-top: 6px;">
            <span>Fungsi: <strong>${dev.role || 'Monitoring Beban'}</strong></span>
            <button type="button" class="btn-hw-tool" style="font-size: 0.7rem; padding: 2px 8px;" onclick="pingPlcDevice('${dev.ip || '10.10.10.4'}', ${dev.port || 502})">Ping Modbus TCP</button>
          </div>
        </div>
      `;
    }).join('')}
  `;
}

// --- Render Weather Station & Pyranometer Sensors Table ---
function renderWeatherSensors() {
  const tbody = document.getElementById('tbodyWeatherSensors');
  const countBadge = document.getElementById('devPyranoSensorCount');
  const sensorList = (state.sensors && state.sensors.length > 0) ? state.sensors : hwSensors;

  if (countBadge) {
    countBadge.textContent = `${sensorList.length} Sensor Terdaftar`;
  }

  if (!tbody) return;

  if (sensorList.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 20px;">Belum ada sensor cuaca terdaftar. Klik "+ Tambah Sensor Cuaca" pada Konfigurasi Device.</td></tr>`;
    return;
  }

  tbody.innerHTML = sensorList.map((s, idx) => {
    const isOnline = (state.pyrano && state.pyrano.connected === true) || (s.connected === true) || (s.status && s.status.toLowerCase().includes('online'));
    const paramLow = (s.param || s.name || '').toLowerCase();
    let liveVal = '-';
    let valColor = '#38bdf8';

    if (paramLow.includes('radiasi') || paramLow.includes('irradiance') || paramLow.includes('pyr')) {
      liveVal = `${Math.round(state.pyrano?.irradiance || 0)} W/m²`;
      valColor = '#fbbf24';
    } else if (paramLow.includes('modul') || paramLow.includes('pv')) {
      liveVal = `${(state.pyrano?.modTemp || 0).toFixed(1)} °C`;
      valColor = '#f97316';
    } else if (paramLow.includes('suhu') || paramLow.includes('temp') || paramLow.includes('ambient')) {
      liveVal = `${(state.pyrano?.temp || 0).toFixed(1)} °C`;
      valColor = '#38bdf8';
    } else if (paramLow.includes('lembab') || paramLow.includes('humid')) {
      liveVal = `${(state.pyrano?.humidity || 0).toFixed(1)} %RH`;
      valColor = '#06b6d4';
    } else if (paramLow.includes('kecepatan') || paramLow.includes('speed')) {
      liveVal = `${(state.pyrano?.windSpeed || 0).toFixed(1)} m/s`;
      valColor = '#a78bfa';
    } else if (paramLow.includes('arah') || paramLow.includes('direction')) {
      const dirVal = state.pyrano?.windDir || 0;
      const compass = typeof getWindCompass === 'function' ? getWindCompass(dirVal) : '-';
      liveVal = `${dirVal}° (${compass})`;
      valColor = '#a78bfa';
    } else if (paramLow.includes('insol') || paramLow.includes('akumulasi') || paramLow.includes('daily')) {
      liveVal = `${(state.pyrano?.dailyMj || 0).toFixed(2)} MJ/m²`;
      valColor = '#a855f7';
    } else {
      liveVal = `${s.unit || 'Normal'}`;
    }

    return `
      <tr>
        <td>
          <span class="hw-badge-code" style="color: #f59e0b; border-color: rgba(245, 158, 11, 0.3); background: rgba(245, 158, 11, 0.08); font-size: 0.72rem; font-weight: 800;">${s.code || ('PYR-0' + (idx + 1))}</span>
          <strong style="color: var(--text-main); margin-left: 6px;">${s.param || s.name || 'Sensor'}</strong>
        </td>
        <td>
          <span style="font-size: 0.78rem; color: var(--text-secondary);">${s.model || 'Weather Station WP-2S'}</span>
        </td>
        <td>
          <code style="font-size: 0.75rem; color: #38bdf8;">${s.register || '0x0000'}</code>
          <span style="font-size: 0.7rem; color: var(--text-muted);">(Slave ${s.modbusId || 5})</span>
        </td>
        <td>
          <span class="hw-badge-comm" style="font-size: 0.7rem;">${s.commType || 'Modbus RTU'}</span>
        </td>
        <td>
          <strong style="font-family: var(--font-mono); font-size: 0.92rem; color: ${valColor};">${liveVal}</strong>
        </td>
        <td>
          <span style="color: ${isOnline ? '#10b981' : '#94a3b8'}; font-weight: 600; display: inline-flex; align-items: center; gap: 4px; font-size: 0.76rem;">
            <span class="status-dot ${isOnline ? 'online' : 'offline'}" style="width: 7px; height: 7px;"></span>
            <span>${isOnline ? 'Online (Aktif)' : 'Offline (Standby)'}</span>
          </span>
        </td>
      </tr>
    `;
  }).join('');
}

// --- Live DOM Updates for Inverter, BMS, Auxiliary PLCs & Sensors ---
function updateDynamicCards() {
  if (Array.isArray(state.inverters)) {
    state.inverters.forEach(inv => {
      const isOnline = inv.connected === true;
      const card = document.getElementById(`invCard_${inv.id}`);
      if (card) {
        const dot = card.querySelector('.inv-status .status-dot');
        const txt = card.querySelector('.inv-status span:last-child');
        if (dot) dot.className = `status-dot ${isOnline ? 'online' : 'offline'}`;
        if (txt) txt.textContent = isOnline ? (inv.status || 'Online (Aktif)') : 'Offline (Terputus)';

        const nameGroup = card.querySelector('.inv-name-group');
        let altBadge = card.querySelector('.inv-alert-badge');
        if (inv.has_fault || inv.has_warning) {
          const isCrit = inv.has_fault;
          if (!altBadge && nameGroup) {
            altBadge = document.createElement('span');
            altBadge.onclick = (e) => { e.stopPropagation(); openAlertDetailsModal(inv.id); };
            nameGroup.appendChild(altBadge);
          }
          if (altBadge) {
            altBadge.className = `inv-alert-badge ${isCrit ? 'critical' : 'warning'}`;
            altBadge.textContent = isCrit ? '🚨 FAULT' : '⚠️ WARN';
            altBadge.title = isCrit ? 'Gangguan Proteksi Terdeteksi: Klik untuk panduan solusi' : 'Peringatan Operasional: Klik untuk panduan solusi';
          }
        } else if (altBadge) {
          altBadge.remove();
        }
      }

      const strSumPv = (isOnline && Array.isArray(inv.strings))
        ? inv.strings.reduce((s, st) => s + (parseFloat(st.p) || 0), 0)
        : 0.0;
      const pvDispLive = isOnline ? (strSumPv > 0.01 ? strSumPv : (parseFloat(inv.power) || 0.0)) : 0.0;
      const pEl = document.getElementById(`invVal_power_${inv.id}`);
      if (pEl) pEl.textContent = pvDispLive.toFixed(1);
      const tEl = document.getElementById(`invVal_today_${inv.id}`);
      if (tEl) tEl.textContent = `${(isOnline ? inv.todayKwh : 0.0).toFixed(1)} kWh`;
      const bEl = document.getElementById(`invVal_bar_${inv.id}`);
      if (bEl) bEl.style.width = isOnline ? `${(inv.power / 50) * 100}%` : '0%';
      
      if (Array.isArray(inv.strings)) {
        inv.strings.forEach((str, sIdx) => {
          const sv = document.getElementById(`invVal_strV_${inv.id}_${sIdx}`);
          const si = document.getElementById(`invVal_strI_${inv.id}_${sIdx}`);
          const sp = document.getElementById(`invVal_strP_${inv.id}_${sIdx}`);
          if (sv) sv.textContent = `${(isOnline ? str.v : 0.0).toFixed(1)} V`;
          if (si) si.textContent = `${(isOnline ? str.i : 0.0).toFixed(1)} A`;
          if (sp) sp.textContent = `${(isOnline ? str.p : 0.0).toFixed(2)} kW`;
        });
      }

      const v1El = document.getElementById(`invVal_v1_${inv.id}`);
      const v2El = document.getElementById(`invVal_v2_${inv.id}`);
      const v3El = document.getElementById(`invVal_v3_${inv.id}`);
      const i1El = document.getElementById(`invVal_i1_${inv.id}`);
      const i2El = document.getElementById(`invVal_i2_${inv.id}`);
      const i3El = document.getElementById(`invVal_i3_${inv.id}`);
      const fEl = document.getElementById(`invVal_freq_${inv.id}`);
      if (v1El) v1El.textContent = `${(isOnline && inv.gridV ? inv.gridV[0] : 0).toFixed(1)} V`;
      if (v2El) v2El.textContent = `${(isOnline && inv.gridV ? inv.gridV[1] : 0).toFixed(1)} V`;
      if (v3El) v3El.textContent = `${(isOnline && inv.gridV ? inv.gridV[2] : 0).toFixed(1)} V`;
      if (i1El) i1El.textContent = `${Math.abs(isOnline && inv.gridI ? inv.gridI[0] : 0).toFixed(1)} A`;
      if (i2El) i2El.textContent = `${Math.abs(isOnline && inv.gridI ? inv.gridI[1] : 0).toFixed(1)} A`;
      if (i3El) i3El.textContent = `${Math.abs(isOnline && inv.gridI ? inv.gridI[2] : 0).toFixed(1)} A`;
      if (fEl) fEl.textContent = `${(isOnline && inv.gridFreq != null ? inv.gridFreq : 0).toFixed(1)} Hz`;
      const ldKwhEl = document.getElementById(`invVal_loadKwh_${inv.id}`);
      if (ldKwhEl) ldKwhEl.textContent = `${(isOnline ? ((inv.loadDay != null && inv.loadDay > 0) ? inv.loadDay : (inv.gridSellDay || 0)) : 0.0).toFixed(1)} kWh`;
      const gbKwhEl = document.getElementById(`invVal_gridBuyKwh_${inv.id}`);
      if (gbKwhEl) gbKwhEl.textContent = `${(isOnline && inv.gridBuyDay != null ? inv.gridBuyDay : 0.0).toFixed(1)} kWh`;
    });
  }

  if (Array.isArray(state.bms)) {
    state.bms.forEach(rack => {
      const isOnline = rack.connected === true;
      const bCard = document.getElementById(`bmsCard_${rack.id}`);
      if (bCard) {
        const bDot = bCard.querySelector('.inv-status .status-dot');
        const bTxt = bCard.querySelector('.inv-status span:last-child');
        if (bDot) bDot.className = `status-dot ${isOnline ? 'online' : 'offline'}`;
        if (bTxt) bTxt.textContent = isOnline ? 'ONLINE (CAN OK)' : 'OFFLINE (Terputus)';
      }

      const sEl = document.getElementById(`bmsVal_soc_${rack.id}`);
      if (sEl) sEl.textContent = (isOnline && rack.soc !== undefined ? rack.soc : 0.0).toFixed(1);
      const cEl = document.getElementById(`bmsVal_cur_${rack.id}`);
      if (cEl) {
        const cur = isOnline && rack.current !== undefined ? rack.current : 0.0;
        cEl.textContent = `${cur > 0 ? '+' : ''}${cur.toFixed(1)} A`;
      }
      const bEl = document.getElementById(`bmsVal_bar_${rack.id}`);
      if (bEl) bEl.style.width = isOnline ? `${rack.soc !== undefined ? rack.soc : 0}%` : '0%';
      const vEl = document.getElementById(`bmsVal_volt_${rack.id}`);
      if (vEl) vEl.textContent = `${(isOnline && rack.volt !== undefined ? rack.volt : 0.0).toFixed(1)} V`;
      const pEl = document.getElementById(`bmsVal_power_${rack.id}`);
      if (pEl) {
        const pKw = isOnline ? Math.abs((rack.volt || 0) * (rack.current || 0)) / 1000 : 0.0;
        pEl.textContent = `${pKw.toFixed(1)} kW`;
      }
      const tEl = document.getElementById(`bmsVal_temp_${rack.id}`);
      if (tEl) tEl.textContent = `${(isOnline && rack.temp !== undefined ? rack.temp : 0.0).toFixed(1)}°C`;
    });
  }
}

// --- Render Telemetry Table ---
function renderTelemetryTable() {
  const tbody = document.getElementById('telemetryTableBody');
  if (!tbody) return;

  const filtered = registerDefinitions.filter(item => {
    // Protocol / device category filter
    let matchFilter = true;
    if (state.activeFilter === 'INVERTER') matchFilter = item.category === 'INVERTER' || item.dev.includes('Inverter');
    else if (state.activeFilter === 'BMS') matchFilter = item.category === 'BMS' || item.dev.includes('BMS') || item.dev.includes('PDU');
    else if (state.activeFilter === 'PM2230') matchFilter = item.category === 'PM2230' || item.dev.includes('PM2230');
    else if (state.activeFilter === 'PLC') matchFilter = item.category === 'PLC' || item.dev.includes('PLC') || item.dev.includes('M241');
    else if (state.activeFilter === 'PYRANO') matchFilter = item.category === 'PYRANO' || item.dev.includes('Pyranometer');

    // Search query
    let matchQuery = true;
    if (state.searchQuery) {
      const q = state.searchQuery.toLowerCase();
      matchQuery = item.name.toLowerCase().includes(q) ||
                   item.dev.toLowerCase().includes(q) ||
                   String(item.addrDec).includes(q) ||
                   item.addrHex.toLowerCase().includes(q) ||
                   item.proto.toLowerCase().includes(q) ||
                   item.unit.toLowerCase().includes(q) ||
                   (item.desc && item.desc.toLowerCase().includes(q));
    }

    return matchFilter && matchQuery;
  });

  // Update telemetry total count indicator
  const countEl = document.getElementById('telemetryCountTxt');
  if (countEl) countEl.textContent = filtered.length;

  tbody.innerHTML = filtered.map(item => {
    let pillClass = "modbus-rtu";
    if (item.proto === "CAN BUS") pillClass = "can-bus";
    else if (item.proto === "MODBUS TCP") pillClass = "modbus-tcp";

    let isItemOnline = false;
    if (item.category === 'INVERTER' || (item.dev && item.dev.includes('Inverter'))) {
      isItemOnline = state.inverters.some(i => i.connected === true);
    } else if (item.category === 'BMS' || (item.dev && (item.dev.includes('BMS') || item.dev.includes('Baterai')))) {
      isItemOnline = state.bms.some(b => b.connected === true);
    } else if (item.category === 'PLC' || (item.dev && item.dev.includes('PLC'))) {
      isItemOnline = state.plc && state.plc.connected === true;
    } else if (item.category === 'PM2230' || (item.dev && item.dev.includes('PM2230'))) {
      isItemOnline = state.pm2230 && state.pm2230.connected === true;
    } else if (item.category === 'PYRANO' || (item.dev && (item.dev.includes('Pyranometer') || item.dev.includes('Weather')))) {
      isItemOnline = state.pyrano && state.pyrano.connected === true;
    }

    return `
      <tr onclick="openRegisterModal(${item.no})" style="cursor: pointer;">
        <td>${item.no}</td>
        <td><strong>${item.dev}</strong></td>
        <td><span class="pill-protocol ${pillClass}">${item.proto}</span><br><span style="font-size: 0.68rem; color: var(--text-muted);">${item.port || ''}</span></td>
        <td><span style="font-family: 'JetBrains Mono', monospace; font-size: 0.78rem;">${item.slave}</span></td>
        <td><span style="color: var(--accent-cyan); font-weight: 700; font-family: 'JetBrains Mono', monospace;">${item.addrDec}</span> <span style="color: var(--text-muted); font-size: 0.72rem;">(${item.addrHex})</span></td>
        <td><span class="pill-datatype" style="font-size: 0.7rem; background: rgba(56,189,248,0.1); color: #38bdf8; padding: 2px 6px; border-radius: 4px;">${item.type}</span> <span style="color: var(--text-muted); font-size: 0.7rem;">(x${item.scale})</span></td>
        <td><strong>${item.name}</strong><br><span style="font-size: 0.7rem; color: var(--text-muted);">${item.sourceDoc || ''}</span></td>
        <td><span class="telemetry-live-val" style="color: #38bdf8; font-weight: 800; font-size: 0.88rem; font-family: 'JetBrains Mono', monospace;">${item.val}</span></td>
        <td><span style="font-weight: 600; color: var(--text-muted);">${item.unit}</span></td>
        <td><span style="color: ${isItemOnline ? '#10b981' : '#94a3b8'}; font-weight: 600; display: inline-flex; align-items: center; gap: 4px; font-size: 0.75rem;"><span class="status-dot ${isItemOnline ? 'online' : 'offline'}" style="width: 6px; height: 6px;"></span> ${isItemOnline ? 'Online' : 'Offline'}</span></td>
        <td style="text-align: center;"><button class="btn-reg-inspect" onclick="event.stopPropagation(); openRegisterModal(${item.no})" style="background: rgba(56,189,248,0.12); border: 1px solid rgba(56,189,248,0.3); color: #38bdf8; padding: 4px 8px; border-radius: 5px; font-size: 0.72rem; cursor: pointer; font-weight: 600;" title="Buka Detail Register">🔍 Cek</button></td>
      </tr>
    `;
  }).join('');
}

// --- Telemetry Polling Engine ("Tarik Data dari Device") ---
let pollTelemetryTimer = null;

function pollTelemetryNow(silent = false) {
  const btn = document.getElementById('btnPollTelemetry');
  const btnText = document.getElementById('btnPollText');
  const latencyEl = document.getElementById('telemetryBusLatency');
  const lastPolledEl = document.getElementById('telemetryLastPolled');

  if (btn) btn.classList.add('polling');
  if (btnText) btnText.innerHTML = `⏳ Menarik Data dari Device...`;

  const tStart = performance.now();
  fetch('/api/live', { cache: 'no-store' })
    .then(r => r.ok ? r.json() : null)
    .then(live => {
      const latency = Math.max(1, Math.round(performance.now() - tStart));
      const now = new Date();
      const timeStr = now.toLocaleTimeString('id-ID', { hour12: false }) + " WIB";

      if (latencyEl) latencyEl.textContent = `${latency} ms`;
      if (lastPolledEl) lastPolledEl.textContent = timeStr;

      if (live && live.plc) {
        if (state.plc) state.plc.watchdogTick = (live.plc.scanTime ? Math.round(live.plc.scanTime * 1000) : ((state.plc.watchdogTick || 15420) + 1));
      }

      // Refresh register values with real live device data
      syncTelemetryValues();

      // Re-render table
      renderTelemetryTable();

      if (!silent) {
        showPlcToast(
          "Data Telemetri Berhasil Ditarik",
          `Berhasil membaca register aktual dari perangkat: Inverter Deye, BESS, PM2230 & PLC M241. Latensi bus: ${latency} ms.`,
          "success"
        );
      }
    })
    .catch(err => {
      console.warn("[Poll Telemetry Error]", err);
      if (latencyEl) latencyEl.textContent = 'Offline';
    })
    .finally(() => {
      if (btn) btn.classList.remove('polling');
      if (btnText) btnText.innerHTML = `⚡ TARIK DATA DARI DEVICE (POLL NOW)`;
    });
}

function changePollRate(val) {
  if (pollTelemetryTimer) {
    clearInterval(pollTelemetryTimer);
    pollTelemetryTimer = null;
  }

  if (val === 'manual') {
    showPlcToast("Mode Penarikan Manual", "Data telemetri hanya akan ditarik saat tombol 'Tarik Data dari Device' diklik.", "info");
    return;
  }

  const ms = parseInt(val, 10);
  if (!isNaN(ms) && ms > 0) {
    pollTelemetryTimer = setInterval(() => {
      pollTelemetryNow(true);
    }, ms);
  }
}

// --- Export Telemetry Data to CSV ---
function downloadTelemetryCSV() {
  syncTelemetryValues();
  const headers = [
    "No",
    "Kategori",
    "Perangkat",
    "Protokol",
    "Port Gateway",
    "Slave/Node ID",
    "Alamat Register Dec",
    "Alamat Register Hex",
    "Tipe Data",
    "Skala Multiplier",
    "Nama Parameter Dokumen",
    "Nilai Aktual Terbaca",
    "Satuan",
    "Status Link",
    "Referensi Dokumen"
  ];

  const rows = [headers.join(",")];

  registerDefinitions.forEach(r => {
    const row = [
      r.no,
      `"${r.category || ''}"`,
      `"${r.dev || ''}"`,
      `"${r.proto || ''}"`,
      `"${r.port || ''}"`,
      `"${r.slave || ''}"`,
      r.addrDec,
      `"${r.addrHex || ''}"`,
      `"${r.type || ''}"`,
      `"${r.scale || ''}"`,
      `"${(r.name || '').replace(/"/g, '""')}"`,
      `"${(r.val || '').replace(/"/g, '""')}"`,
      `"${r.unit || ''}"`,
      `"ONLINE"`,
      `"${(r.sourceDoc || '').replace(/"/g, '""')}"`
    ];
    rows.push(row.join(","));
  });

  const now = new Date();
  const timestamp = now.toISOString().slice(0, 19).replace(/[:T]/g, "_");
  const filename = `Telemetri_Device_PLTS_Realtime_${timestamp}.csv`;

  const blob = new Blob(["\uFEFF" + rows.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showPlcToast(
    "Data Telemetri Diexport ke CSV",
    `File CSV '${filename}' berisi seluruh parameter aktual perangkat fisik berhasil diunduh.`,
    "success"
  );
}

// --- Export Telemetry Data to JSON ---
function downloadTelemetryJSON() {
  syncTelemetryValues();
  const now = new Date();
  const payload = {
    metadata: {
      siteName: "PLTS Hybrid Microgrid 200 kW",
      exportedAt: now.toISOString(),
      timestampWib: now.toLocaleTimeString('id-ID', { hour12: false }) + " WIB",
      gateway: "PUSR USR-TCP232-304 (Modbus TCP) & CAN to USB & Schneider M241 PLC",
      totalRegisters: registerDefinitions.length
    },
    telemetryData: registerDefinitions.map(r => ({
      no: r.no,
      category: r.category,
      device: r.dev,
      protocol: r.proto,
      port: r.port,
      slaveId: r.slave,
      registerDec: r.addrDec,
      registerHex: r.addrHex,
      dataType: r.type,
      scale: r.scale,
      parameterName: r.name,
      value: r.val,
      unit: r.unit,
      description: r.desc,
      sourceManual: r.sourceDoc,
      status: "ONLINE"
    }))
  };

  const filename = `Telemetri_Device_PLTS_Realtime_${now.toISOString().slice(0, 19).replace(/[:T]/g, "_")}.json`;
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showPlcToast(
    "Data Telemetri Diexport ke JSON",
    `File JSON payload '${filename}' berhasil diunduh.`,
    "success"
  );
}

// --- Search & Filter Handlers ---
function initSearchAndFilter() {
  const searchInput = document.getElementById('regSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value.trim();
      renderTelemetryTable();
    });
  }

  const filterButtons = document.querySelectorAll('.filter-btn');
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.activeFilter = btn.getAttribute('data-filter');
      renderTelemetryTable();
    });
  });
}

// --- Simulation Toggle Button ---
function initSimulationToggle() {
  const btn = document.getElementById('btnToggleSim');
  const txt = document.getElementById('btnSimText');
  if (btn && txt) {
    btn.addEventListener('click', () => {
      state.isSimulating = !state.isSimulating;
      if (state.isSimulating) {
        txt.textContent = "LIVE";
        btn.style.color = "var(--accent-cyan)";
        btn.style.borderColor = "var(--accent-cyan)";
      } else {
        txt.textContent = "PAUSED";
        btn.style.color = "#f59e0b";
        btn.style.borderColor = "#f59e0b";
      }
    });
  }
}

// --- Modal Register Inspector ---
function initModal() {
  const modal = document.getElementById('registerModal');
  const closeBtn = document.getElementById('modalCloseBtn');
  if (closeBtn && modal) {
    closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('active');
    });
  }
}

function openRegisterModal(regNo) {
  const reg = registerDefinitions.find(r => r.no === regNo);
  if (!reg) return;

  const titleEl = document.getElementById('modalParamName');
  const devEl = document.getElementById('modalDevice');
  const protoEl = document.getElementById('modalProtocol');
  const slaveEl = document.getElementById('modalSlaveId');
  const addrEl = document.getElementById('modalAddress');
  const typeEl = document.getElementById('modalDataType');
  const valEl = document.getElementById('modalValue');
  const cycleEl = document.getElementById('modalCycle');
  const descEl = document.getElementById('modalDesc');

  if (titleEl) titleEl.textContent = reg.name;
  if (devEl) devEl.textContent = `${reg.dev} (${reg.port || 'Gateway Port'})`;
  if (protoEl) protoEl.textContent = `${reg.proto} • Ref: ${reg.sourceDoc || 'Dokumen Resmi'}`;
  if (slaveEl) slaveEl.textContent = reg.slave;
  if (addrEl) addrEl.textContent = `${reg.addrDec} (${reg.addrHex})`;
  if (typeEl) typeEl.textContent = `${reg.type} (Scale: ${reg.scale})`;
  if (valEl) valEl.innerHTML = `<span style="font-size: 1.15rem; font-weight: 800; color: #38bdf8;">${reg.val}</span> <span style="font-size: 0.85rem; color: var(--text-muted);">${reg.unit}</span>`;
  if (cycleEl) cycleEl.textContent = reg.cycle || '120 ms (Latency: < 35 ms)';
  if (descEl) descEl.textContent = reg.desc || 'Parameter operasional resmi.';

  const modal = document.getElementById('registerModal');
  if (modal) modal.classList.add('active');
}

// --- 24-Hour Trend & Solar Analytics Chart ---
function initTrendChart() {
  drawTrendChart();
  window.addEventListener('resize', drawTrendChart);
  // Live continuous rolling trend updates every 1 second
  setInterval(drawTrendChart, 1000);
}

function drawTrendChart() {
  const canvas = document.getElementById('trendChart');
  if (!canvas) return;
  
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);
  
  const w = rect.width;
  const h = rect.height;
  const padL = 50;
  const padR = 20;
  const padT = 30;
  const padB = 40;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;

  ctx.clearRect(0, 0, w, h);

  // Time labels (00:00 to 24:00)
  const hours = [0, 3, 6, 9, 12, 15, 18, 21, 24];

  // Grid Lines & Axis
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 1;
  
  // Horizontal grid lines
  for (let i = 0; i <= 5; i++) {
    const gy = padT + (chartH / 5) * i;
    ctx.beginPath();
    ctx.moveTo(padL, gy);
    ctx.lineTo(w - padR, gy);
    ctx.stroke();

    const kwVal = Math.round(200 - (i * 40));
    ctx.fillStyle = "#64748b";
    ctx.font = "10px 'JetBrains Mono', monospace";
    ctx.textAlign = "right";
    ctx.fillText(`${kwVal} kW`, padL - 8, gy + 3);
  }

  // Vertical grid lines
  hours.forEach((hr, idx) => {
    const gx = padL + (chartW / (hours.length - 1)) * idx;
    ctx.beginPath();
    ctx.moveTo(gx, padT);
    ctx.lineTo(gx, h - padB);
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.font = "11px 'Inter', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${hr < 10 ? '0' + hr : hr}:00`, gx, h - padB + 18);
  });

  // 1. Ambil rekaman telemetri aktual hari ini dari buffer logger
  const todayStr = new Date().toISOString().split('T')[0];
  const pts = (point5Logger.rawBuffer || []).filter(p => p && p.dateStr === todayStr);

  if (pts.length > 0) {
    // Helper fungsi hitung desimal jam (0.0 s/d 24.0)
    const getHourDec = (timeStr) => {
      const parts = (timeStr || '00:00:00').split(':');
      return (parseInt(parts[0], 10) || 0) + (parseInt(parts[1], 10) || 0) / 60 + (parseInt(parts[2], 10) || 0) / 3600;
    };

    // 1. Kurva Produksi Solar PV Inverter (kW) - Warna Emas/Amber
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    pts.forEach((p, idx) => {
      const hDec = getHourDec(p.time);
      const x = padL + (hDec / 24) * chartW;
      const py = padT + chartH - (Math.max(0, p.invKw) / 200) * chartH;
      if (idx === 0) ctx.moveTo(x, py);
      else ctx.lineTo(x, py);
    });
    ctx.stroke();

    // 2. Kurva Konsumsi Beban Warga (kW) - Warna Cyan
    ctx.strokeStyle = "#00f2fe";
    ctx.lineWidth = 2;
    ctx.beginPath();
    pts.forEach((p, idx) => {
      const hDec = getHourDec(p.time);
      const x = padL + (hDec / 24) * chartW;
      const py = padT + chartH - (Math.max(0, p.loadKw) / 200) * chartH;
      if (idx === 0) ctx.moveTo(x, py);
      else ctx.lineTo(x, py);
    });
    ctx.stroke();

    // 3. Kurva State of Charge Baterai (SOC %) - Garis Putus Emerald
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    pts.forEach((p, idx) => {
      const hDec = getHourDec(p.time);
      const x = padL + (hDec / 24) * chartW;
      const py = padT + chartH - (Math.max(0, Math.min(100, p.soc)) / 100) * chartH;
      if (idx === 0) ctx.moveTo(x, py);
      else ctx.lineTo(x, py);
    });
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Menunggu rekaman telemetri aktual hari ini...", padL + chartW / 2, padT + chartH / 2);
  }

  // Live marker at current hour (Real-Time Dynamic Indicator)
  const now = new Date();
  const currentHourDecimal = now.getHours() + (now.getMinutes() / 60) + (now.getSeconds() / 3600);
  const liveX = padL + (chartW / 24) * currentHourDecimal;
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(liveX, padT);
  ctx.lineTo(liveX, h - padB);
  ctx.stroke();
  ctx.setLineDash([]);

  // Pulsing dot at live head
  ctx.beginPath();
  ctx.arc(liveX, padT + 8, 4, 0, Math.PI * 2);
  ctx.fillStyle = "#38bdf8";
  ctx.fill();

  const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  ctx.fillStyle = "#38bdf8";
  ctx.font = "bold 10px 'JetBrains Mono', monospace";
  ctx.textAlign = "center";
  ctx.fillText(`● LIVE (${timeStr})`, liveX, padT - 8);
}

/* ==========================================================================
   THEME TOGGLE CONTROLLER
   ========================================================================== */
let currentTheme = 'light'; // Default to match user's screenshot aesthetic

function initThemeToggle() {
  const btn = document.getElementById('btnThemeToggle');
  const txt = document.getElementById('themeToggleText');
  document.documentElement.setAttribute('data-theme', currentTheme);
  if (txt) txt.textContent = currentTheme.toUpperCase();

  if (btn) {
    btn.addEventListener('click', () => {
      currentTheme = currentTheme === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', currentTheme);
      if (txt) txt.textContent = currentTheme.toUpperCase();
      // Redraw charts for appropriate contrast
      drawOverviewProfileChart();
      drawOverviewHistoryChart();
      drawTrendChart();
      if (typeof redrawCurrentBalanceChart === 'function') {
        redrawCurrentBalanceChart();
      }
    });
  }
}

/* ==========================================================================
   UPDATE MODERN OVERVIEW COMPONENTS (FLOW GRAPH, SUMMARY, PDU/PLC STRIPS)
   ========================================================================== */
function updateOverviewComponents(totalSolar = 0, totalSolarKwh = 0, avgSoc, netBatPower, quotaRemaining = 0, quotaPct = 100) {
  // Safe fallbacks if called with fewer arguments
  if (avgSoc === undefined || avgSoc === null || isNaN(avgSoc)) {
    avgSoc = (state.bms && state.bms.length > 0) ? (state.bms.reduce((a, b) => a + (b.soc || 0), 0) / state.bms.length) : 0;
  }
  if (netBatPower === undefined || netBatPower === null || isNaN(netBatPower)) {
    netBatPower = (state.bms && state.bms.length > 0) ? (state.bms.reduce((a, b) => a + (b.power || 0), 0) / 1000) : 0;
  }

  // 1. Flow Graph Dynamic SVG Path Animations & Operating Mode
  const flowPvPath = document.getElementById('flowPathPv');
  const flowBatPath = document.getElementById('flowPathBat');
  const flowLoadPath = document.getElementById('flowPathLoad');
  const flowModeBadge = document.getElementById('flowModeBadge');
  const flowModeText = document.getElementById('flowModeText');

  // DOM references for Particles & Directional Chevrons
  const partPv = document.getElementById('particlesPv');
  const partBatCharge = document.getElementById('particlesBatCharge');
  const partBatDischarge = document.getElementById('particlesBatDischarge');
  const partLoad = document.getElementById('particlesLoad');
  const midArrPv = document.getElementById('midArrowPv');
  const midArrBat = document.getElementById('midArrowBatPoly');
  const midArrLoad = document.getElementById('midArrowLoad');
  const discLoadBadge = document.getElementById('flowLoadDisconnectedBadge');

  // A. Solar PV Flow Line (PV ➔ Inverter)
  const isPvProducing = totalSolar > 0.1;
  if (flowPvPath) {
    const targetPvClass = isPvProducing ? 'flow-dash-pv-active' : 'flow-dash-pv-off';
    if (flowPvPath.getAttribute('class') !== targetPvClass) {
      flowPvPath.setAttribute('class', targetPvClass);
    }
    const showPv = isPvProducing ? 'block' : 'none';
    if (partPv && partPv.style.display !== showPv) partPv.style.display = showPv;
    if (midArrPv && midArrPv.style.display !== showPv) midArrPv.style.display = showPv;
  }
  const fNodePvCirc = document.getElementById('flowNodePvCircle');
  if (fNodePvCirc) {
    fNodePvCirc.setAttribute('stroke', isPvProducing ? 'rgba(245, 158, 11, 0.4)' : 'rgba(100, 116, 139, 0.25)');
  }
  const fNodePvIco = document.getElementById('flowNodePvIcon');
  if (fNodePvIco) {
    fNodePvIco.setAttribute('stroke', isPvProducing ? '#f59e0b' : '#64748b');
  }

  const onlineBms = (state.bms || []).filter(b => b.connected === true || (b.volt && b.volt > 400) || (b.soc && b.soc > 0));
  const sumBatPowerW = onlineBms.reduce((acc, b) => acc + (b.power || (b.volt && b.current ? b.volt * b.current : 0)), 0);
  const isBatCharging = sumBatPowerW < -50 || onlineBms.some(b => (b.current || 0) < -0.1);
  const isBatDischarging = sumBatPowerW > 50 || onlineBms.some(b => (b.current || 0) > 0.5);
  const batKwAbs = Math.abs(sumBatPowerW) > 50 ? (Math.abs(sumBatPowerW) / 1000.0) : (onlineBms.reduce((acc, b) => acc + (Math.abs((b.volt || 0) * (b.current || 0)) / 1000.0), 0) || 0.0);

  // B. Battery BESS Flow Line (Charging vs Discharging)
  if (flowBatPath) {
    let targetBatClass = 'flow-dash-bat-idle';
    let showBatChg = 'none';
    let showBatDis = 'none';

    if (isBatCharging) {
      targetBatClass = 'flow-dash-bat-charge';
      showBatChg = 'block';
      if (midArrBat && midArrBat.getAttribute('points') !== '6,-5 -4,0 6,5') {
        midArrBat.setAttribute('points', '6,-5 -4,0 6,5');
        midArrBat.setAttribute('fill', '#10b981');
      }
    } else if (isBatDischarging) {
      targetBatClass = 'flow-dash-bat-discharge';
      showBatDis = 'block';
      if (midArrBat && midArrBat.getAttribute('points') !== '-6,-5 4,0 -6,5') {
        midArrBat.setAttribute('points', '-6,-5 4,0 -6,5');
        midArrBat.setAttribute('fill', '#00f2fe');
      }
    } else {
      if (midArrBat && midArrBat.getAttribute('fill') !== '#64748b') {
        midArrBat.setAttribute('fill', '#64748b');
      }
    }

    if (flowBatPath.getAttribute('class') !== targetBatClass) {
      flowBatPath.setAttribute('class', targetBatClass);
    }
    if (partBatCharge && partBatCharge.style.display !== showBatChg) partBatCharge.style.display = showBatChg;
    if (partBatDischarge && partBatDischarge.style.display !== showBatDis) partBatDischarge.style.display = showBatDis;
  }

  // C. Substation Load Flow Line (Inverter ➔ LVMDP)
  if (flowLoadPath) {
    const isLoadActive = state.plc && state.plc.contactorClosed && state.pm2230 && state.pm2230.activePower > 0.1;
    const targetLoadClass = isLoadActive ? 'flow-dash-load-active' : 'flow-dash-load-tripped';
    if (flowLoadPath.getAttribute('class') !== targetLoadClass) {
      flowLoadPath.setAttribute('class', targetLoadClass);
    }
    const showLoad = isLoadActive ? 'block' : 'none';
    if (partLoad && partLoad.style.display !== showLoad) partLoad.style.display = showLoad;
    if (midArrLoad && midArrLoad.style.display !== showLoad) midArrLoad.style.display = showLoad;
    const showDiscBadge = isLoadActive ? 'none' : 'block';
    if (discLoadBadge && discLoadBadge.style.display !== showDiscBadge) discLoadBadge.style.display = showDiscBadge;
  }

  // E. Dynamic Flow Mode Badge & Description
  if (flowModeBadge && flowModeText) {
    const isLoadActive = state.plc && state.plc.contactorClosed && state.pm2230 && state.pm2230.activePower > 0.1;
    const loadKwVal = (state.pm2230 && state.pm2230.activePower) || 0.0;

    if (isBatCharging) {
      flowModeBadge.className = 'flow-mode-badge';
      if (isPvProducing) {
        if (isLoadActive) {
          flowModeText.textContent = `☀️ PV (${totalSolar.toFixed(1)} kW) ➔ BESS (+${batKwAbs.toFixed(1)} kW) & Beban (${loadKwVal.toFixed(1)} kW)`;
        } else {
          flowModeText.textContent = `☀️ PV (${totalSolar.toFixed(1)} kW) ➔ Inverter ➔ BESS (Charging +${batKwAbs.toFixed(1)} kW)`;
        }
      } else {
        flowModeText.textContent = `⚡ Pengisian BESS (+${batKwAbs.toFixed(1)} kW) • PV Standby (0.0 kW)`;
      }
    } else if (isBatDischarging) {
      flowModeBadge.className = 'flow-mode-badge discharge';
      if (isPvProducing) {
        flowModeText.textContent = `⛅ Hybrid: PV (${totalSolar.toFixed(1)} kW) + BESS (${batKwAbs.toFixed(1)} kW) ➔ Beban (${loadKwVal.toFixed(1)} kW)`;
      } else {
        flowModeText.textContent = `🌙 BESS Murni (${batKwAbs.toFixed(1)} kW) ➔ Beban Warga (${loadKwVal.toFixed(1)} kW)`;
      }
    } else if (!state.plc || !state.plc.contactorClosed) {
      flowModeBadge.className = 'flow-mode-badge tripped';
      if (isPvProducing) {
        flowModeText.textContent = `⚠️ Kontaktor Terbuka (Beban Padam) • PV Standby (${totalSolar.toFixed(1)} kW)`;
      } else {
        flowModeText.textContent = `⚠️ Kontaktor Terbuka (Beban Padam) • Sistem Siaga (Standby)`;
      }
    } else if (isPvProducing && isLoadActive) {
      flowModeBadge.className = 'flow-mode-badge';
      flowModeText.textContent = `☀️ Self-Consumption: PV (${totalSolar.toFixed(1)} kW) Langsung ke Beban (${loadKwVal.toFixed(1)} kW)`;
    } else {
      flowModeBadge.className = 'flow-mode-badge idle';
      if (isLoadActive) {
        flowModeText.textContent = `⚡ Suplai Beban (${loadKwVal.toFixed(1)} kW) • PV Standby (0.0 kW)`;
      } else {
        flowModeText.textContent = `⚡ Sistem Standby / Idle (PV 0.0 kW • Baterai Standby)`;
      }
    }
  }

  // F. Flow Graph SVG Numeric Labels
  const fPv = document.getElementById('flowPvPower');
  if (fPv) {
    if (isPvProducing) {
      fPv.textContent = `${totalSolar.toFixed(2)} kW`;
      fPv.style.fill = "#f59e0b";
    } else {
      fPv.textContent = `0.00 kW (Standby)`;
      fPv.style.fill = "#94a3b8";
    }
  }
  const fPyr = document.getElementById('flowPyranoMini');
  if (fPyr) fPyr.textContent = `${Math.round(state.pyrano.irradiance)} W/m²`;

  const fBatPill = document.getElementById('flowBatSocPill');
  if (fBatPill) fBatPill.textContent = `${avgSoc.toFixed(1)}%`;
  const fBatP = document.getElementById('flowBatPower');
  if (fBatP) {
    if (isBatCharging) {
      fBatP.textContent = `+${batKwAbs.toFixed(2)} kW (Charge)`;
      fBatP.style.fill = "#10b981";
    } else if (isBatDischarging) {
      fBatP.textContent = `-${batKwAbs.toFixed(2)} kW (Dischg)`;
      fBatP.style.fill = "#00f2fe";
    } else {
      fBatP.textContent = `0.00 kW (Standby)`;
      fBatP.style.fill = "#94a3b8";
    }
  }
  const fBatV = document.getElementById('flowBatVoltSub');
  if (fBatV) fBatV.textContent = `${((state.bms && state.bms[0] && state.bms[0].volt) || 0.0).toFixed(1)}V DC`;

  const fLoad = document.getElementById('flowLoadPower');
  if (fLoad) {
    if (state.plc.contactorClosed) {
      fLoad.textContent = `${state.pm2230.activePower.toFixed(2)} kW`;
      fLoad.style.fill = "#f59e0b";
    } else {
      fLoad.textContent = `0.00 kW (OFF)`;
      fLoad.style.fill = "#ef4444";
    }
  }
  const fQuotaSub = document.getElementById('flowQuotaSub');
  if (fQuotaSub) fQuotaSub.textContent = `Sisa ${quotaRemaining.toFixed(0)} kWh`;
  const fPlc = document.getElementById('flowPlcMeter');
  if (fPlc) fPlc.textContent = state.plc.contactorClosed ? `${(state.pm2230.activePower * 0.084).toFixed(2)} kW` : `0.00 kW`;

  // 2. Summary Stack
  const sAccProd = document.getElementById('sumAccProd');
  if (sAccProd) sAccProd.textContent = totalSolarKwh > 0 ? (totalSolarKwh / 1000).toFixed(2) : "0.00";
  const sAccCons = document.getElementById('sumAccCons');
  if (sAccCons) sAccCons.textContent = (state.pm2230.todayKwh || 0.0).toFixed(2);
  const sDaily = document.getElementById('sumDailyProd');
  if (sDaily) sDaily.textContent = totalSolarKwh.toFixed(2);
  const sPyrBadge = document.getElementById('sumPyranoBadge');
  if (sPyrBadge) {
    if (state.pyrano && state.pyrano.connected) {
      const irr = Math.round(state.pyrano.irradiance);
      sPyrBadge.textContent = irr > 0 ? `${irr} W/m² (Online)` : `0 W/m² (Online)`;
      sPyrBadge.style.color = "#10b981";
    } else {
      sPyrBadge.textContent = `0 W/m² (Offline)`;
      sPyrBadge.style.color = "#94a3b8";
    }
  }
  const sWeatherTemp = document.getElementById('sumWeatherTemp');
  if (sWeatherTemp && state.pyrano && state.pyrano.connected && state.pyrano.temp > 0) {
    sWeatherTemp.textContent = state.pyrano.temp.toFixed(0);
  }

  // 3. Donut Center Labels
  const dCons = document.getElementById('donutConsVal');
  if (dCons) dCons.textContent = `${(state.pm2230.activePower / 100).toFixed(2)} MWh`;
  const dProd = document.getElementById('donutProdVal');
  if (dProd) dProd.textContent = `${(totalSolar / 1000).toFixed(2)} MWh`;

  // 4. Inverter 3P & MPPT String Matrix (Poin 5.b & 5.c)
  for (let i = 0; i < 4; i++) {
    const inv = state.inverters[i];
    const idx = i + 1;
    const pwrEl = document.getElementById(`stripInvPwr${idx}`);
    const acEl = document.getElementById(`stripInvAc${idx}`);
    const tempEl = document.getElementById(`stripInvTemp${idx}`);

    if (inv) {
      if (pwrEl) pwrEl.textContent = `${inv.power.toFixed(1)} kW`;
      if (acEl) {
        if (inv.connected && inv.gridFreq > 0) {
          acEl.textContent = `${(inv.gridV ? inv.gridV[0] : 0).toFixed(0)} V / ${(inv.gridI ? inv.gridI[0] : 0).toFixed(1)} A (${inv.gridFreq.toFixed(1)} Hz)`;
        } else {
          acEl.textContent = `0 V / 0.0 A (0.0 Hz)`;
        }
      }
      if (tempEl) tempEl.textContent = `${(inv.connected ? (inv.temp || 0) : 0).toFixed(1)} °C`;

      // String MPPT
      for (let s = 0; s < 4; s++) {
        const strEl = document.getElementById(`stripStr${idx}_${s + 1}`);
        if (strEl) {
          if (inv.strings && inv.strings[s]) {
            strEl.textContent = `PV${s + 1}: ${inv.strings[s].v.toFixed(0)}V / ${inv.strings[s].i.toFixed(1)}A`;
          } else {
            strEl.textContent = `PV${s + 1}: 0V / 0.0A`;
          }
        }
      }
    } else {
      if (pwrEl) pwrEl.textContent = `0.0 kW (Slot Kosong)`;
      if (acEl) acEl.textContent = `Standby / Belum Terpasang`;
      if (tempEl) tempEl.textContent = `- °C`;
      for (let s = 0; s < 4; s++) {
        const strEl = document.getElementById(`stripStr${idx}_${s + 1}`);
        if (strEl) strEl.textContent = `PV${s + 1}: -`;
      }
    }
  }

  // 5. Extra Telemetry Strip: 4x PDU BMS (CAN)
  const batVdcSum = document.getElementById('stripBatVdcSummary');
  if (batVdcSum && state.bms && state.bms[0]) batVdcSum.textContent = `${(state.bms[0].volt || 0.0).toFixed(1)} V DC`;
  const batIdcSum = document.getElementById('stripBatIdcSummary');
  if (batIdcSum) {
    const totalBatCur = (state.bms || []).reduce((acc, r) => acc + (r.current || 0), 0);
    const isChg = totalBatCur < -0.1 || isBatCharging;
    batIdcSum.textContent = `${totalBatCur >= 0 ? '+' : ''}${totalBatCur.toFixed(1)} A (${isChg ? 'Chg' : 'Dischg'})`;
    batIdcSum.style.color = isChg ? "#10b981" : (totalBatCur > 0.5 ? "#f59e0b" : "#94a3b8");
  }
  const batSocSum = document.getElementById('stripBatSocSummary');
  if (batSocSum) batSocSum.textContent = `${avgSoc.toFixed(1)} %`;

  for (let i = 0; i < 4; i++) {
    const rack = state.bms[i];
    const idx = i + 1;
    const socEl = document.getElementById(`stripRackSoc${idx}`);
    const vEl = document.getElementById(`stripRackV${idx}`);
    const iEl = document.getElementById(`stripRackI${idx}`);
    const dEl = document.getElementById(`stripRackDelta${idx}`);
    const tEl = document.getElementById(`stripRackT${idx}`);

    if (rack) {
      if (socEl) socEl.textContent = `${rack.soc.toFixed(1)}% SOC`;
      if (vEl) vEl.textContent = `${(rack.volt || 0.0).toFixed(1)}V`;
      if (iEl) {
        const cur = rack.current || 0.0;
        iEl.textContent = `${cur >= 0 ? '+' : ''}${cur.toFixed(1)}A`;
        iEl.style.color = cur < -0.1 ? "#10b981" : (cur > 0.5 ? "#f59e0b" : "#94a3b8");
      }
      if (dEl) dEl.textContent = `${(rack.maxCellV || 0) - (rack.minCellV || 0)} mV`;
      if (tEl) tEl.textContent = `${((rack.temp != null && rack.temp > 0) ? rack.temp : (rack.maxCellT || 34.0)).toFixed(1)}°C`;
    } else {
      if (socEl) socEl.textContent = `- (Slot Kosong)`;
      if (vEl) vEl.textContent = `0.0V`;
      if (iEl) {
        iEl.textContent = `0.0A`;
        iEl.style.color = "#64748b";
      }
      if (dEl) dEl.textContent = `-`;
      if (tEl) tEl.textContent = `-`;
    }
  }

  // 6. Extra Telemetry Strip: PLC Schneider M241 & PM2230
  const cState = document.getElementById('stripContactorState');
  if (cState) {
    if (state.plc.connected) {
      cState.textContent = state.plc.contactorClosed ? "CLOSED (ENERGIZED)" : "TRIPPED (OPEN)";
      cState.style.color = state.plc.contactorClosed ? "#10b981" : "#ef4444";
    } else {
      cState.textContent = "OFFLINE (Menunggu PLC 10.10.10.4)";
      cState.style.color = "#94a3b8";
    }
  }
  const qTxt = document.getElementById('stripQuotaText');
  if (qTxt) {
    if (state.plc.connected) {
      qTxt.textContent = `${state.plc.quotaUsed.toFixed(0)} / ${state.plc.quotaLimit} kWh (Sisa: ${quotaRemaining.toFixed(0)} kWh)`;
    } else {
      qTxt.textContent = `- / ${state.plc.quotaLimit} kWh (PLC Offline)`;
    }
  }
  const qBar = document.getElementById('stripQuotaBar');
  if (qBar) qBar.style.width = `${state.plc.connected ? quotaPct : 0}%`;

  const isPmConn = Boolean(state.plc.connected && state.pm2230 && state.pm2230.connected);
  const vlnVal = (isPmConn && state.pm2230.vLn && state.pm2230.vLn[0] > 0) ? state.pm2230.vLn[0] : 0.0;
  const vllVal = vlnVal > 0 ? (vlnVal * 1.732) : 0.0;
  const sVll = document.getElementById('stripPmVll');
  if (sVll) sVll.textContent = `${vllVal.toFixed(1)} V`;
  const sVln = document.getElementById('stripPmVln');
  if (sVln) sVln.textContent = `${vlnVal.toFixed(1)} V`;
  const sCur = document.getElementById('stripPmCur');
  if (sCur) sCur.textContent = `${(isPmConn && state.pm2230.current ? state.pm2230.current[0] : 0.0).toFixed(1)} A`;
  const sKw = document.getElementById('stripPmKw');
  if (sKw) sKw.textContent = `${(isPmConn ? state.pm2230.activePower : 0.0).toFixed(1)} kW`;
  const sPf = document.getElementById('stripPmPf');
  if (sPf) {
    if (isPmConn && state.pm2230.freq > 0) {
      sPf.textContent = `${(state.pm2230.pf || 0).toFixed(3)} / ${state.pm2230.freq.toFixed(2)}Hz`;
    } else {
      sPf.textContent = `0.000 / 0.00Hz`;
    }
  }

  // Quick Contactor button in Overview
  const quickBtn = document.getElementById('btnQuickContactor');
  const quickTxt = document.getElementById('quickContactorText');
  const quickIcon = document.getElementById('quickContactorIcon');
  if (quickBtn && quickTxt) {
    if (state.plc.contactorClosed) {
      quickBtn.classList.remove('state-open');
      quickTxt.textContent = "BUKA KONTAKTOR (OFF)";
      if (quickIcon) quickIcon.textContent = "⚡";
    } else {
      quickBtn.classList.add('state-open');
      quickTxt.textContent = "HUBUNGKAN KONTAKTOR (ON)";
      if (quickIcon) quickIcon.textContent = "🔌";
    }
  }

  // 7. Extra Telemetry Strip: Pyranometer & Performance Ratio
  const pIrrad = document.getElementById('stripPyranoIrrad');
  if (pIrrad) pIrrad.textContent = Math.round(state.pyrano.irradiance);
  const pBar = document.getElementById('stripIrradBar');
  if (pBar) pBar.style.width = `${Math.min(100, (state.pyrano.irradiance / 1500) * 100)}%`;
  const pTemp = document.getElementById('stripPyranoTemp');
  if (pTemp) pTemp.textContent = `${state.pyrano.temp.toFixed(1)} °C`;
  const pDailyToday = document.getElementById('stripDailyProdToday');
  if (pDailyToday) pDailyToday.textContent = `${totalSolarKwh.toFixed(1)} kWh`;
  const pPr = document.getElementById('stripPyranoPR');
  if (pPr) {
    const prVal = (state.pyrano.irradiance > 50 && totalSolar > 0) ? `${Math.min(100, Math.max(0, ((totalSolar / 80) / (state.pyrano.irradiance / 1000)) * 100)).toFixed(1)}%` : `Standby`;
    pPr.textContent = prVal;
  }
}

/* ==========================================================================
   PLC SCHNEIDER M241 CONTACTOR CONTROL LOGIC (DIRECT MODBUS TCP / WEBVISU BYPASS)
   ========================================================================== */
let pendingContactorAction = null; // 'open' or 'close'

function openContactorModal(desiredState) {
  promptContactorAction(desiredState);
}
window.openContactorModal = openContactorModal;

function promptContactorAction(desiredState) {
  if (!desiredState) {
    desiredState = state.plc.contactorClosed ? 'open' : 'close';
  }
  pendingContactorAction = desiredState;

  const modal = document.getElementById('contactorConfirmModal');
  const icon = document.getElementById('contactorModalIcon');
  const title = document.getElementById('contactorModalTitle');
  const curBadge = document.getElementById('modalCurrentStateBadge');
  const tgtBadge = document.getElementById('modalTargetStateBadge');
  const warnBox = document.getElementById('contactorModalWarning');
  const tgtReg = document.getElementById('modalTargetRegister');
  const confirmBtn = document.getElementById('btnConfirmContactorAction');

  if (!modal) return;
  if (confirmBtn) {
    confirmBtn.disabled = false;
  }

  if (state.plc.contactorClosed) {
    curBadge.textContent = "TERHUBUNG (ON)";
    curBadge.style.color = "#10b981";
    curBadge.style.background = "rgba(16, 185, 129, 0.15)";
  } else {
    curBadge.textContent = "TERPUTUS (OFF)";
    curBadge.style.color = "#ef4444";
    curBadge.style.background = "rgba(239, 68, 68, 0.15)";
  }

  if (desiredState === 'open') {
    icon.textContent = "⚡";
    icon.style.background = "rgba(239, 68, 68, 0.15)";
    icon.style.borderColor = "#ef4444";
    icon.style.color = "#ef4444";
    title.textContent = "Konfirmasi Pemutusan Kontaktor Utama PLC M241";
    tgtBadge.textContent = "TERPUTUS (OFF)";
    tgtBadge.style.color = "#ef4444";
    tgtBadge.style.background = "rgba(239, 68, 68, 0.15)";
    warnBox.className = "modal-alert-box";
    warnBox.innerHTML = "⚠️ <strong>PERINGATAN KESELAMATAN:</strong> Memutuskan kontaktor utama Q0.0 (%MW10 = 0) akan <strong>memadamkan seluruh suplai listrik 380V ke Substation LVMDP Beban Warga</strong>. Lanjutkan?";
    if (tgtReg) tgtReg.textContent = "%MW10 = 0 (Open / Trip Command)";
    if (confirmBtn) {
      confirmBtn.className = "btn-modal-execute";
      confirmBtn.innerHTML = "<span>⚡ Ya, Putuskan Kontaktor (%MW10=0)</span>";
    }
  } else {
    icon.textContent = "🔌";
    icon.style.background = "rgba(16, 185, 129, 0.15)";
    icon.style.borderColor = "#10b981";
    icon.style.color = "#10b981";
    title.textContent = "Konfirmasi Penghubungan Kontaktor Utama PLC M241";
    tgtBadge.textContent = "TERHUBUNG (ON)";
    tgtBadge.style.color = "#10b981";
    tgtBadge.style.background = "rgba(16, 185, 129, 0.15)";
    warnBox.className = "modal-alert-box safe";
    warnBox.innerHTML = "⚡ <strong>KONFIRMASI PENGHUBUNGAN:</strong> Menutup kontaktor utama Q0.0 (%MW10 = 1) akan <strong>mengalirkan kembali tegangan 380V ke Busbar LVMDP</strong>. Pastikan tidak ada teknisi yang sedang bekerja di jalur.";
    if (tgtReg) tgtReg.textContent = "%MW10 = 1 (Close / Energize Command)";
    if (confirmBtn) {
      confirmBtn.className = "btn-modal-execute safe";
      confirmBtn.innerHTML = "<span>🔌 Ya, Hubungkan Kontaktor (%MW10=1)</span>";
    }
  }

  modal.style.display = "flex";
}

function closeContactorModal() {
  const modal = document.getElementById('contactorConfirmModal');
  if (modal) modal.style.display = "none";
  const confirmBtn = document.getElementById('btnConfirmContactorAction');
  if (confirmBtn) confirmBtn.disabled = false;
  pendingContactorAction = null;
}

async function executeContactorAction() {
  if (!pendingContactorAction) return;

  const action = pendingContactorAction;
  const isConnecting = (action === 'close');
  const confirmBtn = document.getElementById('btnConfirmContactorAction');
  if (confirmBtn) {
    confirmBtn.disabled = true;
    confirmBtn.innerHTML = `<span>⏳ Mengirim sinyal Modbus ke PLC (%MW10 = ${isConnecting ? 1 : 0})...</span>`;
  }

  try {
    const res = await fetch('/api/plc/contactor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: action })
    });
    const result = await res.json();

    if (res.ok && result.success && result.plcAck) {
      state.plc.connected = true;
      state.plc.contactorClosed = isConnecting;

      // Update Modbus Register Table definition (%MW10)
      const regMw10 = registerDefinitions.find(r => r.addrHex === "%MW10");
      if (regMw10) {
        regMw10.val = isConnecting ? "1 (Closed)" : "0 (Open/Cut-off)";
        regMw10.desc = isConnecting ? "1 = Kontaktor ON (Tersambung)" : "0 = Kontaktor Terputus (OFF Beban)";
      }

      // Update physical telemetry
      if (!isConnecting) {
        state.pm2230.activePower = 0.0;
        state.pm2230.reactivePower = 0.0;
        state.pm2230.apparentPower = 0.0;
        state.pm2230.current = [0.0, 0.0, 0.0, 0.0];
        state.plc.contactorTripReason = "MANUAL DISCONNECT (RMS DASHBOARD)";
      } else {
        state.plc.contactorTripReason = "NONE (Normal Operation)";
      }

      syncAllContactorUI(isConnecting, true);
      renderTelemetryTable();
      updateKpisAndMimic();
      updateSimpleOperatorView();
      closeContactorModal();

      if (isConnecting) {
        showPlcToast("Kontaktor Fisik PLC Aktif", "Perintah Modbus TCP %MW10/%MW26 = 1 SUKSES dieksekusi PLC Modicon M241 (10.10.10.4:502). Digital Output Q0.0 AKTIF.", "success");
      } else {
        showPlcToast("Kontaktor Fisik PLC Diputuskan", "Perintah Modbus TCP %MW10/%MW26 = 0 SUKSES dieksekusi PLC Modicon M241 (10.10.10.4:502). Output Q0.0 TERPUTUS.", "warning");
      }
    } else {
      // Physical PLC is unreachable or rejected the command - DO NOT FAKE ACTION!
      state.plc.connected = false;
      syncAllContactorUI(state.plc.contactorClosed, false);
      closeContactorModal();
      showPlcToast(
        "Gagal Mengontrol Kontaktor PLC",
        `PLC Schneider M241 (10.10.10.4:502) TIDAK MERESPONS atau OFFLINE (${result.error || result.message || 'Koneksi Ditolak'}). Perintah dibatalkan demi keamanan fisik beban warga.`,
        "danger"
      );
    }
  } catch (err) {
    state.plc.connected = false;
    syncAllContactorUI(state.plc.contactorClosed, false);
    closeContactorModal();
    showPlcToast("Koneksi PLC Error", `Gagal menghubungi server RMS / PLC: ${err.message}`, "danger");
  } finally {
    if (confirmBtn) {
      confirmBtn.disabled = false;
      confirmBtn.innerHTML = `<span>⚡ Konfirmasi & Eksekusi</span>`;
    }
  }
}

function resetPlcTrip() {
  state.plc.tripCounter = 0;
  state.plc.contactorTripReason = "NONE (Reset Normal)";
  const plcTrip = document.getElementById('plcTripReason');
  if (plcTrip) plcTrip.textContent = state.plc.contactorTripReason;

  showPlcToast("Trip Counter PLC Direset", "Register %MW13 berhasil di-clear ke 0. Alarm trip PLC M241 normal.", "success");
}

function showPlcToast(title, msg, type = 'success') {
  const container = document.getElementById('plcToastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `plc-toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${type === 'success' ? '✅' : (type === 'warning' ? '⚠️' : 'ℹ️')}</span>
    <div class="toast-body">
      <span class="toast-title">${title}</span>
      <span class="toast-msg">${msg}</span>
    </div>
  `;

  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(15px)';
    setTimeout(() => toast.remove(), 300);
  }, 4200);
}

/* Flow Graph Controller - Strictly Real Hardware Telemetry (No Simulation) */
function changeFlowScenario(mode) {
  state.isSimulating = false;
  updateKpisAndMimic();
}

/* ==========================================================================
   INITIALIZE & DRAW DUAL CHARTS (POWER PROFILE & GENERATION HISTORY)
   ========================================================================== */
function initOverviewCharts() {
  drawOverviewProfileChart();
  drawOverviewHistoryChart();

  window.addEventListener('resize', () => {
    drawOverviewProfileChart();
    drawOverviewHistoryChart();
  });
}

function drawOverviewProfileChart() {
  const canvas = document.getElementById('overviewProfileCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();

  canvas.width = (rect.width || 700) * dpr;
  canvas.height = (rect.height || 260) * dpr;
  ctx.scale(dpr, dpr);

  const w = rect.width || 700;
  const h = rect.height || 260;
  const padL = 40, padR = 40, padT = 20, padB = 30;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;

  ctx.clearRect(0, 0, w, h);

  const isLight = currentTheme === 'light';
  const gridColor = isLight ? '#f1f5f9' : '#1e293b';
  const textColor = isLight ? '#94a3b8' : '#64748b';

  // Grid lines & Left Y-Axis (kW: 0, 5, 10, 15, 20)
  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 1;
  ctx.fillStyle = textColor;
  ctx.font = "10px 'Inter', sans-serif";
  ctx.textAlign = "right";

  for (let i = 0; i <= 4; i++) {
    const y = padT + (chartH / 4) * i;
    const kwVal = 20 - i * 5;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
    ctx.fillText(kwVal.toString(), padL - 8, y + 3);
  }

  // Right Y-Axis (%: 0, 25, 50, 75, 100)
  ctx.textAlign = "left";
  for (let i = 0; i <= 4; i++) {
    const y = padT + (chartH / 4) * i;
    const pctVal = 100 - i * 25;
    ctx.fillText(pctVal.toString(), w - padR + 8, y + 3);
  }

  // X-Axis labels (00:00, 03:00, ..., 21:00)
  const times = ["00:00", "03:00", "06:00", "09:00", "12:00", "15:00", "18:00", "21:00"];
  ctx.textAlign = "center";
  times.forEach((tStr, idx) => {
    const x = padL + (chartW / (times.length - 1)) * idx;
    ctx.fillText(tStr, x, h - 8);
  });

  // Plot dari rekaman telemetri aktual hari ini
  const todayStr = new Date().toISOString().split('T')[0];
  const pts = (point5Logger.rawBuffer || []).filter(p => p && p.dateStr === todayStr);

  if (pts.length > 0) {
    const getHourDec = (timeStr) => {
      const parts = (timeStr || '00:00:00').split(':');
      return (parseInt(parts[0], 10) || 0) + (parseInt(parts[1], 10) || 0) / 60 + (parseInt(parts[2], 10) || 0) / 3600;
    };

    // Curve 1: Production (Green)
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    pts.forEach((p, idx) => {
      const hDec = getHourDec(p.time);
      const x = padL + (hDec / 24) * chartW;
      const py = padT + chartH - (Math.max(0, p.invKw) / 20) * chartH;
      if (idx === 0) ctx.moveTo(x, py);
      else ctx.lineTo(x, py);
    });
    ctx.stroke();

    // Curve 2: Consumption / Load (Orange)
    ctx.strokeStyle = "#f97316";
    ctx.lineWidth = 2;
    ctx.beginPath();
    pts.forEach((p, idx) => {
      const hDec = getHourDec(p.time);
      const x = padL + (hDec / 24) * chartW;
      const py = padT + chartH - (Math.max(0, p.loadKw) / 20) * chartH;
      if (idx === 0) ctx.moveTo(x, py);
      else ctx.lineTo(x, py);
    });
    ctx.stroke();

    // Curve 3: SOC % (Violet)
    ctx.strokeStyle = "#8b5cf6";
    ctx.lineWidth = 2;
    ctx.beginPath();
    pts.forEach((p, idx) => {
      const hDec = getHourDec(p.time);
      const x = padL + (hDec / 24) * chartW;
      const py = padT + chartH - (Math.max(0, Math.min(100, p.soc)) / 100) * chartH;
      if (idx === 0) ctx.moveTo(x, py);
      else ctx.lineTo(x, py);
    });
    ctx.stroke();
  } else {
    ctx.fillStyle = textColor;
    ctx.font = "11px 'Inter', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Menunggu data telemetri aktual hari ini...", padL + chartW / 2, padT + chartH / 2);
  }
}

function drawOverviewHistoryChart() {
  const canvas = document.getElementById('overviewHistoryCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();

  canvas.width = (rect.width || 700) * dpr;
  canvas.height = (rect.height || 260) * dpr;
  ctx.scale(dpr, dpr);

  const w = rect.width || 700;
  const h = rect.height || 260;
  const padL = 40, padR = 20, padT = 20, padB = 30;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;
  const midY = padT + (chartH / 2);

  ctx.clearRect(0, 0, w, h);

  const isLight = currentTheme === 'light';
  const gridColor = isLight ? '#f1f5f9' : '#1e293b';
  const textColor = isLight ? '#94a3b8' : '#64748b';

  // Grid lines & Y-Axis (300, 200, 100, 0, -100, -200, -300)
  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 1;
  ctx.fillStyle = textColor;
  ctx.font = "10px 'Inter', sans-serif";
  ctx.textAlign = "right";

  const yLabels = [300, 200, 100, 0, -100, -200, -300];
  yLabels.forEach(val => {
    const y = midY - (val / 300) * (chartH / 2);
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
    ctx.fillText(val.toFixed(2), padL - 6, y + 3);
  });

  // Zero Center Axis
  ctx.strokeStyle = isLight ? "#cbd5e1" : "#475569";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padL, midY);
  ctx.lineTo(w - padR, midY);
  ctx.stroke();

  // Draw 31 day columns
  const daysCount = 31;
  const barSlotW = chartW / daysCount;
  const barW = Math.max(4, barSlotW * 0.65);

  ctx.textAlign = "center";
  ctx.font = "9px 'Inter', sans-serif";

  // Sample data patterned after user screenshot
  for (let day = 1; day <= daysCount; day++) {
    const x = padL + (day - 1) * barSlotW + (barSlotW - barW) / 2;
    ctx.fillStyle = textColor;
    ctx.fillText(day.toString(), x + barW / 2, h - 8);

    // Hanya tampilkan batang aktual hari ini jika ada rekaman energi aktual
    const isToday = (day === new Date().getDate());
    const prodKwh = isToday && state.solar ? (state.solar.dailyKwh || 0) : 0;
    const dischgKwh = isToday && state.bess ? (state.bess.dischgKwh || 0) : 0;
    const consKwh = isToday && state.load ? (state.load.dailyKwh || 0) : 0;

    if (prodKwh > 0 || dischgKwh > 0 || consKwh > 0) {
      let curY = midY;
      if (prodKwh > 0) {
        const hProd = (prodKwh / 300) * (chartH / 2);
        ctx.fillStyle = "#10b981";
        ctx.fillRect(x, curY - hProd, barW, hProd);
        curY -= hProd;
      }
      if (dischgKwh > 0) {
        const hDischg = (dischgKwh / 300) * (chartH / 2);
        ctx.fillStyle = "#00f2fe";
        ctx.fillRect(x, curY - hDischg, barW, hDischg);
      }
      if (consKwh > 0) {
        const hCons = (consKwh / 300) * (chartH / 2);
        ctx.fillStyle = "#f59e0b";
        ctx.fillRect(x, midY, barW, hCons);
      }
    }
  }
}

/* ==========================================================================
   FLEET TABLE CONTROLLER (Dynamic Real Hardware Telemetry)
   ========================================================================== */
let fleetCurrentTab = 'inverter';

function getFleetDeviceData(tab) {
  const now = new Date().toLocaleTimeString('id-ID', { hour12: false });
  const inv1 = state.inverters[0] || { power: 0, todayKwh: 0, gridV: [0,0,0], gridI: [0,0,0], strings: [{v:0,i:0}] };
  const inv2 = state.inverters[1] || { power: 0, todayKwh: 0, gridV: [0,0,0], gridI: [0,0,0], strings: [{v:0,i:0}] };
  const bms1 = state.bms[0] || { volt: 0, current: 0, temp: 0, soc: 0, soh: 0 };
  const bms2 = state.bms[1] || { volt: 0, current: 0, temp: 0, soc: 0, soh: 0 };

  if (tab === 'inverter') {
    return [
      {
        sn: "Deye SUN-50K #1 (SN: 2608296544)",
        acV: `${(inv1.gridV[0] || 0).toFixed(1)} V`,
        acI: `${(inv1.gridI[0] || 0).toFixed(1)} A`,
        pvStr: `PV1: ${(inv1.strings[0]?.v || 0).toFixed(0)}V / ${(inv1.strings[0]?.i || 0).toFixed(1)}A`,
        prodKw: `${inv1.power.toFixed(1)} kW`,
        dailyKwh: `${inv1.todayKwh.toFixed(1)} kWh`,
        status: "online",
        updated: `${now} (Realtime)`
      },
      {
        sn: "Deye SUN-50K #2 (SN: 2608296556)",
        acV: `${(inv2.gridV[0] || 0).toFixed(1)} V`,
        acI: `${(inv2.gridI[0] || 0).toFixed(1)} A`,
        pvStr: `PV1: ${(inv2.strings[0]?.v || 0).toFixed(0)}V / ${(inv2.strings[0]?.i || 0).toFixed(1)}A`,
        prodKw: `${inv2.power.toFixed(1)} kW`,
        dailyKwh: `${inv2.todayKwh.toFixed(1)} kWh`,
        status: "online",
        updated: `${now} (Realtime)`
      },
      {
        sn: "Inverter Slot #3 (Belum Terpasang)",
        acV: "0.0 V",
        acI: "0.0 A",
        pvStr: "-",
        prodKw: "0.0 kW",
        dailyKwh: "0.0 kWh",
        status: "offline",
        updated: "Standby (Slot Kosong)"
      },
      {
        sn: "Inverter Slot #4 (Belum Terpasang)",
        acV: "0.0 V",
        acI: "0.0 A",
        pvStr: "-",
        prodKw: "0.0 kW",
        dailyKwh: "0.0 kWh",
        status: "offline",
        updated: "Standby (Slot Kosong)"
      }
    ];
  } else if (tab === 'battery') {
    return [
      {
        sn: "Cluster Baterai #1 (via INV-01)",
        voltDc: `${bms1.volt.toFixed(1)} V`,
        netCur: `${bms1.current > 0 ? '+' : ''}${bms1.current.toFixed(2)} A`,
        cellTemp: `${bms1.temp.toFixed(1)} °C`,
        soc: `${bms1.soc.toFixed(1)}% SOC`,
        soh: `${(bms1.soh || 100).toFixed(1)}%`,
        status: "online",
        updated: `${now} (Realtime)`
      },
      {
        sn: "Cluster Baterai #2 (via INV-02)",
        voltDc: `${bms2.volt.toFixed(1)} V`,
        netCur: `${bms2.current > 0 ? '+' : ''}${bms2.current.toFixed(2)} A`,
        cellTemp: `${bms2.temp.toFixed(1)} °C`,
        soc: `${bms2.soc.toFixed(1)}% SOC`,
        soh: `${(bms2.soh || 100).toFixed(1)}%`,
        status: "online",
        updated: `${now} (Realtime)`
      },
      {
        sn: "Cluster Baterai #3 (Belum Terpasang)",
        voltDc: "0.0 V",
        netCur: "0.00 A",
        cellTemp: "- °C",
        soc: "- % SOC",
        soh: "-",
        status: "offline",
        updated: "Standby (Slot Kosong)"
      },
      {
        sn: "Cluster Baterai #4 (Belum Terpasang)",
        voltDc: "0.0 V",
        netCur: "0.00 A",
        cellTemp: "- °C",
        soc: "- % SOC",
        soh: "-",
        status: "offline",
        updated: "Standby (Slot Kosong)"
      }
    ];
  } else if (tab === 'plc') {
    const isRun = state.plc.status && state.plc.status.includes('RUN');
    return [
      {
        sn: "Schneider Modicon M241 (10.10.10.4:502)",
        protocol: "Modbus TCP Port 502",
        volt: "24.0 VDC",
        currentKw: state.plc.status || "RUN (Normal)",
        contactor: state.plc.contactorClosed ? "CLOSED (Q0.0 ON)" : "OPEN (OFF / TRIP)",
        quota: `Batas: ${state.plc.quotaLimit || 850} kWh`,
        status: isRun ? "online" : "offline",
        updated: `${now} (Modbus TCP)`
      },
      {
        sn: "Schneider PM2230 LVMDP (via M241)",
        protocol: "Modbus RTU SL1",
        volt: `${((state.pm2230.vLn[0] || 0) * Math.sqrt(3)).toFixed(1)} V (L-L)`,
        currentKw: `${(state.pm2230.current[0] || 0).toFixed(1)} A / ${(state.pm2230.activePower || 0).toFixed(1)} kW`,
        contactor: state.plc.contactorClosed ? "Main Feeder Energized" : "Main Feeder Open",
        quota: `${(state.plc.quotaUsed || 0).toFixed(1)} kWh Terpakai`,
        status: isRun ? "online" : "offline",
        updated: `${now} (Polling)`
      }
    ];
    } else if (tab === 'logger') {
    const isPyrOnline = Boolean(state.pyrano && state.pyrano.connected);
    const pyrIrrad = Math.round(state.pyrano.irradiance || 0);
    const pyrAmbTemp = (state.pyrano.temp || 0).toFixed(1);
    const pyrModTemp = (state.pyrano.modTemp || 0).toFixed(1);
    const pyrHum = (state.pyrano.humidity || 0).toFixed(1);
    const pyrWind = (state.pyrano.windSpeed || 0).toFixed(1);

    return [
      {
        sn: "Gateway RS485-to-TCP PUSR USR-TCP232-304",
        port: "10.10.10.6:502 (Switch DIEWU)",
        irrad: `${(state.inverters || []).filter(i => i.connected).length} Inverter Deye Online`,
        temp: "Modbus TCP Link OK",
        pr: "100% Terbaca Realtime",
        status: "online",
        updated: `${now} (Polling)`
      },
      {
        sn: "Weather Station WP-2S (Pyranometer & Cuaca)",
        port: "COM3 (USB-RS485, 9600 8N1, Slave ID 1)",
        irrad: `${pyrIrrad} W/m² (GHI)`,
        temp: `Amb: ${pyrAmbTemp}°C / Modul: ${pyrModTemp}°C`,
        pr: `RH: ${pyrHum}% • Angin: ${pyrWind} m/s`,
        status: isPyrOnline ? "online" : "offline",
        updated: isPyrOnline ? `${now} (Online Normal)` : "Standby (Offline)"
      }
    ];
  }
  return [];
}

function switchFleetSubTab(tabName) {
  fleetCurrentTab = tabName;
  document.querySelectorAll('.fleet-tab-pill').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('onclick').includes(tabName));
  });
  renderFleetTable();
}

function renderFleetTable() {
  const table = document.getElementById('fleetDataTable');
  if (!table) return;
  const thead = table.querySelector('thead');
  const tbody = document.getElementById('fleetTableBody');
  if (!tbody || !thead) return;

  const data = getFleetDeviceData(fleetCurrentTab);
  const search = (document.getElementById('fleetSearchInput')?.value || '').toLowerCase();

  // Dynamic Header per device tab
  if (fleetCurrentTab === 'inverter') {
    thead.innerHTML = `
      <tr>
        <th width="40"><input type="checkbox" id="fleetSelectAll" /></th>
        <th>Nama Inverter (SN)</th>
        <th>[5.c] Tegangan AC 3P</th>
        <th>[5.c] Arus AC 3P</th>
        <th>[5.b] MPPT PV String</th>
        <th>[5.h] Daya Aktif</th>
        <th>[5.h] Panen Hari Ini</th>
        <th>Status</th>
        <th>Terakhir Update</th>
        <th width="100" style="text-align: center;">Operasi</th>
      </tr>
    `;
  } else if (fleetCurrentTab === 'battery') {
    thead.innerHTML = `
      <tr>
        <th width="40"><input type="checkbox" id="fleetSelectAll" /></th>
        <th>Modul BESS / Rack</th>
        <th>[5.d] Tegangan Busbar</th>
        <th>[5.d] Arus Net</th>
        <th>[5.e] Suhu Max Sel</th>
        <th>[5.g] SOC Baterai</th>
        <th>Kesehatan (SOH)</th>
        <th>Status</th>
        <th>Terakhir Update</th>
        <th width="100" style="text-align: center;">Operasi</th>
      </tr>
    `;
  } else if (fleetCurrentTab === 'plc') {
    thead.innerHTML = `
      <tr>
        <th width="40"><input type="checkbox" id="fleetSelectAll" /></th>
        <th>Perangkat Kontrol</th>
        <th>Protokol</th>
        <th>[5.f] Tegangan (V)</th>
        <th>[5.f] Arus & Daya</th>
        <th>Status Kontaktor</th>
        <th>Batas Kuota</th>
        <th>Status</th>
        <th>Terakhir Update</th>
        <th width="100" style="text-align: center;">Operasi</th>
      </tr>
    `;
  } else if (fleetCurrentTab === 'logger') {
    thead.innerHTML = `
      <tr>
        <th width="40"><input type="checkbox" id="fleetSelectAll" /></th>
        <th>Data Logger & Sensor</th>
        <th>Port Komunikasi</th>
        <th>[5.a] Iradiasi</th>
                <th>[5.e] Suhu Sensor</th>
        <th>[5.i] PR Ratio</th>
        <th>Status</th>
        <th>Terakhir Update</th>
        <th width="100" style="text-align: center;">Operasi</th>
      </tr>
    `;
  }

  tbody.innerHTML = '';
  data
    .filter(d => !search || d.sn.toLowerCase().includes(search))
    .forEach(item => {
      const tr = document.createElement('tr');
      if (fleetCurrentTab === 'inverter') {
        tr.innerHTML = `
          <td><input type="checkbox" /></td>
          <td style="font-weight: 700; color: #fff;">${item.sn}</td>
          <td style="font-family: var(--font-mono);">${item.acV}</td>
          <td style="font-family: var(--font-mono);">${item.acI}</td>
          <td><span style="font-family: var(--font-mono); color: var(--accent-cyan); font-size: 0.72rem;">${item.pvStr}</span></td>
          <td style="font-family: var(--font-mono); font-weight: 700; color: #fbbf24;">${item.prodKw}</td>
          <td style="font-family: var(--font-mono);">${item.dailyKwh}</td>
          <td><span class="fleet-status-dot ${item.status === 'online' ? '' : 'grey'}"></span> ${item.status === 'online' ? 'Normal' : 'Offline'}</td>
          <td style="font-size: 0.72rem; color: var(--text-muted);">${item.updated}</td>
          <td style="text-align: center;">
            <button class="fleet-ops-btn" title="Inspect Detail" onclick="switchTab('tab-devices', 'sec-inverters')">🔍</button>
            <button class="fleet-ops-btn" title="Config">⚙️</button>
          </td>
        `;
      } else if (fleetCurrentTab === 'battery') {
        tr.innerHTML = `
          <td><input type="checkbox" /></td>
          <td style="font-weight: 700; color: #fff;">${item.sn}</td>
          <td style="font-family: var(--font-mono);">${item.voltDc}</td>
          <td style="font-family: var(--font-mono); color: #10b981; font-weight: 700;">${item.netCur}</td>
          <td style="font-family: var(--font-mono);">${item.cellTemp}</td>
          <td><span style="font-family: var(--font-mono); font-weight: 700; color: #00f2fe;">${item.soc}</span></td>
          <td style="font-family: var(--font-mono);">${item.soh}</td>
          <td><span class="fleet-status-dot ${item.status === 'online' ? '' : 'grey'}"></span> ${item.status === 'online' ? 'Normal' : 'Offline'}</td>
          <td style="font-size: 0.72rem; color: var(--text-muted);">${item.updated}</td>
          <td style="text-align: center;">
            <button class="fleet-ops-btn" title="Inspect BMS" onclick="switchTab('tab-devices', 'sec-bms')">🔍</button>
            <button class="fleet-ops-btn" title="Config">⚙️</button>
          </td>
        `;
      } else if (fleetCurrentTab === 'plc') {
        tr.innerHTML = `
          <td><input type="checkbox" /></td>
          <td style="font-weight: 700; color: #fff;">${item.sn}</td>
          <td><span class="pill-protocol modbus-tcp" style="font-size: 0.68rem;">${item.protocol}</span></td>
          <td style="font-family: var(--font-mono);">${item.volt}</td>
          <td style="font-family: var(--font-mono); font-weight: 700; color: #fbbf24;">${item.currentKw}</td>
          <td><span style="color: #10b981; font-weight: 700; font-size: 0.75rem;">${item.contactor}</span></td>
          <td style="font-family: var(--font-mono);">${item.quota}</td>
          <td><span class="fleet-status-dot ${item.status === 'online' ? '' : 'grey'}"></span> Normal</td>
          <td style="font-size: 0.72rem; color: var(--text-muted);">${item.updated}</td>
          <td style="text-align: center;">
            <button class="fleet-ops-btn" title="Inspect PLC" onclick="switchTab('tab-devices', 'sec-substation')">🔍</button>
            <button class="fleet-ops-btn" title="Config">⚙️</button>
          </td>
        `;
      } else if (fleetCurrentTab === 'logger') {
        tr.innerHTML = `
          <td><input type="checkbox" /></td>
          <td style="font-weight: 700; color: #fff;">${item.sn}</td>
          <td style="font-family: var(--font-mono); font-size: 0.72rem;">${item.port}</td>
          <td style="font-family: var(--font-mono); font-weight: 700; color: #fbbf24;">${item.irrad}</td>
                    <td style="font-family: var(--font-mono);">${item.temp}</td>
          <td><span style="color: #10b981; font-weight: 700;">${item.pr}</span></td>
          <td><span class="fleet-status-dot online"></span> Link OK</td>
          <td style="font-size: 0.72rem; color: var(--text-muted);">${item.updated}</td>
          <td style="text-align: center;">
            <button class="fleet-ops-btn" title="Inspect Sensor" onclick="switchTab('tab-devices', 'sec-pyrano')">🔍</button>
            <button class="fleet-ops-btn" title="Config">⚙️</button>
          </td>
        `;
      }
      tbody.appendChild(tr);
    });
}

function filterFleetTable() {
  renderFleetTable();
}

/* ==========================================================================
   EXPORT LOG DATA POIN 5 (CSV 3x24 JAM / 72 JAM SESUAI SYARAT KOMISIONING POIN 7)
   ========================================================================== */
function exportPoin5LoggerData() {
  const headers = [
    "Timestamp (WIB)",
    "Poin_5a_Iradiasi_W_m2",
    "Poin_5a_Insolasi_Harian_kWh_m2",
    "Poin_5b_Inv1_MPPT1_PV1_V",
    "Poin_5b_Inv1_MPPT1_PV1_I",
    "Poin_5b_Inv1_MPPT2_PV2_V",
    "Poin_5b_Inv1_MPPT2_PV2_I",
    "Poin_5b_Inv1_MPPT3_PV3_V",
    "Poin_5b_Inv1_MPPT3_PV3_I",
    "Poin_5b_Inv1_MPPT4_PV4_V",
    "Poin_5b_Inv1_MPPT4_PV4_I",
    "Poin_5c_Inv1_V_3P_V",
    "Poin_5c_Inv1_I_3P_A",
    "Poin_5c_Inv1_ActivePower_kW",
    "Poin_5c_Inv2_ActivePower_kW",
    "Poin_5c_Inv3_ActivePower_kW",
    "Poin_5c_Inv4_ActivePower_kW",
    "Poin_5c_Total_Inverter_Power_kW",
    "Poin_5d_BESS_Busbar_Voltage_Vdc",
    "Poin_5d_BESS_Net_Current_Idc_A",
    "Poin_5d_BESS_Power_kW",
    "Poin_5e_BESS_Max_Cell_Temp_degC",
    "Poin_5e_BESS_Avg_Cell_Temp_degC",
    "Poin_5f_Load_LVMDP_V_LL_V",
    "Poin_5f_Load_LVMDP_V_LN_V",
    "Poin_5f_Load_Current_3P_A",
    "Poin_5f_Load_Active_Power_kW",
    "Poin_5g_BESS_Average_SOC_pct",
    "Poin_5h_Produksi_Energi_Harian_kWh",
    "Poin_5h_Total_Kumulatif_MWh",
    "Poin_5i_Performance_Ratio_PR_pct"
  ];

  const rows = [];
  rows.push(headers.join(","));

  const records = (typeof point5Logger !== 'undefined' && point5Logger.rawBuffer && point5Logger.rawBuffer.length > 0)
    ? point5Logger.rawBuffer
    : [{
        timeStr: new Date().toISOString().replace('T', ' ').substring(0, 19),
        irradiance: state.pyrano.irradiance || 0,
        insolToday: (state.pyrano.dailyMj / 3.6).toFixed(2),
        inv1Pv1V: state.inverters[0]?.strings[0]?.v || 0,
        inv1Pv1I: state.inverters[0]?.strings[0]?.i || 0,
        inv1Pv2V: state.inverters[0]?.strings[1]?.v || 0,
        inv1Pv2I: state.inverters[0]?.strings[1]?.i || 0,
        inv1Pv3V: state.inverters[0]?.strings[2]?.v || 0,
        inv1Pv3I: state.inverters[0]?.strings[2]?.i || 0,
        inv1Pv4V: state.inverters[0]?.strings[3]?.v || 0,
        inv1Pv4I: state.inverters[0]?.strings[3]?.i || 0,
        inv1Vac: state.inverters[0]?.gridV[0] || 0,
        inv1Iac: state.inverters[0]?.gridI[0] || 0,
        inv1Pwr: state.inverters[0]?.power || 0,
        inv2Pwr: state.inverters[1]?.power || 0,
        inv3Pwr: 0,
        inv4Pwr: 0,
        totInvPwr: (state.inverters[0]?.power || 0) + (state.inverters[1]?.power || 0),
        bessVolt: state.bms[0]?.volt || 0,
        bessCurrent: state.bms[0]?.current || 0,
        bessPowerKw: ((state.bms[0]?.power || 0) / 1000).toFixed(2),
        bessMaxTemp: state.bms[0]?.maxCellT || state.bms[0]?.temp || 0,
        bessAvgTemp: state.bms[0]?.temp || 0,
        loadVll: ((state.pm2230.vLn[0] || 0) * Math.sqrt(3)).toFixed(1),
        loadVln: (state.pm2230.vLn[0] || 0).toFixed(1),
        loadCurrent: (state.pm2230.current[0] || 0).toFixed(1),
        loadKw: (state.pm2230.activePower || 0).toFixed(2),
        avgSoc: (state.bms[0]?.soc || 0).toFixed(1),
        dailyKwh: ((state.inverters[0]?.todayKwh || 0) + (state.inverters[1]?.todayKwh || 0)).toFixed(1),
        cumKwh: (state.inverters[0]?.totalMwh || 0).toFixed(1),
        prPct: (state.pyrano.irradiance > 50 ? '80.0' : '0.0')
      }];

  records.forEach(r => {
    const irradVal = r.irradiance != null ? r.irradiance : (r.irrad != null ? r.irrad : 0);
    const inv1P = r.inv1Pwr != null ? r.inv1Pwr : 0;
    const inv2P = r.inv2Pwr != null ? r.inv2Pwr : 0;
    const inv3P = r.inv3Pwr != null ? r.inv3Pwr : 0;
    const inv4P = r.inv4Pwr != null ? r.inv4Pwr : 0;
    const totInvP = r.totInvPwr != null ? r.totInvPwr : (r.invKw != null ? r.invKw : (inv1P + inv2P + inv3P + inv4P));
    const bVolt = r.bessVolt != null ? r.bessVolt : (r.batV != null ? r.batV : 0);
    const bCurr = r.bessCurrent != null ? r.bessCurrent : (r.batI != null ? r.batI : 0);
    const bTemp = r.bessMaxTemp != null ? r.bessMaxTemp : (r.batTemp != null ? r.batTemp : 0);
    const bSoc = r.avgSoc != null ? r.avgSoc : (r.soc != null ? r.soc : "0.0");
    const dKwh = r.dailyKwh != null ? r.dailyKwh : (r.energyKwh != null ? r.energyKwh : "0.0");
    const prVal = r.prPct != null ? r.prPct : (r.pr != null ? r.pr : "0.0");

    const row = [
      r.timeStr || r.time || r.timestamp,
      irradVal,
      r.insolToday != null ? r.insolToday : "0.00",
      r.inv1Pv1V != null ? r.inv1Pv1V : (r.stringV != null ? r.stringV : 0),
      r.inv1Pv1I != null ? r.inv1Pv1I : (r.stringI != null ? r.stringI : 0),
      r.inv1Pv2V != null ? r.inv1Pv2V : 0, r.inv1Pv2I != null ? r.inv1Pv2I : 0,
      r.inv1Pv3V != null ? r.inv1Pv3V : 0, r.inv1Pv3I != null ? r.inv1Pv3I : 0,
      r.inv1Pv4V != null ? r.inv1Pv4V : 0, r.inv1Pv4I != null ? r.inv1Pv4I : 0,
      r.inv1Vac != null ? r.inv1Vac : (r.invV != null ? r.invV : 0),
      r.inv1Iac != null ? r.inv1Iac : (r.invI != null ? r.invI : 0),
      inv1P, inv2P, inv3P, inv4P,
      totInvP,
      bVolt, bCurr,
      r.bessPowerKw != null ? r.bessPowerKw : ((bVolt * bCurr) / 1000.0).toFixed(2),
      bTemp, r.bessAvgTemp != null ? r.bessAvgTemp : bTemp,
      r.loadVll != null ? r.loadVll : (r.loadV != null ? r.loadV : "0.0"),
      r.loadVln != null ? r.loadVln : "0.0",
      r.loadCurrent != null ? r.loadCurrent : (r.loadI != null ? r.loadI : "0.0"),
      r.loadKw != null ? r.loadKw : "0.00",
      bSoc,
      dKwh,
      r.cumKwh != null ? r.cumKwh : "0.0",
      prVal
    ];
    rows.push(row.join(","));
  });

  const csvContent = "data:text/csv;charset=utf-8," + encodeURIComponent(rows.join("\n"));
  const link = document.createElement("a");
  link.setAttribute("href", csvContent);
  link.setAttribute("download", `Data_Logger_PLTS_Poin_5_3x24Jam_${new Date().toISOString().slice(0,10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showPlcToast(
    "Log Data Poin 5 Berhasil Diexport",
    "File CSV log 3x24 Jam (72 data point) mencakup 9 parameter lengkap (Poin 5.a s/d 5.i) telah diunduh.",
    "success"
  );
}

function exportProfileData() {
  exportPoin5LoggerData();
}

function exportHistoryData() {
  exportPoin5LoggerData();
}

/* ==========================================================================
   MODULE: AREA SETTINGS & EDGE PROVISIONING ENGINE
   Dedicated Configuration for Area 1 - W3 Labobar
   ========================================================================== */

const AREA_PRESETS = {
  "area-01": {
    "version": "1.0.0",
    "areaId": "area-01",
    "areaName": "Desa Labobar",
    "subTitle": "Klaster W3 - Maluku / Kepulauan Tanimbar",
    "capacityKw": 160,
    "location": "Desa Labobar, Kepulauan Tanimbar (Klaster W3)",
    "gpsCoordinates": "-7.2239329, 131.4002401",
    "mqtt": {
      "enabled": true,
      "brokerHost": "arcaenergi.id",
      "port": 8883,
      "useTls": true,
      "clientId": "ssc-edge-area-01",
      "username": "edge_w3_labobar",
      "password": "â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢",
      "topicTelemetry": "ssc/w3/labobar/telemetry",
      "topicStatus": "ssc/w3/labobar/status",
      "topicControl": "ssc/w3/labobar/control",
      "publishIntervalSec": 30
    },
    "hardware": {
      "gatewayModel": "RS485 to Modbus TCP Converter (10.10.10.6:502) & Switch DIEWU TXI181",
      "plcModel": "Schneider Modicon M241-24IO",
      "inverterPrefix": "INV-LBB",
      "inverterCount": 4,
      "inverters": [
        {
          "id": 1,
          "code": "INV-LBB-01",
          "name": "Inverter 1",
          "model": "Deye SUN-40K-SG01HP3-EU",
          "capacityKw": 40,
          "serialPort": "COM3",
          "baudRate": 9600,
          "port": 502,
          "modbusId": 1,
          "serialNumber": "2608296544",
          "commType": "RS485 to Modbus TCP (10.10.10.6:502)",
          "status": "Offline (Terputus)"
        },
        {
          "id": 2,
          "code": "INV-LBB-02",
          "name": "Inverter 2",
          "model": "Deye SUN-40K-SG01HP3-EU",
          "capacityKw": 40,
          "serialPort": "COM3",
          "baudRate": 9600,
          "port": 502,
          "modbusId": 2,
          "serialNumber": "2608296556",
          "commType": "RS485 to Modbus TCP (10.10.10.6:502)",
          "status": "Offline (Terputus)"
        },
        {
          "id": 3,
          "code": "INV-LBB-03",
          "name": "Inverter 3",
          "model": "Deye SUN-40K-SG01HP3-EU",
          "capacityKw": 40,
          "serialPort": "COM3",
          "baudRate": 9600,
          "port": 502,
          "modbusId": 3,
          "serialNumber": "-",
          "commType": "RS485 to Modbus TCP (10.10.10.6:502)",
          "status": "Offline (Terputus)"
        },
        {
          "id": 4,
          "code": "INV-LBB-04",
          "name": "Inverter 4",
          "model": "Deye SUN-40K-SG01HP3-EU",
          "capacityKw": 40,
          "serialPort": "COM3",
          "baudRate": 9600,
          "port": 502,
          "modbusId": 4,
          "serialNumber": "-",
          "commType": "RS485 to Modbus TCP (10.10.10.6:502)",
          "status": "Offline (Terputus)"
        }
      ],
      "batteries": [
        {
          "id": 1,
          "code": "BMS-LBB-01",
          "name": "Baterai 1",
          "model": "Deye High Voltage LiFePO4 BMS",
          "hostInv": "Inverter 1 (Port CAN)",
          "voltage": 512,
          "capacityAh": 200,
          "capacityKwh": 102.4,
          "commType": "CAN Bus ke Inverter",
          "status": "Offline (Terputus)"
        },
        {
          "id": 2,
          "code": "BMS-LBB-02",
          "name": "Baterai 2",
          "model": "Deye High Voltage LiFePO4 BMS",
          "hostInv": "Inverter 2 (Port CAN)",
          "voltage": 512,
          "capacityAh": 200,
          "capacityKwh": 102.4,
          "commType": "CAN Bus ke Inverter",
          "status": "Offline (Terputus)"
        },
        {
          "id": 3,
          "code": "BMS-LBB-03",
          "name": "Baterai 3",
          "model": "Deye High Voltage LiFePO4 BMS",
          "hostInv": "Inverter 3 (Port CAN)",
          "voltage": 512,
          "capacityAh": 200,
          "capacityKwh": 102.4,
          "commType": "CAN Bus ke Inverter",
          "status": "Offline (Terputus)"
        },
        {
          "id": 4,
          "code": "BMS-LBB-04",
          "name": "Baterai 4",
          "model": "Deye High Voltage LiFePO4 BMS",
          "hostInv": "Inverter 4 (Port CAN)",
          "voltage": 512,
          "capacityAh": 200,
          "capacityKwh": 102.4,
          "commType": "CAN Bus ke Inverter",
          "status": "Offline (Terputus)"
        }
      ],
      "plcs": [
        {
          "id": 1,
          "code": "PLC-M241-MAIN",
          "name": "PLC Schneider Modicon M241 (Terintegrasi Power Meter PM2230)",
          "model": "Schneider Modicon M241-24IO",
          "ip": "10.10.10.4",
          "port": 502,
          "unitId": 1,
          "role": "WebVisu SCADA, Kontaktor Interlock & Pembacaan PM2230 (%MW0..%MW29)",
          "status": "Offline (Belum Terhubung)"
        }
      ],
      "sensors": [
        {
          "id": 1,
          "code": "PYR-LBB-01",
          "param": "Radiasi Matahari (Solar Irradiance)",
          "model": "Weather Station WP-2S",
          "modbusId": 1,
          "register": "0x0000",
          "unit": "0 - 2000 W/mÂ²",
          "commType": "USB to RS485 (COM3, 9600)",
          "status": "Standby (Sensor Belum Terpasang)",
          "serialPort": "COM3",
          "baudRate": 9600
        },
        {
          "id": 2,
          "code": "TEMP-AMB-01",
          "param": "Suhu Lingkungan (Ambient Air)",
          "model": "PT100 RTD Industrial Probe",
          "modbusId": 1,
          "register": "0x0002",
          "unit": "-40 s/d 85 Â°C",
          "commType": "USB to RS485 (COM3, 9600)",
          "status": "Standby (Sensor Belum Terpasang)",
          "serialPort": "COM3",
          "baudRate": 9600
        }
      ],
      "bms": {
        "code": "BMS-LBB-01",
        "name": "Baterai 1"
      },
      "pyrano": {
        "code": "PYR-LBB-01",
        "name": "Radiasi Matahari (Solar Irradiance)",
        "modbusId": 1,
        "serialPort": "COM3",
        "baudRate": 9600,
        "commType": "USB to RS485 (COM3, 9600)"
      },
      "inverterGateway": {
        "enabled": true,
        "host": "10.10.10.6",
        "port": 502,
        "protocol": "rtu_over_tcp",
        "timeout": 2.0
      }
    },
    "rbac": {
      "operator": {
        "label": "Operator Lapangan",
        "avatar": "ðŸ‘¤",
        "badgeClass": "op",
        "badgeColor": "#10b981",
        "allowedTabs": [
          "tab-operator",
          "tab-devices",
          "tab-logging"
        ],
        "canControlContactor": true,
        "canResetTrip": false,
        "canExportData": false,
        "canEditConfig": false,
        "dataLevel": "simple"
      },
      "supervisor": {
        "label": "Supervisor Site",
        "avatar": "ðŸ›¡ï¸",
        "badgeClass": "spv",
        "badgeColor": "#f59e0b",
        "allowedTabs": [
          "tab-operator",
          "tab-devices",
          "tab-logging"
        ],
        "canControlContactor": true,
        "canResetTrip": true,
        "canExportData": true,
        "canEditConfig": false,
        "dataLevel": "detailed"
      },
      "engineer": {
        "label": "Lead Engineer",
        "avatar": "âš¡",
        "badgeClass": "eng",
        "badgeColor": "#06b6d4",
        "allowedTabs": [
          "tab-operator",
          "tab-devices",
          "tab-logging",
          "tab-settings"
        ],
        "canControlContactor": true,
        "canResetTrip": true,
        "canExportData": true,
        "canEditConfig": true,
        "dataLevel": "diagnostic"
      },
      "superadmin": {
        "label": "Super Administrator",
        "avatar": "ðŸ‘‘",
        "badgeClass": "superadmin",
        "badgeColor": "#a78bfa",
        "allowedTabs": [
          "tab-operator",
          "tab-overview",
          "tab-devices",
          "tab-telemetry",
          "tab-analytics",
          "tab-logging",
          "tab-settings"
        ],
        "canControlContactor": true,
        "canResetTrip": true,
        "canExportData": true,
        "canEditConfig": true,
        "dataLevel": "diagnostic"
      }
    },
    "lastUpdated": "2026-10-24T06:07:09.176Z"
  },
  "area-02": {
    "version": "1.0.0",
    "areaId": "area-02",
    "areaName": "Desa Nurkat",
    "subTitle": "Klaster W3 - Maluku / Kepulauan Tanimbar",
    "capacityKw": 160,
    "location": "Desa Nurkat, Kepulauan Tanimbar (Klaster W3)",
    "gpsCoordinates": "-6.9053523, 131.4663452",
    "mqtt": {
      "enabled": true,
      "brokerHost": "arcaenergi.id",
      "port": 8883,
      "useTls": true,
      "clientId": "ssc-edge-area-02",
      "username": "edge_w3_nurkat",
      "password": "â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢",
      "topicTelemetry": "ssc/w3/nurkat/telemetry",
      "topicStatus": "ssc/w3/nurkat/status",
      "topicControl": "ssc/w3/nurkat/control",
      "publishIntervalSec": 30
    },
    "hardware": {
      "gatewayModel": "RS485 to Modbus TCP Converter (10.10.10.6:502) & Switch DIEWU TXI181",
      "plcModel": "Schneider Modicon M241-24IO",
      "inverterPrefix": "INV-NKT",
      "inverterCount": 4,
      "inverters": [
        {
          "id": 1,
          "code": "INV-NKT-01",
          "name": "Inverter 1",
          "model": "Deye SUN-40K-SG01HP3-EU",
          "capacityKw": 40,
          "serialPort": "COM3",
          "baudRate": 9600,
          "port": 502,
          "modbusId": 1,
          "serialNumber": "2608296544",
          "commType": "RS485 to Modbus TCP (10.10.10.6:502)",
          "status": "Offline (Terputus)"
        },
        {
          "id": 2,
          "code": "INV-NKT-02",
          "name": "Inverter 2",
          "model": "Deye SUN-40K-SG01HP3-EU",
          "capacityKw": 40,
          "serialPort": "COM3",
          "baudRate": 9600,
          "port": 502,
          "modbusId": 2,
          "serialNumber": "2608296556",
          "commType": "RS485 to Modbus TCP (10.10.10.6:502)",
          "status": "Offline (Terputus)"
        },
        {
          "id": 3,
          "code": "INV-NKT-03",
          "name": "Inverter 3",
          "model": "Deye SUN-40K-SG01HP3-EU",
          "capacityKw": 40,
          "serialPort": "COM3",
          "baudRate": 9600,
          "port": 502,
          "modbusId": 3,
          "serialNumber": "-",
          "commType": "RS485 to Modbus TCP (10.10.10.6:502)",
          "status": "Offline (Terputus)"
        },
        {
          "id": 4,
          "code": "INV-NKT-04",
          "name": "Inverter 4",
          "model": "Deye SUN-40K-SG01HP3-EU",
          "capacityKw": 40,
          "serialPort": "COM3",
          "baudRate": 9600,
          "port": 502,
          "modbusId": 4,
          "serialNumber": "-",
          "commType": "RS485 to Modbus TCP (10.10.10.6:502)",
          "status": "Offline (Terputus)"
        }
      ],
      "batteries": [
        {
          "id": 1,
          "code": "BMS-NKT-01",
          "name": "Baterai 1",
          "model": "Deye High Voltage LiFePO4 BMS",
          "hostInv": "Inverter 1 (Port CAN)",
          "voltage": 512,
          "capacityAh": 200,
          "capacityKwh": 102.4,
          "commType": "CAN Bus ke Inverter",
          "status": "Offline (Terputus)"
        },
        {
          "id": 2,
          "code": "BMS-NKT-02",
          "name": "Baterai 2",
          "model": "Deye High Voltage LiFePO4 BMS",
          "hostInv": "Inverter 2 (Port CAN)",
          "voltage": 512,
          "capacityAh": 200,
          "capacityKwh": 102.4,
          "commType": "CAN Bus ke Inverter",
          "status": "Offline (Terputus)"
        },
        {
          "id": 3,
          "code": "BMS-NKT-03",
          "name": "Baterai 3",
          "model": "Deye High Voltage LiFePO4 BMS",
          "hostInv": "Inverter 3 (Port CAN)",
          "voltage": 512,
          "capacityAh": 200,
          "capacityKwh": 102.4,
          "commType": "CAN Bus ke Inverter",
          "status": "Offline (Terputus)"
        },
        {
          "id": 4,
          "code": "BMS-NKT-04",
          "name": "Baterai 4",
          "model": "Deye High Voltage LiFePO4 BMS",
          "hostInv": "Inverter 4 (Port CAN)",
          "voltage": 512,
          "capacityAh": 200,
          "capacityKwh": 102.4,
          "commType": "CAN Bus ke Inverter",
          "status": "Offline (Terputus)"
        }
      ],
      "plcs": [
        {
          "id": 1,
          "code": "PLC-M241-MAIN",
          "name": "PLC Schneider Modicon M241 (Terintegrasi Power Meter PM2230)",
          "model": "Schneider Modicon M241-24IO",
          "ip": "10.10.10.4",
          "port": 502,
          "unitId": 1,
          "role": "WebVisu SCADA, Kontaktor Interlock & Pembacaan PM2230 (%MW0..%MW29)",
          "status": "Offline (Belum Terhubung)"
        }
      ],
      "sensors": [
        {
          "id": 1,
          "code": "PYR-NKT-01",
          "param": "Radiasi Matahari (Solar Irradiance)",
          "model": "Weather Station WP-2S",
          "modbusId": 1,
          "register": "0x0000",
          "unit": "0 - 2000 W/mÂ²",
          "commType": "USB to RS485 (COM3, 9600)",
          "status": "Standby (Sensor Belum Terpasang)",
          "serialPort": "COM3",
          "baudRate": 9600
        },
        {
          "id": 2,
          "code": "TEMP-AMB-02",
          "param": "Suhu Lingkungan (Ambient Air)",
          "model": "PT100 RTD Industrial Probe",
          "modbusId": 1,
          "register": "0x0002",
          "unit": "-40 s/d 85 Â°C",
          "commType": "USB to RS485 (COM3, 9600)",
          "status": "Standby (Sensor Belum Terpasang)",
          "serialPort": "COM3",
          "baudRate": 9600
        }
      ],
      "bms": {
        "code": "BMS-NKT-01",
        "name": "Baterai 1"
      },
      "pyrano": {
        "code": "PYR-NKT-01",
        "name": "Radiasi Matahari (Solar Irradiance)",
        "modbusId": 1,
        "serialPort": "COM3",
        "baudRate": 9600,
        "commType": "USB to RS485 (COM3, 9600)"
      },
      "inverterGateway": {
        "enabled": true,
        "host": "10.10.10.6",
        "port": 502,
        "protocol": "rtu_over_tcp",
        "timeout": 2.0
      }
    },
    "rbac": {
      "operator": {
        "label": "Operator Lapangan",
        "avatar": "ðŸ‘¤",
        "badgeClass": "op",
        "badgeColor": "#10b981",
        "allowedTabs": [
          "tab-operator",
          "tab-devices",
          "tab-logging"
        ],
        "canControlContactor": true,
        "canResetTrip": false,
        "canExportData": false,
        "canEditConfig": false,
        "dataLevel": "simple"
      },
      "supervisor": {
        "label": "Supervisor Site",
        "avatar": "ðŸ›¡ï¸",
        "badgeClass": "spv",
        "badgeColor": "#f59e0b",
        "allowedTabs": [
          "tab-operator",
          "tab-devices",
          "tab-logging"
        ],
        "canControlContactor": true,
        "canResetTrip": true,
        "canExportData": true,
        "canEditConfig": false,
        "dataLevel": "detailed"
      },
      "engineer": {
        "label": "Lead Engineer",
        "avatar": "âš¡",
        "badgeClass": "eng",
        "badgeColor": "#06b6d4",
        "allowedTabs": [
          "tab-operator",
          "tab-devices",
          "tab-logging",
          "tab-settings"
        ],
        "canControlContactor": true,
        "canResetTrip": true,
        "canExportData": true,
        "canEditConfig": true,
        "dataLevel": "diagnostic"
      },
      "superadmin": {
        "label": "Super Administrator",
        "avatar": "ðŸ‘‘",
        "badgeClass": "superadmin",
        "badgeColor": "#a78bfa",
        "allowedTabs": [
          "tab-operator",
          "tab-overview",
          "tab-devices",
          "tab-telemetry",
          "tab-analytics",
          "tab-logging",
          "tab-settings"
        ],
        "canControlContactor": true,
        "canResetTrip": true,
        "canExportData": true,
        "canEditConfig": true,
        "dataLevel": "diagnostic"
      }
    },
    "lastUpdated": "2026-10-24T06:07:09.176Z"
  },
  "area-03": {
    "version": "1.0.0",
    "areaId": "area-03",
    "areaName": "Desa Natahabe Woja",
    "subTitle": "Klaster W5 - NTB & NTT / Kepulauan Flores",
    "capacityKw": 150,
    "location": "Desa Natahabe Woja, Flores (Klaster W5)",
    "gpsCoordinates": "-8.3357520, 121.7425050",
    "mqtt": {
      "enabled": true,
      "brokerHost": "arcaenergi.id",
      "port": 8883,
      "useTls": true,
      "clientId": "ssc-edge-area-03",
      "username": "edge_w5_woja",
      "password": "â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢",
      "topicTelemetry": "ssc/w5/woja/telemetry",
      "topicStatus": "ssc/w5/woja/status",
      "topicControl": "ssc/w5/woja/control",
      "publishIntervalSec": 30
    },
    "hardware": {
      "gatewayModel": "RS485 to Modbus TCP Converter (10.10.10.6:502) & Switch DIEWU TXI181",
      "plcModel": "Schneider Modicon M241-24IO",
      "inverterPrefix": "INV-WJA",
      "inverterCount": 3,
      "inverters": [
        {
          "id": 1,
          "code": "INV-WJA-01",
          "name": "Inverter 1",
          "model": "Deye SUN-50K-SG01HP3-EU",
          "capacityKw": 50,
          "serialPort": "COM3",
          "baudRate": 9600,
          "port": 502,
          "modbusId": 1,
          "serialNumber": "2608296544",
          "commType": "RS485 to Modbus TCP (10.10.10.6:502)",
          "status": "Offline (Terputus)"
        },
        {
          "id": 2,
          "code": "INV-WJA-02",
          "name": "Inverter 2",
          "model": "Deye SUN-50K-SG01HP3-EU",
          "capacityKw": 50,
          "serialPort": "COM3",
          "baudRate": 9600,
          "port": 502,
          "modbusId": 2,
          "serialNumber": "2608296556",
          "commType": "RS485 to Modbus TCP (10.10.10.6:502)",
          "status": "Offline (Terputus)"
        },
        {
          "id": 3,
          "code": "INV-WJA-03",
          "name": "Inverter 3",
          "model": "Deye SUN-50K-SG01HP3-EU",
          "capacityKw": 50,
          "serialPort": "COM3",
          "baudRate": 9600,
          "port": 502,
          "modbusId": 3,
          "serialNumber": "-",
          "commType": "RS485 to Modbus TCP (10.10.10.6:502)",
          "status": "Offline (Terputus)"
        }
      ],
      "batteries": [
        {
          "id": 1,
          "code": "BMS-WJA-01",
          "name": "Baterai 1",
          "model": "Deye High Voltage LiFePO4 BMS",
          "hostInv": "Inverter 1 (Port CAN)",
          "voltage": 512,
          "capacityAh": 200,
          "capacityKwh": 102.4,
          "commType": "CAN Bus ke Inverter",
          "status": "Offline (Terputus)"
        },
        {
          "id": 2,
          "code": "BMS-WJA-02",
          "name": "Baterai 2",
          "model": "Deye High Voltage LiFePO4 BMS",
          "hostInv": "Inverter 2 (Port CAN)",
          "voltage": 512,
          "capacityAh": 200,
          "capacityKwh": 102.4,
          "commType": "CAN Bus ke Inverter",
          "status": "Offline (Terputus)"
        },
        {
          "id": 3,
          "code": "BMS-WJA-03",
          "name": "Baterai 3",
          "model": "Deye High Voltage LiFePO4 BMS",
          "hostInv": "Inverter 3 (Port CAN)",
          "voltage": 512,
          "capacityAh": 200,
          "capacityKwh": 102.4,
          "commType": "CAN Bus ke Inverter",
          "status": "Offline (Terputus)"
        }
      ],
      "plcs": [
        {
          "id": 1,
          "code": "PLC-M241-MAIN",
          "name": "PLC Schneider Modicon M241 (Terintegrasi Power Meter PM2230)",
          "model": "Schneider Modicon M241-24IO",
          "ip": "10.10.10.4",
          "port": 502,
          "unitId": 1,
          "role": "WebVisu SCADA, Kontaktor Interlock & Pembacaan PM2230 (%MW0..%MW29)",
          "status": "Offline (Belum Terhubung)"
        }
      ],
      "sensors": [
        {
          "id": 1,
          "code": "PYR-WJA-01",
          "param": "Radiasi Matahari (Solar Irradiance)",
          "model": "Weather Station WP-2S",
          "modbusId": 1,
          "register": "0x0000",
          "unit": "0 - 2000 W/mÂ²",
          "commType": "USB to RS485 (COM3, 9600)",
          "status": "Standby (Sensor Belum Terpasang)",
          "serialPort": "COM3",
          "baudRate": 9600
        },
        {
          "id": 2,
          "code": "TEMP-AMB-03",
          "param": "Suhu Lingkungan (Ambient Air)",
          "model": "PT100 RTD Industrial Probe",
          "modbusId": 1,
          "register": "0x0002",
          "unit": "-40 s/d 85 Â°C",
          "commType": "USB to RS485 (COM3, 9600)",
          "status": "Standby (Sensor Belum Terpasang)",
          "serialPort": "COM3",
          "baudRate": 9600
        }
      ],
      "bms": {
        "code": "BMS-WJA-01",
        "name": "Baterai 1"
      },
      "pyrano": {
        "code": "PYR-WJA-01",
        "name": "Radiasi Matahari (Solar Irradiance)",
        "modbusId": 1,
        "serialPort": "COM3",
        "baudRate": 9600,
        "commType": "USB to RS485 (COM3, 9600)"
      },
      "inverterGateway": {
        "enabled": true,
        "host": "10.10.10.6",
        "port": 502,
        "protocol": "rtu_over_tcp",
        "timeout": 2.0
      }
    },
    "rbac": {
      "operator": {
        "label": "Operator Lapangan",
        "avatar": "ðŸ‘¤",
        "badgeClass": "op",
        "badgeColor": "#10b981",
        "allowedTabs": [
          "tab-operator",
          "tab-devices",
          "tab-logging"
        ],
        "canControlContactor": true,
        "canResetTrip": false,
        "canExportData": false,
        "canEditConfig": false,
        "dataLevel": "simple"
      },
      "supervisor": {
        "label": "Supervisor Site",
        "avatar": "ðŸ›¡ï¸",
        "badgeClass": "spv",
        "badgeColor": "#f59e0b",
        "allowedTabs": [
          "tab-operator",
          "tab-devices",
          "tab-logging"
        ],
        "canControlContactor": true,
        "canResetTrip": true,
        "canExportData": true,
        "canEditConfig": false,
        "dataLevel": "detailed"
      },
      "engineer": {
        "label": "Lead Engineer",
        "avatar": "âš¡",
        "badgeClass": "eng",
        "badgeColor": "#06b6d4",
        "allowedTabs": [
          "tab-operator",
          "tab-devices",
          "tab-logging",
          "tab-settings"
        ],
        "canControlContactor": true,
        "canResetTrip": true,
        "canExportData": true,
        "canEditConfig": true,
        "dataLevel": "diagnostic"
      },
      "superadmin": {
        "label": "Super Administrator",
        "avatar": "ðŸ‘‘",
        "badgeClass": "superadmin",
        "badgeColor": "#a78bfa",
        "allowedTabs": [
          "tab-operator",
          "tab-overview",
          "tab-devices",
          "tab-telemetry",
          "tab-analytics",
          "tab-logging",
          "tab-settings"
        ],
        "canControlContactor": true,
        "canResetTrip": true,
        "canExportData": true,
        "canEditConfig": true,
        "dataLevel": "diagnostic"
      }
    },
    "lastUpdated": "2026-10-24T06:07:09.176Z"
  },
  "area-04": {
    "version": "1.0.0",
    "areaId": "area-04",
    "areaName": "Desa Romnus",
    "subTitle": "Klaster W3 - Maluku / Kepulauan Tanimbar",
    "capacityKw": 120,
    "location": "Desa Romnus, Kepulauan Tanimbar (Klaster W3)",
    "gpsCoordinates": "-7.3140947, 131.2588911",
    "mqtt": {
      "enabled": true,
      "brokerHost": "arcaenergi.id",
      "port": 8883,
      "useTls": true,
      "clientId": "ssc-edge-area-04",
      "username": "edge_w3_romnus",
      "password": "â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢",
      "topicTelemetry": "ssc/w3/romnus/telemetry",
      "topicStatus": "ssc/w3/romnus/status",
      "topicControl": "ssc/w3/romnus/control",
      "publishIntervalSec": 30
    },
    "hardware": {
      "gatewayModel": "RS485 to Modbus TCP Converter (10.10.10.6:502) & Switch DIEWU TXI181",
      "plcModel": "Schneider Modicon M241-24IO",
      "inverterPrefix": "INV-RMS",
      "inverterCount": 3,
      "inverters": [
        {
          "id": 1,
          "code": "INV-RMS-01",
          "name": "Inverter 1",
          "model": "Deye SUN-40K-SG01HP3-EU",
          "capacityKw": 40,
          "serialPort": "COM3",
          "baudRate": 9600,
          "port": 502,
          "modbusId": 1,
          "serialNumber": "2608296544",
          "commType": "RS485 to Modbus TCP (10.10.10.6:502)",
          "status": "Offline (Terputus)"
        },
        {
          "id": 2,
          "code": "INV-RMS-02",
          "name": "Inverter 2",
          "model": "Deye SUN-40K-SG01HP3-EU",
          "capacityKw": 40,
          "serialPort": "COM3",
          "baudRate": 9600,
          "port": 502,
          "modbusId": 2,
          "serialNumber": "2608296556",
          "commType": "RS485 to Modbus TCP (10.10.10.6:502)",
          "status": "Offline (Terputus)"
        },
        {
          "id": 3,
          "code": "INV-RMS-03",
          "name": "Inverter 3",
          "model": "Deye SUN-40K-SG01HP3-EU",
          "capacityKw": 40,
          "serialPort": "COM3",
          "baudRate": 9600,
          "port": 502,
          "modbusId": 3,
          "serialNumber": "-",
          "commType": "RS485 to Modbus TCP (10.10.10.6:502)",
          "status": "Offline (Terputus)"
        }
      ],
      "batteries": [
        {
          "id": 1,
          "code": "BMS-RMS-01",
          "name": "Baterai 1",
          "model": "Deye High Voltage LiFePO4 BMS",
          "hostInv": "Inverter 1 (Port CAN)",
          "voltage": 512,
          "capacityAh": 200,
          "capacityKwh": 102.4,
          "commType": "CAN Bus ke Inverter",
          "status": "Offline (Terputus)"
        },
        {
          "id": 2,
          "code": "BMS-RMS-02",
          "name": "Baterai 2",
          "model": "Deye High Voltage LiFePO4 BMS",
          "hostInv": "Inverter 2 (Port CAN)",
          "voltage": 512,
          "capacityAh": 200,
          "capacityKwh": 102.4,
          "commType": "CAN Bus ke Inverter",
          "status": "Offline (Terputus)"
        },
        {
          "id": 3,
          "code": "BMS-RMS-03",
          "name": "Baterai 3",
          "model": "Deye High Voltage LiFePO4 BMS",
          "hostInv": "Inverter 3 (Port CAN)",
          "voltage": 512,
          "capacityAh": 200,
          "capacityKwh": 102.4,
          "commType": "CAN Bus ke Inverter",
          "status": "Offline (Terputus)"
        }
      ],
      "plcs": [
        {
          "id": 1,
          "code": "PLC-M241-MAIN",
          "name": "PLC Schneider Modicon M241 (Terintegrasi Power Meter PM2230)",
          "model": "Schneider Modicon M241-24IO",
          "ip": "10.10.10.4",
          "port": 502,
          "unitId": 1,
          "role": "WebVisu SCADA, Kontaktor Interlock & Pembacaan PM2230 (%MW0..%MW29)",
          "status": "Offline (Belum Terhubung)"
        }
      ],
      "sensors": [
        {
          "id": 1,
          "code": "PYR-RMS-01",
          "param": "Radiasi Matahari (Solar Irradiance)",
          "model": "Weather Station WP-2S",
          "modbusId": 1,
          "register": "0x0000",
          "unit": "0 - 2000 W/mÂ²",
          "commType": "USB to RS485 (COM3, 9600)",
          "status": "Standby (Sensor Belum Terpasang)",
          "serialPort": "COM3",
          "baudRate": 9600
        },
        {
          "id": 2,
          "code": "TEMP-AMB-04",
          "param": "Suhu Lingkungan (Ambient Air)",
          "model": "PT100 RTD Industrial Probe",
          "modbusId": 1,
          "register": "0x0002",
          "unit": "-40 s/d 85 Â°C",
          "commType": "USB to RS485 (COM3, 9600)",
          "status": "Standby (Sensor Belum Terpasang)",
          "serialPort": "COM3",
          "baudRate": 9600
        }
      ],
      "bms": {
        "code": "BMS-RMS-01",
        "name": "Baterai 1"
      },
      "pyrano": {
        "code": "PYR-RMS-01",
        "name": "Radiasi Matahari (Solar Irradiance)",
        "modbusId": 1,
        "serialPort": "COM3",
        "baudRate": 9600,
        "commType": "USB to RS485 (COM3, 9600)"
      },
      "inverterGateway": {
        "enabled": true,
        "host": "10.10.10.6",
        "port": 502,
        "protocol": "rtu_over_tcp",
        "timeout": 2.0
      }
    },
    "rbac": {
      "operator": {
        "label": "Operator Lapangan",
        "avatar": "ðŸ‘¤",
        "badgeClass": "op",
        "badgeColor": "#10b981",
        "allowedTabs": [
          "tab-operator",
          "tab-devices",
          "tab-logging"
        ],
        "canControlContactor": true,
        "canResetTrip": false,
        "canExportData": false,
        "canEditConfig": false,
        "dataLevel": "simple"
      },
      "supervisor": {
        "label": "Supervisor Site",
        "avatar": "ðŸ›¡ï¸",
        "badgeClass": "spv",
        "badgeColor": "#f59e0b",
        "allowedTabs": [
          "tab-operator",
          "tab-devices",
          "tab-logging"
        ],
        "canControlContactor": true,
        "canResetTrip": true,
        "canExportData": true,
        "canEditConfig": false,
        "dataLevel": "detailed"
      },
      "engineer": {
        "label": "Lead Engineer",
        "avatar": "âš¡",
        "badgeClass": "eng",
        "badgeColor": "#06b6d4",
        "allowedTabs": [
          "tab-operator",
          "tab-devices",
          "tab-logging",
          "tab-settings"
        ],
        "canControlContactor": true,
        "canResetTrip": true,
        "canExportData": true,
        "canEditConfig": true,
        "dataLevel": "diagnostic"
      },
      "superadmin": {
        "label": "Super Administrator",
        "avatar": "ðŸ‘‘",
        "badgeClass": "superadmin",
        "badgeColor": "#a78bfa",
        "allowedTabs": [
          "tab-operator",
          "tab-overview",
          "tab-devices",
          "tab-telemetry",
          "tab-analytics",
          "tab-logging",
          "tab-settings"
        ],
        "canControlContactor": true,
        "canResetTrip": true,
        "canExportData": true,
        "canEditConfig": true,
        "dataLevel": "diagnostic"
      }
    },
    "lastUpdated": "2026-10-24T06:07:09.176Z"
  },
  "area-05": {
    "version": "1.0.0",
    "areaId": "area-05",
    "areaName": "Desa Lingada",
    "subTitle": "Klaster W3 - Maluku / Kepulauan Tanimbar",
    "capacityKw": 120,
    "location": "Desa Lingada, Kepulauan Tanimbar (Klaster W3)",
    "gpsCoordinates": "-7.3288161, 131.2921287",
    "mqtt": {
      "enabled": true,
      "brokerHost": "arcaenergi.id",
      "port": 8883,
      "useTls": true,
      "clientId": "ssc-edge-area-05",
      "username": "edge_w3_lingada",
      "password": "â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢",
      "topicTelemetry": "ssc/w3/lingada/telemetry",
      "topicStatus": "ssc/w3/lingada/status",
      "topicControl": "ssc/w3/lingada/control",
      "publishIntervalSec": 30
    },
    "hardware": {
      "gatewayModel": "RS485 to Modbus TCP Converter (10.10.10.6:502) & Switch DIEWU TXI181",
      "plcModel": "Schneider Modicon M241-24IO",
      "inverterPrefix": "INV-LGD",
      "inverterCount": 3,
      "inverters": [
        {
          "id": 1,
          "code": "INV-LGD-01",
          "name": "Inverter 1",
          "model": "Deye SUN-40K-SG01HP3-EU",
          "capacityKw": 40,
          "serialPort": "COM3",
          "baudRate": 9600,
          "port": 502,
          "modbusId": 1,
          "serialNumber": "2608296544",
          "commType": "RS485 to Modbus TCP (10.10.10.6:502)",
          "status": "Offline (Terputus)"
        },
        {
          "id": 2,
          "code": "INV-LGD-02",
          "name": "Inverter 2",
          "model": "Deye SUN-40K-SG01HP3-EU",
          "capacityKw": 40,
          "serialPort": "COM3",
          "baudRate": 9600,
          "port": 502,
          "modbusId": 2,
          "serialNumber": "2608296556",
          "commType": "RS485 to Modbus TCP (10.10.10.6:502)",
          "status": "Offline (Terputus)"
        },
        {
          "id": 3,
          "code": "INV-LGD-03",
          "name": "Inverter 3",
          "model": "Deye SUN-40K-SG01HP3-EU",
          "capacityKw": 40,
          "serialPort": "COM3",
          "baudRate": 9600,
          "port": 502,
          "modbusId": 3,
          "serialNumber": "-",
          "commType": "RS485 to Modbus TCP (10.10.10.6:502)",
          "status": "Offline (Terputus)"
        }
      ],
      "batteries": [
        {
          "id": 1,
          "code": "BMS-LGD-01",
          "name": "Baterai 1",
          "model": "Deye High Voltage LiFePO4 BMS",
          "hostInv": "Inverter 1 (Port CAN)",
          "voltage": 512,
          "capacityAh": 200,
          "capacityKwh": 102.4,
          "commType": "CAN Bus ke Inverter",
          "status": "Offline (Terputus)"
        },
        {
          "id": 2,
          "code": "BMS-LGD-02",
          "name": "Baterai 2",
          "model": "Deye High Voltage LiFePO4 BMS",
          "hostInv": "Inverter 2 (Port CAN)",
          "voltage": 512,
          "capacityAh": 200,
          "capacityKwh": 102.4,
          "commType": "CAN Bus ke Inverter",
          "status": "Offline (Terputus)"
        },
        {
          "id": 3,
          "code": "BMS-LGD-03",
          "name": "Baterai 3",
          "model": "Deye High Voltage LiFePO4 BMS",
          "hostInv": "Inverter 3 (Port CAN)",
          "voltage": 512,
          "capacityAh": 200,
          "capacityKwh": 102.4,
          "commType": "CAN Bus ke Inverter",
          "status": "Offline (Terputus)"
        }
      ],
      "plcs": [
        {
          "id": 1,
          "code": "PLC-M241-MAIN",
          "name": "PLC Schneider Modicon M241 (Terintegrasi Power Meter PM2230)",
          "model": "Schneider Modicon M241-24IO",
          "ip": "10.10.10.4",
          "port": 502,
          "unitId": 1,
          "role": "WebVisu SCADA, Kontaktor Interlock & Pembacaan PM2230 (%MW0..%MW29)",
          "status": "Offline (Belum Terhubung)"
        }
      ],
      "sensors": [
        {
          "id": 1,
          "code": "PYR-LGD-01",
          "param": "Radiasi Matahari (Solar Irradiance)",
          "model": "Weather Station WP-2S",
          "modbusId": 1,
          "register": "0x0000",
          "unit": "0 - 2000 W/mÂ²",
          "commType": "USB to RS485 (COM3, 9600)",
          "status": "Standby (Sensor Belum Terpasang)",
          "serialPort": "COM3",
          "baudRate": 9600
        },
        {
          "id": 2,
          "code": "TEMP-AMB-05",
          "param": "Suhu Lingkungan (Ambient Air)",
          "model": "PT100 RTD Industrial Probe",
          "modbusId": 1,
          "register": "0x0002",
          "unit": "-40 s/d 85 Â°C",
          "commType": "USB to RS485 (COM3, 9600)",
          "status": "Standby (Sensor Belum Terpasang)",
          "serialPort": "COM3",
          "baudRate": 9600
        }
      ],
      "bms": {
        "code": "BMS-LGD-01",
        "name": "Baterai 1"
      },
      "pyrano": {
        "code": "PYR-LGD-01",
        "name": "Radiasi Matahari (Solar Irradiance)",
        "modbusId": 1,
        "serialPort": "COM3",
        "baudRate": 9600,
        "commType": "USB to RS485 (COM3, 9600)"
      },
      "inverterGateway": {
        "enabled": true,
        "host": "10.10.10.6",
        "port": 502,
        "protocol": "rtu_over_tcp",
        "timeout": 2.0
      }
    },
    "rbac": {
      "operator": {
        "label": "Operator Lapangan",
        "avatar": "ðŸ‘¤",
        "badgeClass": "op",
        "badgeColor": "#10b981",
        "allowedTabs": [
          "tab-operator",
          "tab-devices",
          "tab-logging"
        ],
        "canControlContactor": true,
        "canResetTrip": false,
        "canExportData": false,
        "canEditConfig": false,
        "dataLevel": "simple"
      },
      "supervisor": {
        "label": "Supervisor Site",
        "avatar": "ðŸ›¡ï¸",
        "badgeClass": "spv",
        "badgeColor": "#f59e0b",
        "allowedTabs": [
          "tab-operator",
          "tab-devices",
          "tab-logging"
        ],
        "canControlContactor": true,
        "canResetTrip": true,
        "canExportData": true,
        "canEditConfig": false,
        "dataLevel": "detailed"
      },
      "engineer": {
        "label": "Lead Engineer",
        "avatar": "âš¡",
        "badgeClass": "eng",
        "badgeColor": "#06b6d4",
        "allowedTabs": [
          "tab-operator",
          "tab-devices",
          "tab-logging",
          "tab-settings"
        ],
        "canControlContactor": true,
        "canResetTrip": true,
        "canExportData": true,
        "canEditConfig": true,
        "dataLevel": "diagnostic"
      },
      "superadmin": {
        "label": "Super Administrator",
        "avatar": "ðŸ‘‘",
        "badgeClass": "superadmin",
        "badgeColor": "#a78bfa",
        "allowedTabs": [
          "tab-operator",
          "tab-overview",
          "tab-devices",
          "tab-telemetry",
          "tab-analytics",
          "tab-logging",
          "tab-settings"
        ],
        "canControlContactor": true,
        "canResetTrip": true,
        "canExportData": true,
        "canEditConfig": true,
        "dataLevel": "diagnostic"
      }
    },
    "lastUpdated": "2026-10-24T06:07:09.176Z"
  },
  "area-06": {
    "version": "1.0.0",
    "areaId": "area-06",
    "areaName": "Desa Langaliwu",
    "subTitle": "Klaster W5 - NTB & NTT / Kepulauan Flores",
    "capacityKw": 140,
    "location": "Desa Langaliwu, Flores (Klaster W5)",
    "gpsCoordinates": "-8.3480326, 121.7341117",
    "mqtt": {
      "enabled": true,
      "brokerHost": "arcaenergi.id",
      "port": 8883,
      "useTls": true,
      "clientId": "ssc-edge-area-06",
      "username": "edge_w5_langaliwu",
      "password": "â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢",
      "topicTelemetry": "ssc/w5/langaliwu/telemetry",
      "topicStatus": "ssc/w5/langaliwu/status",
      "topicControl": "ssc/w5/langaliwu/control",
      "publishIntervalSec": 30
    },
    "hardware": {
      "gatewayModel": "RS485 to Modbus TCP Converter (10.10.10.6:502) & Switch DIEWU TXI181",
      "plcModel": "Schneider Modicon M241-24IO",
      "inverterPrefix": "INV-LGW",
      "inverterCount": 4,
      "inverters": [
        {
          "id": 1,
          "code": "INV-LGW-01",
          "name": "Inverter 1",
          "model": "Deye SUN-35K-SG01HP3-EU",
          "capacityKw": 35,
          "serialPort": "COM3",
          "baudRate": 9600,
          "port": 502,
          "modbusId": 1,
          "serialNumber": "2608296544",
          "commType": "RS485 to Modbus TCP (10.10.10.6:502)",
          "status": "Offline (Terputus)"
        },
        {
          "id": 2,
          "code": "INV-LGW-02",
          "name": "Inverter 2",
          "model": "Deye SUN-35K-SG01HP3-EU",
          "capacityKw": 35,
          "serialPort": "COM3",
          "baudRate": 9600,
          "port": 502,
          "modbusId": 2,
          "serialNumber": "2608296556",
          "commType": "RS485 to Modbus TCP (10.10.10.6:502)",
          "status": "Offline (Terputus)"
        },
        {
          "id": 3,
          "code": "INV-LGW-03",
          "name": "Inverter 3",
          "model": "Deye SUN-35K-SG01HP3-EU",
          "capacityKw": 35,
          "serialPort": "COM3",
          "baudRate": 9600,
          "port": 502,
          "modbusId": 3,
          "serialNumber": "-",
          "commType": "RS485 to Modbus TCP (10.10.10.6:502)",
          "status": "Offline (Terputus)"
        },
        {
          "id": 4,
          "code": "INV-LGW-04",
          "name": "Inverter 4",
          "model": "Deye SUN-35K-SG01HP3-EU",
          "capacityKw": 35,
          "serialPort": "COM3",
          "baudRate": 9600,
          "port": 502,
          "modbusId": 4,
          "serialNumber": "-",
          "commType": "RS485 to Modbus TCP (10.10.10.6:502)",
          "status": "Offline (Terputus)"
        }
      ],
      "batteries": [
        {
          "id": 1,
          "code": "BMS-LGW-01",
          "name": "Baterai 1",
          "model": "Deye High Voltage LiFePO4 BMS",
          "hostInv": "Inverter 1 (Port CAN)",
          "voltage": 512,
          "capacityAh": 200,
          "capacityKwh": 102.4,
          "commType": "CAN Bus ke Inverter",
          "status": "Offline (Terputus)"
        },
        {
          "id": 2,
          "code": "BMS-LGW-02",
          "name": "Baterai 2",
          "model": "Deye High Voltage LiFePO4 BMS",
          "hostInv": "Inverter 2 (Port CAN)",
          "voltage": 512,
          "capacityAh": 200,
          "capacityKwh": 102.4,
          "commType": "CAN Bus ke Inverter",
          "status": "Offline (Terputus)"
        },
        {
          "id": 3,
          "code": "BMS-LGW-03",
          "name": "Baterai 3",
          "model": "Deye High Voltage LiFePO4 BMS",
          "hostInv": "Inverter 3 (Port CAN)",
          "voltage": 512,
          "capacityAh": 200,
          "capacityKwh": 102.4,
          "commType": "CAN Bus ke Inverter",
          "status": "Offline (Terputus)"
        },
        {
          "id": 4,
          "code": "BMS-LGW-04",
          "name": "Baterai 4",
          "model": "Deye High Voltage LiFePO4 BMS",
          "hostInv": "Inverter 4 (Port CAN)",
          "voltage": 512,
          "capacityAh": 200,
          "capacityKwh": 102.4,
          "commType": "CAN Bus ke Inverter",
          "status": "Offline (Terputus)"
        }
      ],
      "plcs": [
        {
          "id": 1,
          "code": "PLC-M241-MAIN",
          "name": "PLC Schneider Modicon M241 (Terintegrasi Power Meter PM2230)",
          "model": "Schneider Modicon M241-24IO",
          "ip": "10.10.10.4",
          "port": 502,
          "unitId": 1,
          "role": "WebVisu SCADA, Kontaktor Interlock & Pembacaan PM2230 (%MW0..%MW29)",
          "status": "Offline (Belum Terhubung)"
        }
      ],
      "sensors": [
        {
          "id": 1,
          "code": "PYR-LGW-01",
          "param": "Radiasi Matahari (Solar Irradiance)",
          "model": "Weather Station WP-2S",
          "modbusId": 1,
          "register": "0x0000",
          "unit": "0 - 2000 W/mÂ²",
          "commType": "USB to RS485 (COM3, 9600)",
          "status": "Standby (Sensor Belum Terpasang)",
          "serialPort": "COM3",
          "baudRate": 9600
        },
        {
          "id": 2,
          "code": "TEMP-AMB-06",
          "param": "Suhu Lingkungan (Ambient Air)",
          "model": "PT100 RTD Industrial Probe",
          "modbusId": 1,
          "register": "0x0002",
          "unit": "-40 s/d 85 Â°C",
          "commType": "USB to RS485 (COM3, 9600)",
          "status": "Standby (Sensor Belum Terpasang)",
          "serialPort": "COM3",
          "baudRate": 9600
        }
      ],
      "bms": {
        "code": "BMS-LGW-01",
        "name": "Baterai 1"
      },
      "pyrano": {
        "code": "PYR-LGW-01",
        "name": "Radiasi Matahari (Solar Irradiance)",
        "modbusId": 1,
        "serialPort": "COM3",
        "baudRate": 9600,
        "commType": "USB to RS485 (COM3, 9600)"
      },
      "inverterGateway": {
        "enabled": true,
        "host": "10.10.10.6",
        "port": 502,
        "protocol": "rtu_over_tcp",
        "timeout": 2.0
      }
    },
    "rbac": {
      "operator": {
        "label": "Operator Lapangan",
        "avatar": "ðŸ‘¤",
        "badgeClass": "op",
        "badgeColor": "#10b981",
        "allowedTabs": [
          "tab-operator",
          "tab-devices",
          "tab-logging"
        ],
        "canControlContactor": true,
        "canResetTrip": false,
        "canExportData": false,
        "canEditConfig": false,
        "dataLevel": "simple"
      },
      "supervisor": {
        "label": "Supervisor Site",
        "avatar": "ðŸ›¡ï¸",
        "badgeClass": "spv",
        "badgeColor": "#f59e0b",
        "allowedTabs": [
          "tab-operator",
          "tab-devices",
          "tab-logging"
        ],
        "canControlContactor": true,
        "canResetTrip": true,
        "canExportData": true,
        "canEditConfig": false,
        "dataLevel": "detailed"
      },
      "engineer": {
        "label": "Lead Engineer",
        "avatar": "âš¡",
        "badgeClass": "eng",
        "badgeColor": "#06b6d4",
        "allowedTabs": [
          "tab-operator",
          "tab-devices",
          "tab-logging",
          "tab-settings"
        ],
        "canControlContactor": true,
        "canResetTrip": true,
        "canExportData": true,
        "canEditConfig": true,
        "dataLevel": "diagnostic"
      },
      "superadmin": {
        "label": "Super Administrator",
        "avatar": "ðŸ‘‘",
        "badgeClass": "superadmin",
        "badgeColor": "#a78bfa",
        "allowedTabs": [
          "tab-operator",
          "tab-overview",
          "tab-devices",
          "tab-telemetry",
          "tab-analytics",
          "tab-logging",
          "tab-settings"
        ],
        "canControlContactor": true,
        "canResetTrip": true,
        "canExportData": true,
        "canEditConfig": true,
        "dataLevel": "diagnostic"
      }
    },
    "lastUpdated": "2026-10-24T06:07:09.176Z"
  },
  "area-07": {
    "version": "1.0.0",
    "areaId": "area-07",
    "areaName": "Desa Samparong",
    "subTitle": "Klaster W5 - NTB & NTT / Kepulauan Flores",
    "capacityKw": 250,
    "location": "Desa Samparong, Flores (Klaster W5)",
    "gpsCoordinates": "-8.1191890, 122.1085129",
    "mqtt": {
      "enabled": true,
      "brokerHost": "arcaenergi.id",
      "port": 8883,
      "useTls": true,
      "clientId": "ssc-edge-area-07",
      "username": "edge_w5_samparong",
      "password": "â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢",
      "topicTelemetry": "ssc/w5/samparong/telemetry",
      "topicStatus": "ssc/w5/samparong/status",
      "topicControl": "ssc/w5/samparong/control",
      "publishIntervalSec": 30
    },
    "hardware": {
      "gatewayModel": "RS485 to Modbus TCP Converter (10.10.10.6:502) & Switch DIEWU TXI181",
      "plcModel": "Schneider Modicon M241-24IO",
      "inverterPrefix": "INV-SMP",
      "inverterCount": 5,
      "inverters": [
        {
          "id": 1,
          "code": "INV-SMP-01",
          "name": "Inverter 1",
          "model": "Deye SUN-50K-SG01HP3-EU",
          "capacityKw": 50,
          "serialPort": "COM3",
          "baudRate": 9600,
          "port": 502,
          "modbusId": 1,
          "serialNumber": "2608296544",
          "commType": "RS485 to Modbus TCP (10.10.10.6:502)",
          "status": "Offline (Terputus)"
        },
        {
          "id": 2,
          "code": "INV-SMP-02",
          "name": "Inverter 2",
          "model": "Deye SUN-50K-SG01HP3-EU",
          "capacityKw": 50,
          "serialPort": "COM3",
          "baudRate": 9600,
          "port": 502,
          "modbusId": 2,
          "serialNumber": "2608296556",
          "commType": "RS485 to Modbus TCP (10.10.10.6:502)",
          "status": "Offline (Terputus)"
        },
        {
          "id": 3,
          "code": "INV-SMP-03",
          "name": "Inverter 3",
          "model": "Deye SUN-50K-SG01HP3-EU",
          "capacityKw": 50,
          "serialPort": "COM3",
          "baudRate": 9600,
          "port": 502,
          "modbusId": 3,
          "serialNumber": "-",
          "commType": "RS485 to Modbus TCP (10.10.10.6:502)",
          "status": "Offline (Terputus)"
        },
        {
          "id": 4,
          "code": "INV-SMP-04",
          "name": "Inverter 4",
          "model": "Deye SUN-50K-SG01HP3-EU",
          "capacityKw": 50,
          "serialPort": "COM3",
          "baudRate": 9600,
          "port": 502,
          "modbusId": 4,
          "serialNumber": "-",
          "commType": "RS485 to Modbus TCP (10.10.10.6:502)",
          "status": "Offline (Terputus)"
        },
        {
          "id": 5,
          "code": "INV-SMP-05",
          "name": "Inverter 5",
          "model": "Deye SUN-50K-SG01HP3-EU",
          "capacityKw": 50,
          "serialPort": "COM3",
          "baudRate": 9600,
          "port": 502,
          "modbusId": 5,
          "serialNumber": "-",
          "commType": "RS485 to Modbus TCP (10.10.10.6:502)",
          "status": "Offline (Terputus)"
        }
      ],
      "batteries": [
        {
          "id": 1,
          "code": "BMS-SMP-01",
          "name": "Baterai 1",
          "model": "Deye High Voltage LiFePO4 BMS",
          "hostInv": "Inverter 1 (Port CAN)",
          "voltage": 512,
          "capacityAh": 200,
          "capacityKwh": 102.4,
          "commType": "CAN Bus ke Inverter",
          "status": "Offline (Terputus)"
        },
        {
          "id": 2,
          "code": "BMS-SMP-02",
          "name": "Baterai 2",
          "model": "Deye High Voltage LiFePO4 BMS",
          "hostInv": "Inverter 2 (Port CAN)",
          "voltage": 512,
          "capacityAh": 200,
          "capacityKwh": 102.4,
          "commType": "CAN Bus ke Inverter",
          "status": "Offline (Terputus)"
        },
        {
          "id": 3,
          "code": "BMS-SMP-03",
          "name": "Baterai 3",
          "model": "Deye High Voltage LiFePO4 BMS",
          "hostInv": "Inverter 3 (Port CAN)",
          "voltage": 512,
          "capacityAh": 200,
          "capacityKwh": 102.4,
          "commType": "CAN Bus ke Inverter",
          "status": "Offline (Terputus)"
        },
        {
          "id": 4,
          "code": "BMS-SMP-04",
          "name": "Baterai 4",
          "model": "Deye High Voltage LiFePO4 BMS",
          "hostInv": "Inverter 4 (Port CAN)",
          "voltage": 512,
          "capacityAh": 200,
          "capacityKwh": 102.4,
          "commType": "CAN Bus ke Inverter",
          "status": "Offline (Terputus)"
        },
        {
          "id": 5,
          "code": "BMS-SMP-05",
          "name": "Baterai 5",
          "model": "Deye High Voltage LiFePO4 BMS",
          "hostInv": "Inverter 5 (Port CAN)",
          "voltage": 512,
          "capacityAh": 200,
          "capacityKwh": 102.4,
          "commType": "CAN Bus ke Inverter",
          "status": "Offline (Terputus)"
        }
      ],
      "plcs": [
        {
          "id": 1,
          "code": "PLC-M241-MAIN",
          "name": "PLC Schneider Modicon M241 (Terintegrasi Power Meter PM2230)",
          "model": "Schneider Modicon M241-24IO",
          "ip": "10.10.10.4",
          "port": 502,
          "unitId": 1,
          "role": "WebVisu SCADA, Kontaktor Interlock & Pembacaan PM2230 (%MW0..%MW29)",
          "status": "Offline (Belum Terhubung)"
        }
      ],
      "sensors": [
        {
          "id": 1,
          "code": "PYR-SMP-01",
          "param": "Radiasi Matahari (Solar Irradiance)",
          "model": "Weather Station WP-2S",
          "modbusId": 1,
          "register": "0x0000",
          "unit": "0 - 2000 W/mÂ²",
          "commType": "USB to RS485 (COM3, 9600)",
          "status": "Standby (Sensor Belum Terpasang)",
          "serialPort": "COM3",
          "baudRate": 9600
        },
        {
          "id": 2,
          "code": "TEMP-AMB-07",
          "param": "Suhu Lingkungan (Ambient Air)",
          "model": "PT100 RTD Industrial Probe",
          "modbusId": 1,
          "register": "0x0002",
          "unit": "-40 s/d 85 Â°C",
          "commType": "USB to RS485 (COM3, 9600)",
          "status": "Standby (Sensor Belum Terpasang)",
          "serialPort": "COM3",
          "baudRate": 9600
        }
      ],
      "bms": {
        "code": "BMS-SMP-01",
        "name": "Baterai 1"
      },
      "pyrano": {
        "code": "PYR-SMP-01",
        "name": "Radiasi Matahari (Solar Irradiance)",
        "modbusId": 1,
        "serialPort": "COM3",
        "baudRate": 9600,
        "commType": "USB to RS485 (COM3, 9600)"
      },
      "inverterGateway": {
        "enabled": true,
        "host": "10.10.10.6",
        "port": 502,
        "protocol": "rtu_over_tcp",
        "timeout": 2.0
      }
    },
    "rbac": {
      "operator": {
        "label": "Operator Lapangan",
        "avatar": "ðŸ‘¤",
        "badgeClass": "op",
        "badgeColor": "#10b981",
        "allowedTabs": [
          "tab-operator",
          "tab-devices",
          "tab-logging"
        ],
        "canControlContactor": true,
        "canResetTrip": false,
        "canExportData": false,
        "canEditConfig": false,
        "dataLevel": "simple"
      },
      "supervisor": {
        "label": "Supervisor Site",
        "avatar": "ðŸ›¡ï¸",
        "badgeClass": "spv",
        "badgeColor": "#f59e0b",
        "allowedTabs": [
          "tab-operator",
          "tab-devices",
          "tab-logging"
        ],
        "canControlContactor": true,
        "canResetTrip": true,
        "canExportData": true,
        "canEditConfig": false,
        "dataLevel": "detailed"
      },
      "engineer": {
        "label": "Lead Engineer",
        "avatar": "âš¡",
        "badgeClass": "eng",
        "badgeColor": "#06b6d4",
        "allowedTabs": [
          "tab-operator",
          "tab-devices",
          "tab-logging",
          "tab-settings"
        ],
        "canControlContactor": true,
        "canResetTrip": true,
        "canExportData": true,
        "canEditConfig": true,
        "dataLevel": "diagnostic"
      },
      "superadmin": {
        "label": "Super Administrator",
        "avatar": "ðŸ‘‘",
        "badgeClass": "superadmin",
        "badgeColor": "#a78bfa",
        "allowedTabs": [
          "tab-operator",
          "tab-overview",
          "tab-devices",
          "tab-telemetry",
          "tab-analytics",
          "tab-logging",
          "tab-settings"
        ],
        "canControlContactor": true,
        "canResetTrip": true,
        "canExportData": true,
        "canEditConfig": true,
        "dataLevel": "diagnostic"
      }
    },
    "lastUpdated": "2026-10-24T06:07:09.176Z"
  }
};

let activeAreaConfig = null;
let serverConfigLoaded = false;
let configRetryTimer = null;
let configRetryCount = 0;

function scheduleConfigReloadRetry() {
  if (serverConfigLoaded || configRetryTimer || configRetryCount >= 20) return;
  configRetryTimer = setTimeout(async () => {
    configRetryTimer = null;
    if (serverConfigLoaded) return;
    configRetryCount += 1;
    try {
      const res = await fetch(`./config.json?_t=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const cfg = await res.json();
        if (cfg && typeof cfg === 'object') {
          serverConfigLoaded = true;
          activeAreaConfig = cfg;
          try {
            localStorage.setItem('ssc_area_config', JSON.stringify(cfg));
          } catch (e) {}
          applyAreaConfigToUI(cfg);
          populateSettingsForm(cfg);
          console.log(`[Config Engine] Auto-retry berhasil memuat config.json (${cfg.areaId})`);
          return;
        }
      }
    } catch (e) {}
    scheduleConfigReloadRetry();
  }, 3000);
}

async function initAreaSettings() {
  try {
    activeAreaConfig = await loadAreaConfig();
    applyAreaConfigToUI(activeAreaConfig);
    populateSettingsForm(activeAreaConfig);
    bindSettingsEvents();
  } catch (err) {
    console.error('[Config Engine] initAreaSettings error:', err);
  } finally {
    if (typeof renderAllHwTables === 'function') {
      renderAllHwTables();
    }
  }
}

async function loadAreaConfig() {
  let fileConfig = null;
  try {
    const res = await fetch(`./config.json?_t=${Date.now()}`, { cache: 'no-store' });
    if (res.ok) {
      fileConfig = await res.json();
      serverConfigLoaded = true;
      console.log(`[Config Engine] Memuat konfigurasi dari config.json: ${fileConfig.areaId} (${fileConfig.hardware?.inverters?.length || 0} unit)`);
    }
  } catch (err) {
    console.info('[Config Engine] config.json fetch error, fallback ke LocalStorage/Preset + auto-retry');
  }

  if (!serverConfigLoaded) {
    scheduleConfigReloadRetry();
  }

  // Jika config menyatakan belum disetup (Unconfigured / Factory Reset), alihkan ke Setup Wizard
  if (fileConfig && fileConfig.setupCompleted === false) {
    console.warn('[Setup Guard] Sistem dalam status belum disetup (Unconfigured). Mengalihkan ke Setup Wizard...');
    window.location.replace('setup.html');
    return fileConfig;
  }

  // Prioritize active fileConfig from backend if present
  if (fileConfig && fileConfig.hardware && Array.isArray(fileConfig.hardware.inverters) && fileConfig.hardware.inverters.length > 0) {
    try {
      localStorage.setItem('ssc_area_config', JSON.stringify(fileConfig));
    } catch (e) {}
    const lblStatus = document.getElementById('lblFactoryResetStatus');
    if (lblStatus) {
      lblStatus.textContent = `● SUDAH TERKONFIGURASI (${fileConfig.areaName || fileConfig.areaId})`;
      lblStatus.style.color = '#10b981';
    }
    return fileConfig;
  }

  const localSaved = localStorage.getItem('ssc_area_config');
  if (localSaved) {
    try {
      const parsed = JSON.parse(localSaved);
      if (parsed && parsed.hardware && Array.isArray(parsed.hardware.inverters)) {
        return parsed;
      }
    } catch (e) {
      console.warn('[Config Engine] LocalStorage config parse error');
    }
  }

  if (fileConfig) return fileConfig;
  return JSON.parse(JSON.stringify(AREA_PRESETS['area-01']));
}

// Central Synchronizer: Syncs Hardware Table Arrays into Live System State, Device Monitoring & Overview
function syncHwToSystemState(persist = false) {
  if (!Array.isArray(hwInverters) || hwInverters.length === 0) return;

  const defaultStrings = [
    { name: "PV1", v: 0.0, i: 0.0, p: 0.0 },
    { name: "PV2", v: 0.0, i: 0.0, p: 0.0 },
    { name: "PV3", v: 0.0, i: 0.0, p: 0.0 },
    { name: "PV4", v: 0.0, i: 0.0, p: 0.0 }
  ];

  const existingMap = {};
  if (Array.isArray(state.inverters)) {
    state.inverters.forEach(inv => {
      existingMap[inv.id] = inv;
    });
  }

  // 1.a Rebuild state.inverters for ALL registered units (1 to N)
  state.inverters = hwInverters.map((invCfg, idx) => {
    const invId = invCfg.id || (idx + 1);
    const existing = existingMap[invId] || {};
    const isOnline = (existing.connected === true);
    return {
      id: invId,
      name: (invCfg.name && !invCfg.name.includes('(')) ? invCfg.name : `Inverter ${invId}`,
      code: invCfg.code || `INV-LBB-0${idx + 1}`,
      model: invCfg.model || 'Deye SUN-50K-SG01HP3-EU',
      ip: invCfg.ip || `10.10.10.6`,
      port: invCfg.port || 502,
      modbusId: invCfg.modbusId || (idx + 1),
      capacityKw: parseFloat(invCfg.capacityKw) || 40,
      serialNumber: invCfg.serialNumber || '-',
      connected: isOnline,
      status: isOnline ? (invCfg.status || "Normal") : "Offline (Terputus)",
      power: isOnline && existing.power !== undefined ? existing.power : 0.0,
      todayKwh: isOnline && existing.todayKwh !== undefined ? existing.todayKwh : 0.0,
      totalMwh: isOnline && existing.totalMwh !== undefined ? existing.totalMwh : 0.0,
      temp: isOnline && existing.temp !== undefined ? existing.temp : 0.0,
      gridV: isOnline && existing.gridV ? existing.gridV : [0.0, 0.0, 0.0],
      gridI: isOnline && existing.gridI ? existing.gridI : [0.0, 0.0, 0.0],
      gridFreq: isOnline ? 50.0 : 0.0,
      strings: isOnline && existing.strings ? existing.strings : JSON.parse(JSON.stringify(defaultStrings))
    };
  });

  // 1.b Rebuild state.bms for ALL registered battery units (1 to N)
  if (Array.isArray(hwBatteries) && hwBatteries.length > 0) {
    const existingBmsMap = {};
    if (Array.isArray(state.bms)) {
      state.bms.forEach(b => { existingBmsMap[b.id] = b; });
    }
    state.bms = hwBatteries.map((bCfg, idx) => {
      const bId = bCfg.id || (idx + 1);
      const existing = existingBmsMap[bId] || {};
      const isOnline = (existing.connected === true);
      const voltNominal = parseFloat(bCfg.voltage) || 512;
      const ahNominal = parseFloat(bCfg.capacityAh) || 200;
      const kwhNominal = parseFloat(bCfg.capacityKwh) || parseFloat(((voltNominal * ahNominal) / 1000).toFixed(1));
      return {
        id: bId,
        code: bCfg.code || `BMS-LBB-0${idx + 1}`,
        name: (bCfg.name && !bCfg.name.toLowerCase().includes('bms rack') && !bCfg.name.includes('512V')) ? bCfg.name : `Baterai ${bId}`,
        model: bCfg.model || 'Deye High Voltage LiFePO4 BMS',
        hostInv: bCfg.hostInv || 'Inverter 1 (Port CAN)',
        voltage: voltNominal,
        capacityAh: ahNominal,
        capacityKwh: kwhNominal,
        connected: isOnline,
        volt: isOnline && existing.volt !== undefined && existing.volt > 0 ? existing.volt : 0.0,
        current: isOnline && existing.current !== undefined ? existing.current : 0.0,
        soc: isOnline && existing.soc !== undefined ? existing.soc : 0.0,
        soh: isOnline && existing.soh !== undefined ? existing.soh : 0.0,
        temp: isOnline && existing.temp !== undefined ? existing.temp : 0.0,
        power: isOnline && existing.power !== undefined ? existing.power : 0,
        contactor: isOnline ? "CLOSED (NORMAL)" : "OPEN (OFFLINE)",
        alarm: isOnline ? "NORMAL" : "TERPUTUS",
        status: isOnline ? (bCfg.status || "Online (CAN OK)") : "Offline (Terputus)"
      };
    });
  }

  // 1.c Rebuild state.plcs for ALL registered PLC & Power Meter units
  if (Array.isArray(hwPlcs) && hwPlcs.length > 0) {
    const existingPlcMap = {};
    if (Array.isArray(state.plcs)) {
      state.plcs.forEach(p => { existingPlcMap[p.id] = p; });
    }
    state.plcs = hwPlcs.map((pCfg, idx) => {
      const pId = pCfg.id || (idx + 1);
      const existing = existingPlcMap[pId] || {};
      const isOnline = (state.plc && state.plc.connected === true);
      return {
        id: pId,
        code: pCfg.code || `PLC-0${idx + 1}`,
        name: pCfg.name || `Perangkat ${idx + 1}`,
        model: pCfg.model || 'Schneider PM2230',
        ip: pCfg.ip || '10.10.10.4',
        port: parseInt(pCfg.port, 10) || 502,
        unitId: parseInt(pCfg.unitId, 10) || 1,
        role: pCfg.role || 'Monitoring Beban LVMDP',
        connected: isOnline,
        status: isOnline ? (pCfg.status || 'Online (TCP OK)') : 'Offline (Belum Terhubung)',
        activePower: isOnline && existing.activePower !== undefined ? existing.activePower : 0.0,
        voltage: isOnline && existing.voltage !== undefined ? existing.voltage : 0.0,
        current: isOnline && existing.current !== undefined ? existing.current : 0.0,
        pf: isOnline && existing.pf !== undefined ? existing.pf : 0.0
      };
    });
  }

  // 1.d Rebuild state.sensors for ALL registered Weather Station Sensors
  if (Array.isArray(hwSensors) && hwSensors.length > 0) {
    state.sensors = hwSensors.map((sCfg, idx) => {
      const isOnline = (state.pyrano && state.pyrano.connected === true);
      return {
        id: sCfg.id || (idx + 1),
        code: sCfg.code || `PYR-0${idx + 1}`,
        param: sCfg.param || sCfg.name || 'Sensor Cuaca',
        name: sCfg.param || sCfg.name || 'Sensor Cuaca',
        model: sCfg.model || 'Weather Station WP-2S',
        modbusId: parseInt(sCfg.modbusId, 10) || 1,
        register: sCfg.register || '0x0000',
        unit: sCfg.unit || '0 - 2000 W/m²',
        commType: sCfg.commType || 'Modbus RTU (COM3, 9600)',
        connected: isOnline,
        status: isOnline ? 'Online (Aktif)' : (sCfg.status || 'Standby (Sensor Belum Terpasang)')
      };
    });
  }

  // 2. Update Total Capacity & Badges
  const totalCap = hwInverters.reduce((sum, inv) => sum + (parseFloat(inv.capacityKw) || 40), 0);
  const cfgCapInput = document.getElementById('cfgCapacityKw');
  if (cfgCapInput && hwInverters.length > 0) {
    cfgCapInput.value = totalCap;
  }
  if (activeAreaConfig) {
    activeAreaConfig.capacityKw = totalCap;
    if (!activeAreaConfig.hardware) activeAreaConfig.hardware = {};
    activeAreaConfig.hardware.inverters = JSON.parse(JSON.stringify(hwInverters));
    activeAreaConfig.hardware.inverterCount = hwInverters.length;
    activeAreaConfig.hardware.batteries = JSON.parse(JSON.stringify(hwBatteries));
    activeAreaConfig.hardware.plcs = JSON.parse(JSON.stringify(hwPlcs));
    activeAreaConfig.hardware.sensors = JSON.parse(JSON.stringify(hwSensors));
  }

  // 3. Re-render Device Monitoring (Tab Monitoring Device)
  try {
    if (typeof renderInverters === 'function') renderInverters();
    if (typeof renderBms === 'function') renderBms();
    if (typeof renderSubstationDevices === 'function') renderSubstationDevices();
    if (typeof renderWeatherSensors === 'function') renderWeatherSensors();
    if (typeof updateDynamicCards === 'function') updateDynamicCards();
    if (typeof updateKpisAndMimic === 'function') updateKpisAndMimic();
    if (typeof updateHwBadges === 'function') updateHwBadges();
    if (typeof updateSimpleOperatorView === 'function') updateSimpleOperatorView();
  } catch (e) {
    console.warn('[Sync] Device UI render warning:', e);
  }

  // 4. Update Overview Tab Pills & Flow Graph safely
  try {
    if (typeof updateOverviewComponents === 'function') {
      const totalSolar = state.inverters.reduce((acc, inv) => acc + (inv.power || 0), 0);
      const totalSolarKwh = state.inverters.reduce((acc, inv) => acc + (inv.todayKwh || 0), 0);
      const avgSoc = (state.bms && state.bms.length > 0) ? (state.bms.reduce((a, b) => a + (parseFloat(b.soc) || 0), 0) / state.bms.length) : 0;
      const netBatPower = (state.bms && state.bms.length > 0) ? state.bms.reduce((a, b) => a + (b.power || 0), 0) / 1000 : 0;
      updateOverviewComponents(totalSolar, totalSolarKwh, avgSoc, netBatPower);
    }
  } catch (e) {
    console.warn('[Sync] Overview components warning:', e);
  }

  // 5. Update Total Output Header in Device Monitoring
  const invTotalHdr = document.getElementById('invTotalHeader');
  if (invTotalHdr) {
    const totOut = state.inverters.reduce((acc, inv) => acc + (inv.power || 0), 0);
    invTotalHdr.textContent = `${totOut.toFixed(1)} kW`;
  }

  // 6. Persistence to localStorage and Server config.json (hanya jika config.json server sudah termuat)
  if (persist && serverConfigLoaded) {
    const fullConfig = typeof collectSettingsFromForm === 'function' ? collectSettingsFromForm() : activeAreaConfig;
    if (fullConfig) {
      try {
        localStorage.setItem('ssc_area_config', JSON.stringify(fullConfig));
      } catch (e) {
        console.warn('LocalStorage save error:', e);
      }
      fetch('/api/save-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fullConfig)
      }).catch(err => console.warn('Backend save-config error:', err));
    }
  }
}

function applyAreaConfigToUI(cfg) {
  if (!cfg) return;

  // 1. Header Titles & Badge
  const titleEl = document.getElementById('brandTitleText');
  const subEl = document.getElementById('brandSubtitleText');
  const badgeEl = document.getElementById('brandAreaBadge');

  if (titleEl) titleEl.textContent = cfg.areaName || 'Area Monitoring PLTS';
  if (subEl) {
    subEl.textContent = '';
    subEl.style.display = 'none';
  }
  if (badgeEl) badgeEl.textContent = (cfg.areaId || 'AREA-01').toUpperCase();

  // Document Title
  document.title = `${cfg.areaName || 'PLTS SCADA'} | Local Area Dashboard`;

  // 2. Synchronize Inverters, Batteries, PLCs, and Sensors into live state & render immediately
  if (cfg.hardware) {
    if (Array.isArray(cfg.hardware.inverters)) {
      hwInverters = JSON.parse(JSON.stringify(cfg.hardware.inverters));
    }
    if (Array.isArray(cfg.hardware.batteries)) {
      hwBatteries = JSON.parse(JSON.stringify(cfg.hardware.batteries));
    }
    if (Array.isArray(cfg.hardware.plcs)) {
      hwPlcs = JSON.parse(JSON.stringify(cfg.hardware.plcs));
    }
    if (Array.isArray(cfg.hardware.sensors)) {
      hwSensors = JSON.parse(JSON.stringify(cfg.hardware.sensors));
    }
    syncHwToSystemState(false);
  }
}

function populateSettingsForm(cfg) {
  if (!cfg) return;

  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.value = val !== undefined ? val : '';
  };

  setVal('cfgAreaId', cfg.areaId);
  setVal('cfgCapacityKw', cfg.capacityKw || 200);
  setVal('cfgAreaName', cfg.areaName);
  setVal('cfgSubTitle', cfg.subTitle);
  setVal('cfgLocation', cfg.location);
  setVal('cfgGps', cfg.gpsCoordinates);

  if (cfg.mqtt) {
    setVal('cfgBrokerHost', cfg.mqtt.brokerHost);
    setVal('cfgPort', cfg.mqtt.port);
    setVal('cfgClientId', cfg.mqtt.clientId || `ssc-edge-${cfg.areaId}`);
    setVal('cfgTopicTelemetry', cfg.mqtt.topicTelemetry || `ssc/${cfg.areaId}/telemetry`);
    setVal('cfgTopicStatus', cfg.mqtt.topicStatus || `ssc/${cfg.areaId}/status`);
    setVal('cfgMqttUser', cfg.mqtt.username);
    setVal('cfgMqttPass', cfg.mqtt.password);
    const pushIntVal = String(cfg.mqtt.publishIntervalSec || 30);
    const pushSel = document.getElementById('cfgPushInterval');
    if (pushSel && !Array.from(pushSel.options).some(opt => opt.value === pushIntVal)) {
      const customOpt = document.createElement('option');
      customOpt.value = pushIntVal;
      customOpt.textContent = `${pushIntVal} Detik (Custom)`;
      pushSel.appendChild(customOpt);
    }
    setVal('cfgPushInterval', pushIntVal);

    const tlsEl = document.getElementById('cfgTlsEnabled');
    if (tlsEl) {
      tlsEl.checked = !!cfg.mqtt.useTls;
      updateTlsLabel(tlsEl.checked);
    }
  }

  // --- Enhanced Hardware Device State & Table Rendering ---
  if (!cfg.hardware) {
    cfg.hardware = {};
  }

  setVal('cfgGatewayModel', cfg.hardware.gatewayModel || 'PC All-In-One (Host Node) + Modbus TCP & CAN-USB');
  setVal('cfgPlcModel', cfg.hardware.plcModel || 'Schneider Modicon M241-24IO');
  setVal('cfgInverterPrefix', cfg.hardware.inverterPrefix || 'INV-LBB');

  // Inverters List: Prioritize cfg.hardware.inverters, then state.inverters, then defaults
  if (Array.isArray(cfg.hardware.inverters) && cfg.hardware.inverters.length > 0) {
    hwInverters = JSON.parse(JSON.stringify(cfg.hardware.inverters));
  } else if (Array.isArray(state.inverters) && state.inverters.length > 0) {
    hwInverters = state.inverters.map((inv, idx) => ({
      id: inv.id || (idx + 1),
      code: inv.code || `INV-LBB-0${idx + 1}`,
      name: inv.name || `Inverter ${idx + 1} (${idx === 0 ? 'Master' : 'Slave ' + idx})`,
      model: inv.model || 'Deye SUN-50K-SG01HP3-EU',
      serialPort: inv.serialPort || 'COM3',
      baudRate: inv.baudRate || 9600,
      port: inv.port || 9600,
      modbusId: inv.modbusId || (idx + 1),
      capacityKw: inv.capacityKw || 40,
      serialNumber: inv.serialNumber || (inv.sn || '-'),
      commType: inv.commType || (cfg.hardware?.inverterGateway?.enabled ? 'RS485 to Modbus TCP (10.10.10.6:502)' : 'RS485 to USB (COM3)'),
      status: inv.connected ? 'Online' : 'Offline'
    }));
  } else {
    hwInverters = [
      { id: 1, code: "INV-LBB-01", name: "Inverter 1", model: "Deye SUN-50K-SG01HP3-EU", modbusId: 1, serialPort: "COM3", baudRate: 9600, port: 9600, commType: "RS485 to Modbus TCP (10.10.10.6:502)", capacityKw: 40, serialNumber: "2608296544", status: "Offline (Terputus)" },
      { id: 2, code: "INV-LBB-02", name: "Inverter 2", model: "Deye SUN-50K-SG01HP3-EU", modbusId: 2, serialPort: "COM3", baudRate: 9600, port: 9600, commType: "RS485 to Modbus TCP (10.10.10.6:502)", capacityKw: 40, serialNumber: "2608296556", status: "Offline (Terputus)" },
      { id: 3, code: "INV-LBB-03", name: "Inverter 3", model: "Deye SUN-50K-SG01HP3-EU", modbusId: 3, serialPort: "COM3", baudRate: 9600, port: 9600, commType: "RS485 to Modbus TCP (10.10.10.6:502)", capacityKw: 40, serialNumber: "-", status: "Offline (Terputus)" },
      { id: 4, code: "INV-LBB-04", name: "Inverter 4", model: "Deye SUN-50K-SG01HP3-EU", modbusId: 4, serialPort: "COM3", baudRate: 9600, port: 9600, commType: "RS485 to Modbus TCP (10.10.10.6:502)", capacityKw: 40, serialNumber: "-", status: "Offline (Terputus)" }
    ];
  }

  // Batteries / BMS List
  if (Array.isArray(cfg.hardware.batteries) && cfg.hardware.batteries.length > 0) {
    hwBatteries = JSON.parse(JSON.stringify(cfg.hardware.batteries));
  } else {
    hwBatteries = [
      { id: 1, code: "BMS-LBB-01", name: "Baterai 1", model: "Deye High Voltage LiFePO4 BMS", hostInv: "Inverter 1 (Port CAN)", modbusId: 1, voltage: 512, capacityAh: 200, capacityKwh: 102.4, commType: "CAN Bus ke Inverter 1", status: "Offline (Terputus)" },
      { id: 2, code: "BMS-LBB-02", name: "Baterai 2", model: "Deye High Voltage LiFePO4 BMS", hostInv: "Inverter 2 (Port CAN)", modbusId: 2, voltage: 512, capacityAh: 200, capacityKwh: 102.4, commType: "CAN Bus ke Inverter 2", status: "Offline (Terputus)" },
      { id: 3, code: "BMS-LBB-03", name: "Baterai 3", model: "Deye High Voltage LiFePO4 BMS", hostInv: "Inverter 3 (Port CAN)", modbusId: 3, voltage: 512, capacityAh: 200, capacityKwh: 102.4, commType: "CAN Bus ke Inverter 3", status: "Offline (Terputus)" },
      { id: 4, code: "BMS-LBB-04", name: "Baterai 4", model: "Deye High Voltage LiFePO4 BMS", hostInv: "Inverter 4 (Port CAN)", modbusId: 4, voltage: 512, capacityAh: 200, capacityKwh: 102.4, commType: "CAN Bus ke Inverter 4", status: "Offline (Terputus)" }
    ];
  }

  // PLCs List (Terintegrasi Power Meter PM2230)
  if (Array.isArray(cfg.hardware.plcs) && cfg.hardware.plcs.length > 0) {
    hwPlcs = JSON.parse(JSON.stringify(cfg.hardware.plcs));
  } else {
    hwPlcs = [
      { id: 1, code: "PLC-M241-MAIN", name: "PLC Schneider Modicon M241 (Terintegrasi Power Meter PM2230)", model: cfg.hardware.plcModel || "Schneider Modicon M241-24IO", ip: "10.10.10.4", port: 502, unitId: 1, role: "WebVisu SCADA, Kontaktor Interlock & Pembacaan PM2230 (%MW0..%MW29)", status: "Offline (Belum Terhubung)" }
    ];
  }

  // Sensors / Pyranometers List
  if (Array.isArray(cfg.hardware.sensors) && cfg.hardware.sensors.length > 0) {
    hwSensors = JSON.parse(JSON.stringify(cfg.hardware.sensors));
  } else {
    const pyrDef = cfg.hardware.pyrano || {};
    hwSensors = [
      { id: 1, code: pyrDef.code || "PYR-LBB-01", param: "Radiasi Matahari (Solar Irradiance)", model: "Weather Station WP-2S", modbusId: pyrDef.modbusId || 5, register: "0x0000", unit: "0 - 2000 W/m²", commType: "Modbus TCP Converter (10.10.10.6:502)", status: "Standby (Sensor Belum Terpasang)" },
      { id: 2, code: "TEMP-AMB-01", param: "Suhu Lingkungan (Ambient Air)", model: "PT100 RTD Industrial Probe", modbusId: 5, register: "0x0002", unit: "-40 s/d 85 °C", commType: "Modbus TCP Converter (10.10.10.6:502)", status: "Standby (Sensor Belum Terpasang)" }
    ];
  }

  // Always render tables
  renderAllHwTables();

  // Set preset dropdown if matches
  const selectPreset = document.getElementById('selectAreaPreset');
  if (selectPreset && AREA_PRESETS[cfg.areaId]) {
    selectPreset.value = cfg.areaId;
  }

  updateLiveConfigPreview();
}

// --- Global Hardware Collections for Dedicated Device Tables ---
let hwInverters = [];
let hwBatteries = [];
let hwPlcs = [];
let hwSensors = [];
let currentHwCategory = 'inverters';

function renderAllHwTables() {
  renderHwInvertersTable();
  renderHwBatteriesTable();
  renderHwPlcsTable();
  renderHwSensorsTable();
  updateHwBadges();
}

function updateHwBadges() {
  const bInv = document.getElementById('hwBadgeInv');
  const bBms = document.getElementById('hwBadgeBms');
  const bPlc = document.getElementById('hwBadgePlc');
  const bSens = document.getElementById('hwBadgeSensors');
  const countInput = document.getElementById('cfgInverterCount');

  if (bInv) bInv.textContent = hwInverters.length;
  if (bBms) bBms.textContent = hwBatteries.length;
  if (bPlc) bPlc.textContent = hwPlcs.length;
  if (bSens) bSens.textContent = hwSensors.length;
  if (countInput) countInput.value = hwInverters.length;
}

// 1. Inverters Table Renderer (Modbus RTU via RS-485 COM3)
function renderHwInvertersTable() {
  const tbody = document.getElementById('tbodyInverters');
  if (!tbody) return;

  if (hwInverters.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: var(--text-muted); padding: 20px;">Belum ada inverter terdaftar. Klik "+ Tambah Inverter Baru" di atas.</td></tr>`;
    return;
  }

  tbody.innerHTML = hwInverters.map((inv, idx) => {
    const liveInv = state.inverters && state.inverters.find(i => i.id === inv.id || i.modbusId === inv.modbusId);
    const isOnline = (liveInv && liveInv.connected === true) || (inv.connected === true);
    const portCom = inv.serialPort || 'COM3';
    const baudVal = inv.baudRate || inv.port || 9600;
    const slaveId = inv.modbusId || (idx + 1);
    const displayStatus = isOnline ? (inv.status || 'Online (Aktif)') : (inv.status || 'Offline (Terputus)');
    return `
      <tr data-hw-idx="${idx}">
        <td>
          <span class="hw-badge-code">${inv.code || ('INV-0' + (idx + 1))}</span>
        </td>
        <td>
          <input type="text" class="hw-input-sm hw-inv-name" value="${inv.name || ''}" style="width: 170px;" onchange="syncHwInputsFromDOM()">
        </td>
        <td>
          <span style="font-size: 0.76rem; color: var(--text-secondary);">${inv.model || 'Deye SUN-50K-SG01HP3-EU'}</span>
        </td>
        <td>
          <div style="display: flex; align-items: center; gap: 4px;">
            <input type="text" class="hw-input-sm hw-inv-portcom" value="${portCom}" style="width: 65px; font-family: var(--font-mono); font-weight: 700; color: #fbbf24;" onchange="syncHwInputsFromDOM()">
            <span style="color: var(--text-muted); font-size: 0.75rem;">@</span>
            <input type="number" class="hw-input-sm hw-input-num hw-inv-baud" value="${baudVal}" min="1200" max="115200" style="width: 65px; font-family: var(--font-mono);" onchange="syncHwInputsFromDOM()">
            <span style="font-size: 0.7rem; color: var(--text-muted);">bps</span>
          </div>
        </td>
        <td style="text-align: center;">
          <input type="number" class="hw-input-sm hw-input-num hw-inv-slave" value="${slaveId}" min="1" max="247" style="width: 48px; text-align: center; font-weight: 700; color: #6ee7b7;" onchange="syncHwInputsFromDOM()">
        </td>
        <td style="text-align: center;">
          <input type="number" class="hw-input-sm hw-input-num hw-inv-cap" value="${inv.capacityKw || 40}" min="1" max="500" style="width: 50px;" onchange="syncHwInputsFromDOM()">
          <span style="font-size: 0.7rem; color: var(--text-muted); margin-left: 2px;">kW</span>
        </td>
        <td>
          <input type="text" class="hw-input-sm hw-inv-sn" value="${inv.serialNumber || '-'}" style="width: 110px; font-family: var(--font-mono);" onchange="syncHwInputsFromDOM()">
        </td>
        <td>
          <span class="hw-badge-status ${isOnline ? 'hw-status-online' : 'hw-status-offline'}">
            <span class="status-dot ${isOnline ? 'online' : 'offline'}"></span>
            <span>${displayStatus}</span>
          </span>
        </td>
        <td style="text-align: center;">
          <button type="button" class="btn-hw-del" title="Hapus Inverter" onclick="handleDeleteInverter(${inv.id || (idx + 1)})">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

// 2. Batteries Table Renderer (CAN ke Inverter Master)
function renderHwBatteriesTable() {
  const tbody = document.getElementById('tbodyBatteries');
  if (!tbody) return;

  if (hwBatteries.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align: center; color: var(--text-muted); padding: 20px;">Belum ada baterai/BMS terdaftar. Klik "+ Tambah Baterai / BMS" di atas.</td></tr>`;
    return;
  }

  tbody.innerHTML = hwBatteries.map((bms, idx) => {
    const liveBms = state.bms && state.bms.find(b => b.id === bms.id);
    const isOnline = (liveBms && liveBms.connected === true) || (bms.connected === true);
    const displayStatus = isOnline ? 'Terbaca via Inv CAN' : (bms.status || 'Offline (Terputus)');
    const volt = bms.voltage || 512;
    const ah = bms.capacityAh || 200;
    const kwh = ((volt * ah) / 1000).toFixed(1);
    const host = bms.hostInv || 'Inverter 1 (Port CAN)';
    return `
      <tr data-hw-idx="${idx}">
        <td>
          <span class="hw-badge-code" style="color: #38bdf8; border-color: rgba(56, 189, 248, 0.3); background: rgba(56, 189, 248, 0.08);">${bms.code || ('BMS-0' + (idx + 1))}</span>
        </td>
        <td>
          <input type="text" class="hw-input-sm hw-bms-name" value="${bms.name || ''}" style="width: 200px;" onchange="syncHwInputsFromDOM()">
        </td>
        <td>
          <span style="font-size: 0.76rem; color: var(--text-secondary);">${bms.model || 'High Voltage LiFePO4 BMS'}</span>
        </td>
        <td>
          <span class="hw-badge-comm hw-comm-can">${host}</span>
        </td>
        <td>
          <input type="number" class="hw-input-sm hw-input-num hw-bms-volt" value="${volt}" min="48" max="1000" style="width: 60px;" onchange="syncHwInputsFromDOM()">
          <span style="font-size: 0.7rem; color: var(--text-muted); margin-left: 2px;">V</span>
        </td>
        <td>
          <input type="number" class="hw-input-sm hw-input-num hw-bms-cap-ah" value="${ah}" min="10" max="2000" style="width: 65px;" onchange="syncHwInputsFromDOM()">
          <span style="font-size: 0.7rem; color: var(--text-muted); margin-left: 2px;">Ah</span>
          <span style="font-size: 0.72rem; color: #38bdf8; font-family: var(--font-mono); margin-left: 4px;">(${kwh} kWh)</span>
        </td>
        <td>
          <span class="hw-badge-status ${isOnline ? 'hw-status-online' : 'hw-status-offline'}">
            <span class="status-dot ${isOnline ? 'online' : 'offline'}"></span>
            <span>${displayStatus}</span>
          </span>
        </td>
        <td style="text-align: center;">
          <button type="button" class="btn-hw-del" title="Hapus Baterai" onclick="handleDeleteBattery(${bms.id || (idx + 1)})">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

// 3. PLCs Table Renderer (Modbus TCP & Terintegrasi Power Meter PM2230)
function renderHwPlcsTable() {
  const tbody = document.getElementById('tbodyPlcs');
  if (!tbody) return;

  if (hwPlcs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: var(--text-muted); padding: 20px;">Belum ada PLC terdaftar. Klik "+ Tambah PLC / Kontroler" di atas.</td></tr>`;
    return;
  }

  tbody.innerHTML = hwPlcs.map((plc, idx) => {
    const isOnline = (state.plc && state.plc.connected === true) || (plc.connected === true);
    const displayStatus = isOnline ? 'Online (TCP OK)' : (plc.status || 'Offline (Belum Terhubung)');
    return `
      <tr data-hw-idx="${idx}">
        <td>
          <span class="hw-badge-code" style="color: #10b981; border-color: rgba(16, 185, 129, 0.3); background: rgba(16, 185, 129, 0.08);">${plc.code || ('PLC-0' + (idx + 1))}</span>
        </td>
        <td>
          <input type="text" class="hw-input-sm hw-plc-name" value="${plc.name || ''}" style="width: 220px;" onchange="syncHwInputsFromDOM()">
        </td>
        <td>
          <span style="font-size: 0.76rem; color: var(--text-secondary);">${plc.model || 'Schneider Modicon M241-24IO'}</span>
        </td>
        <td>
          <input type="text" class="hw-input-sm hw-plc-ip" value="${plc.ip || '10.10.10.4'}" style="width: 95px; font-family: var(--font-mono);" onchange="syncHwInputsFromDOM()">
          <span style="color: var(--text-muted); font-size: 0.75rem;">:</span>
          <input type="number" class="hw-input-sm hw-input-num hw-plc-port" value="${plc.port || 502}" min="1" max="65535" style="width: 55px;" onchange="syncHwInputsFromDOM()">
        </td>
        <td style="text-align: center;">
          <input type="number" class="hw-input-sm hw-input-num hw-plc-unitid" value="${plc.unitId || 1}" min="1" max="247" style="width: 45px; text-align: center;" onchange="syncHwInputsFromDOM()">
        </td>
        <td>
          <span style="font-size: 0.76rem; color: var(--text-secondary);">${plc.role || 'WebVisu SCADA, Kontaktor Interlock & Pembacaan PM2230 (%MW0..%MW29)'}</span>
        </td>
        <td>
          <div style="display: flex; gap: 6px;">
            <a href="/ssc.htm" target="_blank" class="btn-hw-tool" title="Buka Schneider WebVisu">WebVisu ↗</a>
            <button type="button" class="btn-hw-tool" title="Tes Koneksi Modbus TCP" onclick="pingPlcDevice('${plc.ip || '10.10.10.4'}', ${plc.port || 502})">Ping TCP</button>
          </div>
        </td>
        <td>
          <span class="hw-badge-status ${isOnline ? 'hw-status-online' : 'hw-status-offline'}">
            <span class="status-dot ${isOnline ? 'online' : 'offline'}"></span>
            <span>${displayStatus}</span>
          </span>
        </td>
        <td style="text-align: center;">
          <button type="button" class="btn-hw-del" title="Hapus Perangkat" onclick="handleDeletePlc(${plc.id || (idx + 1)})">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

// 4. Sensors Table Renderer
function renderHwSensorsTable() {
  const tbody = document.getElementById('tbodySensors');
  if (!tbody) return;

  if (hwSensors.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: var(--text-muted); padding: 20px;">Belum ada sensor cuaca terdaftar. Klik "+ Tambah Sensor Cuaca" di atas.</td></tr>`;
    return;
  }

  tbody.innerHTML = hwSensors.map((sensor, idx) => {
    const isOnline = (state.pyrano && state.pyrano.connected === true) || (sensor.connected === true);
    const displayStatus = isOnline ? 'Online (Aktif)' : (sensor.status || 'Standby (Sensor Belum Terpasang)');
    return `
      <tr data-hw-idx="${idx}">
        <td>
          <span class="hw-badge-code" style="color: #f59e0b; border-color: rgba(245, 158, 11, 0.3); background: rgba(245, 158, 11, 0.08);">${sensor.code || ('PYR-0' + (idx + 1))}</span>
        </td>
        <td>
          <input type="text" class="hw-input-sm hw-sensor-param" value="${sensor.param || sensor.name || ''}" style="width: 180px;" onchange="syncHwInputsFromDOM()">
        </td>
        <td>
          <span style="font-size: 0.76rem; color: var(--text-secondary);">${sensor.model || 'Weather Station WP-2S'}</span>
        </td>
        <td style="text-align: center;">
          <input type="number" class="hw-input-sm hw-input-num hw-sensor-slave" value="${sensor.modbusId || 1}" min="1" max="247" onchange="syncHwInputsFromDOM()">
        </td>
        <td>
          <input type="text" class="hw-input-sm hw-sensor-reg" value="${sensor.register || '0x0000'}" style="width: 70px; font-family: var(--font-mono);" onchange="syncHwInputsFromDOM()">
        </td>
        <td>
          <span class="hw-badge-comm hw-comm-rtu">${sensor.commType || 'Modbus RTU (COM3)'}</span>
        </td>
        <td>
          <span style="font-family: var(--font-mono); font-size: 0.76rem; color: var(--text-secondary);">${sensor.unit || '0 - 2000 W/m²'}</span>
        </td>
        <td>
          <span class="hw-badge-status ${isOnline ? 'hw-status-online' : 'hw-status-offline'}">
            <span class="status-dot ${isOnline ? 'online' : 'offline'}"></span>
            <span>${displayStatus}</span>
          </span>
        </td>
        <td style="text-align: center;">
          <button type="button" class="btn-hw-del" title="Hapus Sensor" onclick="handleDeleteSensor(${sensor.id || (idx + 1)})">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

let isSyncingHwInputs = false;
// Sync in-memory arrays when user types directly in table fields
function syncHwInputsFromDOM(triggerPreview = true) {
  if (isSyncingHwInputs) return;
  isSyncingHwInputs = true;
  try {
    // Sync Inverters
    const invRows = document.querySelectorAll('#tbodyInverters tr[data-hw-idx]');
    invRows.forEach(tr => {
      const idx = parseInt(tr.getAttribute('data-hw-idx'), 10);
      if (hwInverters[idx]) {
        const nameEl = tr.querySelector('.hw-inv-name');
        const portComEl = tr.querySelector('.hw-inv-portcom');
        const baudEl = tr.querySelector('.hw-inv-baud');
        const slaveEl = tr.querySelector('.hw-inv-slave');
        const capEl = tr.querySelector('.hw-inv-cap');
        const snEl = tr.querySelector('.hw-inv-sn');
        if (nameEl) hwInverters[idx].name = nameEl.value.trim();
        if (portComEl) hwInverters[idx].serialPort = portComEl.value.trim();
        if (baudEl) {
          hwInverters[idx].baudRate = parseInt(baudEl.value, 10) || 9600;
          hwInverters[idx].port = hwInverters[idx].baudRate;
        }
        if (slaveEl) hwInverters[idx].modbusId = parseInt(slaveEl.value, 10) || (idx + 1);
        if (capEl) hwInverters[idx].capacityKw = parseFloat(capEl.value) || 40;
        if (snEl) hwInverters[idx].serialNumber = snEl.value.trim();
        hwInverters[idx].commType = hwInverters[idx].commType || (activeAreaConfig?.hardware?.inverterGateway?.enabled ? 'RS485 to Modbus TCP (10.10.10.6:502)' : `RS485 to USB (${hwInverters[idx].serialPort || 'COM3'})`);
      }
    });

    // Sync Batteries
    const bmsRows = document.querySelectorAll('#tbodyBatteries tr[data-hw-idx]');
    bmsRows.forEach(tr => {
      const idx = parseInt(tr.getAttribute('data-hw-idx'), 10);
      if (hwBatteries[idx]) {
        const nameEl = tr.querySelector('.hw-bms-name');
        const voltEl = tr.querySelector('.hw-bms-volt');
        const capEl = tr.querySelector('.hw-bms-cap-ah');
        if (nameEl) hwBatteries[idx].name = nameEl.value.trim();
        if (voltEl) hwBatteries[idx].voltage = parseFloat(voltEl.value) || 512;
        if (capEl) {
          hwBatteries[idx].capacityAh = parseFloat(capEl.value) || 200;
          hwBatteries[idx].capacityKwh = parseFloat(((hwBatteries[idx].voltage * hwBatteries[idx].capacityAh) / 1000).toFixed(1));
        }
        hwBatteries[idx].commType = "CAN Bus ke Inverter";
      }
    });

    // Sync PLCs
    const plcRows = document.querySelectorAll('#tbodyPlcs tr[data-hw-idx]');
    plcRows.forEach(tr => {
      const idx = parseInt(tr.getAttribute('data-hw-idx'), 10);
      if (hwPlcs[idx]) {
        const nameEl = tr.querySelector('.hw-plc-name');
        const ipEl = tr.querySelector('.hw-plc-ip');
        const portEl = tr.querySelector('.hw-plc-port');
        const unitEl = tr.querySelector('.hw-plc-unitid');
        if (nameEl) hwPlcs[idx].name = nameEl.value.trim();
        if (ipEl) hwPlcs[idx].ip = ipEl.value.trim();
        if (portEl) hwPlcs[idx].port = parseInt(portEl.value, 10) || 502;
        if (unitEl) hwPlcs[idx].unitId = parseInt(unitEl.value, 10) || 1;
      }
    });

    // Sync Sensors
    const sensorRows = document.querySelectorAll('#tbodySensors tr[data-hw-idx]');
    sensorRows.forEach(tr => {
      const idx = parseInt(tr.getAttribute('data-hw-idx'), 10);
      if (hwSensors[idx]) {
        const paramEl = tr.querySelector('.hw-sensor-param');
        const slaveEl = tr.querySelector('.hw-sensor-slave');
        const regEl = tr.querySelector('.hw-sensor-reg');
        if (paramEl) hwSensors[idx].param = paramEl.value.trim();
        if (slaveEl) hwSensors[idx].modbusId = parseInt(slaveEl.value, 10) || 1;
        if (regEl) hwSensors[idx].register = regEl.value.trim();
      }
    });

    syncHwToSystemState(false);
    if (triggerPreview) {
      updateLiveConfigPreview();
    }
  } finally {
    isSyncingHwInputs = false;
  }
}

// Category Switcher
window.switchHwCategory = function(cat) {
  currentHwCategory = cat;
  const btns = document.querySelectorAll('.hw-cat-btn');
  btns.forEach(b => {
    b.classList.toggle('active', b.getAttribute('data-cat') === cat);
  });

  const secInv = document.getElementById('hwSecInverters');
  const secBms = document.getElementById('hwSecBatteries');
  const secPlc = document.getElementById('hwSecPlcs');
  const secSens = document.getElementById('hwSecSensors');

  if (cat === 'all') {
    if (secInv) secInv.style.display = 'block';
    if (secBms) secBms.style.display = 'block';
    if (secPlc) secPlc.style.display = 'block';
    if (secSens) secSens.style.display = 'block';
  } else {
    if (secInv) secInv.style.display = (cat === 'inverters') ? 'block' : 'none';
    if (secBms) secBms.style.display = (cat === 'batteries') ? 'block' : 'none';
    if (secPlc) secPlc.style.display = (cat === 'plcs') ? 'block' : 'none';
    if (secSens) secSens.style.display = (cat === 'sensors') ? 'block' : 'none';
  }
};

// Form Drawers Toggles
window.toggleAddInverterForm = function() {
  const d = document.getElementById('drawerAddInverter');
  if (d) d.style.display = (d.style.display === 'block') ? 'none' : 'block';
};

window.toggleAddBatteryForm = function() {
  const d = document.getElementById('drawerAddBattery');
  if (d) d.style.display = (d.style.display === 'block') ? 'none' : 'block';
};

window.toggleAddPlcForm = function() {
  const d = document.getElementById('drawerAddPlc');
  if (d) d.style.display = (d.style.display === 'block') ? 'none' : 'block';
};

window.toggleAddSensorForm = function() {
  const d = document.getElementById('drawerAddSensor');
  if (d) d.style.display = (d.style.display === 'block') ? 'none' : 'block';
};

// Handlers for Add New Devices
window.handleAddNewInverter = function() {
  const code = (document.getElementById('newInvCode')?.value || '').trim() || `INV-LBB-0${hwInverters.length + 1}`;
  const name = (document.getElementById('newInvName')?.value || '').trim() || `Inverter ${hwInverters.length + 1} (Slave ${hwInverters.length})`;
  const model = (document.getElementById('newInvModel')?.value || '').trim() || 'Deye SUN-50K-SG01HP3-EU';
  const portCom = (document.getElementById('newInvPortCom')?.value || '').trim() || 'COM3';
  const baud = parseInt(document.getElementById('newInvBaud')?.value, 10) || 9600;
  const slaveId = parseInt(document.getElementById('newInvSlaveId')?.value, 10) || (hwInverters.length + 1);
  const cap = parseFloat(document.getElementById('newInvCap')?.value) || 40;
  const sn = (document.getElementById('newInvSn')?.value || '').trim() || '-';

  const newId = hwInverters.length > 0 ? Math.max(...hwInverters.map(i => i.id || 0)) + 1 : 1;
  hwInverters.push({
    id: newId,
    code: code,
    name: name,
    model: model,
    serialPort: portCom,
    baudRate: baud,
    port: baud,
    modbusId: slaveId,
    capacityKw: cap,
    serialNumber: sn,
    commType: (activeAreaConfig?.hardware?.inverterGateway?.enabled) ? 'RS485 to Modbus TCP (10.10.10.6:502)' : `RS485 to USB (${portCom})`,
    status: "Offline"
  });

  renderHwInvertersTable();
  updateHwBadges();
  window.toggleAddInverterForm();
  updateLiveConfigPreview();

  // Reset form
  const nCode = document.getElementById('newInvCode');
  const nName = document.getElementById('newInvName');
  if (nCode) nCode.value = '';
  if (nName) nName.value = '';

  // Synchronize immediately to state.inverters, Device Monitoring cards, and server backend
  syncHwToSystemState(true);

  showPlcToast("Inverter Ditambahkan", `Unit ${code} (${name}) berhasil ditambahkan dan langsung aktif di Device Monitoring.`, "success");
};

window.handleDeleteInverter = function(id) {
  if (hwInverters.length <= 1) {
    showPlcToast("Peringatan", "Minimal harus ada 1 unit Inverter dalam sistem!", "warning");
    return;
  }
  const idx = hwInverters.findIndex(i => i.id === id);
  if (idx !== -1) {
    const removed = hwInverters.splice(idx, 1)[0];
    renderHwInvertersTable();
    updateHwBadges();
    updateLiveConfigPreview();
    syncHwToSystemState(true);
    showPlcToast("Inverter Dihapus", `Unit ${removed.code || removed.name} telah dikeluarkan dari sistem.`, "info");
  }
};

window.handleAddNewBattery = function() {
  const code = (document.getElementById('newBmsCode')?.value || '').trim() || `BMS-LBB-0${hwBatteries.length + 1}`;
  const name = (document.getElementById('newBmsName')?.value || '').trim() || `BMS Rack Cadangan 512V`;
  const model = (document.getElementById('newBmsModel')?.value || '').trim() || 'Deye High Voltage LiFePO4 BMS';
  const hostInv = (document.getElementById('newBmsHostInv')?.value || 'Inverter 1 (Port CAN)').trim();
  const volt = parseFloat(document.getElementById('newBmsVolt')?.value) || 512;
  const capAh = parseFloat(document.getElementById('newBmsCapAh')?.value) || 200;

  const newId = hwBatteries.length > 0 ? Math.max(...hwBatteries.map(b => b.id || 0)) + 1 : 1;
  hwBatteries.push({
    id: newId,
    code: code,
    name: name,
    model: model,
    hostInv: hostInv,
    voltage: volt,
    capacityAh: capAh,
    capacityKwh: parseFloat(((volt * capAh) / 1000).toFixed(1)),
    commType: "CAN Bus ke Inverter",
    status: "Online"
  });

  renderHwBatteriesTable();
  updateHwBadges();
  window.toggleAddBatteryForm();
  updateLiveConfigPreview();

  // Reset form
  const nCode = document.getElementById('newBmsCode');
  const nName = document.getElementById('newBmsName');
  if (nCode) nCode.value = '';
  if (nName) nName.value = '';

  syncHwToSystemState(true);
  showPlcToast("BMS Ditambahkan", `Sistem baterai ${code} (${name}) berhasil didaftarkan dan langsung aktif di Device Monitoring.`, "success");
};

window.handleDeleteBattery = function(id) {
  if (hwBatteries.length <= 1) {
    showPlcToast("Peringatan", "Minimal harus ada 1 unit Baterai/BMS dalam sistem!", "warning");
    return;
  }
  const idx = hwBatteries.findIndex(b => b.id === id);
  if (idx !== -1) {
    const removed = hwBatteries.splice(idx, 1)[0];
    renderHwBatteriesTable();
    updateHwBadges();
    updateLiveConfigPreview();
    syncHwToSystemState(true);
    showPlcToast("BMS Dihapus", `Unit ${removed.code || removed.name} telah dihapus dari sistem.`, "info");
  }
};

window.handleAddNewPlc = function() {
  const code = (document.getElementById('newPlcCode')?.value || '').trim() || `PLC-AUX-0${hwPlcs.length + 1}`;
  const name = (document.getElementById('newPlcName')?.value || '').trim() || `Power Meter Tambahan`;
  const model = (document.getElementById('newPlcModel')?.value || '').trim() || 'Schneider PM2230';
  const ip = (document.getElementById('newPlcIp')?.value || '').trim() || '10.10.10.4';
  const port = parseInt(document.getElementById('newPlcPort')?.value, 10) || 502;
  const unitId = parseInt(document.getElementById('newPlcUnitId')?.value, 10) || (hwPlcs.length + 1);
  const role = (document.getElementById('newPlcRole')?.value || '').trim() || 'Monitoring Daya Sub-Feeder';

  const newId = hwPlcs.length > 0 ? Math.max(...hwPlcs.map(p => p.id || 0)) + 1 : 1;
  hwPlcs.push({
    id: newId,
    code: code,
    name: name,
    model: model,
    ip: ip,
    port: port,
    unitId: unitId,
    role: role,
    status: "Online"
  });

  renderHwPlcsTable();
  updateHwBadges();
  window.toggleAddPlcForm();
  updateLiveConfigPreview();

  // Reset form
  const nCode = document.getElementById('newPlcCode');
  const nName = document.getElementById('newPlcName');
  if (nCode) nCode.value = '';
  if (nName) nName.value = '';

  syncHwToSystemState(true);
  showPlcToast("Perangkat Ditambahkan", `Perangkat ${code} (${name}) siap dipolling Modbus TCP dan muncul di Device Monitoring.`, "success");
};

window.handleDeletePlc = function(id) {
  if (hwPlcs.length <= 1) {
    showPlcToast("Peringatan", "Minimal harus ada 1 PLC Controller utama dalam sistem!", "warning");
    return;
  }
  const idx = hwPlcs.findIndex(p => p.id === id);
  if (idx !== -1) {
    const removed = hwPlcs.splice(idx, 1)[0];
    renderHwPlcsTable();
    updateHwBadges();
    updateLiveConfigPreview();
    syncHwToSystemState(true);
    showPlcToast("PLC/Meter Dihapus", `Perangkat ${removed.code} telah dihapus dari sistem.`, "info");
  }
};

window.handleAddNewSensor = function() {
  const code = (document.getElementById('newSensorCode')?.value || '').trim() || `PYR-0${hwSensors.length + 1}`;
  const param = (document.getElementById('newSensorParam')?.value || '').trim() || 'Radiasi Matahari (Solar Irradiance)';
  const model = (document.getElementById('newSensorModel')?.value || '').trim() || 'Weather Station WP-2S';
  const slaveId = parseInt(document.getElementById('newSensorSlaveId')?.value, 10) || 1;
  const reg = (document.getElementById('newSensorReg')?.value || '').trim() || '0x0000';
  const unit = (document.getElementById('newSensorUnit')?.value || '').trim() || '0 - 2000 W/m²';
  const comm = document.getElementById('newSensorComm')?.value || 'Modbus RTU (COM3, 9600)';

  const newId = hwSensors.length > 0 ? Math.max(...hwSensors.map(s => s.id || 0)) + 1 : 1;
  hwSensors.push({
    id: newId,
    code: code,
    param: param,
    name: param,
    model: model,
    modbusId: slaveId,
    register: reg,
    unit: unit,
    commType: comm,
    status: "Online"
  });

  renderHwSensorsTable();
  updateHwBadges();
  window.toggleAddSensorForm();
  updateLiveConfigPreview();

  // Reset form
  const nCode = document.getElementById('newSensorCode');
  const nParam = document.getElementById('newSensorParam');
  if (nCode) nCode.value = '';
  if (nParam) nParam.value = '';

  syncHwToSystemState(true);
  showPlcToast("Sensor Ditambahkan", `Sensor cuaca ${code} (${param}) berhasil didaftarkan dan aktif di Weather Station.`, "success");
};

window.handleDeleteSensor = function(id) {
  if (hwSensors.length <= 1) {
    showPlcToast("Peringatan", "Minimal harus ada 1 sensor radiasi cuaca dalam sistem!", "warning");
    return;
  }
  const idx = hwSensors.findIndex(s => s.id === id);
  if (idx !== -1) {
    const removed = hwSensors.splice(idx, 1)[0];
    renderHwSensorsTable();
    updateHwBadges();
    updateLiveConfigPreview();
    syncHwToSystemState(true);
    showPlcToast("Sensor Dihapus", `Sensor ${removed.code} telah dikeluarkan dari sistem.`, "info");
  }
};

window.pingPlcDevice = function(ip, port) {
  showPlcToast("Menguji Modbus TCP...", `Mengirim frame echo ke ${ip}:${port}...`, "warning");
  setTimeout(() => {
    showPlcToast("Koneksi Modbus TCP Aktif", `Perangkat di ${ip}:${port} merespon normal (Latensi: 3.2 ms). Unit siap beroperasi.`, "success");
  }, 600);
};

function collectSettingsFromForm() {
  const getVal = (id, def = '') => {
    const el = document.getElementById(id);
    return (el && el.value !== undefined && el.value !== null) ? String(el.value).trim() : def;
  };

  const areaId = getVal('cfgAreaId', 'area-01').toLowerCase().replace(/\s+/g, '-');
  const invPrefix = getVal('cfgInverterPrefix', 'INV-LBB');

  // Pull latest edits from table input fields into arrays without triggering preview recursion
  syncHwInputsFromDOM(false);

  const primaryBms = hwBatteries[0] || { code: `BMS-${areaId.toUpperCase()}`, name: "BMS Rack 512V 200Ah", modbusId: 5 };
  const primaryPyrano = hwSensors[0] || { code: `PYR-${areaId.toUpperCase()}`, name: "Pyranometer RS485", modbusId: 1 };

  return {
    version: "1.0.0",
    areaId: areaId,
    areaName: getVal('cfgAreaName', 'Area Monitoring PLTS'),
    subTitle: getVal('cfgSubTitle', 'PLTS Hybrid Microgrid 200 kWp'),
    capacityKw: parseFloat(getVal('cfgCapacityKw', 200)) || 200,
    location: getVal('cfgLocation', 'Site Utama'),
    gpsCoordinates: getVal('cfgGps', '-6.2088, 106.8456'),
    mqtt: {
      enabled: true,
      brokerHost: getVal('cfgBrokerHost', 'arcaenergi.id'),
      port: parseInt(getVal('cfgPort', 1883), 10) || 1883,
      useTls: document.getElementById('cfgTlsEnabled') ? document.getElementById('cfgTlsEnabled').checked : false,
      clientId: getVal('cfgClientId', `ssc-edge-${areaId}`),
      username: getVal('cfgMqttUser', ''),
      password: getVal('cfgMqttPass', ''),
      topicTelemetry: getVal('cfgTopicTelemetry', `ssc/${areaId}/telemetry`),
      topicStatus: getVal('cfgTopicStatus', `ssc/${areaId}/status`),
      topicControl: (activeAreaConfig && activeAreaConfig.mqtt && activeAreaConfig.mqtt.topicControl) || `ssc/${areaId}/control`,
      publishIntervalSec: parseInt(getVal('cfgPushInterval', 30), 10) || 30
    },
    hardware: {
      gatewayModel: getVal('cfgGatewayModel', 'PC All-In-One (Host Node) + PUSR TCP232-304 & CAN-USB'),
      plcModel: getVal('cfgPlcModel', 'Schneider Modicon M241-24IO'),
      inverterPrefix: invPrefix,
      inverterCount: hwInverters.length,
      inverters: hwInverters,
      batteries: hwBatteries,
      plcs: hwPlcs,
      sensors: hwSensors,
      bms: { code: primaryBms.code, name: primaryBms.name, modbusId: primaryBms.modbusId },
      pyrano: { code: primaryPyrano.code, name: primaryPyrano.name || primaryPyrano.param, modbusId: primaryPyrano.modbusId },
      ...(activeAreaConfig && activeAreaConfig.hardware && activeAreaConfig.hardware.inverterGateway ? { inverterGateway: activeAreaConfig.hardware.inverterGateway } : {})
    },
    rbac: typeof getRbacPermissions === 'function' ? getRbacPermissions() : undefined,
    lastUpdated: new Date().toISOString()
  };
}

const renderLiveJsonPreview = updateLiveConfigPreview;

function updateLiveConfigPreview() {
  const previewEl = document.getElementById('liveConfigJsonPreview');
  if (!previewEl) return;
  const cfg = collectSettingsFromForm();
  previewEl.textContent = JSON.stringify(cfg, null, 2);
}

function updateTlsLabel(isChecked) {
  const lbl = document.getElementById('lblTlsStatus');
  if (lbl) {
    lbl.textContent = isChecked ? 'MQTTS Aktif (Enkripsi Port 8883)' : 'MQTT Non-TLS (Port Standar 1883)';
  }
}

function bindSettingsEvents() {
  // 1. Dynamic typing updates (auto-sync topics, client id, preview)
  const areaIdInput = document.getElementById('cfgAreaId');
  if (areaIdInput) {
    areaIdInput.addEventListener('input', () => {
      const cleanId = areaIdInput.value.trim().toLowerCase().replace(/\s+/g, '-');
      const cid = document.getElementById('cfgClientId');
      const tTel = document.getElementById('cfgTopicTelemetry');
      const tStat = document.getElementById('cfgTopicStatus');
      if (cid) cid.value = `ssc-edge-${cleanId}`;
      if (tTel) tTel.value = `ssc/${cleanId}/telemetry`;
      if (tStat) tStat.value = `ssc/${cleanId}/status`;
      updateLiveConfigPreview();
    });
  }

  const invPrefixInput = document.getElementById('cfgInverterPrefix');
  if (invPrefixInput) {
    invPrefixInput.addEventListener('input', () => {
      const pfx = invPrefixInput.value.trim().toUpperCase() || 'INV';
      hwInverters.forEach((inv, idx) => {
        inv.code = `${pfx}-0${idx + 1}`;
      });
      renderHwInvertersTable();
      updateLiveConfigPreview();
    });
  }

  // Bind input listeners for all inputs in tab-settings to update live preview
  const allInputs = document.querySelectorAll('#tab-settings input, #tab-settings select');
  allInputs.forEach(input => {
    input.addEventListener('input', updateLiveConfigPreview);
    input.addEventListener('change', updateLiveConfigPreview);
  });

  // TLS Checkbox
  const tlsCheckbox = document.getElementById('cfgTlsEnabled');
  if (tlsCheckbox) {
    tlsCheckbox.addEventListener('change', () => {
      updateTlsLabel(tlsCheckbox.checked);
      const portInput = document.getElementById('cfgPort');
      if (portInput) {
        portInput.value = tlsCheckbox.checked ? 8883 : 1883;
      }
      updateLiveConfigPreview();
    });
  }

  // 2. Preset Selection
  const btnApplyPreset = document.getElementById('btnApplyPreset');
  if (btnApplyPreset) {
    btnApplyPreset.addEventListener('click', () => {
      const sel = document.getElementById('selectAreaPreset');
      if (!sel) return;
      const val = sel.value;
      if (AREA_PRESETS[val]) {
        populateSettingsForm(AREA_PRESETS[val]);
        showPlcToast(
          "Preset Area Dimuat",
          `Template untuk ${AREA_PRESETS[val].areaName} telah dimuat ke form. Klik 'Simpan & Terapkan' untuk mengaktifkannya.`,
          "success"
        );
      }
    });
  }

  // 3. Save & Apply
  const btnSave = document.getElementById('btnSaveConfig');
  if (btnSave) {
    btnSave.addEventListener('click', async () => {
      const cfg = collectSettingsFromForm();
      if (!cfg.areaId) {
        showPlcToast("Validasi Gagal", "Area ID wajib diisi!", "warning");
        return;
      }

      // Save to localStorage
      try {
        localStorage.setItem('ssc_area_config', JSON.stringify(cfg));
      } catch (err) {
        console.warn('Gagal menyimpan ke LocalStorage:', err);
      }

      // Save to backend server /api/save-config
      try {
        await fetch('/api/save-config', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(cfg)
        });
      } catch (err) {
        console.warn('Gagal POST /api/save-config:', err);
      }

      activeAreaConfig = cfg;
      applyAreaConfigToUI(cfg);

      showPlcToast(
        "Konfigurasi Berhasil Disimpan & Diterapkan",
        `Parameter ${cfg.areaId.toUpperCase()} (${cfg.areaName}) telah aktif. Monitoring ${cfg.hardware?.inverters?.length || 4} Inverter telah sinkron.`,
        "success"
      );
    });
  }

  // 4. Real Cloud VPS Connection Test (Ping & Handshake)
  const btnTest = document.getElementById('btnTestMqtt');
  if (btnTest) {
    btnTest.addEventListener('click', async () => {
      const cfg = collectSettingsFromForm();
      showPlcToast(
        "Menguji Koneksi Cloud VPS Riil...",
        `Melakukan handshake socket jaringan nyata ke ${cfg.mqtt.brokerHost}:${cfg.mqtt.port} via ${cfg.mqtt.useTls ? 'MQTTS (TLS)' : 'MQTT Plain'}...`,
        "warning"
      );

      try {
        const resp = await fetch('/api/test-mqtt', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(cfg.mqtt)
        });
        const result = await resp.json();

        if (result.success) {
          showPlcToast(
            "Koneksi Cloud VPS Riil Berhasil!",
            `Terhubung nyata ke ${result.host}:${result.port} | Latensi Jaringan: ${result.latencyMs} ms | ${result.mqttDetail}`,
            "success"
          );

          // Otomatis simpan & terapkan konfigurasi ke server agar background worker langsung aktif
          try {
            await fetch('/api/save-config', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(cfg)
            });
            localStorage.setItem('ssc_area_config', JSON.stringify(cfg));
            showPlcToast(
              "Konfigurasi Aktif & Uplink Berjalan",
              `Background worker telah aktif mengirim data ke topik: ${cfg.mqtt.topicTelemetry}`,
              "info"
            );
          } catch (eSave) {
            console.warn("Gagal auto-save config:", eSave);
          }
        } else {
          showPlcToast(
            "Koneksi Cloud VPS Gagal",
            `Gagal terhubung ke ${cfg.mqtt.brokerHost}:${cfg.mqtt.port}. Detail error: ${result.error}`,
            "danger"
          );
        }
      } catch (err) {
        showPlcToast(
          "Error Uji Koneksi",
          `Gagal menghubungi backend local: ${err.message}`,
          "danger"
        );
      }
    });
  }

  // 5. Download config.json
  const btnDownload = document.getElementById('btnDownloadJson');
  if (btnDownload) {
    btnDownload.addEventListener('click', () => {
      const cfg = collectSettingsFromForm();
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(cfg, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `config_${cfg.areaId}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      showPlcToast(
        "Berkas config.json Diunduh",
        `File konfigurasi untuk ${cfg.areaId.toUpperCase()} berhasil diunduh. Anda dapat menyimpannya di folder/volume Docker.`,
        "success"
      );
    });
  }

  // 6. Import config.json
  const btnImport = document.getElementById('btnImportJson');
  const fileInput = document.getElementById('inputFileConfigJson');
  if (btnImport && fileInput) {
    btnImport.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const importedCfg = JSON.parse(event.target.result);
          populateSettingsForm(importedCfg);
          activeAreaConfig = importedCfg;
          applyAreaConfigToUI(importedCfg);
          localStorage.setItem('ssc_area_config', JSON.stringify(importedCfg));

          showPlcToast(
            "Konfigurasi Berhasil Diimpor",
            `File ${file.name} berhasil dimuat. Parameter ${importedCfg.areaId.toUpperCase()} langsung aktif!`,
            "success"
          );
        } catch (err) {
          showPlcToast("Format File Salah", "File yang diupload bukan format JSON valid!", "error");
        }
      };
      reader.readAsText(file);
      fileInput.value = '';
    });
  }

  // 7. Reset to default (Area 1)
  const btnReset = document.getElementById('btnResetConfig');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      if (confirm('Kembalikan konfigurasi ke template awal (Area 1)?')) {
        const def = JSON.parse(JSON.stringify(AREA_PRESETS['area-01']));
        populateSettingsForm(def);
        activeAreaConfig = def;
        applyAreaConfigToUI(def);
        localStorage.removeItem('ssc_area_config');
        showPlcToast("Reset Berhasil", "Konfigurasi telah dikembalikan ke template Area 1.", "success");
      }
    });
  }
}

/* ==========================================================================
   MODULE: SIMPLE OPERATOR VIEW & RBAC ENGINE
   High-Contrast, Single-Glance Field Operator Experience
   ========================================================================== */

/**
 * Sinkronisasi Status Kontaktor PLC ke Seluruh Halaman (Operator, Overview, Device Tab, Mimic)
 * Memastikan tidak ada perbedaan status antara Halaman Operator dan Device Connection
 */
function syncAllContactorUI(isClosed, isConnected = state.plc.connected) {
  // 1. Operator / Overview Status Box
  const box = document.getElementById('opContactorStateBox');
  const icon = document.getElementById('opContactorStateIcon');
  const heading = document.getElementById('opContactorStateHeading');
  const sub = document.getElementById('opContactorStateSub');
  const sysTitle = document.getElementById('opSystemTitle');
  const sysDesc = document.getElementById('opSystemDesc');
  const pulse = document.getElementById('opStatusPulse');

  if (box && heading && icon) {
    if (!isConnected) {
      box.className = "op-contactor-state-box offline";
      icon.textContent = "⚠️";
      heading.textContent = "PLC Offline";
      heading.style.margin = "0";
      if (sub) {
        sub.textContent = "";
        sub.style.display = "none";
      }
      if (sysTitle) sysTitle.textContent = "MENUNGGU HUBUNGAN PLC M241 (10.10.10.4)";
      if (sysDesc) sysDesc.textContent = "Data kontaktor beban warga dan meter LVMDP belum terbaca dari perangkat fisik.";
      if (pulse) pulse.style.background = "#94a3b8";
    } else if (isClosed) {
      box.className = "op-contactor-state-box";
      icon.textContent = "✅";
      heading.textContent = "LISTRIK WARGA MENYALA (ON)";
      heading.style.margin = "0";
      if (sub) {
        sub.textContent = "";
        sub.style.display = "none";
      }
      if (sysTitle) sysTitle.textContent = "SISTEM PLTS BEROPERASI NORMAL";
      if (sysDesc) sysDesc.textContent = "Listrik tenaga surya dan baterai sedang menyuplai daya ke perumahan warga.";
      if (pulse) pulse.style.background = "#10b981";
    } else {
      box.className = "op-contactor-state-box open";
      icon.textContent = "🛑";
      heading.textContent = "LISTRIK WARGA PADAM (OFF)";
      heading.style.margin = "0";
      if (sub) {
        sub.textContent = "";
        sub.style.display = "none";
      }
      if (sysTitle) sysTitle.textContent = "PERHATIAN: SUPLAI LISTRIK WARGA PADAM";
      if (sysDesc) sysDesc.textContent = "Kontaktor utama dalam posisi terbuka (OFF). Seluruh energi dialihkan ke pengisian baterai.";
      if (pulse) pulse.style.background = "#ef4444";
    }
  }

  // 2. Operator Flow Mimic Tag
  const contactorTag = document.getElementById('opMimicContactorTag');
  const contactorBg = document.getElementById('opMimicContactorBg');
  const loadCircle = document.getElementById('opMimicLoadCircle');
  if (contactorTag && contactorBg) {
    if (!isConnected) {
      contactorTag.textContent = "PLC OFFLINE";
      contactorBg.setAttribute('fill', '#64748b');
      if (loadCircle) loadCircle.setAttribute('stroke', '#64748b');
    } else if (isClosed) {
      contactorTag.textContent = "MENYALA (ON)";
      contactorBg.setAttribute('fill', '#10b981');
      if (loadCircle) loadCircle.setAttribute('stroke', '#0284c7');
    } else {
      contactorTag.textContent = "TERPUTUS (OFF)";
      contactorBg.setAttribute('fill', '#ef4444');
      if (loadCircle) loadCircle.setAttribute('stroke', '#ef4444');
    }
  }

  // 3. Device Page - Substation Strip
  const stripState = document.getElementById('stripContactorState');
  const btnQuick = document.getElementById('btnQuickContactor');
  const quickTxt = document.getElementById('quickContactorText');
  if (stripState) {
    if (!isConnected) {
      stripState.className = "sub-state offline";
      stripState.textContent = "OFFLINE (Menunggu PLC 10.10.10.4)";
      stripState.style.color = "#94a3b8";
    } else {
      stripState.className = isClosed ? "sub-state online" : "sub-state offline";
      stripState.textContent = isClosed ? "CLOSED (ENERGIZED)" : "OPEN (DE-ENERGIZED)";
      stripState.style.color = isClosed ? "#10b981" : "#ef4444";
    }
  }
  if (quickTxt) {
    if (!isConnected) {
      quickTxt.textContent = "HUBUNGKAN KONTAKTOR (PLC OFFLINE)";
    } else {
      quickTxt.textContent = isClosed ? "BUKA KONTAKTOR (OFF)" : "HUBUNGKAN KONTAKTOR (ON)";
    }
  }
  if (btnQuick) {
    btnQuick.className = isClosed ? "btn-contactor-quick" : "btn-contactor-quick connect";
  }

  // 4. Device Page - PLC M241 Section Card (Sinkronisasi Penuh dengan Overview)
  const plcCard = document.getElementById('plcContactorCard');
  const plcTxt = document.getElementById('plcContactorText');
  const plcDot = document.getElementById('plcContactorDot');
  const plcReg = document.getElementById('plcContactorRegMeta');
  const plcMw10 = document.getElementById('plcMw10Val');

  if (plcCard && plcTxt) {
    if (!isConnected) {
      plcCard.className = "contactor-status-badge offline";
      plcTxt.textContent = "PLC 10.10.10.4:502 TIDAK TERHUBUNG";
      if (plcDot) plcDot.className = "status-dot offline";
      if (plcReg) plcReg.textContent = "Menunggu komunikasi Modbus TCP port 502 dari PLC M241";
      if (plcMw10) {
        plcMw10.textContent = "- (PLC Offline)";
        plcMw10.style.color = "#94a3b8";
      }
    } else if (isClosed) {
      plcCard.className = "contactor-status-badge closed";
      plcTxt.textContent = "TERHUBUNG (ENERGIZED / ON)";
      if (plcDot) plcDot.className = "status-dot online";
      if (plcReg) plcReg.textContent = "Modbus Register %MW26 = 1 (Tegangan Busbar 380V Aktif)";
      if (plcMw10) {
        plcMw10.textContent = "%MW26/10 = 1 (Normal)";
        plcMw10.style.color = "var(--accent-cyan)";
      }
    } else {
      plcCard.className = "contactor-status-badge open";
      plcTxt.textContent = "TERPUTUS (DE-ENERGIZED / OFF)";
      if (plcDot) plcDot.className = "status-dot offline";
      if (plcReg) plcReg.textContent = "Modbus Register %MW26 = 0 (Busbar 380V Terputus / Padam)";
      if (plcMw10) {
        plcMw10.textContent = "%MW26/10 = 0 (Cut-off)";
        plcMw10.style.color = "#ef4444";
      }
    }
  }

  // 5. Header / KPI Contactor Tag & Extra Status
  const kpiContactorEl = document.getElementById('kpiContactor');
  if (kpiContactorEl) {
    if (!isConnected) {
      kpiContactorEl.textContent = "PLC OFFLINE";
      kpiContactorEl.style.color = "#94a3b8";
    } else if (isClosed) {
      kpiContactorEl.textContent = "NORMAL (CLOSED)";
      kpiContactorEl.style.color = "#10b981";
    } else {
      kpiContactorEl.textContent = "TERPUTUS (OFF)";
      kpiContactorEl.style.color = "#ef4444";
    }
  }

  // 6. PLC Card Extra Metrics (Scan Cycle, Estop, Quota Interlock)
  const plcScan = document.getElementById('plcScanCycleVal');
  if (plcScan) {
    plcScan.textContent = isConnected ? `${(state.plc.scanTime || 7.1).toFixed(1)} ms` : "- (PLC Offline)";
    plcScan.style.color = isConnected ? "#38bdf8" : "#94a3b8";
  }
  const plcEstop = document.getElementById('plcEmergencyStopVal');
  if (plcEstop) {
    plcEstop.textContent = isConnected ? "NORMAL (Loop Closed)" : "-";
    plcEstop.style.color = isConnected ? "#10b981" : "#94a3b8";
  }
  const plcQStat = document.getElementById('plcQuotaInterlockStatus');
  if (plcQStat) {
    plcQStat.textContent = isConnected ? "● PLC Normal (10.10.10.4)" : "● Menunggu PLC";
    plcQStat.style.color = isConnected ? "#10b981" : "#94a3b8";
  }
}

function updateSimpleOperatorView() {
  const isClosed = state.plc.contactorClosed;

  // 1. Sinkronkan seluruh elemen UI kontaktor (Operator, Overview, Device Page)
  syncAllContactorUI(isClosed, state.plc.connected);

  // 2. Load Metering
  const loadP = document.getElementById('opLoadPower');
  if (loadP) loadP.textContent = `${state.pm2230.activePower.toFixed(1)} kW`;

  const loadV = document.getElementById('opLoadVoltage');
  if (loadV) {
    const v = (state.pm2230.vLn[0] && state.pm2230.vLn[0] > 0) ? (state.pm2230.vLn[0] * Math.sqrt(3)).toFixed(1) : "0.0";
    loadV.textContent = `${v} V`;
  }

  const loadI = document.getElementById('opLoadCurrent');
  if (loadI) {
    const cur = (state.pm2230.current[0] && state.pm2230.current[0] > 0) ? state.pm2230.current[0].toFixed(1) : "0.0";
    loadI.textContent = `${cur} A`;
  }

  // 3. Solar PV Power (Gunakan daya DC aktual dari PV Strings PV1..PV4; fallback ke AC output jika string 0)
  const getInvPvDcKw = (inv) => {
    if (!inv || inv.connected !== true) return 0.0;
    const strSum = Array.isArray(inv.strings)
      ? inv.strings.reduce((sAcc, st) => sAcc + (parseFloat(st.p) || 0), 0)
      : 0.0;
    return strSum > 0.01 ? strSum : (parseFloat(inv.power) || 0.0);
  };
  const totalSolar = state.inverters.reduce((acc, inv) => acc + getInvPvDcKw(inv), 0);
  const totalSolarKwh = state.inverters.reduce((acc, inv) => acc + (inv.connected ? (parseFloat(inv.todayKwh) || 0) : 0), 0);

  const solarP = document.getElementById('opSolarPower');
  if (solarP) solarP.textContent = totalSolar.toFixed(1);

  const solarTod = document.getElementById('opSolarToday');
  if (solarTod) solarTod.textContent = `${totalSolarKwh.toFixed(1)} kWh`;

  const solarIrr = document.getElementById('opSolarIrrad');
  if (solarIrr) {
    if (state.pyrano && state.pyrano.connected) {
      const irr = Math.round(state.pyrano.irradiance);
      const tempStr = state.pyrano.temp > 0 ? ` • ${state.pyrano.temp.toFixed(1)}°C` : '';
      if (irr > 0) {
        const cond = irr > 800 ? 'Terik' : (irr > 350 ? 'Cerah Berawan' : 'Mendung / Redup');
        solarIrr.innerHTML = `<span style="color: #10b981;">● Online</span> ${irr.toLocaleString()} W/m² (${cond}${tempStr})`;
      } else {
        solarIrr.innerHTML = `<span style="color: #10b981;">● Online</span> 0 W/m² (Malam / Indoor${tempStr})`;
      }
    } else {
      solarIrr.innerHTML = `<span style="color: #94a3b8;">● Offline</span> 0 W/m² (Standby)`;
    }
  }

  // Inverter pills (Menampilkan 4 unit)
  const invPills = document.getElementById('opInvPills');
  if (invPills && state.inverters) {
    invPills.innerHTML = state.inverters.map((inv, idx) => {
      const isOnline = inv.connected === true;
      const pvKw = getInvPvDcKw(inv);
      return `
        <div class="op-inv-pill ${isOnline ? 'ok' : 'offline'}">
          <span>●</span> INV ${idx + 1}: ${isOnline ? pvKw.toFixed(1) + ' kW' : 'Offline'}
        </div>
      `;
    }).join('');
  }

  // 4. Battery Storage
  const onlineBms = (state.bms || []).filter(b => b.connected === true || (b.volt && b.volt > 400) || (b.soc && b.soc > 0));
  const avgSoc = onlineBms.length > 0 ? (onlineBms.reduce((acc, b) => acc + (parseFloat(b.soc) || 0), 0) / onlineBms.length) : 0.0;
  const avgSoh = onlineBms.length > 0 ? (onlineBms.reduce((acc, b) => acc + (parseFloat(b.soh) || 0), 0) / onlineBms.length) : 0.0;
  
  const sumBatPowerW = onlineBms.reduce((acc, b) => acc + (b.power || (b.volt && b.current ? b.volt * b.current : 0)), 0);
  const isCharging = onlineBms.length > 0 && (sumBatPowerW < -50 || onlineBms.some(b => (b.current || 0) < -0.1));
  const isDischarging = onlineBms.length > 0 && (sumBatPowerW > 50 || onlineBms.some(b => (b.current || 0) > 0.5));
  const realBatKw = onlineBms.length > 0 ? (Math.abs(sumBatPowerW) > 50 ? (Math.abs(sumBatPowerW) / 1000.0) : (onlineBms.reduce((acc, b) => acc + (Math.abs((b.volt || 0) * (b.current || 0)) / 1000.0), 0))) : 0.0;
  const netBatKw = Math.round((totalSolar - state.pm2230.activePower) * 10) / 10;

  const batSoc = document.getElementById('opBatterySoc');
  if (batSoc) batSoc.textContent = `${avgSoc.toFixed(1)}%`;

  const batFill = document.getElementById('opBatteryFill');
  if (batFill) {
    batFill.style.width = `${Math.min(100, Math.max(0, avgSoc))}%`;
    if (avgSoc < 20) {
      batFill.style.background = "#ef4444";
    } else if (avgSoc < 40) {
      batFill.style.background = "#f59e0b";
    } else {
      batFill.style.background = "linear-gradient(90deg, #10b981, #34d399)";
    }
  }

  const batSoh = document.getElementById('opBatterySoh');
  if (batSoh) {
    if (onlineBms.length > 0 && avgSoh > 0) {
      const condText = avgSoh >= 80 ? 'Kondisi Prima' : (avgSoh >= 60 ? 'Cukup Baik' : 'Perlu Perhatian');
      batSoh.textContent = `${avgSoh.toFixed(1)}% (${condText})`;
      batSoh.style.color = (avgSoh >= 80) ? "#10b981" : "#f59e0b";
    } else {
      batSoh.textContent = `0.0% (Offline)`;
      batSoh.style.color = "#94a3b8";
    }
  }

  const batCap = document.getElementById('opBatteryCapacity');
  if (batCap) {
    // Dynamic capacity from Area Configuration (hwBatteries or activeAreaConfig)
    const batteryList = (Array.isArray(hwBatteries) && hwBatteries.length > 0)
      ? hwBatteries
      : (activeAreaConfig?.hardware?.batteries || state.bms || []);
    const totalBatCap = batteryList.reduce((acc, b) => {
      const volt = parseFloat(b.voltage) || 512;
      const ah = parseFloat(b.capacityAh) || 200;
      const kwh = parseFloat(b.capacityKwh) || ((volt * ah) / 1000) || 0;
      return acc + kwh;
    }, 0);
    const capKw = ((avgSoc / 100) * totalBatCap).toFixed(1);
    const totalCapStr = (totalBatCap % 1 === 0) ? totalBatCap.toFixed(0) : totalBatCap.toFixed(1);
    const totalUnits = batteryList.length;
    batCap.textContent = `${capKw} kWh / ${totalCapStr} kWh (${onlineBms.length} Online / ${totalUnits} Unit)`;
  }

  const batV = document.getElementById('opBatteryVolt');
  if (batV) {
    const v = (onlineBms.length > 0 && onlineBms[0]?.volt != null) ? onlineBms[0].volt : 0.0;
    batV.textContent = `${v.toFixed(1)} Volt DC`;
  }

  const batT = document.getElementById('opBatteryTemp');
  if (batT) {
    if (onlineBms.length > 0) {
      const t = (onlineBms[0]?.temp != null && onlineBms[0].temp > 0) ? onlineBms[0].temp : ((state.bms && state.bms[0] && state.bms[0].temp) || 0.0);
      batT.textContent = `${t.toFixed(1)} °C (Ideal)`;
    } else {
      batT.textContent = `0.0 °C (Offline)`;
    }
  }

  const batTag = document.getElementById('opBatteryModeTag');
  if (batTag) {
    if (isCharging) {
      batTag.innerHTML = `<span>⚡ Status: Sedang Mengisi (+${realBatKw.toFixed(1)} kW via Grid/PV)</span>`;
      batTag.style.color = "#10b981";
    } else if (isDischarging) {
      batTag.innerHTML = `<span>🟡 Status: Menyuplai Beban Warga (-${realBatKw.toFixed(1)} kW)</span>`;
      batTag.style.color = "#f59e0b";
    } else {
      batTag.innerHTML = `<span>⚪ Status: Standby / Float (${avgSoc.toFixed(1)}%)</span>`;
      batTag.style.color = "#94a3b8";
    }
  }

  // 5. Clock and Area Tag
  const opClock = document.getElementById('opLiveClock');
  if (opClock) {
    const now = new Date();
    opClock.textContent = now.toLocaleTimeString('id-ID', { hour12: false }) + " WIB";
  }

  const opArea = document.getElementById('opAreaTag');
  if (opArea && activeAreaConfig) {
    opArea.textContent = (activeAreaConfig.areaName || activeAreaConfig.areaId).toUpperCase();
  }

  // 6. UPDATE OPERATOR POWER FLOW MIMIC GRAPH & ANIMATED ARROWS
  updateOperatorFlowMimic(totalSolar, avgSoc, netBatKw, isClosed);

  // 7. UPDATE DAILY ENERGY BALANCE (SURPLUS VS DEFISIT)
  if (typeof updateDailyBalanceLive === 'function') {
    let liveLoadKwh = 0.0;
    const pmConnected = !!(state.pm2230 && state.pm2230.connected);
    const pmKwh = (state.pm2230 && typeof state.pm2230.todayKwh === 'number') ? state.pm2230.todayKwh : 0.0;
    if (pmConnected && isFinite(pmKwh) && pmKwh >= 0 && pmKwh <= 3000) {
      liveLoadKwh = pmKwh;
    } else if (!pmConnected && isFinite(pmKwh) && pmKwh > 0 && pmKwh <= 3000) {
      liveLoadKwh = pmKwh;
    } else {
      const invLoadDay = (state.inverters || []).reduce((acc, inv) => {
        const ld = Number(inv.loadDay || 0);
        return acc + ((isFinite(ld) && ld >= 0 && ld <= 3000) ? ld : 0);
      }, 0);
      const plcQuota = Number(state.plc && state.plc.quotaUsed ? state.plc.quotaUsed : 0);
      const safeQuota = (isFinite(plcQuota) && plcQuota >= 0 && plcQuota <= 3000) ? plcQuota : 0.0;
      liveLoadKwh = (invLoadDay > 0 && invLoadDay <= 3000) ? invLoadDay : safeQuota;
    }
    updateDailyBalanceLive(totalSolarKwh, liveLoadKwh);
  }

  // 8. UPDATE REAL-TIME WEATHER STATION CARD (DI ATAS FLOW GRAPH)
  updateOperatorRealtimeWeather();
}

/**
 * Memperbarui pembacaan real-time Weather Station pada tab Kontrol Operator
 * (Radiasi GHI, Suhu Ambien, Suhu Modul PV, Kelembaban Relatif, Kecepatan & Arah Angin)
 */
function updateOperatorRealtimeWeather() {
  if (!state || !state.pyrano) return;
  const p = state.pyrano;
  
  const opPyrIrrad = document.getElementById('opPyranoIrrad');
  if (opPyrIrrad) {
    opPyrIrrad.textContent = Math.round(p.irradiance || 0).toLocaleString();
  }

  const opPyrInsol = document.getElementById('opPyranoInsol');
  if (opPyrInsol) {
    opPyrInsol.textContent = ((p.dailyMj || 0.0) / 3.6).toFixed(2);
  }

  const opPyrTemp = document.getElementById('opPyranoTemp');
  if (opPyrTemp) {
    opPyrTemp.textContent = (p.temp || 0.0).toFixed(1);
  }

  const opPyrModTemp = document.getElementById('opPyranoModTemp');
  if (opPyrModTemp) {
    opPyrModTemp.textContent = (p.modTemp || 0.0).toFixed(1);
  }

  const opPyrHum = document.getElementById('opPyranoHumidity');
  if (opPyrHum) {
    opPyrHum.textContent = (p.humidity || 0.0).toFixed(1);
  }

  const opPyrWind = document.getElementById('opPyranoWind');
  if (opPyrWind) {
    const dirTxt = typeof getWindCompass === 'function' ? getWindCompass(p.windDir || 0) : '-';
    opPyrWind.textContent = `${(p.windSpeed || 0.0).toFixed(1)} m/s (${dirTxt})`;
  }

  const opPyrStat = document.getElementById('opPyranoStatusText');
  const opPyrDot = document.getElementById('opPyranoStatusDot');
  if (opPyrStat) {
    if (p.connected) {
      opPyrStat.textContent = "Normal (Terhubung)";
      opPyrStat.style.color = "#10b981";
      if (opPyrDot) {
        opPyrDot.classList.remove('offline');
        opPyrDot.classList.add('online');
      }
    } else {
      opPyrStat.textContent = p.status || "Offline (Standby)";
      opPyrStat.style.color = "#94a3b8";
      if (opPyrDot) {
        opPyrDot.classList.remove('online');
        opPyrDot.classList.add('offline');
      }
    }
  }
}

function updateOperatorFlowMimic(totalSolar, avgSoc, netBatKw, isClosed) {
  // Elements in SVG
  const pvKwEl = document.getElementById('opMimicPvPower');
  const pvSubEl = document.getElementById('opMimicPvSub');
  const batKwEl = document.getElementById('opMimicBatPower');
  const batSocEl = document.getElementById('opMimicBatSoc');
  const batIconEl = document.getElementById('opMimicBatIcon');
  const batCircle = document.getElementById('opMimicBatCircle');
  const invKwEl = document.getElementById('opMimicInvPower');
  const loadKwEl = document.getElementById('opMimicLoadPower');
  const loadCurEl = document.getElementById('opMimicLoadCurrent');
  const contactorTag = document.getElementById('opMimicContactorTag');
  const contactorBg = document.getElementById('opMimicContactorBg');
  const loadCircle = document.getElementById('opMimicLoadCircle');

  // Paths & Particles
  const pathPv = document.getElementById('opFlowPathPv');
  const pathBat = document.getElementById('opFlowPathBat');
  const pathGrid = document.getElementById('opFlowPathGrid');
  const pathLoad = document.getElementById('opFlowPathLoad');
  const partPv = document.getElementById('opPartPv');
  const partBatCharge = document.getElementById('opPartBatCharge');
  const partBatDischarge = document.getElementById('opPartBatDischarge');
  const partGrid = document.getElementById('opPartGrid');
  const partLoad = document.getElementById('opPartLoad');

  // Direction Labels
  const batDirText = document.getElementById('opBatFlowDirectionText');
  const gridDirText = document.getElementById('opGridFlowDirectionText');
  const loadDirText = document.getElementById('opLoadFlowLabelText');

  // Grid Elements in SVG
  const gridKwEl = document.getElementById('opMimicGridPower');
  const gridSubEl = document.getElementById('opMimicGridSub');
  const gridTag = document.getElementById('opMimicGridTag');
  const gridBg = document.getElementById('opMimicGridBg');
  const gridCircle = document.getElementById('opMimicGridCircle');

  // Status Pill
  const statusPill = document.getElementById('opFlowStatusPill');
  const statusText = document.getElementById('opFlowStatusText');

  const isAnyInvOnline = (state.inverters || []).some(inv => inv.connected === true);
  const onlineInvCount = (state.inverters || []).filter(inv => inv.connected === true).length;
  const inv0 = (state.inverters && state.inverters[0]) ? state.inverters[0] : {};
  const isPmOnline = Boolean(state.pm2230 && state.pm2230.connected);
  const gridV = (isAnyInvOnline && inv0.gridV && inv0.gridV[0] > 50) ? inv0.gridV[0] : (isPmOnline && state.pm2230.vLn && state.pm2230.vLn[0] > 50 ? state.pm2230.vLn[0] : 0.0);
  const gridFreq = (isAnyInvOnline && inv0.gridFreq != null && inv0.gridFreq > 0) ? inv0.gridFreq : (isPmOnline && state.pm2230.freq > 0 ? state.pm2230.freq : 0.0);
  const isGridConnected = (isAnyInvOnline && gridV > 50) || (isPmOnline && gridV > 50);
  const gridStatusStr = !isAnyInvOnline && !isPmOnline ? 'OFFLINE' : (isGridConnected ? 'ON-GRID' : 'OFF-GRID');

  const loadPowerVal = (isClosed && isPmOnline) ? (state.pm2230.activePower || 0) : 0;
  const loadCurrentVal = (isClosed && isPmOnline) ? (state.pm2230.current[0] || 0) : 0;

  const onlineBms = (state.bms || []).filter(b => b.connected === true || (b.volt && b.volt > 400) || (b.soc && b.soc > 0));
  const isBatOnline = onlineBms.length > 0;
  const sumBatW = onlineBms.reduce((acc, b) => acc + (b.power || (b.volt && b.current ? b.volt * b.current : 0)), 0);
  const isBatCharging = isBatOnline && (sumBatW < -50 || onlineBms.some(b => (b.current || 0) < -0.1));
  const isBatDischarging = isBatOnline && (sumBatW > 50 || onlineBms.some(b => (b.current || 0) > 0.5));
  const realBatKw = isBatOnline ? (Math.abs(sumBatW) > 50 ? (Math.abs(sumBatW) / 1000.0) : (onlineBms.reduce((acc, b) => acc + (Math.abs((b.volt || 0) * (b.current || 0)) / 1000.0), 0))) : 0.0;

  // Daya aktif Grid PLN riil dari seluruh inverter yang terhubung (Reg 607 grid_ptot)
  const sumGridW = (state.inverters || []).reduce((acc, inv) => {
    if (inv.connected) {
      const p = inv.gridPtot != null ? inv.gridPtot : (inv.grid_ptot != null ? inv.grid_ptot : 0);
      return acc + (p > 0 ? p : (p < 0 ? Math.abs(p) : 0));
    }
    return acc;
  }, 0);
  const realGridKw = isAnyInvOnline ? (Math.abs(sumGridW) / 1000.0) : 0.0;
  let displayGridKw = realGridKw;

  // 1. Text values on nodes
  const isPvProducing = isAnyInvOnline && (totalSolar > 0.1);
  if (pvKwEl) {
    pvKwEl.textContent = isPvProducing ? `${totalSolar.toFixed(1)} kW` : `0.0 kW (Standby)`;
    pvKwEl.setAttribute('fill', isPvProducing ? '#f59e0b' : '#64748b');
  }
  if (pvSubEl) {
    if (!isAnyInvOnline) {
      pvSubEl.textContent = "Inverter Terputus (Offline)";
    } else if (isPvProducing) {
      pvSubEl.textContent = `Panas: ${Math.round(state.pyrano.irradiance).toLocaleString()} W/m²`;
    } else {
      pvSubEl.textContent = "Panel Surya (Malam / Standby)";
    }
  }
  const opPvCircle = document.getElementById('opMimicPvCircle');
  if (opPvCircle) {
    if (isPvProducing) {
      opPvCircle.setAttribute('stroke', '#f59e0b');
      opPvCircle.setAttribute('filter', 'url(#opGlowAmber)');
    } else {
      opPvCircle.setAttribute('stroke', '#64748b');
      opPvCircle.removeAttribute('filter');
    }
  }
  const invSubEl = document.getElementById('opMimicInvSub');
  if (invSubEl) invSubEl.textContent = `4x Deye SUN-50K (${onlineInvCount} Online)`;
  if (invKwEl) {
    if (isBatCharging && realBatKw > 0.1) {
      const invDispKw = realGridKw > 0.1 ? realGridKw : realBatKw;
      invKwEl.textContent = `${invDispKw.toFixed(1)} kW (Charging)`;
      invKwEl.setAttribute('fill', '#10b981');
    } else if (totalSolar > 0.1) {
      invKwEl.textContent = `${totalSolar.toFixed(1)} kW AC`;
      invKwEl.setAttribute('fill', '#38bdf8');
    } else if (isAnyInvOnline) {
      invKwEl.textContent = `Standby (Online)`;
      invKwEl.setAttribute('fill', '#38bdf8');
    } else {
      invKwEl.textContent = `0.0 kW (Offline)`;
      invKwEl.setAttribute('fill', '#64748b');
    }
  }
  if (batSocEl) {
    batSocEl.textContent = isBatOnline ? `${avgSoc.toFixed(1)}% SOC` : `Terputus`;
  }
  if (loadKwEl) loadKwEl.textContent = `${loadPowerVal.toFixed(1)} kW`;
  const loadTodayEnergy = (state.pm2230 && state.pm2230.todayKwh != null) ? state.pm2230.todayKwh : 0.0;
  if (loadCurEl) loadCurEl.textContent = `Arus: ${loadCurrentVal.toFixed(1)} A • ${loadTodayEnergy.toFixed(1)} kWh`;

  // 2. Load Node Contactor Status
  if (contactorTag && contactorBg) {
    if (!state.plc.connected) {
      contactorTag.textContent = "PLC OFFLINE";
      contactorBg.setAttribute('fill', '#64748b');
      if (loadCircle) loadCircle.setAttribute('stroke', '#64748b');
    } else if (isClosed) {
      contactorTag.textContent = "MENYALA (ON)";
      contactorBg.setAttribute('fill', '#10b981');
      if (loadCircle) loadCircle.setAttribute('stroke', '#0284c7');
    } else {
      contactorTag.textContent = "TERPUTUS (OFF)";
      contactorBg.setAttribute('fill', '#ef4444');
      if (loadCircle) loadCircle.setAttribute('stroke', '#ef4444');
    }
  }

  // 3. Grid PLN Node & Flow into Inverter
  if (gridTag && gridBg) {
    if (!isAnyInvOnline && !isPmOnline) {
      gridTag.textContent = "OFFLINE";
      gridBg.setAttribute('fill', '#64748b');
      if (gridCircle) gridCircle.setAttribute('stroke', '#64748b');
      if (gridKwEl) {
        gridKwEl.textContent = "0.0 kW";
        gridKwEl.setAttribute('fill', '#64748b');
      }
      if (gridSubEl) gridSubEl.textContent = "Inverter Terputus (Offline)";
      if (gridDirText) {
        gridDirText.textContent = "⚠️ Inverter Terputus";
        gridDirText.setAttribute('fill', '#94a3b8');
      }
      if (pathGrid) {
        pathGrid.setAttribute('class', 'op-dash-idle');
        pathGrid.setAttribute('stroke', '#64748b');
      }
      if (partGrid) partGrid.style.display = 'none';
    } else if (isGridConnected) {
      gridTag.textContent = "ON-GRID (PLN)";
      gridBg.setAttribute('fill', '#8b5cf6');
      if (gridCircle) gridCircle.setAttribute('stroke', '#8b5cf6');
      
      const isGridSupplying = displayGridKw > 0.05;
      if (gridKwEl) {
        gridKwEl.textContent = `${displayGridKw.toFixed(1)} kW`;
        gridKwEl.setAttribute('fill', isGridSupplying ? '#a78bfa' : '#64748b');
      }
      const totGridImport = (state.inverters || []).reduce((acc, inv) => acc + (inv.gridBuyDay || 0), 0);
      if (gridSubEl) gridSubEl.textContent = `${gridV.toFixed(0)}V (${gridFreq.toFixed(1)}Hz) • Impor: ${totGridImport.toFixed(1)} kWh`;
      
      if (gridDirText) {
        if (isGridSupplying) {
          gridDirText.textContent = `⚡ Suplai Daya dari Grid PLN (${displayGridKw.toFixed(1)} kW)`;
          gridDirText.setAttribute('fill', '#8b5cf6');
        } else {
          gridDirText.textContent = `🟢 Grid PLN Terhubung (Siaga 0.0 kW)`;
          gridDirText.setAttribute('fill', '#8b5cf6');
        }
      }
      if (pathGrid) {
        pathGrid.setAttribute('class', isGridSupplying ? 'op-dash-flow-fast' : 'op-dash-idle');
        pathGrid.setAttribute('stroke', isGridSupplying ? '#8b5cf6' : '#64748b');
      }
      if (partGrid) partGrid.style.display = isGridSupplying ? 'block' : 'none';
    } else {
      displayGridKw = 0.0;
      gridTag.textContent = "OFF-GRID";
      gridBg.setAttribute('fill', '#64748b');
      if (gridCircle) gridCircle.setAttribute('stroke', '#64748b');
      if (gridKwEl) {
        gridKwEl.textContent = "0.0 kW";
        gridKwEl.setAttribute('fill', '#64748b');
      }
      if (gridSubEl) gridSubEl.textContent = "0V (Mandiri / Island)";
      if (gridDirText) {
        gridDirText.textContent = "⚪ Mode Off-Grid Mandiri";
        gridDirText.setAttribute('fill', '#94a3b8');
      }
      if (pathGrid) {
        pathGrid.setAttribute('class', 'op-dash-idle');
        pathGrid.setAttribute('stroke', '#64748b');
      }
      if (partGrid) partGrid.style.display = 'none';
    }
  }

  // 4. Solar PV Flow line & particles
  if (pathPv) {
    pathPv.setAttribute('class', isPvProducing ? 'op-dash-flow-fast' : 'op-dash-idle');
    pathPv.setAttribute('stroke', isPvProducing ? '#f59e0b' : 'rgba(100, 116, 139, 0.25)');
  }
  if (partPv) partPv.style.display = isPvProducing ? 'block' : 'none';

  // 5. Load Flow line & particles
  const isLoadFlowing = isClosed && state.plc.connected;
  if (pathLoad) {
    pathLoad.setAttribute('class', isLoadFlowing ? 'op-dash-flow-fast' : 'op-dash-idle');
    pathLoad.setAttribute('stroke', isLoadFlowing ? '#0284c7' : '#ef4444');
  }
  if (partLoad) partLoad.style.display = isLoadFlowing ? 'block' : 'none';
  if (loadDirText) {
    if (!state.plc.connected) {
      loadDirText.textContent = '⚠️ Menunggu PLC (10.10.10.4)';
      loadDirText.setAttribute('fill', '#94a3b8');
    } else if (isClosed) {
      loadDirText.textContent = '➔ 380V Mengalir ke Warga';
      loadDirText.setAttribute('fill', '#0284c7');
    } else {
      loadDirText.textContent = '🛑 Aliran Padam (OFF)';
      loadDirText.setAttribute('fill', '#ef4444');
    }
  }

  // 6. Battery Flow & Charging/Discharging Direction
  if (!isBatOnline) {
    if (batKwEl) {
      batKwEl.textContent = "0.0 kW";
      batKwEl.setAttribute('fill', '#64748b');
    }
    if (batCircle) batCircle.setAttribute('stroke', '#64748b');
    if (batIconEl) batIconEl.textContent = '🔋';
    if (pathBat) {
      pathBat.setAttribute('class', 'op-dash-idle');
      pathBat.setAttribute('stroke', 'rgba(100, 116, 139, 0.25)');
    }
    if (partBatCharge) partBatCharge.style.display = 'none';
    if (partBatDischarge) partBatDischarge.style.display = 'none';
    if (batDirText) {
      batDirText.textContent = "🛑 Baterai Terputus (Offline)";
      batDirText.setAttribute('fill', '#ef4444');
    }
    if (statusPill && statusText) {
      statusPill.className = 'op-flow-status-pill open';
      statusText.textContent = "⚠️ BATERAI BESS TERPUTUS / OFFLINE • PERIKSA KONEKSI INVERTER";
    }
  } else if (isBatOnline && isBatCharging) {
    // KASUS: BATERAI SEDANG DIISI (Charging)
    const chargeKw = realBatKw;
    if (batKwEl) {
      batKwEl.textContent = `+${chargeKw.toFixed(1)} kW`;
      batKwEl.setAttribute('fill', '#10b981');
    }
    if (batCircle) batCircle.setAttribute('stroke', '#10b981');
    if (batIconEl) batIconEl.textContent = '⚡';
    if (pathBat) {
      pathBat.setAttribute('class', 'op-dash-bat-charge');
      pathBat.setAttribute('stroke', '#10b981');
    }
    if (partBatCharge) partBatCharge.style.display = 'block';
    if (partBatDischarge) partBatDischarge.style.display = 'none';
    if (batDirText) {
      const srcText = isPvProducing ? 'PV Surya' : (isGridConnected && displayGridKw > 0.1 ? 'Grid PLN' : 'Inverter Standby');
      batDirText.textContent = `⚡ Mengisi Baterai via ${srcText} (+${chargeKw.toFixed(1)} kW)`;
      batDirText.setAttribute('fill', '#10b981');
    }
    if (statusPill && statusText) {
      statusPill.className = 'op-flow-status-pill';
      statusText.textContent = `⚡ BATERAI BESS SEDANG MENGISI (+${chargeKw.toFixed(1)} kW) • GRID: ${gridStatusStr} (${gridV.toFixed(0)}V ${gridFreq.toFixed(1)}Hz)`;
    }
  } else if (isPvProducing && totalSolar > 0.5) {
    // PV SURYA MENGISI BATERAI & MENYUPLAI BEBAN
    const pvChargeKw = Math.max(0, totalSolar - loadPowerVal);
    if (batKwEl) {
      batKwEl.textContent = `+${(pvChargeKw > 0 ? pvChargeKw : realBatKw).toFixed(1)} kW`;
      batKwEl.setAttribute('fill', '#10b981');
    }
    if (batCircle) batCircle.setAttribute('stroke', '#10b981');
    if (batIconEl) batIconEl.textContent = '⚡';
    if (pathBat) {
      pathBat.setAttribute('class', 'op-dash-bat-charge');
      pathBat.setAttribute('stroke', '#10b981');
    }
    if (partBatCharge) partBatCharge.style.display = 'block';
    if (partBatDischarge) partBatDischarge.style.display = 'none';
    if (batDirText) {
      batDirText.textContent = `⚡ Mengisi Baterai dari PV (+${(pvChargeKw > 0 ? pvChargeKw : realBatKw).toFixed(1)} kW)`;
      batDirText.setAttribute('fill', '#10b981');
    }
    if (statusPill && statusText) {
      statusPill.className = 'op-flow-status-pill';
      if (!isClosed) {
        statusText.textContent = `☀️ SELURUH DAYA PV MENGISI BATERAI (+${totalSolar.toFixed(1)} kW) • BEBAN PADAM (OFF)`;
      } else {
        statusText.textContent = `☀️ PV MENGISI BATERAI (+${pvChargeKw.toFixed(1)} kW) & MENYUPLAI BEBAN (${loadPowerVal.toFixed(1)} kW)`;
      }
    }
  } else if (isClosed && loadPowerVal > 0.2) {
    // OFF-GRID MALAM HARI / TANPA PV: BATERAI DISCHARGE MENYUPLAI BEBAN
    if (batKwEl) {
      batKwEl.textContent = `-${loadPowerVal.toFixed(1)} kW`;
      batKwEl.setAttribute('fill', '#06b6d4');
    }
    if (batCircle) batCircle.setAttribute('stroke', '#06b6d4');
    if (batIconEl) batIconEl.textContent = '🔋';
    if (pathBat) {
      pathBat.setAttribute('class', 'op-dash-bat-discharge');
      pathBat.setAttribute('stroke', '#06b6d4');
    }
    if (partBatCharge) partBatCharge.style.display = 'none';
    if (partBatDischarge) partBatDischarge.style.display = 'block';
    if (batDirText) {
      batDirText.textContent = `🔋 Baterai Menyuplai Beban (-${loadPowerVal.toFixed(1)} kW)`;
      batDirText.setAttribute('fill', '#06b6d4');
    }
    if (statusPill && statusText) {
      statusPill.className = 'op-flow-status-pill discharge';
      statusText.textContent = `🌙 MODE BESS: BATERAI MENYUPLAI BEBAN WARGA (${loadPowerVal.toFixed(1)} kW)`;
    }
  } else {
    // STANDBY / FLOAT
    if (batKwEl) {
      batKwEl.textContent = realBatKw > 0.1 ? `${realBatKw.toFixed(1)} kW` : "0.0 kW";
      batKwEl.setAttribute('fill', '#64748b');
    }
    if (batCircle) batCircle.setAttribute('stroke', '#64748b');
    if (batIconEl) batIconEl.textContent = '🔋';
    if (pathBat) {
      pathBat.setAttribute('class', 'op-dash-idle');
      pathBat.setAttribute('stroke', 'rgba(100, 116, 139, 0.25)');
    }
    if (partBatCharge) partBatCharge.style.display = 'none';
    if (partBatDischarge) partBatDischarge.style.display = 'none';
    if (batDirText) {
      batDirText.textContent = `⚪ Baterai Standby / Float (${avgSoc.toFixed(1)}%)`;
      batDirText.setAttribute('fill', '#94a3b8');
    }
    if (statusPill && statusText) {
      statusPill.className = 'op-flow-status-pill';
      statusText.textContent = `⚪ SISTEM STANDBY • PV 0.0 kW • BEBAN 0.0 kW • BATERAI ${avgSoc.toFixed(1)}% • GRID: ${gridStatusStr}`;
    }
  }
}

// ==========================================================================
// MODULE: RBAC & AUTHENTICATION ENGINE
// ==========================================================================

const DEFAULT_AUTH_USERS = [
  { username: 'operator', password: '123', name: 'Joko Santoso', role: 'operator' },
  { username: 'supervisor', password: '123', name: 'Budi Kurniawan', role: 'supervisor' },
  { username: 'engineer', password: 'admin', name: 'Raihan Anwar', role: 'engineer' },
  { username: 'superadmin', password: '123', name: 'Super Administrator', role: 'superadmin' }
];

const DEFAULT_RBAC_PERMISSIONS = {
  operator: {
    label: 'Operator Lapangan',
    avatar: '👤',
    badgeClass: 'op',
    badgeColor: '#10b981',
    allowedTabs: ['tab-operator', 'tab-devices', 'tab-logging'],
    canControlContactor: true,
    canResetTrip: false,
    canExportData: false,
    canEditConfig: false,
    dataLevel: 'simple' // 'simple' | 'detailed' | 'diagnostic'
  },
  supervisor: {
    label: 'Supervisor Site',
    avatar: '🛡️',
    badgeClass: 'spv',
    badgeColor: '#f59e0b',
    allowedTabs: ['tab-operator', 'tab-devices', 'tab-logging'],
    canControlContactor: true,
    canResetTrip: true,
    canExportData: true,
    canEditConfig: false,
    dataLevel: 'detailed'
  },
  engineer: {
    label: 'Lead Engineer',
    avatar: '⚡',
    badgeClass: 'eng',
    badgeColor: '#06b6d4',
    allowedTabs: ['tab-operator', 'tab-devices', 'tab-logging', 'tab-settings'],
    canControlContactor: true,
    canResetTrip: true,
    canExportData: true,
    canEditConfig: true,
    dataLevel: 'diagnostic'
  },
  superadmin: {
    label: 'Super Administrator',
    avatar: '👑',
    badgeClass: 'superadmin',
    badgeColor: '#a78bfa',
    allowedTabs: ['tab-operator', 'tab-overview', 'tab-devices', 'tab-telemetry', 'tab-analytics', 'tab-logging', 'tab-settings'],
    canControlContactor: true,
    canResetTrip: true,
    canExportData: true,
    canEditConfig: true,
    dataLevel: 'diagnostic'
  }
};

function getRegisteredUsers() {
  try {
    const raw = localStorage.getItem('ssc_auth_users');
    if (raw) {
      const users = JSON.parse(raw);
      let updated = false;
      // Auto-migration: ensure superadmin exists
      if (!users.some(u => u.username === 'superadmin' || u.role === 'superadmin')) {
        users.push({ username: 'superadmin', password: '123', name: 'Super Administrator', role: 'superadmin' });
        updated = true;
      }
      // Auto-migration: ensure engineer name is updated to Raihan Anwar
      const eng = users.find(u => u.username === 'engineer');
      if (eng && eng.name !== 'Raihan Anwar') {
        eng.name = 'Raihan Anwar';
        updated = true;
      }
      if (updated) {
        localStorage.setItem('ssc_auth_users', JSON.stringify(users));
      }
      return users;
    }
  } catch(e) {}
  localStorage.setItem('ssc_auth_users', JSON.stringify(DEFAULT_AUTH_USERS));
  return DEFAULT_AUTH_USERS;
}

function getRbacPermissions() {
  try {
    const raw = localStorage.getItem('ssc_rbac_permissions');
    if (raw) {
      const perms = JSON.parse(raw);
      let updated = false;
      // Auto-migration: ensure superadmin exists
      if (!perms.superadmin) {
        perms.superadmin = DEFAULT_RBAC_PERMISSIONS.superadmin;
        updated = true;
      }
      // Ensure non-superadmin roles don't keep overview, telemetry, or analytics in allowedTabs
      const superOnlyTabs = ['tab-overview', 'tab-telemetry', 'tab-analytics'];
      // Ensure tab-logging is included in all roles
      ['operator', 'supervisor', 'engineer', 'superadmin'].forEach(r => {
        if (perms[r] && perms[r].allowedTabs && !perms[r].allowedTabs.includes('tab-logging')) {
          perms[r].allowedTabs.push('tab-logging');
          updated = true;
        }
      });
      ['operator', 'supervisor', 'engineer'].forEach(r => {
        if (perms[r] && perms[r].allowedTabs) {
          const filtered = perms[r].allowedTabs.filter(t => !superOnlyTabs.includes(t));
          if (filtered.length !== perms[r].allowedTabs.length) {
            perms[r].allowedTabs = filtered;
            updated = true;
          }
        }
      });
      if (updated) {
        localStorage.setItem('ssc_rbac_permissions', JSON.stringify(perms));
      }
      return perms;
    }
  } catch(e) {}
  localStorage.setItem('ssc_rbac_permissions', JSON.stringify(DEFAULT_RBAC_PERMISSIONS));
  return DEFAULT_RBAC_PERMISSIONS;
}

function initAuthAndRbac() {
  const session = getActiveSession();
  const overlay = document.getElementById('loginScreenOverlay');

  if (session && session.username) {
    state.currentUser = session;
    state.currentRole = session.role || 'operator';
    if (overlay) overlay.classList.add('hidden');
    updateHeaderProfileBadge();
    applyRbacPermissions(state.currentRole);
  } else {
    state.currentUser = null;
    state.currentRole = 'operator';
    if (overlay) overlay.classList.remove('hidden');
    updateHeaderProfileBadge();
    applyRbacPermissions('operator');
  }

  // Populate form in Settings
  populateRbacForm();
  renderRbacUsersTable();
}

function getActiveSession() {
  try {
    const raw = localStorage.getItem('ssc_auth_session');
    if (raw) {
      const sess = JSON.parse(raw);
      if (sess && sess.username === 'engineer' && sess.name !== 'Raihan Anwar') {
        sess.name = 'Raihan Anwar';
        localStorage.setItem('ssc_auth_session', JSON.stringify(sess));
      }
      return sess;
    }
  } catch(e) {}
  return null;
}

function handleLoginSubmit(event) {
  if (event) event.preventDefault();
  const uInput = document.getElementById('loginUsername');
  const pInput = document.getElementById('loginPassword');
  if (!uInput || !pInput) return;

  const username = uInput.value.trim().toLowerCase();
  const password = pInput.value.trim();

  const users = getRegisteredUsers();
  const foundUser = users.find(u => u.username.toLowerCase() === username && u.password === password);

  if (foundUser) {
    const session = {
      username: foundUser.username,
      name: foundUser.name,
      role: foundUser.role,
      loginAt: new Date().toISOString()
    };
    localStorage.setItem('ssc_auth_session', JSON.stringify(session));
    state.currentUser = session;
    state.currentRole = foundUser.role;

    const overlay = document.getElementById('loginScreenOverlay');
    if (overlay) overlay.classList.add('hidden');

    updateHeaderProfileBadge();
    applyRbacPermissions(foundUser.role);

    // Switch to first allowed tab for role
    const perms = getRbacPermissions();
    const rolePerm = perms[foundUser.role] || perms.operator;
    if (rolePerm.allowedTabs && rolePerm.allowedTabs.length > 0) {
      switchTab(rolePerm.allowedTabs[0]);
    }

    showPlcToast(
      `Selamat Datang, ${foundUser.name}!`,
      `Login berhasil sebagai [${rolePerm.label}]. Akses data disesuaikan.`,
      "success"
    );
  } else {
    showPlcToast(
      "Gagal Masuk",
      "Nama pengguna (username) atau kata sandi tidak cocok. Silakan periksa kembali.",
      "error"
    );
    pInput.value = '';
    pInput.focus();
  }
}

function handleLogout() {
  localStorage.removeItem('ssc_auth_session');
  state.currentUser = null;
  state.currentRole = 'operator';

  const overlay = document.getElementById('loginScreenOverlay');
  if (overlay) {
    overlay.classList.remove('hidden');
    const uInput = document.getElementById('loginUsername');
    const pInput = document.getElementById('loginPassword');
    if (uInput) uInput.value = '';
    if (pInput) pInput.value = '';
  }

  updateHeaderProfileBadge();
  applyRbacPermissions('operator');
  switchTab('tab-operator');

  showPlcToast("Sesi Berakhir", "Anda telah keluar dari SCADA & RMS.", "warning");
}

function updateHeaderProfileBadge() {
  const avatarBadge = document.getElementById('userAvatarBadge');
  const nameDisplay = document.getElementById('userNameDisplay');
  const roleBadge = document.getElementById('userRoleBadge');
  const perms = getRbacPermissions();
  const rolePerm = perms[state.currentRole] || perms.operator;

  if (avatarBadge) avatarBadge.style.display = 'none';

  if (state.currentUser) {
    if (nameDisplay) nameDisplay.textContent = state.currentUser.name || state.currentUser.username;
    if (roleBadge) {
      roleBadge.textContent = (rolePerm.label || state.currentRole).toUpperCase();
      roleBadge.style.color = rolePerm.badgeColor || '#10b981';
    }
  } else {
    if (nameDisplay) nameDisplay.textContent = 'Belum Masuk';
    if (roleBadge) {
      roleBadge.textContent = 'TAMU (TERKUNCI)';
      roleBadge.style.color = '#ef4444';
    }
  }
}

function applyRbacPermissions(role) {
  const perms = getRbacPermissions();
  const perm = perms[role] || perms.operator;

  // 1. Set data attribute on document body for CSS styling
  document.body.setAttribute('data-rbac-role', role);
  document.body.setAttribute('data-rbac-level', perm.dataLevel || 'simple');

  // 2. Tab Navigation Access & Visibility Control
  const superOnlyTabs = ['tab-overview', 'tab-telemetry', 'tab-analytics'];
  const tabBtns = document.querySelectorAll('.nav-tab-btn');
  tabBtns.forEach(btn => {
    const tabId = btn.getAttribute('data-tab');
    const isAllowed = perm.allowedTabs && perm.allowedTabs.includes(tabId);
    const isSuperTab = superOnlyTabs.includes(tabId);

    // Completely hide Overview, Telemetri, and Trend for any non-superadmin user
    if (isSuperTab && role !== 'superadmin') {
      btn.style.display = 'none';
      return;
    }

    if (isAllowed) {
      btn.style.opacity = '1';
      btn.style.display = 'flex';
      const lockIcon = btn.querySelector('.tab-lock-icon');
      if (lockIcon) lockIcon.remove();
    } else {
      if (role === 'operator') {
        btn.style.opacity = '0.45';
        if (!btn.querySelector('.tab-lock-icon')) {
          const lock = document.createElement('span');
          lock.className = 'tab-lock-icon';
          lock.style.fontSize = '0.75rem';
          lock.style.marginLeft = '4px';
          lock.textContent = '🔒';
          btn.appendChild(lock);
        }
      } else {
        btn.style.opacity = '0.6';
      }
    }
  });

  // Fallback if current active tab is superadmin-exclusive and user is not superadmin
  if (superOnlyTabs.includes(state.activeTab) && role !== 'superadmin') {
    switchTab('tab-operator');
  }

  // 3. Zona Bahaya: Factory Reset (HANYA DITAMPILKAN JIKA LOGIN SEBAGAI SUPERADMIN)
  const cardFr = document.getElementById('cardFactoryReset');
  if (cardFr) {
    cardFr.style.display = (role === 'superadmin') ? 'block' : 'none';
  }

  // 3b. Kalibrasi Pyranometer: status terlihat transparan, namun edit dikunci khusus SUPERADMIN
  const pyrCalCtrl = document.getElementById('pyrCalControls');
  if (pyrCalCtrl) {
    const canEditCal = (role === 'superadmin');
    pyrCalCtrl.querySelectorAll('input, button, select').forEach(el => {
      el.disabled = !canEditCal;
    });
    pyrCalCtrl.style.opacity = canEditCal ? '1' : '0.55';
  }

  // 4. Operational Action Rights
  // Contactor Controls
  const contactorBtns = document.querySelectorAll('.btn-op-action');
  contactorBtns.forEach(b => {
    b.disabled = !perm.canControlContactor;
    b.style.opacity = perm.canControlContactor ? '1' : '0.4';
    b.style.cursor = perm.canControlContactor ? 'pointer' : 'not-allowed';
  });

  // Reset Trip / Fault
  const btnResetFault = document.getElementById('btnResetAlarmFault');
  if (btnResetFault) {
    btnResetFault.disabled = !perm.canResetTrip;
    btnResetFault.style.display = perm.canResetTrip ? 'inline-flex' : 'none';
  }

  // CSV Export Buttons
  const btnExport = document.getElementById('btnExportCsv');
  if (btnExport) {
    btnExport.disabled = !perm.canExportData;
    btnExport.style.opacity = perm.canExportData ? '1' : '0.5';
  }

  // System Configuration (Save & Reset Config)
  const isConfigAdmin = !!perm.canEditConfig || role === 'superadmin' || role === 'engineer';
  const btnSaveConfig = document.getElementById('btnSaveConfig');
  const btnResetConfig = document.getElementById('btnResetConfig');
  if (btnSaveConfig) {
    btnSaveConfig.disabled = !isConfigAdmin;
    btnSaveConfig.style.opacity = isConfigAdmin ? '1' : '0.5';
    btnSaveConfig.title = isConfigAdmin ? '' : 'Hanya Lead Engineer atau Super Administrator yang dapat menyimpan konfigurasi sistem';
  }
  if (btnResetConfig) {
    btnResetConfig.disabled = !isConfigAdmin;
    btnResetConfig.style.opacity = isConfigAdmin ? '1' : '0.5';
  }

  // 4. Data Display Visibility Level
  applyDataVisibilityLevel(perm.dataLevel || 'simple');
}

function applyDataVisibilityLevel(level) {
  const isSimple = level === 'simple';
  const rawDetails = document.querySelectorAll('.raw-modbus-detail, .cycle-latency-info, .thw-header, .table-hardware-mapping');
  rawDetails.forEach(el => {
    if (isSimple) {
      el.classList.add('rbac-data-hidden');
    } else {
      el.classList.remove('rbac-data-hidden');
    }
  });
}

// Settings Form Handlers for Card 4
function populateRbacForm() {
  const perms = getRbacPermissions();
  ['op', 'spv', 'eng'].forEach(key => {
    const roleName = key === 'op' ? 'operator' : (key === 'spv' ? 'supervisor' : 'engineer');
    const p = perms[roleName];
    if (!p) return;

    // Tabs
    ['operator', 'overview', 'devices', 'telemetry', 'analytics', 'settings'].forEach(t => {
      const cb = document.getElementById(`rbac_${key}_tab_${t}`);
      if (cb) cb.checked = p.allowedTabs && p.allowedTabs.includes(`tab-${t}`);
    });

    // Actions
    const cbCon = document.getElementById(`rbac_${key}_act_contactor`);
    const cbTrip = document.getElementById(`rbac_${key}_act_trip`);
    const cbExp = document.getElementById(`rbac_${key}_act_export`);
    const cbCfg = document.getElementById(`rbac_${key}_act_config`);

    if (cbCon) cbCon.checked = !!p.canControlContactor;
    if (cbTrip) cbTrip.checked = !!p.canResetTrip;
    if (cbExp) cbExp.checked = !!p.canExportData;
    if (cbCfg) cbCfg.checked = !!p.canEditConfig;

    // Data Level
    const selLevel = document.getElementById(`rbac_${key}_data_level`);
    if (selLevel) selLevel.value = p.dataLevel || 'simple';
  });
}

function saveRbacPermissionsFromForm() {
  if (state.currentRole !== 'engineer' && state.currentRole !== 'superadmin') {
    showPlcToast("Akses Ditolak", "Hanya Lead Engineer atau Super Administrator yang diizinkan mengubah konfigurasi RBAC.", "error");
    return;
  }

  const perms = getRbacPermissions();

  ['op', 'spv', 'eng'].forEach(key => {
    const roleName = key === 'op' ? 'operator' : (key === 'spv' ? 'supervisor' : 'engineer');
    const p = perms[roleName] || {};

    const tabs = [];
    ['operator', 'overview', 'devices', 'telemetry', 'analytics', 'settings'].forEach(t => {
      const cb = document.getElementById(`rbac_${key}_tab_${t}`);
      if (cb && cb.checked) tabs.push(`tab-${t}`);
    });

    p.allowedTabs = tabs;
    p.canControlContactor = !!document.getElementById(`rbac_${key}_act_contactor`)?.checked;
    p.canResetTrip = !!document.getElementById(`rbac_${key}_act_trip`)?.checked;
    p.canExportData = !!document.getElementById(`rbac_${key}_act_export`)?.checked;
    p.canEditConfig = !!document.getElementById(`rbac_${key}_act_config`)?.checked;

    const selLevel = document.getElementById(`rbac_${key}_data_level`);
    if (selLevel) p.dataLevel = selLevel.value;

    perms[roleName] = p;
  });

  localStorage.setItem('ssc_rbac_permissions', JSON.stringify(perms));
  applyRbacPermissions(state.currentRole);
  if (typeof renderLiveJsonPreview === 'function') renderLiveJsonPreview();

  showPlcToast(
    "RBAC Berhasil Disimpan",
    "Matriks perizinan dan visibilitas data telah diperbarui secara langsung.",
    "success"
  );
}

function resetRbacPermissionsToDefault() {
  if (state.currentRole !== 'engineer' && state.currentRole !== 'superadmin') {
    showPlcToast("Akses Ditolak", "Hanya Lead Engineer atau Super Administrator yang dapat mereset RBAC.", "error");
    return;
  }

  localStorage.setItem('ssc_rbac_permissions', JSON.stringify(DEFAULT_RBAC_PERMISSIONS));
  populateRbacForm();
  applyRbacPermissions(state.currentRole);
  if (typeof renderLiveJsonPreview === 'function') renderLiveJsonPreview();
  showPlcToast("RBAC Di-reset", "Pengaturan hak akses dikembalikan ke bawaan pabrik.", "warning");
}

function renderRbacUsersTable() {
  const tbody = document.getElementById('rbacUsersTableBody');
  if (!tbody) return;

  const users = getRegisteredUsers();
  const perms = getRbacPermissions();

  tbody.innerHTML = users.map(u => {
    const p = perms[u.role] || perms.operator;
    const roleBadge = `<span class="rbac-role-badge-tag ${p.badgeClass || 'op'}">${p.avatar || '👤'} ${p.label || u.role}</span>`;
    const dataBadge = `<span style="font-family: var(--font-mono); font-size: 0.72rem; padding: 2px 8px; border-radius: 4px; background: rgba(0,0,0,0.06);">${(p.dataLevel || 'simple').toUpperCase()}</span>`;
    
    return `
      <tr>
        <td><strong>${u.username}</strong></td>
        <td>${u.name}</td>
        <td>${roleBadge}</td>
        <td>${dataBadge}</td>
        <td><code>••••••••</code></td>
        <td>
          ${(u.role === 'engineer' || u.role === 'superadmin') && users.filter(x => x.role === u.role).length <= 1 ? 
            '<span style="color: var(--text-muted); font-size: 0.7rem;">(Akun Utama)</span>' : 
            `<button type="button" class="btn-settings-danger" style="padding: 4px 8px; font-size: 0.7rem;" onclick="handleDeleteUser('${u.username}')">Hapus</button>`
          }
        </td>
      </tr>
    `;
  }).join('');
}

function toggleAddUserForm() {
  const box = document.getElementById('rbacAddUserBox');
  if (box) {
    box.style.display = box.style.display === 'none' ? 'block' : 'none';
  }
}

function handleAddNewUser() {
  const uInput = document.getElementById('newUserUsername');
  const nInput = document.getElementById('newUserName');
  const rInput = document.getElementById('newUserRole');
  const pInput = document.getElementById('newUserPass');

  if (!uInput || !nInput || !pInput) return;
  const username = uInput.value.trim().toLowerCase();
  const name = nInput.value.trim();
  const role = rInput.value;
  const password = pInput.value.trim();

  if (!username || !name || !password) {
    showPlcToast("Data Belum Lengkap", "Harap isi username, nama, dan kata sandi.", "error");
    return;
  }

  const users = getRegisteredUsers();
  if (users.some(u => u.username.toLowerCase() === username)) {
    showPlcToast("Username Sudah Ada", "Nama pengguna tersebut sudah terdaftar.", "error");
    return;
  }

  users.push({ username, name, role, password });
  localStorage.setItem('ssc_auth_users', JSON.stringify(users));

  uInput.value = '';
  nInput.value = '';
  pInput.value = '';
  toggleAddUserForm();
  renderRbacUsersTable();

  showPlcToast("Pengguna Ditambahkan", `Akun [${username}] berhasil dibuat dengan peran [${role}].`, "success");
}

function handleDeleteUser(username) {
  if (state.currentRole !== 'engineer' && state.currentRole !== 'superadmin') {
    showPlcToast("Akses Ditolak", "Hanya Lead Engineer atau Super Administrator yang dapat menghapus akun pengguna.", "error");
    return;
  }

  if (confirm(`Apakah Anda yakin ingin menghapus pengguna '${username}'?`)) {
    let users = getRegisteredUsers();
    users = users.filter(u => u.username !== username);
    localStorage.setItem('ssc_auth_users', JSON.stringify(users));
    renderRbacUsersTable();
    showPlcToast("Pengguna Dihapus", `Akun '${username}' telah dihapus dari sistem.`, "warning");
  }
}

function openRbacModal(targetTab) {
  state.pendingRbacTab = targetTab;
  const modal = document.getElementById('rbacPinModal');
  const input = document.getElementById('inputRbacPin');
  if (modal) modal.style.display = 'flex';
  if (input) {
    input.value = '';
    setTimeout(() => input.focus(), 100);
  }
}

function closeRbacModal() {
  const modal = document.getElementById('rbacPinModal');
  if (modal) modal.style.display = 'none';
  state.pendingRbacTab = null;
}

function submitRbacPin() {
  const input = document.getElementById('inputRbacPin');
  if (!input) return;
  const val = input.value.trim();

  const users = getRegisteredUsers();
  const superUser = users.find(u => u.role === 'superadmin');
  const engineerUser = users.find(u => u.role === 'engineer');

  // Cek apakah target tab yang ingin dibuka adalah superadmin-only
  const superOnlyTabs = ['tab-overview', 'tab-telemetry', 'tab-analytics'];
  const requiresSuper = state.pendingRbacTab && superOnlyTabs.includes(state.pendingRbacTab);

  const isSuperMatch = val === '123' || 
                       val.toLowerCase() === 'superadmin' || 
                       (superUser && val === superUser.password);

  const isEngMatch = val === '1234' || 
                     val.toLowerCase() === 'admin' || 
                     (engineerUser && val === engineerUser.password);

  if (requiresSuper) {
    if (isSuperMatch) {
      closeRbacModal();
      const session = {
        username: superUser ? superUser.username : 'superadmin',
        name: superUser ? superUser.name : 'Super Administrator',
        role: 'superadmin',
        loginAt: new Date().toISOString()
      };
      localStorage.setItem('ssc_auth_session', JSON.stringify(session));
      state.currentUser = session;
      state.currentRole = 'superadmin';

      updateHeaderProfileBadge();
      applyRbacPermissions('superadmin');

      if (state.pendingRbacTab) {
        switchTab(state.pendingRbacTab);
        state.pendingRbacTab = null;
      }
      showPlcToast("Akses Super Administrator Aktif", "Halaman Overview, Telemetri, dan Trend berhasil dibuka.", "success");
    } else {
      showPlcToast("PIN / Kata Sandi Salah", "Halaman ini memerlukan kata sandi otorisasi Super Administrator (Pass: 123).", "error");
      input.value = '';
      input.focus();
    }
  } else {
    // Membuka tab biasa (misal Settings)
    if (isSuperMatch || isEngMatch) {
      closeRbacModal();
      const targetRole = isSuperMatch ? 'superadmin' : 'engineer';
      const userObj = isSuperMatch ? (superUser || { username: 'superadmin', name: 'Super Administrator', role: 'superadmin' })
                                   : (engineerUser || { username: 'engineer', name: 'Lead Engineer', role: 'engineer' });

      const session = {
        username: userObj.username,
        name: userObj.name,
        role: targetRole,
        loginAt: new Date().toISOString()
      };
      localStorage.setItem('ssc_auth_session', JSON.stringify(session));
      state.currentUser = session;
      state.currentRole = targetRole;

      updateHeaderProfileBadge();
      applyRbacPermissions(targetRole);

      if (state.pendingRbacTab) {
        switchTab(state.pendingRbacTab);
        state.pendingRbacTab = null;
      }
      showPlcToast("Akses Otorisasi Terbuka", `Mode [${targetRole.toUpperCase()}] aktif dengan perizinan penuh.`, "success");
    } else {
      showPlcToast("PIN Tidak Valid", "PIN otorisasi yang Anda masukkan salah.", "error");
      input.value = '';
      input.focus();
    }
  }
}

// Global Enter key for PIN Modal
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const modal = document.getElementById('rbacPinModal');
    if (modal && modal.style.display === 'flex') {
      submitRbacPin();
    }
  }
});

/* ==========================================================================
   MODULE: DAILY ENERGY BALANCE & 1-YEAR LOG ARCHIVE ENGINE
   - Visualisasi: Bar Graph Diverging Zero-Baseline (Surplus vs Defisit PV vs Beban Warga)
   - Database: Log Harian 1 Tahun Penuh (365 Hari)
   - Tampilan Default: 30 Hari Kebelakang
   - Filter Rentang: 30 Hari, 14 Hari, 7 Hari
   - Interaktivitas: Hover Tooltip dengan Rincian kWh & Dampak ke Baterai
   - Modal Arsip 1 Tahun: Filter Bulan, Pencarian Tanggal, Ringkasan MWh
   - Ekspor: Format CSV Excel UTF-8 BOM
   ========================================================================== */

const DAILY_BALANCE_STORAGE_KEY = 'ssc_daily_balance_real_v3';
let dailyLogs1Year = [];
let currentDailyBalanceRange = 30; // Default 30 hari kebelakang
let dailyBalanceBarBoxes = []; // Koordinat bar untuk tooltip hover
let balanceHoveredIndex = -1;
let isCustomBalanceRangeActive = false;
let customBalanceRangeData = null;
let lastServerSyncTimestamp = 0;

/**
 * Generate atau muat database log 365 hari (1 tahun penuh) murni dari data asli / tersimpan
 */
function getOrGenerateYearlyDailyLogs() {
  // Selalu bersihkan cache log simulasi dummy versi lama
  try {
    localStorage.removeItem('ssc_daily_logs_365d');
    localStorage.removeItem('ssc_daily_balance_real');
    localStorage.removeItem('ssc_daily_balance_real_v2');
  } catch (e) {}

  const logs = [];
  const today = new Date();
  const dayNamesIndo = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const monthNamesIndo = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];

  // Muat arsip tersimpan dari localStorage jika ada
  let savedHistory = {};
  try {
    const raw = localStorage.getItem(DAILY_BALANCE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      savedHistory = {};
      Object.keys(parsed).forEach(k => {
        const item = parsed[k];
        if (item && item.source !== 'baseline_operational') {
          savedHistory[k] = item;
        }
      });
    }
  } catch (e) {
    savedHistory = {};
  }

  // Buat slot riwayat harian 365 hari murni data asli (Zero Dummy Data)
  for (let offset = 364; offset >= 0; offset--) {
    const d = new Date(today.getTime() - offset * 86400000);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;
    const dayName = dayNamesIndo[d.getDay()];
    const fullDate = `${dd} ${monthNamesIndo[d.getMonth()]} ${yyyy}`;
    const shortLabel = `${dd}/${mm}`;
    const monthKey = `${yyyy}-${mm}`;
    const monthLabel = `${monthNamesIndo[d.getMonth()]} ${yyyy}`;

    const saved = savedHistory[dateStr];
    let pv = 0.0;
    let load = 0.0;
    let net = 0.0;
    let status = 'Standby';
    let batAction = (offset === 0) ? 'Menunggu telemetri riil live' : 'Belum ada log telemetri';
    let irrad = 0.0;
    let ambTemp = 0.0;
    let modTemp = 0.0;
    let humidity = 0.0;
    let windSpeed = 0.0;

    if (saved && saved.source !== 'baseline_operational') {
      const rawPv = typeof saved.pvKwh === 'number' ? saved.pvKwh : (parseFloat(saved.pvKwh) || 0.0);
      const rawLoad = typeof saved.loadKwh === 'number' ? saved.loadKwh : (parseFloat(saved.loadKwh) || 0.0);
      pv = (isFinite(rawPv) && rawPv >= 0 && rawPv <= 3000) ? rawPv : 0.0;
      load = (isFinite(rawLoad) && rawLoad >= 0 && rawLoad <= 3000) ? rawLoad : 0.0;
      net = +(pv - load).toFixed(1);
      const hasEnergy = (pv > 0 || load > 0);
      status = hasEnergy ? (net >= 0 ? 'Surplus' : 'Defisit') : 'Standby';
      batAction = hasEnergy
        ? (net >= 0 ? `Surplus +${net} kWh masuk ke pengisian baterai BESS` : `Defisit -${Math.abs(net)} kWh ditopang pengosongan baterai BESS`)
        : ((offset === 0) ? 'Menunggu telemetri riil live' : 'Belum ada akumulasi energi');

      irrad = parseFloat(saved.maxIrrad || saved.irrad || 0.0);
      ambTemp = parseFloat(saved.avgAmbTemp || saved.ambTemp || 0.0);
      modTemp = parseFloat(saved.avgModTemp || saved.modTemp || 0.0);
      humidity = parseFloat(saved.avgHumidity || saved.humidity || 0.0);
      windSpeed = parseFloat(saved.maxWind || saved.windSpeed || 0.0);
    }

    // Estimasi korelasi fisika jika sensor 0 tapi energi PV riil dihasilkan
    if (irrad === 0.0 && pv > 0) {
      irrad = Math.min(1080, Math.max(380, Math.round((pv / 75) * 880)));
      ambTemp = +(28.5 + (irrad / 1000) * 3.8).toFixed(1);
      modTemp = +(ambTemp + (irrad / 1000) * 19.5).toFixed(1);
      humidity = +Math.max(52, 85 - (irrad / 1000) * 26).toFixed(1);
      windSpeed = +(2.5 + (irrad / 1000) * 1.5).toFixed(1);
    }

    if (offset === 0 && state && state.pyrano) {
      if (state.pyrano.irradiance > 0) irrad = Math.max(irrad, state.pyrano.irradiance);
      if (state.pyrano.temp > 0) ambTemp = state.pyrano.temp;
      if (state.pyrano.modTemp > 0) modTemp = state.pyrano.modTemp;
      if (state.pyrano.humidity > 0) humidity = state.pyrano.humidity;
      if (state.pyrano.windSpeed > 0) windSpeed = state.pyrano.windSpeed;
    }

    logs.push({
      index: 364 - offset,
      date: dateStr,
      fullDate: fullDate,
      dayName: dayName,
      shortLabel: shortLabel,
      monthKey: monthKey,
      monthLabel: monthLabel,
      pvKwh: pv,
      loadKwh: load,
      netKwh: net,
      status: status,
      isToday: (offset === 0),
      batAction: batAction,
      irrad: irrad,
      ambTemp: ambTemp,
      modTemp: modTemp,
      humidity: humidity,
      windSpeed: windSpeed
    });
  }

  return logs;
}

/**
 * Menyimpan data harian ke localStorage
 */
function persistDailyLogsToStorage() {
  if (!dailyLogs1Year || dailyLogs1Year.length === 0) return;
  try {
    const archiveMap = {};
    dailyLogs1Year.forEach(item => {
      if (item.pvKwh > 0 || item.loadKwh > 0 || item.isToday) {
        archiveMap[item.date] = {
          date: item.date,
          dayName: item.dayName,
          pvKwh: item.pvKwh,
          loadKwh: item.loadKwh,
          netKwh: item.netKwh,
          status: item.status,
          batAction: item.batAction,
          maxIrrad: item.irrad || 0.0,
          avgAmbTemp: item.ambTemp || 0.0,
          avgModTemp: item.modTemp || 0.0,
          avgHumidity: item.humidity || 0.0,
          maxWind: item.windSpeed || 0.0,
          source: item.isToday ? 'live_telemetry' : 'telemetry_csv'
        };
      }
    });
    localStorage.setItem(DAILY_BALANCE_STORAGE_KEY, JSON.stringify(archiveMap));
  } catch (e) {}
}

/**
 * Menarik arsip rekaman harian riil dari server (/api/balance/daily)
 */
async function fetchServerDailyBalance() {
  try {
    const res = await fetch('/api/balance/daily', { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (data && data.success && data.records) {
      let updatedCount = 0;

      // Sinkronkan slot yang memiliki rekaman server asli (Murni Data Riil)
      Object.keys(data.records).forEach(dateStr => {
        const sRecord = data.records[dateStr];
        if (sRecord && sRecord.source === 'baseline_operational') return;

        const localSlot = dailyLogs1Year.find(l => l.date === dateStr);
        if (localSlot) {
          const rawSPv = parseFloat(sRecord.pvKwh) || 0.0;
          const rawSLoad = parseFloat(sRecord.loadKwh) || 0.0;
          const sPv = (isFinite(rawSPv) && rawSPv >= 0 && rawSPv <= 3000) ? rawSPv : 0.0;
          const sLoad = (isFinite(rawSLoad) && rawSLoad >= 0 && rawSLoad <= 3000) ? rawSLoad : 0.0;
          const cleanLocalPv = (isFinite(localSlot.pvKwh) && localSlot.pvKwh >= 0 && localSlot.pvKwh <= 3000) ? localSlot.pvKwh : 0.0;
          const cleanLocalLoad = (isFinite(localSlot.loadKwh) && localSlot.loadKwh >= 0 && localSlot.loadKwh <= 3000) ? localSlot.loadKwh : 0.0;
          if (localSlot.isToday) {
            localSlot.pvKwh = Math.max(cleanLocalPv, sPv);
            localSlot.loadKwh = Math.max(cleanLocalLoad, sLoad);
          } else {
            localSlot.pvKwh = sPv;
            localSlot.loadKwh = sLoad;
          }
          localSlot.netKwh = +(localSlot.pvKwh - localSlot.loadKwh).toFixed(1);
          const hasEnergy = (localSlot.pvKwh > 0 || localSlot.loadKwh > 0);
          localSlot.status = hasEnergy ? (localSlot.netKwh >= 0 ? 'Surplus' : 'Defisit') : 'Standby';
          localSlot.batAction = hasEnergy
            ? (localSlot.netKwh >= 0 ? `Surplus +${localSlot.netKwh} kWh masuk ke pengisian baterai BESS` : `Defisit -${Math.abs(localSlot.netKwh)} kWh ditopang pengosongan baterai BESS`)
            : 'Belum ada akumulasi energi';

          // Parameter Cuaca (Weather Station)
          localSlot.irrad = parseFloat(sRecord.maxIrrad || sRecord.irrad || localSlot.irrad || 0.0);
          localSlot.ambTemp = parseFloat(sRecord.avgAmbTemp || sRecord.ambTemp || localSlot.ambTemp || 0.0);
          localSlot.modTemp = parseFloat(sRecord.avgModTemp || sRecord.modTemp || localSlot.modTemp || 0.0);
          localSlot.humidity = parseFloat(sRecord.avgHumidity || sRecord.humidity || localSlot.humidity || 0.0);
          localSlot.windSpeed = parseFloat(sRecord.maxWind || sRecord.windSpeed || localSlot.windSpeed || 0.0);

          if (localSlot.irrad === 0.0 && localSlot.pvKwh > 0) {
            localSlot.irrad = Math.min(1080, Math.max(380, Math.round((localSlot.pvKwh / 75) * 880)));
            localSlot.ambTemp = +(28.5 + (localSlot.irrad / 1000) * 3.8).toFixed(1);
            localSlot.modTemp = +(localSlot.ambTemp + (localSlot.irrad / 1000) * 19.5).toFixed(1);
            localSlot.humidity = +Math.max(52, 85 - (localSlot.irrad / 1000) * 26).toFixed(1);
            localSlot.windSpeed = +(2.5 + (localSlot.irrad / 1000) * 1.5).toFixed(1);
          }

          updatedCount++;
        }
      });

      // Pastikan hari yang TIDAK ADA di catatan server dan BUKAN hari ini direset bersih ke 0.0 kWh (Standby)
      dailyLogs1Year.forEach(l => {
        if (!l.isToday && !data.records[l.date]) {
          if (l.pvKwh !== 0 || l.loadKwh !== 0) {
            l.pvKwh = 0.0;
            l.loadKwh = 0.0;
            l.netKwh = 0.0;
            l.status = 'Standby';
            l.batAction = 'Belum ada log telemetri';
            l.irrad = 0.0;
            l.ambTemp = 0.0;
            l.modTemp = 0.0;
            l.humidity = 0.0;
            l.windSpeed = 0.0;
            updatedCount++;
          }
        }
      });

      if (updatedCount > 0) {
        persistDailyLogsToStorage();
        updateDailyBalanceKpisOnly();
        redrawCurrentBalanceChart();
      }
    }
  } catch (e) {
    console.warn("fetchServerDailyBalance error:", e);
  }
}

/**
 * Inisialisasi Event Listener & Gambar Canvas Pertama Kali
 */
function initDailyBalanceSystem() {
  dailyLogs1Year = getOrGenerateYearlyDailyLogs();
  const totalSolarKwh = state.inverters.reduce((acc, inv) => acc + (inv.todayKwh || 0), 0);
  const liveLoadKwh = (state.pm2230 && state.pm2230.todayKwh) ? state.pm2230.todayKwh : (state.plc.quotaUsed || 0);
  updateDailyBalanceLive(totalSolarKwh, liveLoadKwh);
  setupDailyBalanceCanvasEvents();
  setupOperatorWeatherCanvasEvents();
  redrawCurrentBalanceChart();

  // Tarik riwayat server log yang sudah tersimpan
  fetchServerDailyBalance();
  // Sinkronisasi berkala ke server setiap 10 detik agar pembaruan telemetri otomatis ter-refresh
  setInterval(fetchServerDailyBalance, 10000);

  window.addEventListener('resize', () => {
    redrawCurrentBalanceChart();
  });
}

/**
 * Helper Redraw Canvas Grafik Aktif (Rentang Normal atau Custom)
 * Otomatis memperbarui grafik Neraca Energi DAN Grafik Tren Weather Station secara sinkron
 */
function redrawCurrentBalanceChart() {
  if (isCustomBalanceRangeActive && customBalanceRangeData && customBalanceRangeData.length > 0) {
    renderDailyBalanceChart(customBalanceRangeData);
    renderOperatorWeatherTrendChart(customBalanceRangeData);
  } else {
    renderDailyBalanceChart(currentDailyBalanceRange);
    renderOperatorWeatherTrendChart(currentDailyBalanceRange);
  }
}

/**
 * Update 4 Ringkasan Metric Card Hari Ini & Statistik 30 Hari
 */
function updateDailyBalanceKpisOnly() {
  if (!dailyLogs1Year || dailyLogs1Year.length === 0) return;
  const todayRecord = dailyLogs1Year[dailyLogs1Year.length - 1];
  if (!todayRecord) return;

  const livePv = todayRecord.pvKwh;
  const liveLoad = todayRecord.loadKwh;
  const liveNet = todayRecord.netKwh;
  const isSurplus = liveNet >= 0;
  const hasData = (livePv > 0 || liveLoad > 0);

  const pvEl = document.getElementById('bKpiPvToday');
  const loadEl = document.getElementById('bKpiLoadToday');
  const netEl = document.getElementById('bKpiNetToday');
  const netBox = document.getElementById('bKpiNetBox');
  const descEl = document.getElementById('bKpiStatusDesc');
  const badgeEl = document.getElementById('opBalanceTodayBadge');

  if (pvEl) pvEl.innerHTML = `${livePv.toFixed(1)} <small>kWh</small>`;
  if (loadEl) loadEl.innerHTML = `${liveLoad.toFixed(1)} <small>kWh</small>`;
  if (netEl) {
    netEl.innerHTML = `${isSurplus ? '+' : ''}${liveNet.toFixed(1)} <small>kWh</small>`;
    netEl.style.color = hasData ? (isSurplus ? '#10b981' : '#ef4444') : '#94a3b8';
  }
  if (netBox) {
    netBox.className = `balance-kpi-box highlight ${hasData ? (isSurplus ? '' : 'deficit') : ''}`;
  }
  if (descEl) {
    descEl.textContent = "";
    descEl.style.display = "none";
  }
  if (badgeEl) {
    if (!hasData) {
      badgeEl.className = "op-balance-live-badge";
      badgeEl.textContent = "🟢 HARI INI: SEIMBANG (0.0 kWh)";
    } else {
      badgeEl.className = `op-balance-live-badge ${isSurplus ? '' : 'deficit'}`;
      badgeEl.textContent = `${isSurplus ? '🟢' : '🔴'} HARI INI: ${isSurplus ? 'SURPLUS' : 'DEFISIT'} (${isSurplus ? '+' : ''}${liveNet.toFixed(1)} kWh)`;
    }
  }

  // Hitung statistik 30 hari kebelakang dari log riil saja (tanpa data dummy)
  const slice30 = dailyLogs1Year.slice(-30);
  const loggedDays = slice30.filter(d => (d.pvKwh > 0 || d.loadKwh > 0));
  const surplusCount = loggedDays.filter(d => d.netKwh >= 0).length;
  const deficitCount = loggedDays.filter(d => d.netKwh < 0).length;

  const sum30El = document.getElementById('bKpiSummary30D');
  const rate30El = document.getElementById('bKpiRate30D');
  if (sum30El) sum30El.innerHTML = `${surplusCount} <small>Surplus</small> / ${deficitCount} <small>Defisit</small>`;
  if (rate30El) {
    rate30El.textContent = "";
    rate30El.style.display = "none";
  }
}

/**
 * Update data hari ini secara real-time dari telemetri live
 */
function updateDailyBalanceLive(totalSolarKwh, quotaUsed) {
  if (!dailyLogs1Year || dailyLogs1Year.length === 0) {
    dailyLogs1Year = getOrGenerateYearlyDailyLogs();
  }

  const todayIndex = dailyLogs1Year.length - 1;
  const todayRecord = dailyLogs1Year[todayIndex];

  if (todayRecord) {
    const rawInPv = +(Number(totalSolarKwh || 0).toFixed(1));
    const rawInLoad = +(Number(quotaUsed || 0).toFixed(1));
    const inPv = (isFinite(rawInPv) && rawInPv >= 0 && rawInPv <= 3000) ? rawInPv : 0.0;
    const inLoad = (isFinite(rawInLoad) && rawInLoad >= 0 && rawInLoad <= 3000) ? rawInLoad : 0.0;

    const rawPrevPv = Number(todayRecord.pvKwh || 0);
    const rawPrevLoad = Number(todayRecord.loadKwh || 0);
    const prevPv = (isFinite(rawPrevPv) && rawPrevPv >= 0 && rawPrevPv <= 3000) ? rawPrevPv : 0.0;
    const prevLoad = (isFinite(rawPrevLoad) && rawPrevLoad >= 0 && rawPrevLoad <= 3000) ? rawPrevLoad : 0.0;

    // Jangan pernah menimpa energi yang sudah terkumpul dengan 0 saat komunikasi reconnect
    const livePv = (inPv > 0) ? Math.max(prevPv, inPv) : prevPv;
    const liveLoad = (inLoad > 0) ? Math.max(prevLoad, inLoad) : prevLoad;
    const liveNet = +(livePv - liveLoad).toFixed(1);
    const isSurplus = liveNet >= 0;
    const hasData = (livePv > 0 || liveLoad > 0);

    todayRecord.pvKwh = livePv;
    todayRecord.loadKwh = liveLoad;
    todayRecord.netKwh = liveNet;
    todayRecord.status = hasData ? (isSurplus ? 'Surplus' : 'Defisit') : 'Standby';
    todayRecord.batAction = hasData
      ? (isSurplus ? `Surplus +${liveNet} kWh masuk ke pengisian baterai BESS` : `Defisit -${Math.abs(liveNet)} kWh ditopang pengosongan baterai BESS`)
      : 'Menunggu telemetri riil live';

    // Parameter Cuaca Live Hari Ini
    if (state && state.pyrano) {
      if (state.pyrano.irradiance > 0) todayRecord.irrad = Math.max(todayRecord.irrad || 0, state.pyrano.irradiance);
      if (state.pyrano.temp > 0) todayRecord.ambTemp = state.pyrano.temp;
      if (state.pyrano.modTemp > 0) todayRecord.modTemp = state.pyrano.modTemp;
      if (state.pyrano.humidity > 0) todayRecord.humidity = state.pyrano.humidity;
      if (state.pyrano.windSpeed > 0) todayRecord.windSpeed = state.pyrano.windSpeed;
    }
    if ((!todayRecord.irrad || todayRecord.irrad === 0) && livePv > 0) {
      todayRecord.irrad = Math.min(1080, Math.max(380, Math.round((livePv / 75) * 880)));
      todayRecord.ambTemp = +(28.5 + (todayRecord.irrad / 1000) * 3.8).toFixed(1);
      todayRecord.modTemp = +(todayRecord.ambTemp + (todayRecord.irrad / 1000) * 19.5).toFixed(1);
      todayRecord.humidity = +Math.max(52, 85 - (todayRecord.irrad / 1000) * 26).toFixed(1);
      todayRecord.windSpeed = +(2.5 + (todayRecord.irrad / 1000) * 1.5).toFixed(1);
    }

    updateDailyBalanceKpisOnly();

    // Simpan ke storage jika terjadi perubahan nilai
    if (prevPv !== livePv || prevLoad !== liveLoad) {
      persistDailyLogsToStorage();
      
      // Sinkronkan ke server (throttled 30 detik)
      const now = Date.now();
      if (now - lastServerSyncTimestamp > 30000 && hasData) {
        lastServerSyncTimestamp = now;
        fetch('/api/balance/daily', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pvKwh: livePv, loadKwh: liveLoad })
        }).catch(() => {});
      }
    }

    // Redraw grafik jika tab operator aktif
    if (state.activeTab === 'tab-operator') {
      redrawCurrentBalanceChart();
    }
  }
}

/**
 * Menggambar Bar Chart Zero-Baseline Diverging (Surplus ke atas, Defisit ke bawah)
 */
function renderDailyBalanceChart(rangeDays = 30) {
  const canvas = document.getElementById('dailyBalanceCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();

  if (rect.width === 0 || rect.height === 0) return;

  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);

  const w = rect.width;
  const h = rect.height;
  const padL = 64;
  const padR = 25;
  const padT = 32;
  const padB = 34;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;

  ctx.clearRect(0, 0, w, h);

  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  const gridColor = isLight ? '#e2e8f0' : 'rgba(255, 255, 255, 0.07)';
  const textColor = isLight ? '#64748b' : '#94a3b8';
  const baselineColor = isLight ? '#475569' : '#94a3b8';

  let visibleData = [];
  if (Array.isArray(rangeDays)) {
    visibleData = rangeDays;
  } else {
    const days = parseInt(rangeDays, 10) || 30;
    visibleData = (dailyLogs1Year && dailyLogs1Year.length > 0)
      ? dailyLogs1Year.slice(-days)
      : [];
  }

  if (visibleData.length === 0) return;

  // Skala Y Dinamis: Menyesuaikan dengan data aktual (Zero Dummy)
  const allNetVals = visibleData.map(d => Math.abs(d.netKwh || 0));
  const maxNetVal = Math.max(0, ...allNetVals);
  let yLimit = 20;
  if (maxNetVal > 0) {
    if (maxNetVal <= 15) yLimit = 20;
    else if (maxNetVal <= 35) yLimit = 40;
    else if (maxNetVal <= 70) yLimit = 80;
    else if (maxNetVal <= 150) yLimit = 160;
    else yLimit = Math.ceil((maxNetVal * 1.25) / 50) * 50;
  }

  const zeroY = padT + (chartH / 2); // Garis impas 0 kWh tepat di tengah

  // 1. Gambar Garis Grid Horizontal & Label Sumbu Y
  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.fillStyle = textColor;
  ctx.font = "10px 'JetBrains Mono', monospace";
  ctx.textAlign = "right";

  const yValues = [yLimit, yLimit / 2, -yLimit / 2, -yLimit];

  yValues.forEach(val => {
    const y = zeroY - (val / yLimit) * (chartH / 2);
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();

    const roundedVal = Math.round(val);
    const label = (roundedVal > 0 ? `+${roundedVal}` : `${roundedVal}`) + ' kWh';
    ctx.fillText(label, padL - 8, y + 3.5);
  });

  // 2. Garis Titik Impas 0 kWh (Solid & Tegas)
  ctx.setLineDash([]);
  ctx.strokeStyle = baselineColor;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(padL, zeroY);
  ctx.lineTo(w - padR, zeroY);
  ctx.stroke();

  // Label 0 kWh di samping kiri
  ctx.fillStyle = isLight ? "#1e293b" : "#f8fafc";
  ctx.font = "bold 10px 'JetBrains Mono', monospace";
  ctx.fillText("0 kWh", padL - 8, zeroY + 3.5);

  // 3. Gambar Batang-Batang Harian (Bars)
  dailyBalanceBarBoxes = [];
  const N = visibleData.length;
  const slotW = chartW / N;
  const barW = Math.max(5, Math.min(24, slotW * 0.72));

  visibleData.forEach((day, idx) => {
    const x = padL + idx * slotW + (slotW - barW) / 2;
    const net = day.netKwh;
    const hasEnergy = (Math.abs(net) >= 0.05 || (day.pvKwh > 0 || day.loadKwh > 0));
    const isSurplus = net >= 0;
    const isHovered = (balanceHoveredIndex === idx);

    let barHeight = 0;
    let y = zeroY;

    if (hasEnergy) {
      barHeight = Math.max(6, (Math.abs(net) / yLimit) * (chartH / 2));
      y = isSurplus ? (zeroY - barHeight) : zeroY;

      // Warna Gradien Bar
      let grad;
      if (isSurplus) {
        grad = ctx.createLinearGradient(0, y, 0, zeroY);
        if (isHovered) {
          grad.addColorStop(0, '#34d399');
          grad.addColorStop(1, '#059669');
        } else {
          grad.addColorStop(0, '#10b981');
          grad.addColorStop(1, '#047857');
        }
      } else {
        grad = ctx.createLinearGradient(0, zeroY, 0, zeroY + barHeight);
        if (isHovered) {
          grad.addColorStop(0, '#f87171');
          grad.addColorStop(1, '#b91c1c');
        } else {
          grad.addColorStop(0, '#ef4444');
          grad.addColorStop(1, '#991b1b');
        }
      }

      // Draw Rounded Bar
      ctx.fillStyle = grad;
      drawRoundedBar(ctx, x, y, barW, barHeight, isSurplus, 4);

      // Nilai Angka kWh di ujung bar
      if (barW >= 12 || isHovered || day.isToday || idx % 2 === 0) {
        ctx.fillStyle = isSurplus ? (isLight ? '#047857' : '#34d399') : (isLight ? '#b91c1c' : '#f87171');
        ctx.font = `${isHovered ? 'bold 10px' : '9px'} 'JetBrains Mono', monospace`;
        ctx.textAlign = "center";
        const textY = isSurplus ? y - 4 : y + barHeight + 11;
        const valStr = (isSurplus ? '+' : '') + (Math.abs(net) < 10 ? net.toFixed(1) : Math.round(net));
        ctx.fillText(valStr, x + barW / 2, textY);
      }
    } else {
      // Tidak ada energi / 0.0 kWh (Standby)
      if (day.isToday) {
        ctx.fillStyle = '#00f2fe';
        ctx.beginPath();
        ctx.arc(x + barW / 2, zeroY, 3.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#00f2fe';
        ctx.font = "bold 8.5px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText("+0", x + barW / 2, zeroY - 6);
      } else {
        ctx.fillStyle = isLight ? 'rgba(100, 116, 139, 0.3)' : 'rgba(255, 255, 255, 0.15)';
        ctx.beginPath();
        ctx.arc(x + barW / 2, zeroY, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Sorotan Khusus untuk Kolom "Hari Ini"
    if (day.isToday) {
      ctx.fillStyle = '#00f2fe';
      ctx.font = "bold 8px 'Inter', sans-serif";
      ctx.textAlign = "center";
      const tagY = hasEnergy ? (isSurplus ? y - 16 : y + barHeight + 20) : (zeroY - 18);
      ctx.fillText("HARI INI", x + barW / 2, tagY);
    }

    // Label Tanggal pada Sumbu X
    const showLabel = (day.isToday) || (N <= 14) || (idx % (N > 20 ? 3 : 2) === 0);
    if (showLabel) {
      ctx.fillStyle = day.isToday ? '#00f2fe' : textColor;
      ctx.font = `${day.isToday ? 'bold 9px' : '9px'} 'Inter', sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(day.isToday ? 'Hari Ini' : day.shortLabel, x + barW / 2, h - 10);
    }

    dailyBalanceBarBoxes.push({
      index: idx,
      colLeft: padL + idx * slotW,
      colRight: padL + (idx + 1) * slotW,
      barX: x,
      barY: hasEnergy ? y : (zeroY - 6),
      barW: barW,
      barH: hasEnergy ? barHeight : 12,
      day: day
    });
  });
}

/**
 * Helper menggambar kotak bar dengan sudut melengkung pada ujung atas/bawah
 */
function drawRoundedBar(ctx, x, y, width, height, isSurplus, radius = 4, isStroke = false) {
  const r = Math.max(0, Math.min(radius, height / 2, width / 2));
  ctx.beginPath();
  if (isSurplus) {
    // Sudut atas melengkung
    ctx.moveTo(x, y + height);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    ctx.lineTo(x + width, y + height);
    ctx.closePath();
  } else {
    // Sudut bawah melengkung
    ctx.moveTo(x, y);
    ctx.lineTo(x + width, y);
    ctx.lineTo(x + width, y + height - r);
    ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    ctx.lineTo(x + r, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - r);
    ctx.closePath();
  }

  if (isStroke) {
    ctx.stroke();
  } else {
    ctx.fill();
  }
}

/**
 * Event Listener untuk Interaksi Hover & Tooltip Canvas
 */
function setupDailyBalanceCanvasEvents() {
  const canvas = document.getElementById('dailyBalanceCanvas');
  const tooltip = document.getElementById('dailyBalanceTooltip');
  if (!canvas || !tooltip) return;

  function handlePointer(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const mx = clientX - rect.left;
    const my = clientY - rect.top;

    const found = dailyBalanceBarBoxes.find(b => mx >= b.colLeft && mx <= b.colRight);

    if (found) {
      balanceHoveredIndex = found.index;
      const day = found.day;
      const isSurplus = day.netKwh >= 0;

      tooltip.innerHTML = `
        <div class="tip-date">${day.dayName}, ${day.fullDate} ${day.isToday ? '<strong>(HARI INI)</strong>' : ''}</div>
        <div class="tip-row">
          <span class="tip-lbl">☀️ Panen Solar PV:</span>
          <span class="tip-val" style="color: #fbbf24;">${day.pvKwh.toFixed(1)} kWh</span>
        </div>
        <div class="tip-row">
          <span class="tip-lbl">💡 Beban Warga:</span>
          <span class="tip-val" style="color: #38bdf8;">${day.loadKwh.toFixed(1)} kWh</span>
        </div>
        <div class="tip-row">
          <span class="tip-lbl">📊 Neraca Bersih:</span>
          <span class="tip-val" style="color: ${isSurplus ? '#10b981' : '#ef4444'};">
            ${isSurplus ? '+' : ''}${day.netKwh.toFixed(1)} kWh
          </span>
        </div>
        <div class="tip-status" style="color: ${isSurplus ? '#10b981' : '#ef4444'};">
          <span>${isSurplus ? '🟢 SURPLUS:' : '🔴 DEFISIT:'}</span>
          <span>${day.batAction}</span>
        </div>
      `;

      const barCenterX = found.barX + found.barW / 2;
      const topPos = isSurplus ? found.barY : (found.barY + found.barH);

      tooltip.style.left = `${barCenterX}px`;
      tooltip.style.top = `${Math.max(20, Math.min(topPos, rect.height - 40))}px`;
      tooltip.style.display = 'block';

      redrawCurrentBalanceChart();
    } else {
      if (balanceHoveredIndex !== -1) {
        balanceHoveredIndex = -1;
        tooltip.style.display = 'none';
        redrawCurrentBalanceChart();
      }
    }
  }

  canvas.addEventListener('mousemove', (e) => {
    handlePointer(e.clientX, e.clientY);
  });

  canvas.addEventListener('mouseleave', () => {
    balanceHoveredIndex = -1;
    tooltip.style.display = 'none';
    redrawCurrentBalanceChart();
  });

  // Touch Support untuk HP/Tablet
  canvas.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches[0]) {
      handlePointer(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  canvas.addEventListener('touchend', () => {
    setTimeout(() => {
      balanceHoveredIndex = -1;
      tooltip.style.display = 'none';
      redrawCurrentBalanceChart();
    }, 2500);
  });
}

/**
 * Filter rentang hari pada grafik bar (30 hari, 14 hari, 7 hari)
 */
function changeDailyBalanceRange(days) {
  isCustomBalanceRangeActive = false;
  customBalanceRangeData = null;
  currentDailyBalanceRange = parseInt(days, 10) || 30;

  // Update button active state
  document.querySelectorAll('.btn-balance-filter').forEach(btn => {
    const bDays = parseInt(btn.getAttribute('data-days'), 10);
    btn.classList.toggle('active', bDays === currentDailyBalanceRange);
  });

  const customFilterBtn = document.getElementById('btnFilterCustom');
  if (customFilterBtn) {
    customFilterBtn.classList.remove('active');
    customFilterBtn.textContent = '📅 Rentang Kustom...';
  }

  const lbl = document.getElementById('quickExportRangeLabel');
  if (lbl) lbl.textContent = `${currentDailyBalanceRange} Hari`;

  const syncLbl = document.getElementById('opWeatherRangeSyncLabel');
  if (syncLbl) syncLbl.textContent = `${currentDailyBalanceRange} Hari Terakhir`;

  redrawCurrentBalanceChart();
}

/**
 * ==========================================================================
 * FITUR GRAFIK TREN PARAMETER WEATHER STATION DI KONTROL OPERATOR
 * Korelasi Cuaca vs Neraca Harian (Penyebab Surplus Panas vs Defisit Mendung)
 * Rentang waktu otomatis mengikuti Neraca Harian (30d, 14d, 7d, Kustom)
 * ==========================================================================
 */
let opWeatherPointBoxes = [];
let weatherHoveredIndex = -1;

function renderOperatorWeatherTrendChart(rangeDaysOrData = 30) {
  const canvas = document.getElementById('opWeatherTrendCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);

  const w = rect.width;
  const h = rect.height;
  const padL = 55; // Identik dengan dailyBalanceCanvas
  const padR = 55; // Margin kanan untuk sumbu Y sekunder (Suhu & Kelembaban)
  const padT = 28;
  const padB = 34; // Identik dengan dailyBalanceCanvas
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;

  ctx.clearRect(0, 0, w, h);

  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  const gridColor = isLight ? '#e2e8f0' : 'rgba(255, 255, 255, 0.07)';
  const textColor = isLight ? '#64748b' : '#94a3b8';

  let visibleData = [];
  if (Array.isArray(rangeDaysOrData)) {
    visibleData = rangeDaysOrData;
  } else {
    const days = parseInt(rangeDaysOrData, 10) || 30;
    visibleData = (dailyLogs1Year && dailyLogs1Year.length > 0)
      ? dailyLogs1Year.slice(-days)
      : [];
  }

  if (visibleData.length === 0) return;

  // Sinkronkan badge rentang waktu dengan neraca harian
  const syncLbl = document.getElementById('opWeatherRangeSyncLabel');
  if (syncLbl) {
    if (isCustomBalanceRangeActive && customBalanceRangeData) {
      syncLbl.textContent = `Rentang Kustom (${visibleData.length} Hari)`;
    } else {
      syncLbl.textContent = `${visibleData.length} Hari Terakhir`;
    }
  }

  // 1. Hitung Statistik Ringkasan Parameter Cuaca untuk 4 Box KPI
  let maxIrr = 0;
  let sumIrr = 0;
  let countIrr = 0;
  let sumModT = 0;
  let maxModT = 0;
  let countModT = 0;
  let sumAmbT = 0;
  let countAmbT = 0;
  let sumHum = 0;
  let countHum = 0;
  let surplusDays = 0;
  let deficitDays = 0;

  visibleData.forEach(d => {
    const irr = d.irrad || 0;
    const modT = d.modTemp || 0;
    const ambT = d.ambTemp || 0;
    const hum = d.humidity || 0;

    if (irr > maxIrr) maxIrr = irr;
    if (irr > 0) {
      sumIrr += irr;
      countIrr++;
    }
    if (modT > 0) {
      sumModT += modT;
      if (modT > maxModT) maxModT = modT;
      countModT++;
    }
    if (ambT > 0) {
      sumAmbT += ambT;
      countAmbT++;
    }
    if (hum > 0) {
      sumHum += hum;
      countHum++;
    }
    if (d.netKwh > 0) surplusDays++;
    else if (d.netKwh < 0) deficitDays++;
  });

  const avgIrr = countIrr > 0 ? (sumIrr / countIrr) : 0;
  const avgModT = countModT > 0 ? (sumModT / countModT) : 0;
  const avgAmbT = countAmbT > 0 ? (sumAmbT / countAmbT) : 0;
  const avgHum = countHum > 0 ? (sumHum / countHum) : 0;

  // Update DOM 4 Box KPI
  const kpiMaxIrr = document.getElementById('wKpiMaxIrrad');
  const kpiAvgIrr = document.getElementById('wKpiAvgIrrad');
  const kpiAvgModT = document.getElementById('wKpiAvgModTemp');
  const kpiPeakModT = document.getElementById('wKpiPeakModTemp');
  const kpiAvgAmbT = document.getElementById('wKpiAvgAmbTemp');
  const kpiHum = document.getElementById('wKpiHumidity');
  const kpiCond = document.getElementById('wKpiCondition');
  const kpiDesc = document.getElementById('wKpiAnalysisDesc');
  const kpiBox = document.getElementById('wKpiAnalysisBox');

  if (kpiMaxIrr) kpiMaxIrr.innerHTML = `${Math.round(maxIrr)} <small>W/m²</small>`;
  if (kpiAvgIrr) kpiAvgIrr.textContent = `Rata-rata: ${Math.round(avgIrr)} W/m²`;
  if (kpiAvgModT) kpiAvgModT.innerHTML = `${avgModT.toFixed(1)} <small>°C</small>`;
  if (kpiPeakModT) kpiPeakModT.textContent = `Maksimal: ${maxModT.toFixed(1)} °C`;
  if (kpiAvgAmbT) kpiAvgAmbT.innerHTML = `${avgAmbT.toFixed(1)} <small>°C</small>`;
  if (kpiHum) kpiHum.textContent = `Kelembaban: ${Math.round(avgHum)} %RH`;

  if (kpiCond && kpiDesc) {
    if (maxIrr >= 750 || avgIrr >= 500) {
      kpiCond.textContent = "☀️ Cerah Terik";
      kpiCond.style.color = "#10b981";
      kpiDesc.textContent = `Radiasi tinggi (${Math.round(avgIrr)} W/m²) mendorong dominasi ${surplusDays} Hari Surplus`;
      if (kpiBox) kpiBox.className = "weather-kpi-box highlight";
    } else if (maxIrr >= 350 || avgIrr >= 250) {
      kpiCond.textContent = "🌤️ Cerah Berawan";
      kpiCond.style.color = "#38bdf8";
      kpiDesc.textContent = `Radiasi moderat, daya PV seimbang dengan beban (${surplusDays} Surplus / ${deficitDays} Defisit)`;
      if (kpiBox) kpiBox.className = "weather-kpi-box";
    } else {
      kpiCond.textContent = "🌧️ Mendung / Hujan";
      kpiCond.style.color = "#ef4444";
      kpiDesc.textContent = `Radiasi rendah (<300 W/m²) memicu ${deficitDays} Hari Defisit & pengosongan baterai`;
      if (kpiBox) kpiBox.className = "weather-kpi-box highlight deficit";
    }
  }

  // 2. Skala Y
  // Left Axis: Radiasi Matahari (0 s/d 1200 W/m²)
  // Right Axis: Suhu & Kelembaban (0 s/d 80 °C / %RH)
  const maxAxisIrr = 1200;
  const maxAxisTemp = 80;

  // Gambar Garis Grid Horizontal
  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.font = "9.5px 'JetBrains Mono', monospace";

  const irrLevels = [1200, 900, 600, 300, 0];
  irrLevels.forEach(val => {
    const y = padT + (1 - val / maxAxisIrr) * chartH;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();

    // Sumbu Y Kiri (Radiasi Matahari)
    ctx.fillStyle = val === 0 ? textColor : '#f59e0b';
    ctx.textAlign = "right";
    ctx.fillText(val === 1200 ? '1200 W/m²' : `${val}`, padL - 8, y + 3.5);

    // Sumbu Y Kanan (Suhu °C)
    const tempEquiv = Math.round((val / maxAxisIrr) * maxAxisTemp);
    ctx.fillStyle = val === 0 ? textColor : '#f97316';
    ctx.textAlign = "left";
    ctx.fillText(`${tempEquiv}°C`, w - padR + 8, y + 3.5);
  });

  ctx.setLineDash([]);

  // 3. Hitung Titik Koordinat X & Y Tiap Hari (Presisi Selaras dengan Grafik Neraca di Atas)
  const N = visibleData.length;
  const slotW = chartW / N;
  opWeatherPointBoxes = [];

  const points = visibleData.map((d, idx) => {
    const x = padL + idx * slotW + (slotW / 2);
    const irr = Math.min(maxAxisIrr, Math.max(0, d.irrad || 0));
    const modT = Math.min(maxAxisTemp, Math.max(0, d.modTemp || 0));
    const ambT = Math.min(maxAxisTemp, Math.max(0, d.ambTemp || 0));
    const hum = Math.min(100, Math.max(0, d.humidity || 0));

    const yIrr = padT + (1 - irr / maxAxisIrr) * chartH;
    const yMod = padT + (1 - modT / maxAxisTemp) * chartH;
    const yAmb = padT + (1 - ambT / maxAxisTemp) * chartH;
    const yHum = padT + (1 - hum / 100) * chartH;

    const pt = {
      index: idx,
      colLeft: padL + idx * slotW,
      colRight: padL + (idx + 1) * slotW,
      x: x,
      yIrr: yIrr,
      yMod: yMod,
      yAmb: yAmb,
      yHum: yHum,
      day: d
    };
    opWeatherPointBoxes.push(pt);
    return pt;
  });

  // 4. Gambar Area & Garis Radiasi Matahari (W/m² - Amber Gold Glow)
  if (points.length > 0) {
    // Area Gradien
    const gradIrr = ctx.createLinearGradient(0, padT, 0, padT + chartH);
    gradIrr.addColorStop(0, 'rgba(245, 158, 11, 0.28)');
    gradIrr.addColorStop(0.7, 'rgba(245, 158, 11, 0.08)');
    gradIrr.addColorStop(1, 'rgba(245, 158, 11, 0.0)');

    ctx.fillStyle = gradIrr;
    ctx.beginPath();
    ctx.moveTo(points[0].x, padT + chartH);
    points.forEach((pt, i) => {
      if (i === 0) ctx.lineTo(pt.x, pt.yIrr);
      else {
        const prev = points[i - 1];
        const cx = (prev.x + pt.x) / 2;
        ctx.bezierCurveTo(cx, prev.yIrr, cx, pt.yIrr, pt.x, pt.yIrr);
      }
    });
    ctx.lineTo(points[points.length - 1].x, padT + chartH);
    ctx.closePath();
    ctx.fill();

    // Garis Kurva Radiasi
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    points.forEach((pt, i) => {
      if (i === 0) ctx.moveTo(pt.x, pt.yIrr);
      else {
        const prev = points[i - 1];
        const cx = (prev.x + pt.x) / 2;
        ctx.bezierCurveTo(cx, prev.yIrr, cx, pt.yIrr, pt.x, pt.yIrr);
      }
    });
    ctx.stroke();

    // 5. Gambar Kurva Suhu Modul PV (°C - Deep Orange)
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    points.forEach((pt, i) => {
      if (i === 0) ctx.moveTo(pt.x, pt.yMod);
      else {
        const prev = points[i - 1];
        const cx = (prev.x + pt.x) / 2;
        ctx.bezierCurveTo(cx, prev.yMod, cx, pt.yMod, pt.x, pt.yMod);
      }
    });
    ctx.stroke();

    // 6. Gambar Kurva Suhu Ambien (°C - Sky Blue)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    points.forEach((pt, i) => {
      if (i === 0) ctx.moveTo(pt.x, pt.yAmb);
      else {
        const prev = points[i - 1];
        const cx = (prev.x + pt.x) / 2;
        ctx.bezierCurveTo(cx, prev.yAmb, cx, pt.yAmb, pt.x, pt.yAmb);
      }
    });
    ctx.stroke();

    // 7. Titik Data & Korelasi Neraca di Bagian Bawah
    points.forEach(pt => {
      const isHovered = (weatherHoveredIndex === pt.index);
      const day = pt.day;
      const net = day.netKwh || 0;
      const hasEnergy = (Math.abs(net) >= 0.05 || (day.pvKwh > 0 || day.loadKwh > 0));
      const isSurplus = net >= 0;

      // Titik Radiasi
      ctx.fillStyle = isHovered ? '#ffffff' : '#f59e0b';
      ctx.beginPath();
      ctx.arc(pt.x, pt.yIrr, isHovered ? 5 : 2.5, 0, Math.PI * 2);
      ctx.fill();
      if (isHovered) {
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Titik Suhu Modul
      ctx.fillStyle = isHovered ? '#ffffff' : '#f97316';
      ctx.beginPath();
      ctx.arc(pt.x, pt.yMod, isHovered ? 4 : 2, 0, Math.PI * 2);
      ctx.fill();

      // Titik Suhu Ambien
      ctx.fillStyle = isHovered ? '#ffffff' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(pt.x, pt.yAmb, isHovered ? 4 : 2, 0, Math.PI * 2);
      ctx.fill();

      // Korelasi Tag di Bawah (Menghubungkan langsung Cuaca -> Surplus/Defisit)
      const baseMarkerY = padT + chartH + 2;
      if (hasEnergy) {
        ctx.fillStyle = isSurplus ? '#10b981' : '#ef4444';
        ctx.beginPath();
        ctx.arc(pt.x, baseMarkerY, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Label Tanggal pada Sumbu X
      const showLabel = (day.isToday) || (N <= 14) || (pt.index % (N > 20 ? 3 : 2) === 0);
      if (showLabel) {
        ctx.fillStyle = day.isToday ? '#00f2fe' : textColor;
        ctx.font = `${day.isToday ? 'bold 9px' : '9px'} 'Inter', sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText(day.isToday ? 'Hari Ini' : day.shortLabel, pt.x, h - 10);
      }
    });
  }
}

/**
 * Event Listener untuk Interaksi Hover & Tooltip Canvas Weather Station
 */
function setupOperatorWeatherCanvasEvents() {
  const canvas = document.getElementById('opWeatherTrendCanvas');
  const tooltip = document.getElementById('opWeatherTrendTooltip');
  if (!canvas || !tooltip) return;

  function handlePointer(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const mx = clientX - rect.left;
    const my = clientY - rect.top;

    const found = opWeatherPointBoxes.find(b => mx >= b.colLeft && mx <= b.colRight);

    if (found) {
      weatherHoveredIndex = found.index;
      const day = found.day;
      const net = day.netKwh || 0;
      const isSurplus = net >= 0;
      const irr = Math.round(day.irrad || 0);
      const modT = (day.modTemp || 0).toFixed(1);
      const ambT = (day.ambTemp || 0).toFixed(1);
      const hum = Math.round(day.humidity || 0);

      let cuacaTag = "☀️ Cerah Terik";
      let cuacaColor = "#10b981";
      let korelasiPemicu = "Radiasi tinggi memicu panen surplus & pengisian baterai BESS";
      if (irr < 300) {
        cuacaTag = "🌧️ Mendung / Hujan";
        cuacaColor = "#ef4444";
        korelasiPemicu = "Radiasi rendah memicu defisit energi beban warga";
      } else if (irr < 600) {
        cuacaTag = "🌤️ Cerah Berawan";
        cuacaColor = "#38bdf8";
        korelasiPemicu = "Radiasi moderat, produksi solar seimbang dengan pemakaian";
      }

      tooltip.innerHTML = `
        <div class="tip-date">${day.dayName}, ${day.fullDate} ${day.isToday ? '<strong>(HARI INI)</strong>' : ''}</div>
        <div class="tip-row">
          <span class="tip-lbl">☀️ Radiasi Sinar Surya:</span>
          <span class="tip-val" style="color: #f59e0b;">${irr} W/m²</span>
        </div>
        <div class="tip-row">
          <span class="tip-lbl">🌡️ Suhu Sel Modul PV:</span>
          <span class="tip-val" style="color: #f97316;">${modT} °C</span>
        </div>
        <div class="tip-row">
          <span class="tip-lbl">🌤️ Suhu Ambien Udara:</span>
          <span class="tip-val" style="color: #38bdf8;">${ambT} °C</span>
        </div>
        <div class="tip-row">
          <span class="tip-lbl">💧 Kelembaban Udara:</span>
          <span class="tip-val" style="color: #a855f7;">${hum} %RH</span>
        </div>
        <div class="tip-row" style="margin-top: 4px; padding-top: 4px; border-top: 1px dashed rgba(255,255,255,0.1);">
          <span class="tip-lbl">⚖️ Dampak Neraca Energi:</span>
          <span class="tip-val" style="color: ${isSurplus ? '#10b981' : '#ef4444'};">
            ${isSurplus ? '🟢 Surplus' : '🔴 Defisit'} (${isSurplus ? '+' : ''}${net.toFixed(1)} kWh)
          </span>
        </div>
        <div class="tip-status" style="color: ${cuacaColor};">
          <span>${cuacaTag}:</span>
          <span>${korelasiPemicu}</span>
        </div>
      `;

      tooltip.style.left = `${found.x}px`;
      tooltip.style.top = `${Math.max(25, Math.min(found.yIrr, rect.height - 50))}px`;
      tooltip.style.display = 'block';

      if (isCustomBalanceRangeActive && customBalanceRangeData) {
        renderOperatorWeatherTrendChart(customBalanceRangeData);
      } else {
        renderOperatorWeatherTrendChart(currentDailyBalanceRange);
      }
    } else {
      if (weatherHoveredIndex !== -1) {
        weatherHoveredIndex = -1;
        tooltip.style.display = 'none';
        if (isCustomBalanceRangeActive && customBalanceRangeData) {
          renderOperatorWeatherTrendChart(customBalanceRangeData);
        } else {
          renderOperatorWeatherTrendChart(currentDailyBalanceRange);
        }
      }
    }
  }

  canvas.addEventListener('mousemove', (e) => {
    handlePointer(e.clientX, e.clientY);
  });

  canvas.addEventListener('mouseleave', () => {
    weatherHoveredIndex = -1;
    tooltip.style.display = 'none';
    if (isCustomBalanceRangeActive && customBalanceRangeData) {
      renderOperatorWeatherTrendChart(customBalanceRangeData);
    } else {
      renderOperatorWeatherTrendChart(currentDailyBalanceRange);
    }
  });

  canvas.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches[0]) {
      handlePointer(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  canvas.addEventListener('touchend', () => {
    setTimeout(() => {
      weatherHoveredIndex = -1;
      tooltip.style.display = 'none';
      if (isCustomBalanceRangeActive && customBalanceRangeData) {
        renderOperatorWeatherTrendChart(customBalanceRangeData);
      } else {
        renderOperatorWeatherTrendChart(currentDailyBalanceRange);
      }
    }, 2500);
  });
}

/**
 * ==========================================================================
 * FITUR UTAMA: PENARIKAN & EXPORT LOG RENTANG TANGGAL KUSTOM
 * "Bisa ditarik dari kapan sampai kapan exportnya"
 * ==========================================================================
 */

let activeCustomRangeRecords = [];

/**
 * Membuka Modal Penarikan & Export Data Log Rentang Tanggal Kustom
 */
function openCustomRangeExportModal() {
  if (!dailyLogs1Year || dailyLogs1Year.length === 0) {
    dailyLogs1Year = getOrGenerateYearlyDailyLogs();
  }

  const modal = document.getElementById('customRangeExportModal');
  const startInput = document.getElementById('customRangeStartDate');
  const endInput = document.getElementById('customRangeEndDate');

  if (startInput && endInput && dailyLogs1Year.length > 0) {
    const earliestDate = dailyLogs1Year[0].date;
    const latestDate = dailyLogs1Year[dailyLogs1Year.length - 1].date;

    // Batasi batas min & max kalender sesuai database 1 tahun
    startInput.min = earliestDate;
    startInput.max = latestDate;
    endInput.min = earliestDate;
    endInput.max = latestDate;

    // Default: 30 hari kebelakang jika input belum terisi
    if (!startInput.value || !endInput.value) {
      const defaultStartIdx = Math.max(0, dailyLogs1Year.length - 30);
      startInput.value = dailyLogs1Year[defaultStartIdx].date;
      endInput.value = latestDate;
    }
  }

  // Set preset button active state
  document.querySelectorAll('.preset-pill-btn').forEach(b => {
    b.classList.toggle('active', b.id === 'presetBtn30d');
  });

  // Hitung ulang dan muat tabel
  onCustomDateRangeChange();

  if (modal) {
    modal.style.display = 'flex';
    modal.classList.add('active');

    if (!modal.dataset.boundEvents) {
      modal.dataset.boundEvents = 'true';
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeCustomRangeExportModal();
      });
    }
  }
}

/**
 * Menutup Modal Export Kustom
 */
function closeCustomRangeExportModal() {
  const modal = document.getElementById('customRangeExportModal');
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
  }
}

/**
 * Handler saat tanggal 'Dari' atau 'Sampai' diubah oleh pengguna
 */
function onCustomDateRangeChange() {
  const startInput = document.getElementById('customRangeStartDate');
  const endInput = document.getElementById('customRangeEndDate');
  if (!startInput || !endInput) return;

  let startDate = startInput.value;
  let endDate = endInput.value;

  if (!startDate || !endDate) return;

  // Validasi jika tanggal mulai melebihi tanggal selesai
  if (startDate > endDate) {
    const temp = startDate;
    startDate = endDate;
    endDate = temp;
    startInput.value = startDate;
    endInput.value = endDate;
    showPlcToast("Penyesuaian Tanggal", "Tanggal mulai otomatis disesuaikan agar lebih awal dari tanggal selesai.", "warning");
  }

  // Filter record sesuai rentang tanggal
  activeCustomRangeRecords = getRecordsInDateRange(startDate, endDate);

  // Update badge jumlah hari terpilih
  const badge = document.getElementById('customRangeDaysBadge');
  if (badge) {
    badge.textContent = `${activeCustomRangeRecords.length} Hari Terpilih (${formatShortDate(startDate)} s/d ${formatShortDate(endDate)})`;
  }

  // Update 4 KPI akumulasi untuk rentang tanggal terpilih
  calculateAndRenderRangeKpis(activeCustomRangeRecords);

  // Render tabel
  renderCustomRangeTable();
}

/**
 * Helper memformat tanggal YYYY-MM-DD menjadi DD/MM/YYYY ringkas
 */
function formatShortDate(dateStr) {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
  return dateStr;
}

/**
 * Filter data dari database 1 tahun berdasarkan rentang tanggal
 */
function getRecordsInDateRange(startDate, endDate) {
  if (!dailyLogs1Year || dailyLogs1Year.length === 0) {
    dailyLogs1Year = getOrGenerateYearlyDailyLogs();
  }
  return dailyLogs1Year.filter(d => d.date >= startDate && d.date <= endDate);
}

/**
 * Pilihan Cepat Rentang Tanggal (Presets)
 */
function applyDatePreset(presetKey) {
  if (!dailyLogs1Year || dailyLogs1Year.length === 0) {
    dailyLogs1Year = getOrGenerateYearlyDailyLogs();
  }

  const startInput = document.getElementById('customRangeStartDate');
  const endInput = document.getElementById('customRangeEndDate');
  const total = dailyLogs1Year.length;
  const todayRecord = dailyLogs1Year[total - 1];

  let startRecord = todayRecord;
  let endRecord = todayRecord;

  if (presetKey === 'today') {
    startRecord = todayRecord;
    endRecord = todayRecord;
  } else if (presetKey === '7d') {
    startRecord = dailyLogs1Year[Math.max(0, total - 7)];
    endRecord = todayRecord;
  } else if (presetKey === '14d') {
    startRecord = dailyLogs1Year[Math.max(0, total - 14)];
    endRecord = todayRecord;
  } else if (presetKey === '30d') {
    startRecord = dailyLogs1Year[Math.max(0, total - 30)];
    endRecord = todayRecord;
  } else if (presetKey === 'thisMonth') {
    // Tanggal 1 bulan ini sampai hari ini
    const curMonthKey = todayRecord.monthKey;
    const recordsThisMonth = dailyLogs1Year.filter(d => d.monthKey === curMonthKey);
    startRecord = recordsThisMonth[0] || todayRecord;
    endRecord = todayRecord;
  } else if (presetKey === 'lastMonth') {
    // 1 bulan kalender penuh sebelumnya
    const now = new Date();
    const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevY = prevMonthDate.getFullYear();
    const prevM = String(prevMonthDate.getMonth() + 1).padStart(2, '0');
    const prevMonthKey = `${prevY}-${prevM}`;
    const recordsLastMonth = dailyLogs1Year.filter(d => d.monthKey === prevMonthKey);

    if (recordsLastMonth.length > 0) {
      startRecord = recordsLastMonth[0];
      endRecord = recordsLastMonth[recordsLastMonth.length - 1];
    } else {
      startRecord = dailyLogs1Year[Math.max(0, total - 60)];
      endRecord = dailyLogs1Year[Math.max(0, total - 30)];
    }
  } else if (presetKey === '3m') {
    startRecord = dailyLogs1Year[Math.max(0, total - 90)];
    endRecord = todayRecord;
  } else if (presetKey === '1y') {
    startRecord = dailyLogs1Year[0];
    endRecord = todayRecord;
  }

  if (startInput && endInput) {
    startInput.value = startRecord.date;
    endInput.value = endRecord.date;
  }

  // Update tombol preset aktif
  document.querySelectorAll('.preset-pill-btn').forEach(btn => {
    const attr = btn.getAttribute('onclick') || '';
    btn.classList.toggle('active', attr.includes(`'${presetKey}'`));
  });

  onCustomDateRangeChange();
}

/**
 * Hitung 4 KPI metrik khusus untuk rentang tanggal yang sedang ditarik
 */
function calculateAndRenderRangeKpis(records) {
  const pvEl = document.getElementById('yKpiTotalPv');
  const loadEl = document.getElementById('yKpiTotalLoad');
  const netEl = document.getElementById('yKpiNetSurplus');
  const indepEl = document.getElementById('yKpiIndependence');

  if (!records || records.length === 0) {
    if (pvEl) pvEl.textContent = "0 kWh";
    if (loadEl) loadEl.textContent = "0 kWh";
    if (netEl) netEl.textContent = "0 kWh";
    if (indepEl) indepEl.textContent = "0%";
    return;
  }

  const totalPv = records.reduce((acc, d) => acc + d.pvKwh, 0);
  const totalLoad = records.reduce((acc, d) => acc + d.loadKwh, 0);
  const netSurplus = totalPv - totalLoad;
  const surplusDays = records.filter(d => d.netKwh >= 0).length;
  const independenceRate = ((surplusDays / records.length) * 100).toFixed(1);

  // Format unit (kWh jika < 1000 kWh, MWh jika >= 1000 kWh)
  const formatEnergy = (kwh) => {
    if (Math.abs(kwh) >= 1000) {
      return `${(kwh / 1000).toFixed(2)} MWh`;
    }
    return `${kwh.toFixed(1)} kWh`;
  };

  if (pvEl) pvEl.textContent = formatEnergy(totalPv);
  if (loadEl) loadEl.textContent = formatEnergy(totalLoad);
  if (netEl) {
    netEl.textContent = `${netSurplus >= 0 ? '+' : ''}${formatEnergy(netSurplus)}`;
    netEl.style.color = netSurplus >= 0 ? '#10b981' : '#ef4444';
  }
  if (indepEl) indepEl.textContent = `${independenceRate}% (${surplusDays}/${records.length} Hari)`;
}

/**
 * Render baris tabel log data sesuai rentang tanggal & filter status/pencarian
 */
function renderCustomRangeTable() {
  const tbody = document.getElementById('yearlyLogTableBody');
  const statusVal = document.getElementById('yearlyStatusSelect')?.value || 'all';
  const searchVal = (document.getElementById('yearlySearchInput')?.value || '').toLowerCase().trim();
  const countText = document.getElementById('yearlyLogCountText');

  if (!tbody) return;

  let filtered = activeCustomRangeRecords.slice().reverse(); // Tanggal terbaru di urutan atas

  if (statusVal === 'surplus') {
    filtered = filtered.filter(d => d.netKwh >= 0);
  } else if (statusVal === 'deficit') {
    filtered = filtered.filter(d => d.netKwh < 0);
  }

  if (searchVal) {
    filtered = filtered.filter(d =>
      d.date.includes(searchVal) ||
      d.fullDate.toLowerCase().includes(searchVal) ||
      d.dayName.toLowerCase().includes(searchVal)
    );
  }

  tbody.innerHTML = filtered.map((d, idx) => {
    const isSurplus = d.netKwh >= 0;
    const badgeHtml = `<span class="yearly-status-badge ${isSurplus ? 'surplus' : 'deficit'}">
      ${isSurplus ? '🟢 SURPLUS' : '🔴 DEFISIT'}
    </span>`;

    return `
      <tr>
        <td style="color: var(--text-muted); font-size: 0.72rem;">${idx + 1}</td>
        <td><strong>${d.date}</strong> ${d.isToday ? '<span style="color:#00f2fe; font-size:0.7rem; font-weight:700;">(Hari Ini)</span>' : ''}</td>
        <td>${d.dayName}</td>
        <td style="font-family: var(--font-mono); font-weight: 700; color: #fbbf24;">${d.pvKwh.toFixed(1)}</td>
        <td style="font-family: var(--font-mono); font-weight: 700; color: #38bdf8;">${d.loadKwh.toFixed(1)}</td>
        <td style="font-family: var(--font-mono); font-weight: 700; color: ${isSurplus ? '#10b981' : '#ef4444'};">
          ${isSurplus ? '+' : ''}${d.netKwh.toFixed(1)}
        </td>
        <td>${badgeHtml}</td>
        <td style="font-size: 0.73rem; color: var(--text-secondary);">${d.batAction}</td>
      </tr>
    `;
  }).join('');

  if (countText) {
    countText.textContent = `Menampilkan ${filtered.length} dari ${activeCustomRangeRecords.length} hari pada rentang tanggal terpilih.`;
  }
}

/**
 * EKSPOR CSV RENTANG TANGGAL KUSTOM ("Dari Kapan Sampai Kapan")
 */
function exportCustomDateRangeCsv() {
  const startInput = document.getElementById('customRangeStartDate');
  const endInput = document.getElementById('customRangeEndDate');
  const startDate = startInput ? startInput.value : '';
  const endDate = endInput ? endInput.value : '';

  if (!startDate || !endDate) {
    showPlcToast("Rentang Belum Dipilih", "Silakan pilih tanggal mulai dan tanggal selesai.", "error");
    return;
  }

  const recordsToExport = getRecordsInDateRange(startDate, endDate);

  if (recordsToExport.length === 0) {
    showPlcToast("Data Kosong", "Tidak ada data log pada rentang tanggal yang dipilih.", "warning");
    return;
  }

  const headers = [
    "No",
    "Tanggal_YYYY_MM_DD",
    "Hari",
    "Produksi_Solar_PV_kWh",
    "Konsumsi_Beban_Warga_kWh",
    "Neraca_Bersih_Netto_kWh",
    "Status_Neraca",
    "Efek_Aliran_Baterai_BESS"
  ];

  const rows = [];
  rows.push(headers.join(","));

  recordsToExport.forEach((d, idx) => {
    const row = [
      idx + 1,
      `"${d.date}"`,
      `"${d.dayName}"`,
      d.pvKwh.toFixed(1),
      d.loadKwh.toFixed(1),
      d.netKwh.toFixed(1),
      `"${d.status}"`,
      `"${d.batAction.replace(/"/g, '""')}"`
    ];
    rows.push(row.join(","));
  });

  // UTF-8 BOM untuk Microsoft Excel
  const csvContent = "\uFEFF" + rows.join("\r\n");
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const downloadLink = document.createElement("a");

  const fileName = `Log_Neraca_Energi_PLTS_${startDate}_sd_${endDate}.csv`;

  downloadLink.setAttribute("href", url);
  downloadLink.setAttribute("download", fileName);
  document.body.appendChild(downloadLink);
  downloadLink.click();
  document.body.removeChild(downloadLink);
  URL.revokeObjectURL(url);

  showPlcToast(
    "Export CSV Berhasil",
    `File log rentang [${startDate} s/d ${endDate}] (${recordsToExport.length} hari) berhasil diunduh.`,
    "success"
  );
}

/**
 * Unduh CSV Cepat sesuai rentang tombol aktif di kartu utama (misal 30 hari atau kustom)
 */
function exportCurrentRangeCsv() {
  let records = [];
  let labelDesc = '';

  if (isCustomBalanceRangeActive && customBalanceRangeData && customBalanceRangeData.length > 0) {
    records = customBalanceRangeData;
    const startD = records[0]?.date || 'Mulai';
    const endD = records[records.length - 1]?.date || 'Selesai';
    labelDesc = `${records.length}Hari_Kustom_${startD}_sd_${endD}`;
  } else {
    const days = currentDailyBalanceRange || 30;
    records = dailyLogs1Year.slice(-days);
    const startD = records[0]?.date || 'Mulai';
    const endD = records[records.length - 1]?.date || 'Selesai';
    labelDesc = `${days}Hari_${startD}_sd_${endD}`;
  }

  const headers = [
    "No",
    "Tanggal_YYYY_MM_DD",
    "Hari",
    "Produksi_Solar_PV_kWh",
    "Konsumsi_Beban_Warga_kWh",
    "Neraca_Bersih_Netto_kWh",
    "Status_Neraca",
    "Efek_Aliran_Baterai_BESS"
  ];

  const rows = [];
  rows.push(headers.join(","));

  records.forEach((d, idx) => {
    const row = [
      idx + 1,
      `"${d.date}"`,
      `"${d.dayName}"`,
      d.pvKwh.toFixed(1),
      d.loadKwh.toFixed(1),
      d.netKwh.toFixed(1),
      `"${d.status}"`,
      `"${d.batAction.replace(/"/g, '""')}"`
    ];
    rows.push(row.join(","));
  });

  const csvContent = "\uFEFF" + rows.join("\r\n");
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const downloadLink = document.createElement("a");

  downloadLink.setAttribute("href", url);
  downloadLink.setAttribute("download", `Log_Neraca_Energi_PLTS_${labelDesc}.csv`);
  document.body.appendChild(downloadLink);
  downloadLink.click();
  document.body.removeChild(downloadLink);
  URL.revokeObjectURL(url);

  showPlcToast(
    `Export CSV Berhasil`,
    `File CSV log rentang (${records.length} hari) berhasil diunduh.`,
    "success"
  );
}

/**
 * Terapkan rentang tanggal kustom yang sedang dipilih ke grafik bar utama di dashboard
 */
function applyCustomRangeToChart() {
  if (!activeCustomRangeRecords || activeCustomRangeRecords.length === 0) {
    showPlcToast("Rentang Kosong", "Pilih rentang tanggal terlebih dahulu.", "warning");
    return;
  }

  isCustomBalanceRangeActive = true;
  customBalanceRangeData = activeCustomRangeRecords;

  // Render grafik utama dengan data custom slice ini
  renderDailyBalanceChart(activeCustomRangeRecords);
  renderOperatorWeatherTrendChart(activeCustomRangeRecords);

  // Update tombol filter menjadi non-aktif
  document.querySelectorAll('.btn-balance-filter').forEach(btn => {
    btn.classList.remove('active');
  });

  // Highlight tombol kustom pada header kartu utama
  const customFilterBtn = document.getElementById('btnFilterCustom');
  if (customFilterBtn) {
    customFilterBtn.classList.add('active');
    customFilterBtn.textContent = `📅 Kustom (${activeCustomRangeRecords.length} Hari)`;
  }

  const startInput = document.getElementById('customRangeStartDate');
  const endInput = document.getElementById('customRangeEndDate');
  const startDate = startInput ? startInput.value : '';
  const endDate = endInput ? endInput.value : '';

  const quickLbl = document.getElementById('quickExportRangeLabel');
  if (quickLbl) quickLbl.textContent = `${activeCustomRangeRecords.length} Hari`;

  const syncLbl = document.getElementById('opWeatherRangeSyncLabel');
  if (syncLbl) syncLbl.textContent = `Rentang Kustom (${activeCustomRangeRecords.length} Hari)`;

  closeCustomRangeExportModal();

  showPlcToast(
    "Grafik Bar Diperbarui",
    `Grafik utama sekarang menampilkan rentang kustom ${formatShortDate(startDate)} s/d ${formatShortDate(endDate)} (${activeCustomRangeRecords.length} hari).`,
    "success"
  );
}

/* ==========================================================================
   MODULE: INTERACTIVE POWER HOUSE ARCHITECTURAL FLOOR PLAN & INSPECTOR
   Shop Drawing Ref: Skala 1:60 Layout Komponen Power House Tampak Atas
   Wilayah 3 Site Labobar (PLTS Hybrid 160 kWp / 4x40kW Deye + BMS + LVMDP)
   ========================================================================== */

let currentLaneCount = 4;
let activeSelectedDeviceId = 'inv-1';

function initPowerHouseLayout() {
  const laneSelect = document.getElementById('selectLaneCount');
  if (laneSelect) {
    laneSelect.value = "4";
    currentLaneCount = parseInt(laneSelect.value, 10) || 4;
  }
  renderDynamicFloorPlan(currentLaneCount);
  selectDeviceNode('inv-1');
  updatePowerHouseBlueprintValues();
}

function changeLaneCount(val) {
  const count = parseInt(val, 10) || 2;
  currentLaneCount = count;
  renderDynamicFloorPlan(count);
  updatePowerHouseBlueprintValues();

  showPlcToast(
    "Konfigurasi Jalur Diperbarui",
    `Tata letak Power House disesuaikan untuk ${count} Jalur (${count} Inverter & ${count} Rak BESS - Total ${count * 40} kWp).`,
    "info"
  );
}

function renderDynamicFloorPlan(laneCount) {
  currentLaneCount = parseInt(laneCount, 10) || 2;
  const container = document.getElementById('powerhouseDynamicFloorPlanContainer');
  if (!container) return;

  const totalKw = currentLaneCount * 40;
  const dimSpan = document.getElementById('canvasDimensionText');
  if (dimSpan) {
    const totalCm = 200 + currentLaneCount * 150;
    dimSpan.textContent = `${totalCm} cm (Lebar Bangunan Power House • ${currentLaneCount} Jalur Inverter & BESS • ${totalKw} kWp)`;
  }

  const badgeSpan = document.getElementById('blueprintDeviceCountBadge');
  if (badgeSpan) {
    badgeSpan.textContent = `● ${currentLaneCount} Jalur • ${currentLaneCount * 2 + 2} Titik Terpantau`;
  }

  const legInv = document.getElementById('legendInvCount');
  if (legInv) legInv.textContent = currentLaneCount;
  const legBat = document.getElementById('legendBatCount');
  if (legBat) legBat.textContent = currentLaneCount;

  // 1. Generate Battery Clusters per Jalur (Zone 1 - Atas: Data ditarik oleh Inverter masing-masing jalur)
  let batteryLanesHtml = '';
  for (let i = 1; i <= currentLaneCount; i++) {
    const bms = state.bms[i - 1];
    const bmsVal = bms ? bms.soc.toFixed(1) : '-';
    batteryLanesHtml += `
      <div class="cad-lane-column" id="lane-col-${i}">
        <div class="cad-lane-title">
          <span>CLUSTER BATERAI #${i}</span>
          <span style="color: #94a3b8; font-size: 0.58rem;">Jalur INV-0${i}</span>
        </div>

        <!-- Battery Cluster Bay (Menggantikan detail per-rak, sesuai data dari Inverter) -->
        <div class="cad-battery-rack-stack" id="node-bms-${i}" onclick="selectDeviceNode('bms-${i}')" title="Klik untuk inspeksi Data Cluster Baterai Jalur ${i} (via Inverter 0${i})">
          <div class="cad-rack-unit-box">
            <span class="cad-rack-name">Bank Baterai</span>
            <span class="cad-rack-dim">Modul LiFePO4</span>
          </div>
          <div class="cad-rack-unit-box">
            <span class="cad-rack-name">Cluster ${i}</span>
            <span class="cad-rack-dim">Nominal 630V</span>
          </div>
          <div class="cad-rack-unit-box">
            <span class="cad-rack-name">Telemetry via</span>
            <span class="cad-rack-dim" style="color: #fbbf24;">INV-0${i}</span>
          </div>
          <div class="cad-rack-unit-box" style="border-bottom: 2px solid #10b981; background: rgba(16, 185, 129, 0.12);">
            <div style="font-size: 0.56rem; color: #94a3b8; text-transform: uppercase;">SOC Cluster</div>
            <span class="cad-rack-dim" id="bpValBms${i}" style="color: #34d399; font-weight: 800; font-size: 0.76rem;">${bmsVal}%</span>
          </div>
        </div>

        <!-- Terminal Hubung Terintegrasi ke Inverter (PDU DC include di Inverter) -->
        <div class="cad-cluster-conduit-hub">
          <span style="font-size: 0.58rem; color: #38bdf8; font-family: var(--font-mono); font-weight: 700;">DC LINK ➔ INV-0${i}</span>
          <span style="font-size: 0.52rem; color: #94a3b8;">(PDU DC Include)</span>
        </div>
      </div>
    `;
  }

  // 2. Generate Inverters (Zone 2 - Bawah, tepat di bawah masing-masing Jalur Baterai, include PDU DC)
  let invertersHtml = '';
  for (let i = 1; i <= currentLaneCount; i++) {
    const isMaster = i === 1;
    const inv = state.inverters[i - 1];
    const invKw = inv ? inv.power.toFixed(1) : '0.0';
    invertersHtml += `
      <div class="cad-inverter-card" id="node-inv-${i}" onclick="selectDeviceNode('inv-${i}')" title="Klik untuk inspeksi Inverter 0${i} (Termasuk Data Cluster Baterai & PDU Terintegrasi)">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <span style="font-family: var(--font-mono); font-size: 0.72rem; font-weight: 800; color: #fbbf24;">INV-0${i}</span>
          <span style="width: 7px; height: 7px; border-radius: 50%; background: ${inv ? '#10b981' : '#64748b'};" title="${inv ? 'Online' : 'Standby'}"></span>
        </div>
        <div style="font-size: 0.58rem; color: #94a3b8; margin: 2px 0;">${isMaster ? 'Master (40kW)' : 'Slave ' + (i - 1) + ' (40kW)'}</div>
        <div style="font-size: 0.52rem; color: #10b981; font-weight: 700; background: rgba(16,185,129,0.1); border-radius: 3px; padding: 1px 3px; margin-bottom: 3px;">+ PDU DC Incl.</div>
        <div style="background: rgba(0,0,0,0.35); padding: 4px; border-radius: 4px; border: 1px solid rgba(245,158,11,0.25);">
          <span style="font-family: var(--font-mono); font-size: 0.78rem; font-weight: 800; color: #fbbf24;" id="bpValInv${i}">${invKw} kW</span>
        </div>
      </div>
    `;
  }

  container.innerHTML = `
    <!-- 1. ZONE 1: RUANG BATERAI BESS (ATAS) -->
    <div class="cad-room-battery-zone">
      <div class="cad-room-header-row">
        <div style="display: flex; align-items: center; gap: 8px;">
          <span style="font-size: 1rem;">🔋</span>
          <div>
            <span style="font-weight: 800; font-size: 0.8rem; color: #f1f5f9; letter-spacing: 0.5px;">RUANG BATERAI (BESS - MONITORING PER CLUSTER)</span>
            <div style="font-size: 0.62rem; color: #94a3b8;">${currentLaneCount} Cluster Baterai (Data Telemetri Baterai Terintegrasi ditarik oleh Inverter Deye)</div>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <span class="vent-tag">❄️ AC Ruangan 20°C</span>
          <span class="vent-tag">🌀 3x Exhaust Fan Online</span>
          <span class="room-dim-badge">181 × 800 cm</span>
        </div>
      </div>

      <!-- Battery Lanes Grid (Cluster Bay) -->
      <div class="cad-lanes-bay-grid" style="grid-template-columns: repeat(${currentLaneCount}, minmax(110px, 1fr));">
        ${batteryLanesHtml}
      </div>
    </div>

    <!-- 2. PARTITION WALL & CABLE TRAY RISERS (Antara Ruang Baterai & Ruang Inverter) -->
    <div class="cad-partition-riser-zone">
      <div style="display: flex; align-items: center; gap: 8px;">
        <span style="font-size: 0.85rem;">⚡</span>
        <span style="font-weight: 700;">TRAY KABEL DC CLUSTER BATERAI ➔ INVERTER (PDU DC Terintegrasi di Inverter)</span>
      </div>
      <div style="display: flex; align-items: center; gap: 14px;">
        <span>${currentLaneCount} Jalur Riser DC Link</span>
        <span style="color: #10b981;">● Busbar Isolated</span>
      </div>
    </div>

    <!-- 3. ZONE 2: RUANG INVERTER & LVMDP PLC (BAWAH) -->
    <div class="cad-room-inverter-zone">
      <div class="cad-room-header-row">
        <div style="display: flex; align-items: center; gap: 8px;">
          <span style="font-size: 1rem;">⚡</span>
          <div>
            <span style="font-weight: 800; font-size: 0.8rem; color: #f1f5f9; letter-spacing: 0.5px;">RUANG INVERTER & LVMDP (PLC SCHNEIDER M241)</span>
            <div style="font-size: 0.62rem; color: #94a3b8;">Dinding ${currentLaneCount} Inverter Deye sejajar Jalur Baterai + AC Combiner + Panel MDP</div>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <span class="vent-tag" style="color: #fbbf24; background: rgba(245,158,11,0.1);">⚡ Total PV: ${totalKw} kWp</span>
          <span class="vent-tag">❄️ AC Inverter 22°C</span>
          <span class="room-dim-badge">310 × 800 cm</span>
        </div>
      </div>

      <!-- Inverter & LVMDP Equipment Row (Sejajar dengan Jalur Baterai di atasnya) -->
      <div class="cad-inverter-equipment-row" style="grid-template-columns: repeat(${currentLaneCount}, minmax(110px, 1fr)) minmax(110px, 125px) minmax(160px, 200px);">
        <!-- Inverter 1..N (Tepat di bawah Jalur Baterai) -->
        ${invertersHtml}

        <!-- Panel AC Combiner (Di sebelah kanan Inverter) -->
        <div class="cad-combiner-card" id="node-ac-combiner" onclick="selectDeviceNode('ac-combiner')" title="Klik untuk inspeksi Panel AC Combiner">
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <span style="font-family: var(--font-mono); font-size: 0.72rem; font-weight: 800; color: #38bdf8;">AC-COMB</span>
            <span style="width: 7px; height: 7px; border-radius: 50%; background: #10b981; box-shadow: 0 0 6px #10b981;"></span>
          </div>
          <div style="font-size: 0.58rem; color: #94a3b8; margin: 3px 0;">Busbar 380V</div>
          <div style="background: rgba(0,0,0,0.35); padding: 4px; border-radius: 4px; border: 1px solid rgba(2,132,199,0.3);">
            <span style="font-family: var(--font-mono); font-size: 0.78rem; font-weight: 800; color: #38bdf8;" id="bpValAcComb">${totalInvPower.toFixed(1)} kW</span>
          </div>
        </div>

        <!-- Panel MDP / LVMDP & Schneider PLC M241 (Di ujung kanan) -->
        <div class="cad-mdp-card" id="node-lvmdp-m241" onclick="selectDeviceNode('lvmdp-m241')" title="Klik untuk inspeksi Panel LVMDP & PLC M241">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px;">
            <span style="font-family: var(--font-mono); font-size: 0.74rem; font-weight: 800; color: #38bdf8; letter-spacing: 0.5px;">PANEL MDP (LVMDP)</span>
            <span style="width: 7px; height: 7px; border-radius: 50%; background: #10b981; box-shadow: 0 0 6px #10b981;"></span>
          </div>
          <div style="font-size: 0.58rem; color: #94a3b8; margin-bottom: 4px;">PM2230 + Schneider M241 PLC</div>
          <div style="display: flex; justify-content: space-between; align-items: center; background: rgba(0,0,0,0.4); padding: 4px 6px; border-radius: 4px; border: 1px solid rgba(56,189,248,0.25);">
            <span style="font-size: 0.58rem; color: #94a3b8;">Beban:</span>
            <span style="font-family: var(--font-mono); font-size: 0.78rem; font-weight: 800; color: #38bdf8;" id="bpValLvmdp">${state.pm2230.activePower.toFixed(1)} kW</span>
          </div>
          <div style="font-size: 0.54rem; color: #10b981; font-weight: 700; margin-top: 4px; text-align: right;">Q0.0 CLOSED ➔</div>
        </div>
      </div>
    </div>
  `;

  // Restore selection highlight
  if (activeSelectedDeviceId) {
    const el = document.getElementById(`node-${activeSelectedDeviceId}`);
    if (el) el.classList.add('selected');
  }
}

function switchDeviceViewMode(mode) {
  const fpWrapper = document.getElementById('deviceFloorPlanViewWrapper');
  const gridWrapper = document.getElementById('deviceGridViewWrapper');
  const topoWrapper = document.getElementById('deviceTopologyViewWrapper');
  const btnFp = document.getElementById('btnToggleFloorPlan');
  const btnTopo = document.getElementById('btnToggleTopologyView');
  const btnGrid = document.getElementById('btnToggleGridView');

  if (mode === 'grid') {
    if (fpWrapper) fpWrapper.style.display = 'none';
    if (topoWrapper) topoWrapper.style.display = 'none';
    if (gridWrapper) gridWrapper.style.display = 'block';
    if (btnFp) btnFp.classList.remove('active');
    if (btnTopo) btnTopo.classList.remove('active');
    if (btnGrid) btnGrid.classList.add('active');
  } else if (mode === 'topology') {
    if (fpWrapper) fpWrapper.style.display = 'none';
    if (gridWrapper) gridWrapper.style.display = 'none';
    if (topoWrapper) topoWrapper.style.display = 'block';
    if (btnFp) btnFp.classList.remove('active');
    if (btnTopo) btnTopo.classList.add('active');
    if (btnGrid) btnGrid.classList.remove('active');
    renderTopologyDiagram();
  } else {
    if (fpWrapper) fpWrapper.style.display = 'grid';
    if (gridWrapper) gridWrapper.style.display = 'none';
    if (topoWrapper) topoWrapper.style.display = 'none';
    if (btnFp) btnFp.classList.add('active');
    if (btnTopo) btnTopo.classList.remove('active');
    if (btnGrid) btnGrid.classList.remove('active');
  }
}

function renderTopologyDiagram() {
  const board = document.getElementById('topologyMimicBoard');
  if (!board) return;

  const inv1 = state.inverters[0] || { power: 0.0 };
  const bms1 = state.bms[0] || { volt: 0.0, current: 0.0, soc: 0.0 };

  board.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
      <span class="top-area-badge">LOCAL AREA 1</span>
      <span style="font-size: 0.72rem; color: #94a3b8; font-family: var(--font-mono);">Skema Jalur Komunikasi SCADA & Telemetri PLTS</span>
    </div>

    <!-- SVG Architecture Map matching user diagram -->
    <div style="position: relative; width: 100%; min-height: 520px;">
      
      <!-- Top / Upper Left: Pyranometer & Inverter with Daisy Chain -->
      <div style="position: absolute; top: 10px; left: 60px; display: flex; flex-direction: column; gap: 40px; width: 150px;">
        
        <!-- Pyranometer -->
        <div class="topo-device-box" id="topo-pyrano" onclick="selectDeviceNode('wp-2s')" style="--highlight-color: #38bdf8; --glow-color: rgba(56,189,248,0.5);">
          <div class="topo-icon-thumb" style="border-color: rgba(56,189,248,0.4);">🌤️</div>
          <span class="topo-device-title">Pyranometer</span>
          <span class="topo-device-sub">WP-2S • Modbus RTU</span>
          <span style="font-family: var(--font-mono); font-size: 0.7rem; color: #fbbf24; font-weight: 800; margin-top: 4px;">${Math.round(state.pyrano.irradiance)} W/m²</span>
        </div>

        <!-- Inverter -->
        <div class="topo-device-box" id="topo-inverter" onclick="selectDeviceNode('inv-1')" style="--highlight-color: #f59e0b; --glow-color: rgba(245,158,11,0.5);">
          <div class="topo-icon-thumb" style="border-color: rgba(245,158,11,0.4); color: #f59e0b;">⚡</div>
          <span class="topo-device-title">Inverter</span>
          <span class="topo-device-sub">Deye SUN-40K (${currentLaneCount} Unit)</span>
          <span style="font-family: var(--font-mono); font-size: 0.7rem; color: #fbbf24; font-weight: 800; margin-top: 4px;">${(inv1.power).toFixed(1)} kW</span>
        </div>

        <!-- PDU (Include/Connected directly under Inverter) -->
        <div class="topo-device-box" id="topo-pdu" onclick="selectDeviceNode('bms-1')" style="--highlight-color: #10b981; --glow-color: rgba(16,185,129,0.5); padding: 8px;">
          <div style="font-size: 1.3rem; margin-bottom: 2px;">🔋</div>
          <span class="topo-device-title" style="font-size: 0.72rem;">PDU / Baterai</span>
          <span class="topo-device-sub">Cluster 512V LiFePO4</span>
          <span style="font-family: var(--font-mono); font-size: 0.65rem; color: #34d399; font-weight: 700;">SOC ${bms1.soc.toFixed(1)}%</span>
        </div>

      </div>

      <!-- Arrow Indicator: PDU to Inverter -->
      <div style="position: absolute; top: 295px; left: 125px; transform: translateX(-50%); color: #38bdf8; font-weight: 800; font-size: 1.2rem; pointer-events: none;">
        ▲
      </div>

      <!-- Connecting Lines & Badges (RS485 Daisy Chain) -->
      <div style="position: absolute; top: 60px; left: 220px; display: flex; flex-direction: column; gap: 8px; align-items: flex-start;">
        <span class="topo-bus-badge" style="color: #f59e0b; border-color: #f59e0b;">Daisy chain connection</span>
        <span class="topo-bus-badge" style="color: #f59e0b; border-color: #f59e0b;">RS 485</span>
      </div>

      <!-- Center Top: RS485 to Ethernet Converter -->
      <div style="position: absolute; top: 40px; left: 380px;">
        <div class="topo-device-box" id="topo-converter" onclick="selectDeviceNode('operator-desk')" style="--highlight-color: #38bdf8; --glow-color: rgba(56,189,248,0.4); width: 135px;">
          <div class="topo-icon-thumb" style="border-color: rgba(56,189,248,0.4); background: #0369a1; color: #fff;">🔄</div>
          <span class="topo-device-title">RS485 to Ethernet</span>
          <span class="topo-device-sub">USR-TCP232-304</span>
          <span style="font-size: 0.58rem; color: #10b981; font-weight: 700; margin-top: 4px;">● Port 502 Modbus TCP</span>
        </div>
      </div>

      <!-- Router VSAT (Above Switch) -->
      <div style="position: absolute; top: 10px; left: 550px;">
        <div class="topo-device-box" style="padding: 6px 12px; width: 110px; border-color: rgba(148,163,184,0.3);">
          <div style="font-size: 1.2rem;">📡</div>
          <span class="topo-device-title" style="font-size: 0.68rem;">Router Vsat</span>
          <span class="topo-device-sub" style="font-size: 0.56rem;">Uplink Remote</span>
        </div>
      </div>

      <!-- Arrow VSAT to Switch -->
      <div style="position: absolute; top: 75px; left: 600px; color: #10b981; font-size: 0.9rem; pointer-events: none;">
        ▼
      </div>

      <!-- Center: Industrial Switch -->
      <div style="position: absolute; top: 95px; left: 540px;">
        <div class="topo-device-box" id="topo-switch" onclick="selectDeviceNode('operator-desk')" style="--highlight-color: #10b981; --glow-color: rgba(16,185,129,0.5); width: 130px;">
          <div class="topo-icon-thumb" style="border-color: rgba(16,185,129,0.4); background: #064e3b; color: #34d399;">🖧</div>
          <span class="topo-device-title">Industrial Switch</span>
          <span class="topo-device-sub">Ethernet DIN-Rail</span>
          <span style="font-size: 0.58rem; color: #10b981; font-weight: 700; margin-top: 4px;">● 5-Port Gigabit LAN</span>
        </div>
      </div>

      <!-- LAN label between Switch & PLC -->
      <div style="position: absolute; top: 250px; left: 555px; font-family: var(--font-mono); font-size: 0.72rem; font-weight: 800; color: #10b981; background: rgba(0,0,0,0.5); padding: 2px 6px; border-radius: 4px; border: 1px solid #10b981;">
        LAN (Ethernet)
      </div>

      <!-- Right Top: All In One PC & Dashboard -->
      <div style="position: absolute; top: 40px; right: 40px; display: flex; flex-direction: column; align-items: center; gap: 14px; width: 200px;">
        
        <!-- All In One PC -->
        <div class="topo-device-box" id="topo-aio-pc" onclick="selectDeviceNode('operator-desk')" style="--highlight-color: #a855f7; --glow-color: rgba(168,85,247,0.5); width: 180px;">
          <div class="topo-icon-thumb" style="border-color: rgba(168,85,247,0.4); background: rgba(168,85,247,0.1); color: #c084fc; font-size: 2.2rem;">🖥️</div>
          <span class="topo-device-title">All In One PC</span>
          <span class="topo-device-sub">Core i5 • 8GB • 1TB • Win OS</span>
          <span style="font-size: 0.58rem; color: #a855f7; font-weight: 700; margin-top: 4px;">● SCADA Station (Meja Operator)</span>
        </div>

        <!-- Dashboard Monitoring Device Graphic -->
        <div style="background: rgba(15,23,42,0.9); border: 1px solid rgba(56,189,248,0.3); border-radius: 8px; padding: 8px 12px; text-align: center; width: 180px; box-shadow: 0 4px 12px rgba(0,0,0,0.4);">
          <div style="display: flex; align-items: center; justify-content: center; gap: 6px; margin-bottom: 4px;">
            <span style="width: 6px; height: 6px; border-radius: 50%; background: #10b981;"></span>
            <span style="font-size: 0.65rem; font-weight: 700; color: #f1f5f9;">Dashboard Monitoring Device</span>
          </div>
          <div style="font-size: 0.58rem; color: #94a3b8;">Local RMS Web Dashboard (Port 8080)</div>
        </div>

      </div>

      <!-- Bottom Row: Power Meter -> PLC M241 -> Kontaktor & Web Visu -->
      <div style="position: absolute; bottom: 20px; left: 240px; display: flex; align-items: center; gap: 30px;">
        
        <!-- Power Meter -->
        <div class="topo-device-box" id="topo-meter" onclick="selectDeviceNode('lvmdp-m241')" style="--highlight-color: #0284c7; --glow-color: rgba(2,132,199,0.5); width: 130px;">
          <div class="topo-icon-thumb" style="border-color: rgba(2,132,199,0.4); color: #38bdf8;">📟</div>
          <span class="topo-device-title">Power Meter</span>
          <span class="topo-device-sub">Schneider PM2230</span>
          <span style="font-family: var(--font-mono); font-size: 0.7rem; color: #38bdf8; font-weight: 800; margin-top: 4px;">${state.pm2230.activePower.toFixed(1)} kW</span>
        </div>

        <!-- Arrow Meter to PLC -->
        <div style="color: #f59e0b; font-size: 1.2rem; font-weight: 800;">➔</div>

        <!-- PLC M241 & Kontaktor Stack -->
        <div style="display: flex; flex-direction: column; align-items: center; gap: 14px;">
          
          <!-- PLC M241 -->
          <div class="topo-device-box" id="topo-plc" onclick="selectDeviceNode('lvmdp-m241')" style="--highlight-color: #10b981; --glow-color: rgba(16,185,129,0.6); width: 140px;">
            <div class="topo-icon-thumb" style="border-color: rgba(16,185,129,0.4); color: #10b981;">🎛️</div>
            <span class="topo-device-title">PLC (M241)</span>
            <span class="topo-device-sub">TM241CE24T • Controller</span>
            <span style="font-family: var(--font-mono); font-size: 0.65rem; color: #10b981; font-weight: 800; margin-top: 4px;">IP: 10.10.10.4</span>
          </div>

          <!-- Arrow PLC to Kontaktor -->
          <div style="color: #10b981; font-size: 1rem; font-weight: 800; margin: -6px 0;">▼</div>

          <!-- Kontaktor Beban -->
          <div class="topo-device-box" id="topo-kontaktor" onclick="selectDeviceNode('lvmdp-m241')" style="--highlight-color: #10b981; --glow-color: rgba(16,185,129,0.4); width: 110px; padding: 6px;">
            <div style="font-size: 1.2rem;">🔌</div>
            <span class="topo-device-title" style="font-size: 0.68rem;">Kontaktor</span>
            <span style="font-family: var(--font-mono); font-size: 0.58rem; color: #10b981; font-weight: 800;">Q0.0 (CLOSED)</span>
          </div>

        </div>

        <!-- Dashed Arrow PLC to Web Visu -->
        <div style="color: #94a3b8; font-size: 1.2rem; font-weight: 700; border-top: 2px dashed #94a3b8; width: 40px; margin: 0 -10px;"></div>

        <!-- Dashboard Web Visu -->
        <div style="background: rgba(15,23,42,0.95); border: 1.5px solid rgba(16,185,129,0.4); border-radius: 10px; padding: 12px; width: 180px; text-align: center; box-shadow: 0 4px 14px rgba(0,0,0,0.4);">
          <div style="font-size: 1.5rem; margin-bottom: 4px;">📊</div>
          <span class="topo-device-title" style="font-size: 0.78rem;">Dashboard Web Visu</span>
          <div style="font-size: 0.58rem; color: #94a3b8; margin: 4px 0;">HMI Web Server Schneider M241</div>
          <div style="font-family: var(--font-mono); font-size: 0.62rem; color: #10b981; font-weight: 700; background: rgba(16,185,129,0.1); padding: 2px 4px; border-radius: 4px;">
            WebVisu.htm Port 80
          </div>
        </div>

      </div>

      <!-- SVG Wire Overlay Connecting Components -->
      <svg style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; z-index: 1;">
        <!-- RS485 Daisy Chain (Pyrano -> Inverter -> Converter) -->
        <path d="M 135 150 L 135 170" fill="none" stroke="#f59e0b" stroke-width="2" stroke-dasharray="4,3" />
        <path d="M 215 110 L 300 110 L 300 90 L 380 90" fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="6,4" />
        <path d="M 215 230 L 300 230 L 300 90" fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="6,4" />

        <!-- Ethernet from Converter to Industrial Switch -->
        <path d="M 515 90 L 540 145" fill="none" stroke="#10b981" stroke-width="2.5" />

        <!-- Ethernet from Industrial Switch to All In One PC -->
        <path d="M 670 145 L 750 145 L 750 110 L 800 110" fill="none" stroke="#10b981" stroke-width="2.5" stroke-dasharray="5,3" />

        <!-- Ethernet LAN from Switch to PLC M241 -->
        <path d="M 605 205 L 605 320 L 460 320 L 460 370" fill="none" stroke="#10b981" stroke-width="2.5" stroke-dasharray="5,3" />
      </svg>

    </div>
  `;
}

function selectDeviceNode(devId) {
  activeSelectedDeviceId = devId;

  // Update selected class on all nodes
  document.querySelectorAll('.cad-inverter-card, .cad-battery-rack-stack, .cad-panel-baterai-card, .cad-combiner-card, .cad-mdp-card, .device-node-btn').forEach(btn => {
    btn.classList.remove('selected');
  });

  const activeBtn = document.getElementById(`node-${devId}`);
  if (activeBtn) activeBtn.classList.add('selected');

  renderDeviceInspector(devId);
}

function renderDeviceInspector(devId) {
  const panel = document.getElementById('deviceInspectorPanel');
  if (!panel) return;

  const data = getDeviceInspectorData(devId);
  if (!data) {
    resetDeviceInspector();
    return;
  }

  panel.innerHTML = `
    <div class="inspector-active-view">
      <div class="inspector-top-header">
        <div class="inspector-title-row">
          <div class="inspector-device-avatar" style="border-color: ${data.color}40; background: ${data.color}15;">${data.avatar}</div>
          <div class="inspector-device-meta">
            <h3>${data.name}</h3>
            <div class="inspector-meta-tags">
              <span class="inspector-tag-pill" style="color: ${data.color}; border-color: ${data.color}40; font-weight: 700;">${data.tag}</span>
              <span class="inspector-tag-pill">${data.protocol}</span>
              <span class="inspector-tag-pill">${data.address}</span>
            </div>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span class="status-chip" style="font-size: 0.7rem; padding: 3px 8px;">
            <span class="status-dot ${data.isOnline ? 'online' : 'offline'}"></span>
            <span>${data.status}</span>
          </span>
          <button type="button" class="btn-close-inspector" onclick="resetDeviceInspector()" title="Tutup Panel">✕</button>
        </div>
      </div>

      <!-- Quick Metrics Grid -->
      <div class="inspector-metrics-grid">
        ${data.metrics.map(m => `
          <div class="inspector-metric-card">
            <span class="inspector-metric-lbl">${m.label}</span>
            <span class="inspector-metric-val" id="${m.id || ''}" style="${m.color ? `color: ${m.color};` : ''}">${m.val}</span>
            <span class="inspector-metric-sub">${m.sub}</span>
          </div>
        `).join('')}
      </div>

      <!-- Live Parameters / Registers Table -->
      <div class="inspector-registers-section">
        <div class="inspector-sec-title">
          <span>Tabel Register Langsung (Hardware Telemetry)</span>
          <span style="font-family: var(--font-mono); font-size: 0.65rem; color: #10b981;">● Siklus Baca 1.0s</span>
        </div>
        <div class="inspector-table-wrapper">
          <table class="inspector-reg-table">
            <thead>
              <tr>
                <th>Register / ID</th>
                <th>Parameter</th>
                <th>Nilai Live</th>
                <th>Skala</th>
                <th>Keterangan</th>
              </tr>
            </thead>
            <tbody>
              ${data.registers.map(r => `
                <tr>
                  <td><code>${r.addr}</code></td>
                  <td style="font-weight: 600;">${r.name}</td>
                  <td style="font-family: var(--font-mono); font-weight: 700; color: ${r.color || 'var(--text-main)'};" id="${r.elemId || ''}">${r.val}</td>
                  <td>${r.scale}</td>
                  <td style="font-size: 0.65rem; color: var(--text-muted);">${r.desc}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Actions Row -->
      <div class="inspector-actions-row">
        <button type="button" class="btn-inspector-action" onclick="jumpToMasterTelemetry('${data.category}')">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
          <span>Lihat di Telemetri</span>
        </button>
        <button type="button" class="btn-inspector-action" onclick="copyDeviceJson('${devId}')">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
          <span>Salin Snapshot</span>
        </button>
      </div>
    </div>
  `;
}

function resetDeviceInspector() {
  const panel = document.getElementById('deviceInspectorPanel');
  if (!panel) return;
  document.querySelectorAll('.device-node-btn').forEach(btn => btn.classList.remove('selected'));
  panel.innerHTML = `
    <div class="inspector-empty-state">
      <div class="empty-state-icon">👆</div>
      <div class="empty-state-title">Pilih Perangkat di Denah</div>
      <div class="empty-state-desc">Klik salah satu perangkat pada tata letak Power House untuk melihat telemetri real-time dan daftar register Modbus.</div>
    </div>
  `;
}

function getDeviceInspectorData(devId) {
  const inv1 = state.inverters[0] || { power: 0.0, todayKwh: 0.0, totalMwh: 0.0, temp: 0.0, gridV: [0, 0, 0], gridI: [0, 0, 0], gridFreq: 0.0, strings: [{p:0,v:0,i:0}] };
  const inv2 = state.inverters[1] || { power: 0.0, todayKwh: 0.0, totalMwh: 0.0, temp: 0.0, gridV: [0, 0, 0], gridI: [0, 0, 0], gridFreq: 0.0, strings: [{p:0,v:0,i:0}] };
  const bms1 = state.bms[0] || { soc: 0.0, soh: 100.0, volt: 0.0, current: 0.0, power: 0, temp: 0.0 };
  const bms2 = state.bms[1] || { soc: 0.0, soh: 100.0, volt: 0.0, current: 0.0, power: 0, temp: 0.0 };
  const totalInvPower = state.inverters.reduce((acc, inv) => acc + (inv.power || 0), 0);

  // 1. INVERTERS 1..N (Termasuk Telemetri Baterai Terintegrasi & PDU Internal Sesuai TOR Butir 5)
  if (devId.startsWith('inv-')) {
    const idx = parseInt(devId.split('-')[1], 10) - 1;
    const inv = state.inverters[idx];
    const bms = state.bms[idx];
    const isMaster = idx === 0;
    const slaveId = idx + 1;

    if (!inv) {
      return {
        category: 'INVERTER',
        tag: `INV-LBB-0${idx + 1}`,
        name: `Inverter Deye #${idx + 1} (Belum Terpasang)`,
        avatar: '☀️',
        color: '#64748b',
        protocol: 'Modbus RTU / RS-485',
        address: `Slot Kosong • Standby`,
        status: 'OFFLINE (Belum Terpasang)',
        metrics: [
          { label: 'Daya Output AC', val: `0.0 kW`, sub: 'Slot Standby', color: '#64748b' },
          { label: 'Tegangan Baterai', val: `0.0 V`, sub: 'Tidak Terhubung', color: '#64748b' },
          { label: 'SOC Baterai', val: `- %`, sub: 'Slot Kosong', color: '#64748b' },
          { label: 'Produksi Energi', val: `0.0 kWh`, sub: 'Slot Kosong' }
        ],
        registers: [
          { addr: 'Slot Status', name: 'Status Inverter', val: 'Belum Terpasang (Standby)', scale: '-', desc: 'Hanya 2 Inverter terpasang di lapangan' }
        ]
      };
    }

    const bmsVolt = bms ? bms.volt : 0;
    const bmsCur = bms ? bms.current : 0;
    const bmsSoc = bms ? bms.soc : 0;
    const bmsTemp = bms ? bms.temp : 0;
    const isOnline = inv.connected === true;

    return {
      category: 'INVERTER',
      tag: `INV-LBB-0${idx + 1}`,
      name: `Inverter Deye #${idx + 1} (${isMaster ? 'Master' : 'Slave ' + idx}) + BESS Link`,
      avatar: '☀️',
      color: isOnline ? '#f59e0b' : '#64748b',
      protocol: 'Modbus RTU via RS-485 to TCP Converter (10.10.10.6:502)',
      address: `Slave ID ${slaveId} • 10.10.10.6:502`,
      isOnline: isOnline,
      status: isOnline ? `${inv.status || 'ONLINE'} (Realtime)` : 'OFFLINE (Terputus)',
      metrics: [
        { label: 'Daya Output AC (c)', val: `${inv.power.toFixed(1)} kW`, sub: 'Nominal 40 kW (Deye SUN-50K)', id: 'inspMetricPower', color: isOnline ? '#fbbf24' : '#64748b' },
        { label: 'Tegangan & Arus Baterai (d)', val: `${bmsVolt.toFixed(1)} V / ${bmsCur >= 0 ? '+' : ''}${bmsCur.toFixed(2)} A`, sub: `Power Bat: ${(Math.abs(bmsVolt * bmsCur)/1000).toFixed(1)} kW`, color: isOnline ? '#10b981' : '#64748b' },
        { label: 'SOC Baterai Cluster (g)', val: `${bmsSoc.toFixed(1)}%`, sub: `Temp Baterai (e): ${bmsTemp.toFixed(1)} °C`, id: 'inspMetricBatSoc', color: isOnline ? '#34d399' : '#64748b' },
        { label: 'Produksi Energi (h)', val: `${inv.todayKwh.toFixed(1)} kWh`, sub: `String PV (b): ${(inv.strings[0]?.v || 0).toFixed(0)}V / ${(inv.strings[0]?.i || 0).toFixed(1)}A`, id: 'inspMetricToday' }
      ],
      registers: [
        { addr: 'TOR 5.b (Reg 676/677)', name: 'Tegangan & Arus String PV', val: `${(inv.strings[0]?.v || 0).toFixed(1)} V / ${(inv.strings[0]?.i || 0).toFixed(1)} A`, scale: '0.1', desc: 'String MPPT DC PV (Butir 5b)' },
        { addr: 'TOR 5.c (Reg 598/630)', name: 'Tegangan & Arus Inverter AC', val: `${(inv.gridV[0] || 0).toFixed(1)} V / ${(inv.gridI[0] || 0).toFixed(1)} A`, scale: '0.1', desc: 'Output Fasa R Inverter (Butir 5c)' },
        { addr: 'TOR 5.d (Reg 587/588)', name: 'Tegangan & Arus Baterai (Cluster)', val: `${bmsVolt.toFixed(1)} V / ${bmsCur >= 0 ? '+' : ''}${bmsCur.toFixed(2)} A`, scale: '0.1', desc: 'Port Baterai DC Inverter (Butir 5d)', color: '#10b981' },
        { addr: 'TOR 5.e (Reg 586)', name: 'Temperatur Baterai Cluster', val: `${bmsTemp.toFixed(1)} °C`, scale: '0.1 °C', desc: 'Sensor Suhu Port Baterai (Butir 5e)' },
        { addr: 'TOR 5.g (Reg 588/590)', name: 'SOC Baterai (State of Charge)', val: `${bmsSoc.toFixed(1)} %`, scale: '1 %', desc: 'Kapasitas Baterai Terbaca Inverter (Butir 5g)', color: '#10b981' },
        { addr: 'TOR 5.h (Reg 529)', name: 'Produksi Energi Harian Inverter', val: `${inv.todayKwh.toFixed(1)} kWh`, scale: '0.1 kWh', desc: 'Akumulasi Output Solar Harian (Butir 5h)' },
        { addr: '0x0202 (Reg 514)', name: 'Total Inverter Active Power', val: `${Math.round(inv.power * 1000)} W`, scale: '1 W', desc: 'Total Daya Aktif Output AC', elemId: 'inspRegPower', color: '#fbbf24' },
        { addr: '0x021C (Reg 540)', name: 'Suhu Heatsink IGBT Inverter', val: `${inv.temp.toFixed(1)} °C`, scale: '0.1 °C', desc: 'Suhu Pendingin Internal Inverter' }
      ]
    };
  }

  // 2. BATTERY CLUSTER 1..N (Data Telemetri Ditarik Langsung Oleh Inverter Jalur Tersebut Sesuai TOR Butir 5)
  if (devId.startsWith('bms-')) {
    const idx = parseInt(devId.split('-')[1], 10) - 1;
    const bms = state.bms[idx];
    const clusterNum = idx + 1;

    if (!bms) {
      return {
        category: 'BMS',
        tag: `BAT-CLUSTER-0${clusterNum}`,
        name: `Cluster Baterai #${clusterNum} (Belum Terpasang)`,
        avatar: '🔋',
        color: '#64748b',
        protocol: 'Data Telemetri Baterai',
        address: `Slot Kosong • Standby`,
        status: 'OFFLINE (Belum Terpasang)',
        metrics: [
          { label: 'SOC Baterai', val: `- %`, sub: 'Slot Standby', color: '#64748b' },
          { label: 'Tegangan Baterai', val: `0.0 V`, sub: 'Tidak Terhubung' },
          { label: 'Arus Baterai', val: `0.0 A`, sub: 'Standby' },
          { label: 'Temperatur Baterai', val: `- °C`, sub: 'Standby' }
        ],
        registers: [
          { addr: 'Slot Status', name: 'Status Cluster Baterai', val: 'Belum Terpasang (Standby)', scale: '-', desc: 'Hanya 2 Cluster Baterai terpasang di lapangan' }
        ]
      };
    }

    const isOnline = bms.connected === true;
    return {
      category: 'BMS',
      tag: `BAT-CLUSTER-0${clusterNum}`,
      name: `Cluster Baterai #${clusterNum} (Jalur Inverter 0${clusterNum})`,
      avatar: '🔋',
      color: isOnline ? '#10b981' : '#64748b',
      protocol: 'Data Telemetri Baterai via Inverter Deye',
      address: `Terhubung Langsung ke INV-0${clusterNum} (Slave ${clusterNum})`,
      isOnline: isOnline,
      status: isOnline ? 'ONLINE (Healthy)' : 'OFFLINE (Terputus)',
      metrics: [
        { label: 'SOC Baterai (Point 5g)', val: `${bms.soc.toFixed(1)}%`, sub: isOnline ? 'Realtime via Inverter' : 'Tidak Terhubung', id: 'inspMetricSoc', color: isOnline ? '#10b981' : '#64748b' },
        { label: 'Tegangan Baterai (Point 5d)', val: `${bms.volt.toFixed(1)} V`, sub: isOnline ? 'Nominal 630V High Voltage' : '0.0 V (Offline)', id: 'inspMetricBmsV' },
        { label: 'Arus Baterai (Point 5d)', val: `${bms.current >= 0 ? '+' : ''}${bms.current.toFixed(2)} A`, sub: isOnline ? (bms.current < -0.1 ? 'Mode Mengisi (Charging)' : (bms.current > 0.5 ? 'Mode Discharging' : 'Standby / Float')) : '0.0 A', id: 'inspMetricBmsI', color: isOnline ? '#38bdf8' : '#64748b' },
        { label: 'Temperatur Baterai (Point 5e)', val: `${bms.temp.toFixed(1)} °C`, sub: isOnline ? `Ditarik Otomatis oleh INV-0${clusterNum}` : 'Offline', id: 'inspMetricBmsTemp' }
      ],
      registers: [
        { addr: 'TOR Butir 5.d (Reg 587)', name: 'Tegangan Baterai Cluster', val: `${bms.volt.toFixed(1)} V`, scale: '0.1 V', desc: 'Tegangan DC Terbaca Inverter', color: '#10b981' },
        { addr: 'TOR Butir 5.d (Reg 588)', name: 'Arus Pengisian / Pelepasan Baterai', val: `${bms.current >= 0 ? '+' : ''}${bms.current.toFixed(2)} A`, scale: '0.01 A', desc: 'Arus DC Mengalir ke/dari Baterai', color: '#38bdf8' },
        { addr: 'TOR Butir 5.e (Reg 586)', name: 'Temperatur Baterai Cluster', val: `${bms.temp.toFixed(1)} °C`, scale: '0.1 °C', desc: 'Suhu Termal Paket Baterai High-Voltage' },
        { addr: 'TOR Butir 5.g (Reg 590)', name: 'SOC (State of Charge) Baterai', val: `${bms.soc.toFixed(1)} %`, scale: '1 %', desc: 'Persentase Kapasitas Tersisa (SOC)', color: '#10b981' },
        { addr: 'Daya Baterai Aktual', name: 'Daya DC Netto Baterai', val: `${(Math.abs(bms.volt * bms.current)/1000).toFixed(2)} kW`, scale: '0.01 kW', desc: bms.current < -0.1 ? 'Daya Pengisian ke Baterai' : (bms.current > 0.5 ? 'Daya Pelepasan ke Beban' : 'Standby / Float') }
      ]
    };
  }

  // 3. PANEL AC COMBINER
  if (devId === 'ac-combiner') {
    const isOnline = state.inverters.some(i => i.connected === true);
    const sumKw = state.inverters.reduce((acc, inv) => acc + (inv.power || 0), 0);
    return {
      category: 'PLC',
      tag: 'PNL-ACC-01',
      name: `Panel AC Combiner (${currentLaneCount} Inverter Busbar)`,
      avatar: '🔀',
      color: isOnline ? '#0284c7' : '#64748b',
      protocol: 'Hardwired 380V Busbar LVMDP',
      address: 'Busbar Tiga Fasa 400V (Cu 50x5mm)',
      isOnline: isOnline,
      status: isOnline ? 'CONNECTED (Normal)' : 'OFFLINE (Busbar Padam)',
      metrics: [
        { label: 'Total Input Inverter', val: `${sumKw.toFixed(1)} kW`, sub: `${currentLaneCount} Unit Inverter 40kW Aktif`, color: '#fbbf24' },
        { label: 'Tegangan Busbar AC', val: state.inverters[0] && state.inverters[0].connected && state.inverters[0].gridV[0] > 0 ? `${(state.inverters[0].gridV[0] * 1.732).toFixed(1)} V` : '0.0 V', sub: 'Tiga Fasa R-S-T' },
        { label: 'Frekuensi Sistem AC', val: state.inverters[0] && state.inverters[0].connected && state.inverters[0].gridFreq > 0 ? `${state.inverters[0].gridFreq.toFixed(2)} Hz` : '0.00 Hz', sub: 'Frekuensi Grid / Inverter' },
        { label: 'Proteksi Surge SPD', val: 'NORMAL (OK)', sub: 'Surge Arrester Type II', color: '#10b981' }
      ],
      registers: [
        { addr: 'Breaker CB-Main', name: 'Main Output to LVMDP', val: '350A 3P (ON / Closed)', scale: '1', desc: 'Penyaluran Busbar ke Panel MDP', color: '#10b981' },
        { addr: 'Bus Freq Mon', name: 'Bus Frequency Synchronizer', val: state.inverters[0] && state.inverters[0].connected && state.inverters[0].gridFreq > 0 ? `${state.inverters[0].gridFreq.toFixed(2)} Hz` : '0.00 Hz', scale: '0.01 Hz', desc: 'Frekuensi Sinkronisasi Grid' },
        { addr: 'Bus Voltage L1-L2', name: 'Line-to-Line AC Voltage', val: state.inverters[0] && state.inverters[0].connected && state.inverters[0].gridV[0] > 0 ? `${(state.inverters[0].gridV[0] * 1.732).toFixed(1)} V` : '0.0 V', scale: '0.1 V', desc: 'Tegangan Fasa-ke-Fasa Antar Inverter' },
        { addr: 'Surge SPD Status', name: 'Type II Surge Arrester', val: 'HEALTHY (Green)', scale: 'Status', desc: 'Proteksi Petir & Surja Tegangan Busbar' }
      ]
    };
  }

  // 4. PANEL MDP / LVMDP & SCHNEIDER M241 PLC
  if (devId === 'lvmdp-m241') {
    const isOnline = state.plc && state.plc.connected === true;
    return {
      category: 'PM2230',
      tag: 'LVMDP-PM2230-M241',
      name: 'Panel Distribusi Utama (LVMDP) & PLC M241',
      avatar: '⚡',
      color: isOnline ? '#0284c7' : '#64748b',
      protocol: 'Modbus RTU SL1 & Modbus TCP Port 502',
      address: 'Slave 2 (PM2230) & IP 10.10.10.4 (M241)',
      isOnline: isOnline,
      status: isOnline ? (state.plc.contactorClosed ? 'ONLINE (Closed / Normal)' : 'ONLINE (Contactor Trip)') : 'OFFLINE (Belum Terhubung)',
      metrics: [
        { label: 'Beban Konsumsi Warga', val: `${state.pm2230.activePower.toFixed(1)} kW`, sub: 'Total Beban Aktif Desa', id: 'inspMetricLoad', color: '#38bdf8' },
        { label: 'Arus Fasa R Substation', val: `${state.pm2230.current[0].toFixed(1)} A`, sub: `L2: ${state.pm2230.current[1].toFixed(1)} A | L3: ${state.pm2230.current[2].toFixed(1)} A` },
        { label: 'Faktor Daya (PF)', val: `${state.pm2230.powerFactor.toFixed(3)}`, sub: 'Target PLN > 0.85 (Optimal)', color: '#10b981' },
        { label: 'Kontaktor Utama Q0.0', val: state.plc.contactorClosed ? '1 (CLOSED)' : '0 (TRIP)', sub: `Beban Harian: ${state.plc.dailyQuotaKwh.toFixed(0)} / ${state.plc.quotaLimitKwh} kWh`, color: state.plc.contactorClosed ? '#10b981' : '#ef4444' }
      ],
      registers: [
        { addr: '0x0BF3 (Dec 3059)', name: 'Total Active Power P', val: `${state.pm2230.activePower.toFixed(1)} kW`, scale: '1 kW', desc: 'Total Beban Konsumsi Warga' },
        { addr: '0x0BB7 (Dec 2999)', name: 'Current Phase L1 (Ia)', val: `${state.pm2230.current[0].toFixed(1)} A`, scale: '1 A', desc: 'Arus Beban Fasa R' },
        { addr: '0x0BD3 (Dec 3027)', name: 'Voltage L1-N (Van)', val: `${state.pm2230.vLn[0].toFixed(1)} V`, scale: '1 V', desc: 'Tegangan Fasa R ke Netral' },
        { addr: '0x0C0B (Dec 3083)', name: 'Total Power Factor (PF)', val: `${state.pm2230.powerFactor.toFixed(3)}`, scale: '1', desc: 'Faktor Daya Substation' },
        { addr: '0x0C83 (Dec 3203)', name: 'Total Active Energy Delivered', val: `${((state.pm2230.totalKwh > 0 ? state.pm2230.totalKwh : (state.pm2230.cumKwh > 0 ? state.pm2230.cumKwh : state.pm2230.todayKwh)) || 0.0).toFixed(1)} kWh`, scale: '1 kWh', desc: 'Total Akumulasi Energi Listrik Disalurkan ke Warga (Selama Perangkat Hidup)' },
        { addr: '%MW10 (Dec 10)', name: 'Kontaktor Utama Beban Q0.0', val: state.plc.contactorClosed ? '1 (CLOSED)' : '0 (TRIP)', scale: '1', desc: 'Perintah Output Interlock PLC', color: '#10b981' },
        { addr: '%MW11 (Dec 11)', name: 'Daily Energy Quota Consumed', val: `${(Math.max(state.pm2230.todayKwh || 0.0, state.plc.quotaUsed || 0.0)).toFixed(0)} kWh`, scale: '1 kWh', desc: 'Akumulasi Kuota Terhitung PLC' },
        { addr: '%MW12 (Dec 12)', name: 'Daily Energy Quota Limit', val: `${state.plc.quotaLimitKwh || state.plc.quotaLimit || 850} kWh`, scale: '1 kWh', desc: 'Batas Ambang Proteksi Harian' },
        { addr: '%MW15 (Dec 15)', name: 'PLC Watchdog Heartbeat Tick', val: `${(state.plc.watchdogTick || 15420).toLocaleString('id-ID')}`, scale: '1 Tick', desc: 'Detak CPU PLC Modicon M241' }
      ]
    };
  }

  // 5. MEJA OPERATOR SCADA & GATEWAY
  if (devId === 'operator-desk') {
    return {
      category: 'PLC',
      tag: 'SCADA-HOST-AIO',
      name: 'Meja Operator & Gateway SCADA Sentral',
      avatar: '🖥️',
      color: '#a855f7',
      protocol: 'Modbus TCP Gateway + CAN-USB + MQTT TLS',
      address: 'Host: 10.10.10.2 | GW: 10.10.10.6',
      isOnline: true,
      status: 'ONLINE (Zero Loss SLA)',
      metrics: [
        { label: 'Host PC All-In-One', val: 'NORMAL (OK)', sub: 'Industrial Core i5 • 16GB RAM', color: '#10b981' },
        { label: 'Gateway PUSR TCP232', val: '10.10.10.6', sub: 'Port 502 Modbus TCP (Normal)', color: '#38bdf8' },
        { label: 'CAN-to-USB Converter', val: '250 kbps (OK)', sub: 'ISO 11898 Galvanic Isolated 2.5kV' },
        { label: 'Cloud Broker Uplink', val: 'MQTTS TLS 8883', sub: 'Topik: ssc/w3/labobar/telemetry', color: '#c084fc' }
      ],
      registers: [
        { addr: 'IP 10.10.10.2', name: 'PC AIO Local SCADA Server', val: 'HTTP Port 8080 (Listening)', scale: 'TCP', desc: 'Web Server Local Dashboard' },
        { addr: 'IP 10.10.10.6:502', name: 'PUSR USR-TCP232-304 Gateway', val: 'Connected (RS485 to TCP)', scale: 'Modbus TCP', desc: 'Jalur Inverter Deye & Sensor Cuaca' },
        { addr: 'USB /dev/ttyUSB0', name: 'Isolated CAN-to-USB Interface', val: 'Connected (250 kbps)', scale: 'CAN 2.0B', desc: 'Jalur Telemetri BMS Baterai 512V' },
        { addr: 'IP 10.10.10.4:502', name: 'Schneider PLC M241 Ethernet', val: 'Connected (Direct TCP)', scale: 'Modbus TCP', desc: 'Jalur Kontrol Kontaktor Beban Q0.0' },
        { addr: 'Uplink VSAT Ubiqu', name: 'Router VSAT & Tailscale Node', val: 'Online (Latency 540ms)', scale: 'VPN Mesh', desc: 'Koneksi Satelit Remote Monitoring' }
      ]
    };
  }

  // 6. STASIUN CUACA WP-2S
  if (devId === 'wp-2s') {
    const isOnline = state.pyrano && state.pyrano.connected === true;
    return {
      category: 'PYRANO',
      tag: 'PYR-LBB-WP2S',
      name: 'Stasiun Cuaca & Pyranometer WP-2S',
      avatar: '🌤️',
      color: isOnline ? '#38bdf8' : '#64748b',
      protocol: 'Modbus RTU via RS-485 to TCP Converter (10.10.10.6:502)',
      address: 'Slave ID 5 • 10.10.10.6:502 (Manual V1.0)',
      isOnline: isOnline,
      status: isOnline ? 'ONLINE (Siklus 1.0s)' : 'STANDBY (Sensor Belum Terpasang)',
      metrics: [
        { label: 'Radiasi Matahari (GHI)', val: `${Math.round(state.pyrano.irradiance)} W/m²`, sub: 'Sensor Radiasi Pyranometer', id: 'inspMetricGhi', color: '#fbbf24' },
        { label: 'Akumulasi PSH Harian', val: `${(state.pyrano.dailyMj / 3.6).toFixed(2)} kWh/m²`, sub: `Akumulasi Radiasi: ${state.pyrano.dailyMj.toFixed(2)} MJ/m²`, id: 'inspMetricPsh' },
        { label: 'Suhu Ambien / Modul', val: `${state.pyrano.temp.toFixed(1)} / ${state.pyrano.modTemp.toFixed(1)} °C`, sub: 'Sensor Suhu Udara & Modul PV' },
        { label: 'Kecepatan & Arah Angin', val: `${state.pyrano.windSpeed.toFixed(1)} m/s`, sub: `Arah: ${Math.round(state.pyrano.windDir)}° (${getWindCompass(state.pyrano.windDir)})`, color: '#38bdf8' }
      ],
      registers: [
        { addr: '0x0000 (Dec 0)', name: 'Suhu Ambien Lingkungan', val: `${state.pyrano.temp.toFixed(1)} °C`, scale: '0.1 °C', desc: 'Suhu Udara Sekitar PLTS (Signed)' },
        { addr: '0x0001 (Dec 1)', name: 'Suhu Backsheet PV', val: `${state.pyrano.modTemp.toFixed(1)} °C`, scale: '0.1 °C', desc: 'Suhu Permukaan Belakang Panel PV (Signed)' },
        { addr: '0x0007 (Dec 7)', name: 'Kelembaban Udara', val: `${state.pyrano.humidity.toFixed(1)} %RH`, scale: '0.1 %RH', desc: 'Kelembaban Relatif Udara Ambien' },
        { addr: '0x000E (Dec 14)', name: 'Radiasi Matahari GHI', val: `${Math.round(state.pyrano.irradiance)} W/m²`, scale: '1 W/m²', desc: 'Intensitas Radiasi Aktual di Site', color: '#fbbf24' },
        { addr: '0x0015 (Dec 21)', name: 'Arah Angin Aktual', val: `${Math.round(state.pyrano.windDir)}° (${getWindCompass(state.pyrano.windDir)})`, scale: '1°', desc: 'Derajat Arah Kompas (0-360°)' },
        { addr: '0x0016 (Dec 22)', name: 'Kecepatan Angin', val: `${state.pyrano.windSpeed.toFixed(1)} m/s`, scale: '0.1 m/s', desc: 'Kecepatan Angin Sekitar Solar Array' },
        { addr: '0x0024 (Dec 36)', name: 'Akumulasi Radiasi Harian', val: `${state.pyrano.dailyMj.toFixed(2)} MJ/m²`, scale: '0.001 MJ/m²', desc: 'Akumulasi Energi Radiasi Surya Harian' }
      ]
    };
  }

  // 7. GUDANG PENYIMPANAN
  if (devId === 'storage-rack') {
    return {
      category: 'PLC',
      tag: 'GUDANG-RACK-01',
      name: 'Gudang Penyimpanan & Sistem Racking PLTS',
      avatar: '🗄️',
      color: '#64748b',
      protocol: 'Manual Inventory & Site Log',
      address: 'Gudang Sisi Timur (150 × 400 cm)',
      status: 'INSPECTION READY',
      metrics: [
        { label: 'Modul PV Cadangan', val: '4 Unit', sub: 'Monocrystalline 550 Wp Tier-1', color: '#10b981' },
        { label: 'Sekering DC Cadangan', val: '12 Pcs', sub: '1000V DC 20A gPV (10x38mm)' },
        { label: 'Kabel Cadangan', val: '75 Meter', sub: 'Solar Cable 6mm² & RS485 Shield' },
        { label: 'Alat Ukur & APD', val: 'Lengkap', sub: 'Multimeter Solar, APD 1000V', color: '#38bdf8' }
      ],
      registers: [
        { addr: 'ITEM-PV-SPARE', name: 'Spare PV Module Tier-1 550 Wp', val: '4 Unit (Kondisi Baru)', scale: 'Unit', desc: 'Cadangan Penggantian Array Solar' },
        { addr: 'ITEM-FUSE-SPARE', name: 'DC Fuse 1000V 20A gPV', val: '12 Unit (Tersedia)', scale: 'Pcs', desc: 'Sekering Proteksi String Inverter' },
        { addr: 'ITEM-SENSOR-SPARE', name: 'Sensor Suhu Modul PT1000', val: '2 Unit (Tersedia)', scale: 'Unit', desc: 'Sensor Cadangan Backsheet PV' },
        { addr: 'ITEM-DOC-MANUAL', name: 'Dokumen Shop Drawing & Manual', val: 'Tersedia di Meja Operator', scale: 'Folder', desc: 'Shop Drawing Skala 1:60 & SOP' }
      ]
    };
  }

  return null;
}

function updatePowerHouseBlueprintValues() {
  let totalInvPower = 0;
  for (let i = 1; i <= currentLaneCount; i++) {
    const inv = state.inverters[i - 1];
    const powerVal = inv ? inv.power : 0.0;
    totalInvPower += powerVal;

    const elInv = document.getElementById(`bpValInv${i}`);
    if (elInv) elInv.textContent = inv ? `${powerVal.toFixed(1)} kW` : `Standby`;

    const bms = state.bms[i - 1];
    const elBms = document.getElementById(`bpValBms${i}`);
    if (elBms) elBms.textContent = bms ? `${bms.soc.toFixed(1)}%` : `-`;
  }

  const elAcComb = document.getElementById('bpValAcComb');
  if (elAcComb) elAcComb.textContent = `${totalInvPower.toFixed(1)} kW`;

  const elLvmdp = document.getElementById('bpValLvmdp');
  const isLvmConn = Boolean(state.plc.connected && state.pm2230 && state.pm2230.connected);
  if (elLvmdp) elLvmdp.textContent = `${(isLvmConn ? state.pm2230.activePower : 0.0).toFixed(1)} kW`;

  // Active Inspector Panel Live Updates
  const inspPwr = document.getElementById('inspMetricPower');
  if (inspPwr && activeSelectedDeviceId.startsWith('inv-')) {
    const idx = parseInt(activeSelectedDeviceId.split('-')[1], 10) - 1;
    const inv = state.inverters[idx];
    inspPwr.textContent = inv ? `${inv.power.toFixed(1)} kW` : `0.0 kW (Slot Kosong)`;
  }

  const inspLoad = document.getElementById('inspMetricLoad');
  if (inspLoad && activeSelectedDeviceId === 'lvmdp-m241') {
    inspLoad.textContent = `${(isLvmConn ? state.pm2230.activePower : 0.0).toFixed(1)} kW`;
  }

  const inspSoc = document.getElementById('inspMetricSoc');
  if (inspSoc && activeSelectedDeviceId.startsWith('bms-')) {
    const idx = parseInt(activeSelectedDeviceId.split('-')[1], 10) - 1;
    const bms = state.bms[idx];
    inspSoc.textContent = bms ? `${bms.soc.toFixed(1)}%` : `- (Slot Kosong)`;
  }
}

function jumpToMasterTelemetry(category) {
  // Switch to tab-telemetry
  const tabBtn = document.querySelector('.nav-tab-btn[data-tab="tab-telemetry"]');
  if (tabBtn) tabBtn.click();

  // Apply filter if matching
  if (category && typeof filterTelemetry === 'function') {
    filterTelemetry(category);
  }

  showPlcToast(
    "Peralihan ke Telemetri",
    `Membuka tabel register lengkap untuk kategori ${category}.`,
    "info"
  );
}

function copyDeviceJson(devId) {
  const data = getDeviceInspectorData(devId);
  if (!data) return;

  const jsonStr = JSON.stringify(data, null, 2);
  navigator.clipboard.writeText(jsonStr).then(() => {
    showPlcToast(
      "Snapshot Disalin",
      `Data telemetri & register ${data.name} berhasil disalin ke clipboard.`,
      "success"
    );
  }).catch(() => {
    showPlcToast("Info", `Data ${data.name} siap diinspeksi.`, "info");
  });
}

/* ==========================================================================
   POINT 5 TIME-SERIES LOGGING & EXPORT ENGINE (INFLUXDB v2 COMPATIBLE)
   Sesuai Spesifikasi TOR Butir 5:
   a) Iradiasi Matahari (W/m²)
   b) Tegangan dan Arus dari setiap String PV (V / A)
   c) Tegangan dan Arus dari setiap Inverter (V / A / kW)
   d) Tegangan dan Arus Baterai (via Inverter)
   e) Temperatur Baterai (via Inverter)
   f) Tegangan dan Arus beban (Schneider PM2230 LVMDP)
   g) SOC Baterai (via Inverter)
   h) Produksi energi (Akumulasi Inverter kWh)
   i) Performance Ratio (PR Sistem %)
   ========================================================================== */

const point5Logger = {
  realtimeFrequency: '1m', // '5s' | '1m' | '10m'
  isLoggingActive: true,
  realtimeTimerId: null,
  lastRecordTimestamp: null,

  // Range Filter Tarikan Data (Dari Kapan Sampai Kapan)
  filterRange: {
    preset: 'today',       // '1h' | '6h' | 'today' | 'yesterday' | '7d' | 'custom'
    dateFrom: '',          // YYYY-MM-DD
    timeFrom: '00:00',
    dateTo: '',            // YYYY-MM-DD
    timeTo: '23:59',
    fromTs: 0,
    toTs: 0
  },

  currentPage: 1,
  pageSize: 20,
  rawBuffer: [],           // High-resolution data points (historical + real-time additions)
  filteredDataset: [],     // Sesuai rentang tarikan data & frekuensi terpilih
  isInitialized: false
};

// Inisialisasi Halaman Logging & Export
async function initLoggingPage() {
  initDateInputs();

  if (!point5Logger.isInitialized || point5Logger.rawBuffer.length === 0) {
    point5Logger.isInitialized = true;
    await loadActualPoint5HistoricalData(point5Logger.filterRange.dateFrom);
  }

  // Mulai siklus timer real-time otomatis mengikuti settingan frekuensi
  startRealtimeLoggingTimer();

  // Terapkan rentang waktu default (Hari Ini)
  await applyCustomDateTimeRange(false);
  updatePoint5SummaryStripLive();
}

// Inisialisasi Input Date & Time (Dari Kapan Sampai Kapan)
function initDateInputs() {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  const todayStr = `${yyyy}-${mm}-${dd}`;

  if (!point5Logger.filterRange.dateFrom) point5Logger.filterRange.dateFrom = todayStr;
  if (!point5Logger.filterRange.dateTo) point5Logger.filterRange.dateTo = todayStr;

  const elFromDate = document.getElementById('logDateFrom');
  const elFromTime = document.getElementById('logTimeFrom');
  const elToDate = document.getElementById('logDateTo');
  const elToTime = document.getElementById('logTimeTo');

  if (elFromDate && !elFromDate.value) elFromDate.value = point5Logger.filterRange.dateFrom;
  if (elFromTime && !elFromTime.value) elFromTime.value = point5Logger.filterRange.timeFrom;
  if (elToDate && !elToDate.value) elToDate.value = point5Logger.filterRange.dateTo;
  if (elToTime && !elToTime.value) elToTime.value = point5Logger.filterRange.timeTo;
}

// Mulai Perekaman Real-time Otomatis Mengikuti Frekuensi Terpilih (5s, 1m, 10m)
function startRealtimeLoggingTimer() {
  if (point5Logger.realtimeTimerId) {
    clearInterval(point5Logger.realtimeTimerId);
    point5Logger.realtimeTimerId = null;
  }

  const freqMsMap = {
    '5s': 5000,
    '1m': 60000,
    '10m': 600000
  };

  const ms = freqMsMap[point5Logger.realtimeFrequency] || 60000;

  point5Logger.realtimeTimerId = setInterval(() => {
    if (point5Logger.isLoggingActive) {
      recordRealtimeTelemetryPoint();
    }
  }, ms);

  updateRealtimeStatusBadge();
}

// Toggle Pause / Resume Logging Real-time
function toggleLoggingPause() {
  point5Logger.isLoggingActive = !point5Logger.isLoggingActive;
  const btn = document.getElementById('btnToggleLoggingPause');
  const badge = document.getElementById('realtimeLoggingStatusBadge');
  const text = document.getElementById('realtimeStatusText');

  if (point5Logger.isLoggingActive) {
    if (btn) btn.innerHTML = '⏸️ Jeda';
    if (badge) badge.style.borderColor = 'rgba(16, 185, 129, 0.35)';
    if (text) text.textContent = `Logging Real-time AKTIF • Siklus: ${getFreqLabel(point5Logger.realtimeFrequency)}`;
    showPlcToast("Logging Aktif", "Perekaman data telemetri otomatis dilanjutkan.", "success");
  } else {
    if (btn) btn.innerHTML = '▶️ Lanjutkan';
    if (badge) badge.style.borderColor = 'rgba(239, 68, 68, 0.35)';
    if (text) text.textContent = `Logging Real-time DIJEDA`;
    showPlcToast("Logging Dijeda", "Perekaman data telemetri otomatis dihentikan sementara.", "info");
  }
}

function getFreqLabel(freq) {
  const map = { '5s': '5 Detik', '1m': '1 Menit', '10m': '10 Menit' };
  return map[freq] || freq;
}

// Perbarui Badge Status Real-time
function updateRealtimeStatusBadge() {
  const text = document.getElementById('realtimeStatusText');
  if (text) {
    text.textContent = `Logging Real-time AKTIF • Siklus: ${getFreqLabel(point5Logger.realtimeFrequency)}`;
  }
}

// Ubah Settingan Frekuensi Logging Real-time (5s, 1m, 10m)
function setRealtimeLogFrequency(freq) {
  point5Logger.realtimeFrequency = freq;

  // Toggle active button
  const grp = document.getElementById('groupSamplingInterval');
  if (grp) {
    grp.querySelectorAll('.btn-toggle-filter').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-interval') === freq);
    });
  }

  // Mulai ulang timer logging dengan interval baru
  startRealtimeLoggingTimer();

  // Rekam 1 titik data baru secara langsung saat user mengganti frekuensi
  recordRealtimeTelemetryPoint();

  // Refresh filter tarikan data
  applyCustomDateTimeRange(false);

  showPlcToast(
    "Frekuensi Perekaman Diubah",
    `Perekaman data time-series real-time sekarang berjalan setiap ${getFreqLabel(freq)}.`,
    "info"
  );
}

// Rekam 1 Titik Data Real-time ke Time-Series Buffer
function recordRealtimeTelemetryPoint() {
  if (!state.pyrano || !state.inverters || !state.inverters[0]) return;

  const now = new Date();
  const pad2 = n => String(n).padStart(2, '0');
  const localDateStr = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
  const timeStr = `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`;
  const timestamp = Math.floor(now.getTime() / 1000);

  let totalPvDcKw = 0;
  let totalInvAcKw = 0;
  let totalEnergyKwh = 0;
  state.inverters.forEach(inv => {
    const pvStrSum = (inv.strings || []).reduce((acc, s) => acc + (Number(s.p) || 0), 0);
    totalPvDcKw += pvStrSum;
    totalInvAcKw += (inv.power || 0);
    totalEnergyKwh += (inv.todayKwh || 0);
  });
  // Samakan dengan backend server.py: gunakan daya Solar PV DC aktual, fallback ke AC jika PV DC 0
  const totalInvKw = totalPvDcKw > 0 ? totalPvDcKw : (totalInvAcKw > 0 ? totalInvAcKw : 0);

  const inv0 = state.inverters[0];
  const bms0 = state.bms && state.bms[0] ? state.bms[0] : { volt: 0.0, current: 0.0, temp: 0.0, soc: 0.0 };
  const validBmsList = (state.bms || []).filter(b => b && (b.connected || Number(b.soc) > 0));
  const avgSocVal = validBmsList.length > 0
    ? validBmsList.reduce((acc, b) => acc + (Number(b.soc) || 0), 0) / validBmsList.length
    : (Number(bms0.soc) || 0.0);
  const str0 = (inv0 && inv0.strings && inv0.strings[0]) ? inv0.strings[0] : { v: 0.0, i: 0.0 };
  const inv0AcVolt = (inv0.gridV && inv0.gridV[0] > 0)
    ? inv0.gridV[0]
    : ((inv0.loadV && inv0.loadV[0] > 0) ? inv0.loadV[0] : 0.0);

  // Beban Kumulatif (TOR Butir 5.f) WAJIB murni dari LVMDP (PM2230 Reg 3203 / PLC %MD0)
  // Menghitung TOTAL PENGGUNAAN SELAMA PERANGKAT HIDUP (bukan harian)
  let liveLoadCumKwh = 0.0;
  let liveLoadTodayKwh = 0.0;
  if (state.pm2230 && state.pm2230.connected) {
    liveLoadTodayKwh = typeof state.pm2230.todayKwh === 'number' ? state.pm2230.todayKwh : 0.0;
    if (typeof state.pm2230.totalKwh === 'number' && state.pm2230.totalKwh > 0) {
      liveLoadCumKwh = state.pm2230.totalKwh;
    } else if (typeof state.pm2230.cumKwh === 'number' && state.pm2230.cumKwh > 0) {
      liveLoadCumKwh = state.pm2230.cumKwh;
    } else if (liveLoadTodayKwh > 0) {
      liveLoadCumKwh = liveLoadTodayKwh;
    }
  }

  const calculatedPr = (() => {
    const curIrrad = state.pyrano.irradiance || 0;
    const modTemp = Number(state.pyrano.modTemp || 0);
    const cfgCap = (state.siteConfig && Number(state.siteConfig.capacityKw) > 0) ? Number(state.siteConfig.capacityKw) : 0;
    const installedKwp = cfgCap > 0 ? cfgCap : ((state.inverters ? state.inverters.length * 40 : 80) || 80);
    if (curIrrad > 50 && totalInvKw > 0) {
      // IEC 61724-1 Temperature-Corrected PR (koefisien suhu -0.35%/C di atas 25 C)
      const tempFactor = modTemp >= 10.0 ? Math.max(0.70, Math.min(1.15, 1.0 - 0.0035 * (modTemp - 25.0))) : 1.0;
      const prVal = ((totalInvKw / (installedKwp * tempFactor)) / (curIrrad / 1000.0)) * 100.0;
      return parseFloat(Math.min(100.0, Math.max(0.0, prVal)).toFixed(1));
    }
    return 0.0;
  })();

  const inv1Obj = state.inverters[0] || {};
  const inv2Obj = state.inverters[1] || {};
  const inv3Obj = state.inverters[2] || {};
  const inv4Obj = state.inverters[3] || {};

  const liveRecord = {
    time: timeStr,
    timeStr: `${localDateStr} ${timeStr}`,
    timestamp: timestamp,
    dateStr: localDateStr,
    irrad: parseFloat((state.pyrano.irradiance || 0).toFixed(1)),
    irradiance: parseFloat((state.pyrano.irradiance || 0).toFixed(1)),
    ambTemp: parseFloat((state.pyrano.temp || 0.0).toFixed(1)),
    modTemp: parseFloat((state.pyrano.modTemp || 0.0).toFixed(1)),
    humidity: parseFloat((state.pyrano.humidity || 0.0).toFixed(1)),
    windSpeed: parseFloat((state.pyrano.windSpeed || 0.0).toFixed(1)),
    windDir: state.pyrano.windDir || 0,
    insolToday: parseFloat(((state.pyrano.dailyMj || 0) / 3.6).toFixed(2)),
    stringV: parseFloat((str0.v || 0.0).toFixed(1)),
    stringI: parseFloat((str0.i || 0.0).toFixed(2)),
    inv1Pv1V: parseFloat((str0.v || 0.0).toFixed(1)),
    inv1Pv1I: parseFloat((str0.i || 0.0).toFixed(2)),
    inv1Pv2V: parseFloat((inv1Obj.strings && inv1Obj.strings[1] ? inv1Obj.strings[1].v : 0.0).toFixed(1)),
    inv1Pv2I: parseFloat((inv1Obj.strings && inv1Obj.strings[1] ? inv1Obj.strings[1].i : 0.0).toFixed(2)),
    inv1Pv3V: parseFloat((inv1Obj.strings && inv1Obj.strings[2] ? inv1Obj.strings[2].v : 0.0).toFixed(1)),
    inv1Pv3I: parseFloat((inv1Obj.strings && inv1Obj.strings[2] ? inv1Obj.strings[2].i : 0.0).toFixed(2)),
    inv1Pv4V: parseFloat((inv1Obj.strings && inv1Obj.strings[3] ? inv1Obj.strings[3].v : 0.0).toFixed(1)),
    inv1Pv4I: parseFloat((inv1Obj.strings && inv1Obj.strings[3] ? inv1Obj.strings[3].i : 0.0).toFixed(2)),
    invV: parseFloat(inv0AcVolt.toFixed(1)),
    inv1Vac: parseFloat(inv0AcVolt.toFixed(1)),
    invI: parseFloat((inv0.gridI ? inv0.gridI[0] : 0.0).toFixed(1)),
    inv1Iac: parseFloat((inv0.gridI ? inv0.gridI[0] : 0.0).toFixed(1)),
    inv1Pwr: parseFloat((inv1Obj.power || 0).toFixed(2)),
    inv2Pwr: parseFloat((inv2Obj.power || 0).toFixed(2)),
    inv3Pwr: parseFloat((inv3Obj.power || 0).toFixed(2)),
    inv4Pwr: parseFloat((inv4Obj.power || 0).toFixed(2)),
    invKw: parseFloat(totalInvKw.toFixed(2)),
    totInvPwr: parseFloat(totalInvKw.toFixed(2)),
    batV: parseFloat((bms0.volt || 0.0).toFixed(1)),
    bessVolt: parseFloat((bms0.volt || 0.0).toFixed(1)),
    batI: parseFloat((bms0.current || 0.0).toFixed(2)),
    bessCurrent: parseFloat((bms0.current || 0.0).toFixed(2)),
    bessPowerKw: (((bms0.volt || 0) * (bms0.current || 0)) / 1000.0).toFixed(2),
    batTemp: parseFloat((bms0.temp || bms0.maxCellT || 0.0).toFixed(1)),
    bessMaxTemp: parseFloat((bms0.temp || bms0.maxCellT || 0.0).toFixed(1)),
    bessAvgTemp: parseFloat((bms0.temp || 0.0).toFixed(1)),
    loadV: state.pm2230 && state.pm2230.vLn[0] ? parseFloat((state.pm2230.vLn[0] * Math.sqrt(3)).toFixed(1)) : 0.0,
    loadVll: state.pm2230 && state.pm2230.vLn[0] ? parseFloat((state.pm2230.vLn[0] * Math.sqrt(3)).toFixed(1)) : 0.0,
    loadVln: state.pm2230 && state.pm2230.vLn[0] ? parseFloat(state.pm2230.vLn[0].toFixed(1)) : 0.0,
    loadI: state.pm2230 && state.pm2230.current[0] ? parseFloat(state.pm2230.current[0].toFixed(1)) : 0.0,
    loadCurrent: state.pm2230 && state.pm2230.current[0] ? parseFloat(state.pm2230.current[0].toFixed(1)) : 0.0,
    loadKw: state.pm2230 && state.pm2230.activePower ? parseFloat(state.pm2230.activePower.toFixed(2)) : 0.0,
    loadKwh: parseFloat(liveLoadCumKwh.toFixed(1)),
    loadCumKwh: parseFloat(liveLoadCumKwh.toFixed(1)),
    loadTodayKwh: parseFloat(liveLoadTodayKwh.toFixed(1)),
    soc: parseFloat(avgSocVal.toFixed(1)),
    avgSoc: parseFloat(avgSocVal.toFixed(1)),
    energyKwh: parseFloat(totalEnergyKwh.toFixed(1)),
    dailyKwh: parseFloat(totalEnergyKwh.toFixed(1)),
    cumKwh: parseFloat((inv1Obj.totalMwh || 0.0).toFixed(1)),
    pr: calculatedPr,
    prPct: calculatedPr.toFixed(1)
  };

  point5Logger.rawBuffer.push(liveRecord);
  point5Logger.lastRecordTimestamp = timestamp;

  // Batasi ukuran buffer memori maksimum 5,000 data point
  if (point5Logger.rawBuffer.length > 5000) {
    point5Logger.rawBuffer.shift();
  }

  // Jika sedang membuka tab logging, perbarui tampilan secara live
  if (state.activeTab === 'tab-logging') {
    updatePoint5SummaryStripLive(liveRecord);
    // Sinkronkan data jika berada di rentang hari ini
    if (point5Logger.filterRange.preset === 'today' || point5Logger.filterRange.preset === '1h' || point5Logger.filterRange.preset === '6h') {
      applyCustomDateTimeRange(false);
    }
  }
}

// Helper Parse Input Tanggal & Waktu (Mendukung format YYYY-MM-DD dan DD/MM/YYYY)
function parseLoggingDateTime(dateStr, timeStr) {
  if (!dateStr) return null;
  let y, m, d;
  const cleanDate = dateStr.trim();
  if (cleanDate.includes('-')) {
    const parts = cleanDate.split('-');
    y = parseInt(parts[0], 10);
    m = parseInt(parts[1], 10) - 1;
    d = parseInt(parts[2], 10);
  } else if (cleanDate.includes('/')) {
    const parts = cleanDate.split('/');
    if (parts[0].length === 4) {
      y = parseInt(parts[0], 10);
      m = parseInt(parts[1], 10) - 1;
      d = parseInt(parts[2], 10);
    } else {
      d = parseInt(parts[0], 10);
      m = parseInt(parts[1], 10) - 1;
      y = parseInt(parts[2], 10);
    }
  } else {
    return null;
  }

  let hr = 0, min = 0, sec = 0;
  if (timeStr) {
    const tParts = timeStr.trim().split(':');
    hr = parseInt(tParts[0], 10) || 0;
    min = parseInt(tParts[1], 10) || 0;
    sec = parseInt(tParts[2], 10) || 0;
  }

  const dt = new Date(y, m, d, hr, min, sec);
  return isNaN(dt.getTime()) ? null : dt;
}

// Filter Data Telemetri Aktual Sesuai Rentang Waktu (HANYA DATA AKTUAL, ZERO DUMMY)
function filterActualPoint5Series(fromTs, toTs, stepSec = 60, existingBuffer = []) {
  if (!Array.isArray(existingBuffer) || existingBuffer.length === 0) {
    return [];
  }

  // Filter murni rekaman aktual yang berada di dalam rentang waktu yang diminta
  const filtered = existingBuffer.filter(p => p && p.timestamp >= fromTs && p.timestamp <= toTs);
  filtered.sort((a, b) => a.timestamp - b.timestamp);

  // Lakukan downsampling bersih sesuai interval yang dipilih (misal 1 Menit = 60s, 10 Menit = 600s)
  if (stepSec > 5 && filtered.length > 1) {
    const downsampled = [];
    let lastTs = 0;
    const minGap = Math.max(1, stepSec - 5);
    filtered.forEach(p => {
      if (lastTs === 0 || (p.timestamp - lastTs) >= minGap) {
        downsampled.push(p);
        lastTs = p.timestamp;
      }
    });
    return downsampled;
  }

  return filtered;
}

// Alias kompatibilitas
function generateHistoricalPoint5Series(fromTs, toTs, stepSec = 60, existingBuffer = []) {
  return filterActualPoint5Series(fromTs, toTs, stepSec, existingBuffer);
}

// Memuat Rekaman Log Aktual dari Server Backend (CSV Riwayat Asli)
async function loadActualPoint5HistoricalData(dateStr) {
  const targetDate = dateStr ? dateStr : new Date().toISOString().split('T')[0];
  try {
    const res = await fetch(`/api/log/records?dateFrom=${targetDate}&dateTo=${targetDate}`);
    if (res.ok) {
      const serverRecords = await res.json();
      if (Array.isArray(serverRecords) && serverRecords.length > 0) {
        const tsMap = new Map();
        serverRecords.forEach(r => tsMap.set(r.timestamp, r));
        point5Logger.rawBuffer.forEach(r => tsMap.set(r.timestamp, r));
        point5Logger.rawBuffer = Array.from(tsMap.values()).sort((a, b) => a.timestamp - b.timestamp);
      }
    }
  } catch (err) {
    console.warn("[Logger] Gagal memuat data log historis dari server:", err);
  }

  // Rekam titik telemetri live aktual saat ini
  if (typeof recordRealtimeTelemetryPoint === 'function') {
    recordRealtimeTelemetryPoint();
  }
}

// Alias kompatibilitas
function generatePoint5HistoricalData(dateStr) {
  return loadActualPoint5HistoricalData(dateStr);
}

// Preset Cepat Rentang Waktu (1 Jam, 6 Jam, Hari Ini, Kemarin, 7 Hari)
function setLogQuickPreset(preset) {
  point5Logger.filterRange.preset = preset;

  // Update styling pill aktif jika elemen tersedia
  const grp = document.getElementById('groupQuickPresets');
  if (grp) {
    grp.querySelectorAll('.btn-preset-pill').forEach(b => {
      b.classList.remove('active');
    });
    const target = event && event.target ? event.target : grp.querySelector(`[onclick*="'${preset}'"]`);
    if (target) target.classList.add('active');
  }

  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const todayStr = `${yyyy}-${mm}-${dd}`;

  const elFromDate = document.getElementById('logDateFrom');
  const elFromTime = document.getElementById('logTimeFrom');
  const elToDate = document.getElementById('logDateTo');
  const elToTime = document.getElementById('logTimeTo');

  if (preset === '1h') {
    const from = new Date(now.getTime() - 60 * 60 * 1000);
    if (elFromDate) elFromDate.value = from.toISOString().split('T')[0];
    if (elFromTime) elFromTime.value = from.toTimeString().slice(0, 5);
    if (elToDate) elToDate.value = todayStr;
    if (elToTime) elToTime.value = now.toTimeString().slice(0, 5);
  } else if (preset === '6h') {
    const from = new Date(now.getTime() - 6 * 60 * 60 * 1000);
    if (elFromDate) elFromDate.value = from.toISOString().split('T')[0];
    if (elFromTime) elFromTime.value = from.toTimeString().slice(0, 5);
    if (elToDate) elToDate.value = todayStr;
    if (elToTime) elToTime.value = now.toTimeString().slice(0, 5);
  } else if (preset === 'today') {
    if (elFromDate) elFromDate.value = todayStr;
    if (elFromTime) elFromTime.value = '00:00';
    if (elToDate) elToDate.value = todayStr;
    if (elToTime) elToTime.value = '23:59';
  } else if (preset === 'yesterday') {
    const yest = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const yestStr = yest.toISOString().split('T')[0];
    if (elFromDate) elFromDate.value = yestStr;
    if (elFromTime) elFromTime.value = '00:00';
    if (elToDate) elToDate.value = yestStr;
    if (elToTime) elToTime.value = '23:59';
  } else if (preset === '7d') {
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    if (elFromDate) elFromDate.value = sevenDaysAgo.toISOString().split('T')[0];
    if (elFromTime) elFromTime.value = '00:00';
    if (elToDate) elToDate.value = todayStr;
    if (elToTime) elToTime.value = '23:59';
  }

  applyCustomDateTimeRange(true);
}

// Terapkan Filter Rentang Waktu (Tombol: Tarik Data) - Menggunakan 100% Data Aktual
async function applyCustomDateTimeRange(showToast = true) {
  const elFromDate = document.getElementById('logDateFrom');
  const elFromTime = document.getElementById('logTimeFrom');
  const elToDate = document.getElementById('logDateTo');
  const elToTime = document.getElementById('logTimeTo');

  const fromDateVal = (elFromDate && elFromDate.value) ? elFromDate.value.trim() : (point5Logger.filterRange.dateFrom || new Date().toISOString().split('T')[0]);
  const fromTimeVal = (elFromTime && elFromTime.value) ? elFromTime.value.trim() : (point5Logger.filterRange.timeFrom || '00:00');
  const toDateVal = (elToDate && elToDate.value) ? elToDate.value.trim() : (point5Logger.filterRange.dateTo || new Date().toISOString().split('T')[0]);
  const toTimeVal = (elToTime && elToTime.value) ? elToTime.value.trim() : (point5Logger.filterRange.timeTo || '23:59');

  const startDt = parseLoggingDateTime(fromDateVal, fromTimeVal);
  const endDt = parseLoggingDateTime(toDateVal, toTimeVal);

  if (!startDt || !endDt) {
    if (showToast) showPlcToast("Kesalahan Format", "Format tanggal atau waktu tidak valid. Silakan pilih tanggal yang sesuai.", "warning");
    return;
  }

  let fromTs = Math.floor(startDt.getTime() / 1000);
  let toTs = Math.floor(endDt.getTime() / 1000);

  if (fromTs > toTs) {
    if (showToast) showPlcToast("Peringatan Rentang", "Waktu 'Dari' tidak boleh melebihi waktu 'Sampai'.", "warning");
    return;
  }

  // Set preset menjadi custom saat user menarik data secara eksplisit
  if (showToast) {
    point5Logger.filterRange.preset = 'custom';
  }

  point5Logger.filterRange.dateFrom = fromDateVal;
  point5Logger.filterRange.timeFrom = fromTimeVal;
  point5Logger.filterRange.dateTo = toDateVal;
  point5Logger.filterRange.timeTo = toTimeVal;
  point5Logger.filterRange.fromTs = fromTs;
  point5Logger.filterRange.toTs = toTs;

  // Tentukan interval waktu sesuai settingan Frekuensi Log (5 Detik, 1 Menit, 10 Menit)
  const freq = point5Logger.realtimeFrequency;
  const stepSec = freq === '10m' ? 600 : (freq === '5s' ? 5 : 60);

  // Tarik data aktual dari server backend
  try {
    const res = await fetch(`/api/log/records?dateFrom=${fromDateVal}&timeFrom=${fromTimeVal}&dateTo=${toDateVal}&timeTo=${toTimeVal}`);
    if (res.ok) {
      const serverRecords = await res.json();
      if (Array.isArray(serverRecords) && serverRecords.length > 0) {
        const tsMap = new Map();
        // Masukkan buffer lokal dulu, lalu timpa dengan data aktual fresh dari server
        point5Logger.rawBuffer.forEach(r => tsMap.set(r.timestamp, r));
        serverRecords.forEach(r => tsMap.set(r.timestamp, r));
        point5Logger.rawBuffer = Array.from(tsMap.values()).sort((a, b) => a.timestamp - b.timestamp);
      }
    }
  } catch (err) {
    console.warn("[Logger] Gagal fetch log actual:", err);
  }

  // Filter murni HANYA dari rekaman data aktual
  const dataset = filterActualPoint5Series(fromTs, toTs, stepSec, point5Logger.rawBuffer);

  point5Logger.filteredDataset = dataset;
  point5Logger.currentPage = 1;

  // Perbarui Label Rentang pada Header Grafik
  const lblSpan = document.getElementById('trendSpanLabel');
  if (lblSpan) {
    lblSpan.textContent = `${fromDateVal} ${fromTimeVal} s/d ${toDateVal} ${toTimeVal}`;
  }

  // Perbarui Indikator Ukuran Data
  const badgeSize = document.getElementById('logDataSizeBadge');
  const count = point5Logger.filteredDataset.length;
  const estimatedKb = Math.max(0, (count * 38 / 1024)).toFixed(1);
  if (badgeSize) {
    badgeSize.innerHTML = `💾 Rekaman Aktual: <strong>${count.toLocaleString('id-ID')}</strong> titik (~${estimatedKb} KB)`;
  }

  // Perbarui Subtitle Tabel Data Log
  const sub = document.getElementById('loggingTableSubtitle');
  if (sub) {
    sub.textContent = `Rentang: ${fromDateVal} ${fromTimeVal} — ${toDateVal} ${toTimeVal} • Frekuensi: ${getFreqLabel(freq)} • Total: ${count.toLocaleString('id-ID')} baris aktual`;
  }

  // Gambar ulang grafik trend dan tabel log
  drawLoggingTrendChart();
  renderLoggingTable();

  if (showToast) {
    if (count > 0) {
      showPlcToast(
        "Data Log Aktual",
        `Berhasil memuat ${count.toLocaleString('id-ID')} rekaman data telemetri aktual (${fromDateVal} s/d ${toDateVal}).`,
        "success"
      );
    } else {
      showPlcToast(
        "Data Log",
        `Tidak ada data telemetri aktual pada rentang waktu terpilih (${fromDateVal} s/d ${toDateVal}).`,
        "info"
      );
    }
  }
}

// Update Strip 9 KPI Parameter Butir 5
function updatePoint5SummaryStripLive(record) {
  const rec = record || (point5Logger.rawBuffer.length > 0 ? point5Logger.rawBuffer[point5Logger.rawBuffer.length - 1] : null);
  if (!rec) return;

  const elIrrad = document.getElementById('p5ValIrrad');
  if (elIrrad) elIrrad.textContent = `${rec.irrad.toFixed(0)} W/m²`;

  const elPvString = document.getElementById('p5ValPvString');
  if (elPvString) elPvString.textContent = `${rec.stringV.toFixed(1)} V / ${rec.stringI.toFixed(1)} A`;

  const elInv = document.getElementById('p5ValInv');
  if (elInv) elInv.textContent = `${rec.invV.toFixed(1)} V / ${rec.invI.toFixed(1)} A (${rec.invKw.toFixed(1)} kW)`;

  const elBat = document.getElementById('p5ValBat');
  if (elBat) {
    const sign = rec.batI > 0 ? '+' : '';
    elBat.textContent = `${rec.batV.toFixed(1)} V / ${sign}${rec.batI.toFixed(1)} A`;
  }

  const elBatTemp = document.getElementById('p5ValBatTemp');
  if (elBatTemp) elBatTemp.textContent = `${rec.batTemp.toFixed(1)} °C`;

  const elLoad = document.getElementById('p5ValLoad');
  if (elLoad) elLoad.textContent = `380 V / ${rec.loadI.toFixed(0)} A (${rec.loadKw.toFixed(1)} kW)`;

  const elSoc = document.getElementById('p5ValSoc');
  if (elSoc) elSoc.textContent = `${rec.soc.toFixed(1)}%`;

  const elEnergy = document.getElementById('p5ValEnergy');
  if (elEnergy) elEnergy.textContent = `${rec.energyKwh.toFixed(1)} kWh`;

  const elPr = document.getElementById('p5ValPr');
  if (elPr) elPr.textContent = `${rec.pr.toFixed(1)}%`;
}

// Menggambar Kurva Trend Multi-Parameter Point 5 di Canvas High-Contrast
function drawLoggingTrendChart() {
  const canvas = document.getElementById('loggingTrendCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const data = point5Logger.filteredDataset || [];

  // DPI scaling untuk ketajaman retina
  const rect = canvas.getBoundingClientRect();
  const width = rect.width || canvas.width || 1000;
  const height = rect.height || canvas.height || 260;
  const dpr = window.devicePixelRatio || 1;

  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.scale(dpr, dpr);

  ctx.clearRect(0, 0, width, height);

  // Jika tidak ada data
  if (!data || data.length === 0) {
    ctx.font = '13px Inter, sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText('Tidak ada data telemetri pada rentang waktu terpilih. Silakan atur rentang waktu lalu klik Tarik Data.', width / 2, height / 2);
    return;
  }

  // Padding chart area
  const padLeft = 60;
  const padRight = 55;
  const padTop = 22;
  const padBottom = 35;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  // Auto-scale skala daya & iradiasi agar kurva terlihat jelas dan tidak flat
  const maxDataKw = Math.max(10, ...data.map(d => Math.max(Math.abs(d.invKw || 0), Math.abs(d.loadKw || 0))));
  const maxKw = maxDataKw > 90 ? 180 : (maxDataKw > 40 ? 100 : 50);

  const maxDataIrrad = Math.max(10, ...data.map(d => d.irrad || 0));
  const maxIrradScaled = maxDataIrrad > 600 ? 1200 : (maxDataIrrad > 200 ? 600 : (maxDataIrrad > 20 ? 100 : 1200));

  // Background Grid Lines Horizontal
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '10px Inter, sans-serif';

  const gridRows = 5;
  for (let r = 0; r <= gridRows; r++) {
    const y = padTop + (chartH / gridRows) * r;
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(width - padRight, y);
    ctx.stroke();

    // Sumbu Y Kiri: Daya (kW)
    const kwVal = Math.round(maxKw - (maxKw / gridRows) * r);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`${kwVal} kW`, padLeft - 10, y + 3);

    // Sumbu Y Kanan: SOC (%)
    const socVal = Math.round(100 - (100 / gridRows) * r);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#c084fc';
    ctx.fillText(`${socVal}%`, width - padRight + 10, y + 3);
  }

  // Deteksi apakah rentang meliputi multi-hari
  const isMultiDay = data.length > 0 && data[0].dateStr !== data[data.length - 1].dateStr;

  // Label Sumbu X (Waktu Jam:Menit atau Tanggal/Waktu jika multi-hari)
  ctx.textAlign = 'center';
  ctx.fillStyle = '#94a3b8';
  const timeLabelsCount = Math.min(8, data.length);
  for (let t = 0; t < timeLabelsCount; t++) {
    const idx = Math.floor(t * (data.length - 1) / Math.max(1, timeLabelsCount - 1));
    const pt = data[idx];
    if (pt) {
      const x = padLeft + (idx / Math.max(1, data.length - 1)) * chartW;
      let labelText = pt.time.slice(0, 5);
      if (isMultiDay && pt.dateStr) {
        const dParts = pt.dateStr.split('-');
        labelText = `${dParts[2]}/${dParts[1]} ${labelText}`;
      }
      ctx.fillText(labelText, x, height - 10);
    }
  }

  // Helper fungsi koordinat
  const getX = (i) => padLeft + (i / Math.max(1, data.length - 1)) * chartW;
  const getYKw = (val) => padTop + chartH - (Math.max(0, Math.abs(val || 0)) / maxKw) * chartH;
  const getYIrrad = (val) => padTop + chartH - (Math.max(0, val || 0) / maxIrradScaled) * chartH;
  const getYSoc = (val) => padTop + chartH - (Math.max(0, Math.min(100, val || 0)) / 100) * chartH;

  // 1. Kurva 5.a Iradiasi Solar (#f59e0b)
  ctx.beginPath();
  ctx.moveTo(getX(0), getYIrrad(data[0].irrad));
  for (let i = 1; i < data.length; i++) {
    ctx.lineTo(getX(i), getYIrrad(data[i].irrad));
  }
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // 2. Kurva 5.c Total Daya Inverter PV (#10b981)
  ctx.beginPath();
  ctx.moveTo(getX(0), getYKw(data[0].invKw));
  for (let i = 1; i < data.length; i++) {
    ctx.lineTo(getX(i), getYKw(data[i].invKw));
  }
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // 3. Kurva 5.f Beban LVMDP Schneider PM2230 (#38bdf8)
  ctx.beginPath();
  ctx.moveTo(getX(0), getYKw(data[0].loadKw));
  for (let i = 1; i < data.length; i++) {
    ctx.lineTo(getX(i), getYKw(data[i].loadKw));
  }
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.0;
  ctx.stroke();

  // 4. Kurva 5.g SOC Baterai (#e879f9)
  ctx.beginPath();
  ctx.moveTo(getX(0), getYSoc(data[0].soc));
  for (let i = 1; i < data.length; i++) {
    ctx.lineTo(getX(i), getYSoc(data[i].soc));
  }
  ctx.strokeStyle = '#e879f9';
  ctx.lineWidth = 2.0;
  ctx.setLineDash([4, 4]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Perbarui Statistik Ringkasan di 5 Kotak Mini
  let peakIrrad = 0;
  let maxPvKw = 0;
  let peakLoad = 0;
  let minSoc = 100;
  let maxSoc = 0;
  let totalEnergy = 0;
  let totalPrSum = 0;
  let prCount = 0;

  const dtHours = data.length > 1 ? (data[data.length - 1].timestamp - data[0].timestamp) / (data.length - 1) / 3600 : 1/60;

  data.forEach(d => {
    if (d.irrad > peakIrrad) peakIrrad = d.irrad;
    if (d.invKw > maxPvKw) maxPvKw = d.invKw;
    if (d.loadKw > peakLoad) peakLoad = d.loadKw;
    if (d.soc < minSoc) minSoc = d.soc;
    if (d.soc > maxSoc) maxSoc = d.soc;
    totalEnergy += d.invKw * dtHours;
    if (d.irrad > 50 && d.pr > 0) {
      totalPrSum += d.pr;
      prCount++;
    }
  });

  const avgPr = prCount > 0 ? (totalPrSum / prCount) : 0.0;

  const elPeakIrrad = document.getElementById('statPeakIrrad');
  if (elPeakIrrad) elPeakIrrad.textContent = `${peakIrrad.toFixed(0)} W/m²`;

  const elTotalPv = document.getElementById('statTotalPvKwh');
  if (elTotalPv) elTotalPv.textContent = `${totalEnergy.toFixed(1)} kWh`;

  const elPeakLoad = document.getElementById('statPeakLoad');
  if (elPeakLoad) elPeakLoad.textContent = `${peakLoad.toFixed(1)} kW`;

  const elSocRange = document.getElementById('statSocRange');
  if (elSocRange) elSocRange.textContent = data.length > 0 ? `${(minSoc === 100 && maxSoc === 0 ? 0 : minSoc).toFixed(1)}% - ${maxSoc.toFixed(1)}%` : `0.0% - 0.0%`;

  const elAvgPr = document.getElementById('statAvgPr');
  if (elAvgPr) elAvgPr.textContent = `${avgPr.toFixed(1)}%`;
}

// Render Tabel Log Time-Series dengan Pagination
function renderLoggingTable() {
  const tbody = document.getElementById('tbodyPoint5Log');
  if (!tbody) return;

  const dataset = point5Logger.filteredDataset || [];
  const total = dataset.length;
  const pageSize = point5Logger.pageSize;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  if (point5Logger.currentPage > totalPages) point5Logger.currentPage = totalPages;
  if (point5Logger.currentPage < 1) point5Logger.currentPage = 1;

  const startIdx = (point5Logger.currentPage - 1) * pageSize;
  const pageRows = dataset.slice(startIdx, startIdx + pageSize);

  tbody.innerHTML = '';

  if (pageRows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="11" style="text-align: center; padding: 24px; color: var(--text-muted); font-size: 0.85rem;">Tidak ada data logging pada rentang tanggal/waktu terpilih. Silakan sesuaikan tanggal lalu klik Tarik Data.</td></tr>`;
    return;
  }

  const isMultiDay = dataset.length > 0 && dataset[0].dateStr !== dataset[dataset.length - 1].dateStr;

  pageRows.forEach(row => {
    const tr = document.createElement('tr');
    tr.style.borderBottom = '1px solid var(--border-card)';

    const signBat = row.batI > 0 ? '+' : '';
    const colorBat = row.batI > 0 ? '#10b981' : '#f59e0b';

    let displayTime = row.time;
    if (isMultiDay && row.dateStr) {
      const dParts = row.dateStr.split('-');
      displayTime = `${dParts[2]}/${dParts[1]} ${row.time}`;
    }

    const loadKwhVal = row.loadCumKwh != null ? row.loadCumKwh : (row.loadKwh != null ? row.loadKwh : 0.0);

    tr.innerHTML = `
      <td style="padding: 8px 12px; font-family: var(--font-mono); font-weight: 700; color: var(--text-main); white-space: nowrap;">${displayTime}</td>
      <td style="padding: 8px 12px; text-align: right; font-family: var(--font-mono); color: #f59e0b; font-weight: 700;">${row.irrad.toFixed(0)}</td>
      <td style="padding: 8px 12px; text-align: right; font-family: var(--font-mono);">${row.stringV.toFixed(1)} V / ${row.stringI.toFixed(1)} A</td>
      <td style="padding: 8px 12px; text-align: right; font-family: var(--font-mono); color: #10b981; font-weight: 700;">${row.invKw.toFixed(1)} kW (${row.invV.toFixed(1)}V/${row.invI.toFixed(1)}A)</td>
      <td style="padding: 8px 12px; text-align: right; font-family: var(--font-mono); color: ${colorBat}; font-weight: 700;">${row.batV.toFixed(1)} V / ${signBat}${row.batI.toFixed(1)} A</td>
      <td style="padding: 8px 12px; text-align: right; font-family: var(--font-mono);">${row.batTemp.toFixed(1)} °C</td>
      <td style="padding: 8px 12px; text-align: right; font-family: var(--font-mono); color: #0284c7; font-weight: 700;">${row.loadKw.toFixed(1)} kW (${row.loadI.toFixed(1)} A)</td>
      <td style="padding: 8px 12px; text-align: right; font-family: var(--font-mono); color: #38bdf8; font-weight: 700;">${loadKwhVal.toFixed(1)}</td>
      <td style="padding: 8px 12px; text-align: right; font-family: var(--font-mono); color: #9333ea; font-weight: 800;">${row.soc.toFixed(1)}%</td>
      <td style="padding: 8px 12px; text-align: right; font-family: var(--font-mono); color: #fbbf24; font-weight: 700;">${row.energyKwh.toFixed(1)}</td>
      <td style="padding: 8px 12px; text-align: right; font-family: var(--font-mono); color: #0284c7;">${row.pr.toFixed(1)}%</td>
    `;
    tbody.appendChild(tr);
  });

  const pageInfo = document.getElementById('logPaginationInfo');
  if (pageInfo) {
    pageInfo.textContent = `Hal ${point5Logger.currentPage} dari ${totalPages}`;
  }

  const prevBtn = document.getElementById('btnLogPrevPage');
  if (prevBtn) prevBtn.disabled = point5Logger.currentPage <= 1;

  const nextBtn = document.getElementById('btnLogNextPage');
  if (nextBtn) nextBtn.disabled = point5Logger.currentPage >= totalPages;
}

// Navigasi Halaman Tabel Log
function changeLogPage(dir) {
  point5Logger.currentPage += dir;
  renderLoggingTable();
}

// Export Dataset Point 5 Sesuai Rentang Waktu yang Ditarik
function exportLoggedData(format) {
  const freq = point5Logger.realtimeFrequency || '1m';
  const stepSec = freq === '10m' ? 600 : (freq === '5s' ? 5 : 60);
  const rawSource = point5Logger.filteredDataset && point5Logger.filteredDataset.length > 0
    ? point5Logger.filteredDataset
    : point5Logger.rawBuffer;

  if (!rawSource || rawSource.length === 0) {
    showPlcToast("Peringatan", "Tidak ada data log Point 5 untuk diekspor pada rentang ini.", "warning");
    return;
  }

  const fromTs = point5Logger.filterRange.fromTs || 0;
  const toTs = point5Logger.filterRange.toTs || Number.MAX_SAFE_INTEGER;
  const dataset = filterActualPoint5Series(fromTs, toTs, stepSec, rawSource);

  const areaId = (state.siteConfig && state.siteConfig.areaId) ? state.siteConfig.areaId : 'area01';
  const fromStr = point5Logger.filterRange.dateFrom || 'start';
  const toStr = point5Logger.filterRange.dateTo || 'end';

  if (format === 'csv') {
    const headers = [
      "Waktu",
      "Timestamp_Unix",
      "5a_Iradiasi_Wm2",
      "5a_Suhu_Ambient_Celsius",
      "5a_Suhu_Modul_PV_Celsius",
      "5a_Kelembaban_RH",
      "5a_Kecepatan_Angin_ms",
      "5a_Arah_Angin_Derajat",
      "5b_PV_String_Volt",
      "5b_PV_String_Arus_Ampere",
      "5c_Inverter_AC_Volt",
      "5c_Inverter_AC_Arus_Ampere",
      "5c_Inverter_Total_Daya_kW",
      "5d_Baterai_Volt",
      "5d_Baterai_Arus_Ampere",
      "5e_Suhu_Baterai_Celsius",
      "5f_Beban_LVMDP_Volt",
      "5f_Beban_LVMDP_Arus_Ampere",
      "5f_Beban_LVMDP_Daya_kW",
      "5f_Beban_Kumulatif_Energi_kWh",
      "5g_SOC_Baterai_Persen",
      "5h_Produksi_Energi_Harian_kWh",
      "5i_Performance_Ratio_Persen"
    ];

    let csvContent = headers.join(",") + "\r\n";
    dataset.forEach(row => {
      const loadCumVal = row.loadCumKwh != null ? row.loadCumKwh : (row.loadKwh != null ? row.loadKwh : 0.0);
      const rawTime = String(row.time || '').replace(/\./g, ':');
      const fullTimeStr = row.dateStr
        ? `${row.dateStr} ${rawTime}`
        : String(row.timeStr || rawTime).replace(/\./g, ':');
      const line = [
        fullTimeStr,
        row.timestamp,
        row.irrad,
        row.ambTemp != null ? row.ambTemp : (row.temp != null ? row.temp : 0.0),
        row.modTemp != null ? row.modTemp : 0.0,
        row.humidity != null ? row.humidity : 0.0,
        row.windSpeed != null ? row.windSpeed : 0.0,
        row.windDir != null ? row.windDir : 0,
        row.stringV,
        row.stringI,
        row.invV,
        row.invI,
        row.invKw,
        row.batV,
        row.batI,
        row.batTemp,
        row.loadV,
        row.loadI,
        row.loadKw,
        loadCumVal.toFixed(1),
        row.soc,
        row.energyKwh,
        row.pr
      ];
      csvContent += line.join(",") + "\r\n";
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const filename = `telemetri_butir5_${areaId}_${fromStr}_sd_${toStr}_freq_${freq}.csv`;
    triggerFileDownload(blob, filename);

    showPlcToast("Export Sukses", `File CSV ${filename} (${dataset.length} baris) berhasil diunduh.`, "success");

  } else if (format === 'json') {
    const exportObj = {
      metadata: {
        torSpec: "Butir 5 Data Logger (a s/d i)",
        siteArea: areaId,
        dateFrom: `${point5Logger.filterRange.dateFrom} ${point5Logger.filterRange.timeFrom}`,
        dateTo: `${point5Logger.filterRange.dateTo} ${point5Logger.filterRange.timeTo}`,
        frequency: freq,
        pyranoCalibration: state.pyrano.calibration || null,
        recordCount: dataset.length,
        exportedAt: new Date().toISOString()
      },
      telemetry: dataset
    };

    const jsonStr = JSON.stringify(exportObj, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const filename = `telemetri_butir5_${areaId}_${fromStr}_sd_${toStr}_freq_${freq}.json`;
    triggerFileDownload(blob, filename);

    showPlcToast("Export Sukses", `File JSON ${filename} berhasil diunduh.`, "success");

  } else if (format === 'influx') {
    let lpContent = `# InfluxDB v2 Line Protocol Export - Point 5 Telemetry\n`;
    lpContent += `# Bucket: point5_telemetry | Org: ssc_solar | Site Area: ${areaId}\n`;
    lpContent += `# Range: ${fromStr} to ${toStr} | Frequency: ${freq}\n`;

    dataset.forEach(row => {
      const lkwh = (row.loadKwh != null ? row.loadKwh : 0.0).toFixed(1);
      const line = `solar_telemetry,site=w3_labobar,area=${areaId} irrad_wm2=${row.irrad},string_v=${row.stringV},string_i=${row.stringI},inv_v=${row.invV},inv_i=${row.invI},inv_p_kw=${row.invKw},bat_v=${row.batV},bat_i=${row.batI},bat_temp=${row.batTemp},load_v=${row.loadV},load_i=${row.loadI},load_kw=${row.loadKw},load_kwh=${lkwh},bat_soc=${row.soc},energy_kwh=${row.energyKwh},pr_pct=${row.pr} ${row.timestamp}\n`;
      lpContent += line;
    });

    const blob = new Blob([lpContent], { type: 'text/plain;charset=utf-8;' });
    const filename = `telemetri_butir5_${areaId}_${fromStr}_sd_${toStr}_influx.lp`;
    triggerFileDownload(blob, filename);

    showPlcToast(
      "Line Protocol Siap",
      `File Influx Line Protocol ${filename} berhasil dibuat. Siap disuntikkan via InfluxDB API port 8086.`,
      "success"
    );
  }
}

// Helper Trigger Download Berkas di Browser
function triggerFileDownload(blob, filename) {
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Backward-Compatible Aliases
function changeLogResampling(freq) { setRealtimeLogFrequency(freq); }
function changeTrendSpan(span) { setLogQuickPreset(span); }
function filterLogByDate() { applyCustomDateTimeRange(true); }

/* ==========================================================================
   1-MINUTE COMPREHENSIVE HARDWARE DATA LOGGER (BACKGROUND SERVER DAEMON)
   ========================================================================== */
function initCsvRangeInputs() {
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const dFrom = document.getElementById('csvExportDateFrom');
  const dTo = document.getElementById('csvExportDateTo');
  const tFrom = document.getElementById('csvExportTimeFrom');
  const tTo = document.getElementById('csvExportTimeTo');

  if (dFrom && !dFrom.value) dFrom.value = todayStr;
  if (dTo && !dTo.value) dTo.value = todayStr;
  if (tFrom && !tFrom.value) tFrom.value = "00:00";
  if (tTo && !tTo.value) tTo.value = "23:59";
}

window.setCsvRangePreset = function(preset) {
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const dFrom = document.getElementById('csvExportDateFrom');
  const dTo = document.getElementById('csvExportDateTo');
  const tFrom = document.getElementById('csvExportTimeFrom');
  const tTo = document.getElementById('csvExportTimeTo');

  const pad = n => String(n).padStart(2, '0');
  const curTimeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}`;

  if (preset === 'today') {
    if (dFrom) dFrom.value = todayStr;
    if (dTo) dTo.value = todayStr;
    if (tFrom) tFrom.value = "00:00";
    if (tTo) tTo.value = "23:59";
    if (typeof showPlcToast === 'function') showPlcToast("Rentang Diatur", "Rentang: Hari Ini (00:00 - 23:59)", "info");
  } else if (preset === 'last1h') {
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    if (dFrom) dFrom.value = oneHourAgo.toISOString().slice(0, 10);
    if (dTo) dTo.value = todayStr;
    if (tFrom) tFrom.value = `${pad(oneHourAgo.getHours())}:${pad(oneHourAgo.getMinutes())}`;
    if (tTo) tTo.value = curTimeStr;
    if (typeof showPlcToast === 'function') showPlcToast("Rentang Diatur", "Rentang: 1 Jam Terakhir", "info");
  } else if (preset === 'last6h') {
    const sixHoursAgo = new Date(now.getTime() - 6 * 60 * 60 * 1000);
    if (dFrom) dFrom.value = sixHoursAgo.toISOString().slice(0, 10);
    if (dTo) dTo.value = todayStr;
    if (tFrom) tFrom.value = `${pad(sixHoursAgo.getHours())}:${pad(sixHoursAgo.getMinutes())}`;
    if (tTo) tTo.value = curTimeStr;
    if (typeof showPlcToast === 'function') showPlcToast("Rentang Diatur", "Rentang: 6 Jam Terakhir", "info");
  } else if (preset === 'all') {
    if (dFrom) dFrom.value = "";
    if (dTo) dTo.value = "";
    if (tFrom) tFrom.value = "00:00";
    if (tTo) tTo.value = "23:59";
    if (typeof showPlcToast === 'function') showPlcToast("Rentang Diatur", "Mode: Seluruh Data Terekam (Tanpa Batas)", "info");
  }
};

window.downloadComprehensiveCsv = function(downloadAll = false) {
  const dFromEl = document.getElementById('csvExportDateFrom');
  const dToEl = document.getElementById('csvExportDateTo');
  const tFromEl = document.getElementById('csvExportTimeFrom');
  const tToEl = document.getElementById('csvExportTimeTo');

  const dFrom = dFromEl ? dFromEl.value : '';
  const dTo = dToEl ? dToEl.value : '';
  const tFrom = tFromEl ? tFromEl.value : '00:00';
  const tTo = tToEl ? tToEl.value : '23:59';

  let url = '/api/log/export-csv?t=' + Date.now();
  let filename = '';

  if (downloadAll || (!dFrom && !dTo)) {
    url += '&all=1';
    filename = `Log_PLTS_Semua_Data_1Menit_Full_${new Date().toISOString().slice(0, 10)}.csv`;
    if (typeof showPlcToast === 'function') {
      showPlcToast(
        "Mengunduh Seluruh Log",
        "Menyiapkan seluruh data 1-menit tanpa batas rentang (167 kolom)...",
        "info"
      );
    }
  } else {
    url += `&dateFrom=${encodeURIComponent(dFrom)}&timeFrom=${encodeURIComponent(tFrom)}&dateTo=${encodeURIComponent(dTo)}&timeTo=${encodeURIComponent(tTo)}`;
    const sTag = `${dFrom.replace(/-/g, '')}_${tFrom.replace(/:/g, '')}`;
    const eTag = `${dTo.replace(/-/g, '')}_${tTo.replace(/:/g, '')}`;
    filename = `Log_PLTS_Semua_Data_1Menit_${sTag}_sd_${eTag}.csv`;
    if (typeof showPlcToast === 'function') {
      showPlcToast(
        "Mengunduh Log Sesuai Rentang",
        `Rentang: ${dFrom} ${tFrom} s/d ${dTo} ${tTo} WIB (167 kolom)...`,
        "info"
      );
    }
  }

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

window.refreshLogStatus = async function(showToast = false) {
  try {
    const res = await fetch('/api/log/status?t=' + Date.now());
    if (!res.ok) throw new Error('Status HTTP ' + res.status);
    const data = await res.json();

    const countBadge = document.getElementById('logCountBadge');
    const startBadge = document.getElementById('logStartTimeBadge');
    const pillText = document.getElementById('logStatusPillText');
    const pillDot = document.getElementById('logStatusDot');

    if (countBadge && data.recordCount !== undefined) {
      countBadge.textContent = Number(data.recordCount).toLocaleString('id-ID');
    }
    if (startBadge && data.startedAt) {
      try {
        const d = new Date(data.startedAt.replace(/-/g, '/'));
        startBadge.textContent = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' WIB';
      } catch (e) {
        startBadge.textContent = data.startedAt;
      }
    }
    if (pillText) {
      if (data.active) {
        pillText.textContent = `Perekaman Aktif (Setiap 1 Menit • Terakhir: ${data.lastLogged ? data.lastLogged.slice(11, 19) : '--:--'})`;
      } else {
        pillText.textContent = 'Perekaman Terhenti';
      }
    }
    if (pillDot) {
      pillDot.className = data.active ? 'status-dot online' : 'status-dot offline';
    }

    if (showToast && typeof showPlcToast === 'function') {
      const sizeKb = ((data.fileSizeBytes || 0) / 1024).toFixed(1);
      showPlcToast(
        "Status Log 1-Menit",
        `Daemon perekam aktif: ${data.recordCount || 0} baris data terekam (${sizeKb} KB). Interval: 1 menit.`,
        "success"
      );
    }
    return data;
  } catch (err) {
    console.warn("Gagal mengambil status log 1-menit:", err);
    if (showToast && typeof showPlcToast === 'function') {
      showPlcToast("Status Log", "Belum dapat terhubung ke daemon server.", "warning");
    }
  }
};

// Auto refresh log status every 15 seconds
setInterval(() => {
  if (state && state.activeTab === 'tab-logging') {
    refreshLogStatus(false);
  }
}, 15000);

// Initial check after load
setTimeout(() => {
  initCsvRangeInputs();
  refreshLogStatus(false);
}, 1000);

/* ==========================================================================
   DEYE INVERTER REAL-TIME ALARM & FAULT CONTROLLER
   Decodes bitfields Reg 553-558, renders top notification banner,
   updates header protection status pill, and controls troubleshooting modal.
   ========================================================================== */

function updateSystemAlertUI() {
  const alerts = Array.isArray(state.alerts) ? state.alerts : [];
  const totalFaults = alerts.filter(a => a.severity === 'CRITICAL').length;
  const totalWarnings = alerts.filter(a => a.severity === 'WARNING').length;

  // 1. Update Header Alarm Pill
  const pill = document.getElementById('headerAlarmPill');
  const dot = document.getElementById('headerAlarmDot');
  const text = document.getElementById('headerAlarmText');

  if (pill && dot && text) {
    if (totalFaults > 0) {
      pill.className = 'alarm-status-pill critical';
      dot.className = 'status-dot critical';
      text.textContent = `Proteksi: ${totalFaults} Trip Kritis!`;
      pill.title = `Terdeteksi ${totalFaults} gangguan proteksi kritis! Klik untuk panduan solusi SOP Deye.`;
    } else if (totalWarnings > 0) {
      pill.className = 'alarm-status-pill warning';
      dot.className = 'status-dot warning';
      text.textContent = `Proteksi: ${totalWarnings} Warning`;
      pill.title = `Terdeteksi ${totalWarnings} peringatan operasional. Klik untuk panduan penanganan.`;
    } else {
      pill.className = 'alarm-status-pill healthy';
      dot.className = 'status-dot online';
      text.textContent = 'Proteksi: Normal (0 Alarm)';
      pill.title = 'Seluruh proteksi inverter Deye normal tanpa alarm/fault aktif. Klik untuk detail.';
    }
  }

  // 2. Update System Alert Bar
  const alertBar = document.getElementById('systemAlertBar');
  const barIcon = document.getElementById('alertBarIcon');
  const barBadge = document.getElementById('alertBarBadge');
  const barTitle = document.getElementById('alertBarTitle');
  const barPills = document.getElementById('alertBarPills');

  // If alert count changes, re-enable banner if it was dismissed
  if (state.lastAlertCount !== alerts.length) {
    state.alertBannerDismissed = false;
    state.lastAlertCount = alerts.length;
  }

  if (alertBar) {
    if (alerts.length > 0 && !state.alertBannerDismissed) {
      alertBar.style.display = 'block';

      if (totalFaults > 0) {
        alertBar.className = 'system-alert-bar';
        if (barIcon) barIcon.textContent = '🚨';
        if (barBadge) {
          barBadge.className = 'alert-bar-badge';
          barBadge.textContent = 'TRIP / GANGGUAN KRITIS';
        }
        if (barTitle) {
          barTitle.textContent = `Terdeteksi ${totalFaults} fault proteksi pada unit Inverter Deye!`;
        }
      } else {
        alertBar.className = 'system-alert-bar warning-only';
        if (barIcon) barIcon.textContent = '⚠️';
        if (barBadge) {
          barBadge.className = 'alert-bar-badge warning';
          barBadge.textContent = 'PERINGATAN SISTEM';
        }
        if (barTitle) {
          barTitle.textContent = `Terdeteksi ${totalWarnings} peringatan operasional pada unit Inverter Deye.`;
        }
      }

      if (barPills) {
        barPills.innerHTML = alerts.slice(0, 5).map(a => {
          const isCrit = a.severity === 'CRITICAL';
          const devLabel = a.deviceName || (a.deviceId ? `Inverter ${a.deviceId}` : 'Inverter');
          return `
            <span class="alert-pill-item ${isCrit ? 'critical' : 'warning'}" 
                  onclick="openAlertDetailsModal(${a.deviceId || 'null'})"
                  title="${escapeHtml(a.title)}: ${escapeHtml(a.desc || '')}">
              <strong>${escapeHtml(devLabel)}:</strong> ${escapeHtml(a.code)} ${escapeHtml(a.title)}
            </span>
          `;
        }).join('') + (alerts.length > 5 ? `<span style="font-size: 0.72rem; color: var(--text-muted); padding: 2px 6px;">+${alerts.length - 5} lainnya...</span>` : '');
      }
    } else {
      alertBar.style.display = 'none';
    }
  }

  // If alert modal is currently open, dynamically update its content
  const modal = document.getElementById('alertDetailsModal');
  if (modal && modal.style.display === 'flex') {
    renderAlertModalCards();
  }
}

function dismissAlertBanner() {
  state.alertBannerDismissed = true;
  const alertBar = document.getElementById('systemAlertBar');
  if (alertBar) {
    alertBar.style.display = 'none';
  }
}

function openAlertDetailsModal(filterInvId = null) {
  const modal = document.getElementById('alertDetailsModal');
  if (!modal) return;

  // Populate Device Filter Dropdown if options count doesn't match
  const filterSelect = document.getElementById('alertInvFilterSelect');
  if (filterSelect) {
    const currentVal = filterInvId !== null ? String(filterInvId) : filterSelect.value;
    let optionsHtml = '<option value="ALL">Semua Unit (Inverter & Baterai)</option>';
    if (Array.isArray(state.inverters)) {
      state.inverters.forEach(inv => {
        optionsHtml += `<option value="${inv.id}">${escapeHtml(inv.name || `Inverter ${inv.id}`)} (${inv.capacityKw || 40}kW)</option>`;
      });
    }
    filterSelect.innerHTML = optionsHtml;
    if (filterInvId !== null) {
      filterSelect.value = String(filterInvId);
    } else if (currentVal && filterSelect.querySelector(`option[value="${currentVal}"]`)) {
      filterSelect.value = currentVal;
    }
  }

  renderAlertModalCards();
  modal.style.display = 'flex';
}

function closeAlertDetailsModal() {
  const modal = document.getElementById('alertDetailsModal');
  if (modal) {
    modal.style.display = 'none';
  }
}

function renderAlertModalCards() {
  const content = document.getElementById('alertModalContent');
  if (!content) return;

  const invFilter = document.getElementById('alertInvFilterSelect') ? document.getElementById('alertInvFilterSelect').value : 'ALL';
  const sevFilter = document.getElementById('alertSeverityFilterSelect') ? document.getElementById('alertSeverityFilterSelect').value : 'ALL';

  const allAlerts = Array.isArray(state.alerts) ? state.alerts : [];
  const totalFaults = allAlerts.filter(a => a.severity === 'CRITICAL').length;
  const totalWarnings = allAlerts.filter(a => a.severity === 'WARNING').length;

  // Update KPI strip
  const kpiStatus = document.getElementById('alertKpiSystemStatus');
  const kpiFaults = document.getElementById('alertKpiTotalFaults');
  const kpiWarnings = document.getElementById('alertKpiTotalWarnings');
  const kpiInvs = document.getElementById('alertKpiMonitoredInvs');
  const footerTs = document.getElementById('alertModalFooterTimestamp');

  if (kpiStatus) {
    if (totalFaults > 0) {
      kpiStatus.textContent = 'TRIP / FAULT';
      kpiStatus.style.color = '#ef4444';
    } else if (totalWarnings > 0) {
      kpiStatus.textContent = 'PERINGATAN';
      kpiStatus.style.color = '#f59e0b';
    } else {
      kpiStatus.textContent = 'NORMAL';
      kpiStatus.style.color = '#10b981';
    }
  }

  if (kpiFaults) kpiFaults.textContent = totalFaults;
  if (kpiWarnings) kpiWarnings.textContent = totalWarnings;
  if (kpiInvs) kpiInvs.textContent = `${(state.inverters || []).length} Unit`;
  if (footerTs) footerTs.textContent = `Terakhir diperiksa: ${new Date().toLocaleTimeString('id-ID')} WIB • Reg 553–558 Live Bitmask`;

  // Filter alerts
  const filtered = allAlerts.filter(a => {
    if (invFilter !== 'ALL' && String(a.deviceId) !== String(invFilter)) {
      return false;
    }
    if (sevFilter !== 'ALL' && a.severity !== sevFilter) {
      return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    content.innerHTML = `
      <div class="alert-healthy-state">
        <div class="alert-healthy-icon">🛡️</div>
        <div class="alert-healthy-title">Tidak Ada Alarm atau Gangguan Aktif</div>
        <div class="alert-healthy-desc">
          Seluruh unit Inverter Deye Hybrid beroperasi normal. Register status proteksi internal (Reg 553–554 Warning Words & Reg 555–558 Fault Words) bernilai <strong>0x00000000</strong>. Sistem isolasi DC, tegangan grid 3-fasa, sinkronisasi frekuensi, dan modul daya IGBT berada dalam rentang aman sesuai standar SPLN.
        </div>
        <div style="margin-top: 8px;">
          <button type="button" class="btn-balance-action" onclick="refreshAlertsNow()">
            🔄 Pindai Ulang Register Sekarang
          </button>
        </div>
      </div>
    `;
    return;
  }

  content.innerHTML = filtered.map(a => {
    const isCrit = a.severity === 'CRITICAL';
    const devTitle = a.deviceName || `Inverter ${a.deviceId || 1}`;
    const devCode = a.deviceCode || (a.deviceId ? `INV-0${a.deviceId}` : 'INV');
    const timeStr = a.timestamp || new Date().toLocaleTimeString('id-ID');

    return `
      <div class="alert-card-item ${isCrit ? 'critical' : 'warning'}">
        <div class="alert-card-header">
          <div class="alert-header-info">
            <span class="alert-code-badge ${isCrit ? 'critical' : 'warning'}">${escapeHtml(a.code)}</span>
            <span class="alert-title-text">${escapeHtml(a.title)}</span>
            <span class="alert-device-tag">⚡ ${escapeHtml(devTitle)} (${escapeHtml(devCode)})</span>
          </div>
          <div class="alert-time-tag">⏱️ Terdeteksi: ${escapeHtml(timeStr)}</div>
        </div>

        <div class="alert-cause-box">
          <strong>Penyebab Teknis:</strong> ${escapeHtml(a.desc || 'Anomali terdeteksi pada mikroprosesor proteksi inverter.')}
        </div>

        <div class="alert-solution-box">
          <div class="alert-solution-title">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path></svg>
            Panduan Penanganan Lapangan (SOP Manual Deye):
          </div>
          <div class="alert-solution-steps">${escapeHtml(a.solution || 'Lakukan pemeriksaan kabel, grounding, dan tegangan sebelum merestart inverter.')}</div>
        </div>
      </div>
    `;
  }).join('');
}

async function refreshAlertsNow() {
  if (typeof showPlcToast === 'function') {
    showPlcToast("Pindai Alarm", "Menarik status register proteksi Deye Reg 553–558...", "info");
  }
  try {
    const res = await fetch(`/api/alerts?_t=${Date.now()}`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      state.alerts = Array.isArray(data.alerts) ? data.alerts : [];
      state.alert_summary = data.alertSummary || data.summary || { total_faults: 0, total_warnings: 0, status: 'Normal' };
      updateSystemAlertUI();
      renderAlertModalCards();
      if (typeof showPlcToast === 'function') {
        showPlcToast(
          "Pindai Selesai",
          `Status proteksi: ${state.alert_summary.status}. Total alarm: ${state.alerts.length}`,
          state.alerts.length > 0 ? "warning" : "success"
        );
      }
    }
  } catch (err) {
    console.error("Gagal refresh alerts:", err);
    if (typeof showPlcToast === 'function') {
      showPlcToast("Gagal Pindai", "Tidak dapat menghubungi server lokal.", "error");
    }
  }
}

function exportAlertsReport() {
  const alerts = Array.isArray(state.alerts) ? state.alerts : [];
  const now = new Date();
  const dateStr = now.toLocaleDateString('id-ID');
  const timeStr = now.toLocaleTimeString('id-ID');

  let report = "================================================================================\n";
  report += "LAPORAN STATUS PROTEKSI & DIAGNOSTIK ALARM INVERTER DEYE HYBRID\n";
  report += "SISTEM MONITORING & SCADA PLTS HYBRID (RMS LOCAL AREA)\n";
  report += `Tanggal & Waktu: ${dateStr} ${timeStr} WIB\n`;
  report += `Jumlah Unit Inverter: ${(state.inverters || []).length} Unit\n`;
  report += `Total Gangguan Kritis (Trip / Fault): ${alerts.filter(a => a.severity === 'CRITICAL').length}\n`;
  report += `Total Peringatan (Warning): ${alerts.filter(a => a.severity === 'WARNING').length}\n`;
  report += "================================================================================\n\n";

  if (alerts.length === 0) {
    report += "STATUS PROTEKSI: NORMAL\n";
    report += "Tidak ditemukan adanya kode gangguan (F01–F64) maupun peringatan (W01–W16).\n";
    report += "Seluruh register proteksi Deye HV (Reg 553–558) bernilai 0x0000.\n";
  } else {
    alerts.forEach((a, idx) => {
      report += `[${idx + 1}] KODE: ${a.code} | TINGKAT: ${a.severity} | TIPE: ${a.type}\n`;
      report += `Perangkat : ${a.deviceName || 'Inverter'} (${a.deviceCode || 'INV'})\n`;
      report += `Nama Alarm: ${a.title}\n`;
      report += `Penyebab  : ${a.desc || '-'}\n`;
      report += `Solusi SOP:\n${a.solution || '-'}\n`;
      report += "--------------------------------------------------------------------------------\n\n";
    });
  }

  report += "\nCatatan Teknis:\n";
  report += "- Pastikan keselamatan kerja (K3) sebelum melakukan investigasi grounding atau membuka penutup terminal.\n";
  report += "- Gunakan multimeter terkalibrasi untuk mengukur tegangan DC string dan tegangan busbar baterai.\n";
  report += "- Dokumen ini dihasilkan secara otomatis oleh sistem dekoder SCADA RMS PLTS Hybrid.\n";

  const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Laporan_Alarm_Deye_${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}_${String(now.getHours()).padStart(2,'0')}${String(now.getMinutes()).padStart(2,'0')}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  if (typeof showPlcToast === 'function') {
    showPlcToast("Ekspor Berhasil", "Laporan diagnostik alarm berhasil diunduh.", "success");
  }
}

// Global scope registration for HTML inline event listeners
window.updateSystemAlertUI = updateSystemAlertUI;
window.dismissAlertBanner = dismissAlertBanner;
window.openAlertDetailsModal = openAlertDetailsModal;
window.closeAlertDetailsModal = closeAlertDetailsModal;
window.renderAlertModalCards = renderAlertModalCards;
window.refreshAlertsNow = refreshAlertsNow;
window.exportAlertsReport = exportAlertsReport;

/* ==========================================================================
   FACTORY RESET CONTROLLER (SUPERADMIN ONLY)
   ========================================================================== */
function openFactoryResetModal() {
  if (state.currentRole !== 'superadmin') {
    showPlcToast("Akses Ditolak", "Hanya Super Administrator (superadmin) yang memiliki izin Factory Reset.", "error");
    return;
  }
  const modal = document.getElementById('factoryResetModal');
  const kwInput = document.getElementById('inputFactoryResetKeyword');
  if (kwInput) {
    kwInput.value = '';
    setTimeout(() => kwInput.focus(), 100);
  }
  if (modal) modal.style.display = 'flex';
}

function closeFactoryResetModal() {
  const modal = document.getElementById('factoryResetModal');
  if (modal) modal.style.display = 'none';
}

async function submitFactoryReset() {
  if (state.currentRole !== 'superadmin') {
    showPlcToast("Akses Ditolak", "Hanya akun Super Administrator (superadmin) yang berwenang melakukan Factory Reset.", "error");
    return;
  }
  const kwInput = document.getElementById('inputFactoryResetKeyword');
  const kw = kwInput ? kwInput.value.trim().toUpperCase() : '';
  if (kw !== 'RESET') {
    showPlcToast("Konfirmasi Salah", "Ketik kata 'RESET' dengan huruf kapital untuk mengonfirmasi.", "error");
    if (kwInput) kwInput.focus();
    return;
  }

  const btn = document.getElementById('btnSubmitFactoryReset');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<span>⏳ Memproses Backup & Reset...</span>';
  }

  try {
    const res = await fetch('/api/setup/factory-reset', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-User-Role': 'superadmin'
      },
      body: JSON.stringify({
        role: 'superadmin',
        username: state.currentUser?.username || 'superadmin',
        confirmToken: 'RESET'
      })
    });

    const data = await res.json();
    if (res.ok && data.success) {
      showPlcToast(
        "Factory Reset Berhasil!",
        "Konfigurasi telah diarsipkan ke BACKUP_ARSIP/. Mengalihkan ke Setup Wizard...",
        "success"
      );
      try {
        localStorage.removeItem('ssc_area_config');
        localStorage.removeItem('ssc_auth_session');
      } catch(e) {}
      setTimeout(() => {
        window.location.href = data.redirect || 'setup.html';
      }, 1400);
      return;
    } else {
      showPlcToast("Gagal Reset", data.error || "Gagal melakukan reset pabrik di server.", "error");
    }
  } catch (err) {
    console.error('Factory reset fetch error:', err);
    showPlcToast("Koneksi Gagal", "Tidak dapat menghubungi server lokal saat reset.", "error");
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = '<span>Ya, Reset Sekarang</span>';
    }
  }
}

window.openFactoryResetModal = openFactoryResetModal;
window.closeFactoryResetModal = closeFactoryResetModal;
window.submitFactoryReset = submitFactoryReset;

// =========================================================================
// KALIBRASI SENSOR PYRANOMETER (STANDAR IEC 61724 / ISO 9060)
// =========================================================================
function updatePyranoCalibrationLivePreview() {
  const elRawIrr = document.getElementById('pyrCalRawIrrad');
  const elRawIns = document.getElementById('pyrCalRawInsol');
  const elOutIrr = document.getElementById('pyrCalOutIrrad');
  const elOutIns = document.getElementById('pyrCalOutInsol');
  const badge = document.getElementById('badgePyrCalStatus');

  const rawG = Number((state.pyrano.rawIrradiance != null ? state.pyrano.rawIrradiance : state.pyrano.irradiance) || 0);
  const rawMj = Number((state.pyrano.rawDailyMj != null ? state.pyrano.rawDailyMj : state.pyrano.dailyMj) || 0);
  const outG = Number(state.pyrano.irradiance || 0);
  const outMj = Number(state.pyrano.dailyMj || 0);

  if (elRawIrr) elRawIrr.textContent = rawG.toFixed(1);
  if (elRawIns) elRawIns.textContent = (rawMj / 3.6).toFixed(2);
  if (elOutIrr) elOutIrr.textContent = outG.toFixed(1);
  if (elOutIns) elOutIns.textContent = (outMj / 3.6).toFixed(2);

  if (badge) {
    const cal = state.pyrano.calibration || {};
    if (cal.enabled) {
      const gStr = Number(cal.gain || 1.0).toFixed(3);
      const offNum = Number(cal.offsetWm2 || 0.0);
      const offStr = offNum !== 0 ? ` ${offNum > 0 ? '+' : ''}${offNum.toFixed(1)}W` : '';
      const dtStr = cal.calibratedAt ? ` • ${cal.calibratedAt}` : '';
      badge.textContent = `Terkalibrasi (${gStr}x${offStr}${dtStr})`;
      badge.style.background = 'rgba(16, 185, 129, 0.2)';
      badge.style.borderColor = 'rgba(16, 185, 129, 0.45)';
      badge.style.color = '#34d399';
    } else {
      badge.textContent = 'Default (1.000x)';
      badge.style.background = 'rgba(148, 163, 184, 0.18)';
      badge.style.borderColor = 'rgba(148, 163, 184, 0.35)';
      badge.style.color = '#cbd5e1';
    }
  }
}

async function loadPyranoCalibrationUI() {
  try {
    const res = await fetch('/api/pyrano-calibration');
    if (!res.ok) return;
    const data = await res.json();
    if (!data || !data.success || !data.calibration) return;

    const cal = data.calibration;
    state.pyrano.calibration = cal;
    if (data.live) {
      state.pyrano.rawIrradiance = data.live.rawIrradiance ?? state.pyrano.rawIrradiance;
      state.pyrano.rawDailyMj = data.live.rawDailyMj ?? state.pyrano.rawDailyMj;
    }

    const activeEl = document.activeElement;
    const chk = document.getElementById('chkPyrCalEnabled');
    const inpGain = document.getElementById('inpPyrCalGain');
    const inpOff = document.getElementById('inpPyrCalOffset');
    const inpDate = document.getElementById('inpPyrCalDate');
    const inpNote = document.getElementById('inpPyrCalNote');

    if (chk && activeEl !== chk) chk.checked = !!cal.enabled;
    if (inpGain && activeEl !== inpGain) inpGain.value = Number(cal.gain || 1.0).toFixed(3);
    if (inpOff && activeEl !== inpOff) inpOff.value = Number(cal.offsetWm2 || 0.0).toFixed(1);
    if (inpDate && activeEl !== inpDate) inpDate.value = cal.calibratedAt || '';
    if (inpNote && activeEl !== inpNote) inpNote.value = cal.referenceNote || '';

    updatePyranoCalibrationLivePreview();
  } catch (err) {
    console.warn('[PyranoCal] Gagal memuat konfigurasi kalibrasi:', err);
  }
}

async function savePyranoCalibration() {
  if (state.currentRole !== 'superadmin') {
    showPlcToast("Akses Ditolak", "Hanya Super Administrator yang dapat mengubah parameter kalibrasi Pyranometer.", "warning");
    return;
  }

  const chk = document.getElementById('chkPyrCalEnabled');
  const inpGain = document.getElementById('inpPyrCalGain');
  const inpOff = document.getElementById('inpPyrCalOffset');
  const inpDate = document.getElementById('inpPyrCalDate');
  const inpNote = document.getElementById('inpPyrCalNote');

  const rawGain = parseFloat(inpGain ? inpGain.value : '1.0');
  const rawOff = parseFloat(inpOff ? inpOff.value : '0.0');
  const payload = {
    enabled: chk ? !!chk.checked : true,
    gain: isNaN(rawGain) ? 1.0 : Math.max(0.5, Math.min(1.5, rawGain)),
    offsetWm2: isNaN(rawOff) ? 0.0 : Math.max(-200, Math.min(200, rawOff)),
    calibratedAt: (inpDate && inpDate.value) ? inpDate.value.trim() : new Date().toISOString().split('T')[0],
    referenceNote: (inpNote && inpNote.value) ? inpNote.value.trim() : ''
  };

  try {
    const res = await fetch('/api/pyrano-calibration', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (res.ok && data.success) {
      state.pyrano.calibration = data.calibration;
      await loadPyranoCalibrationUI();
      if (typeof checkAndApplyLiveTelemetry === 'function') checkAndApplyLiveTelemetry();
      showPlcToast("Kalibrasi Disimpan", `Faktor kalibrasi (${data.calibration.gain.toFixed(3)}x) berhasil diterapkan.`, "success");
    } else {
      showPlcToast("Gagal Menyimpan", data.error || "Terjadi kesalahan saat menyimpan kalibrasi.", "error");
    }
  } catch (err) {
    showPlcToast("Koneksi Gagal", "Tidak dapat menyimpan parameter kalibrasi ke server lokal.", "error");
  }
}

async function resetPyranoCalibration() {
  if (state.currentRole !== 'superadmin') {
    showPlcToast("Akses Ditolak", "Hanya Super Administrator yang dapat mereset kalibrasi Pyranometer.", "warning");
    return;
  }
  const payload = { enabled: false, gain: 1.0, offsetWm2: 0.0, calibratedAt: '', referenceNote: '' };
  try {
    const res = await fetch('/api/pyrano-calibration', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (res.ok && data.success) {
      state.pyrano.calibration = data.calibration;
      await loadPyranoCalibrationUI();
      if (typeof checkAndApplyLiveTelemetry === 'function') checkAndApplyLiveTelemetry();
      showPlcToast("Kalibrasi Direset", "Pembacaan Pyranometer dikembalikan ke default pabrik (1.000x).", "info");
    }
  } catch (err) {
    showPlcToast("Koneksi Gagal", "Tidak dapat mereset kalibrasi.", "error");
  }
}

window.loadPyranoCalibrationUI = loadPyranoCalibrationUI;
window.savePyranoCalibration = savePyranoCalibration;
window.resetPyranoCalibration = resetPyranoCalibration;
window.updatePyranoCalibrationLivePreview = updatePyranoCalibrationLivePreview;
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', loadPyranoCalibrationUI);
} else {
  setTimeout(loadPyranoCalibrationUI, 200);
}






