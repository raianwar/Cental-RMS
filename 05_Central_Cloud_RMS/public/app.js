// ============================================================================
// SSC CENTRAL CLOUD RMS — 7 AREA FLEET OVERVIEW & MAP DASHBOARD
// ============================================================================

const AREA_PIE_COLORS = {
  "area-01": "#F3BD44",
  "area-02": "#6FD5C3",
  "area-03": "#4E9AF1",
  "area-04": "#34D399",
  "area-05": "#F97316",
  "area-06": "#A78BFA",
  "area-07": "#EC4899"
};

const appState = {
  fleet: null,
  activePage: "overview", // "overview" | "map" | "export"
  clusterFilter: "ALL",
  selectedAreaId: null,
  historyHours: 1,
  trendFullTs: [],
  drawerHours: 24,
  drawerChartMode: "power",
  drawerSeries: [],
  drawerStats: null,
  drawerMeta: null,
  lastDrawerHistFetch: 0,
  exportPage: 1,
  exportTotalPages: 1,
  map: null,
  markers: {},
  tileLayer: null,
  mapStyle: "osm",
  trendChart: null,
  compareChart: null,
  areaDetailChart: null,
  kpiPieCharts: {}
};

// ---------------- MULTI-TIMEZONE CLOCKS (WIB, WITA, WIT) ----------------
function formatTzTime(dateObj, timeZone, withSeconds = true) {
  try {
    return dateObj.toLocaleTimeString("id-ID", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      ...(withSeconds ? { second: "2-digit" } : {}),
      hour12: false
    }).replace(/\./g, ":");
  } catch (e) {
    return "--:--";
  }
}

function updateClock() {
  const now = new Date();
  const elWib = document.getElementById("clockWib");
  const elWita = document.getElementById("clockWita");
  const elWit = document.getElementById("clockWit");
  if (elWib) elWib.textContent = formatTzTime(now, "Asia/Jakarta", true);
  if (elWita) elWita.textContent = formatTzTime(now, "Asia/Makassar", true);
  if (elWit) elWit.textContent = formatTzTime(now, "Asia/Jayapura", true);
}
setInterval(updateClock, 1000);
updateClock();

// ---------------- PAGE NAVIGATION ----------------
function switchPage(page) {
  appState.activePage = page;
  document.getElementById("page-overview")?.classList.toggle("active", page === "overview");
  document.getElementById("page-map")?.classList.toggle("active", page === "map");
  document.getElementById("page-export")?.classList.toggle("active", page === "export");
  document.getElementById("navTabOverview")?.classList.toggle("active", page === "overview");
  document.getElementById("navTabMap")?.classList.toggle("active", page === "map");
  document.getElementById("navTabExport")?.classList.toggle("active", page === "export");

  if (page === "map") {
    if (!appState.map) {
      initMap();
      if (appState.fleet) syncMapMarkers(appState.fleet.areas || []);
    } else {
      setTimeout(() => appState.map.invalidateSize(), 120);
    }
  } else if (page === "export") {
    loadExportPreview(1);
  }
}

// ---------------- THEME ----------------
function toggleTheme() {
  const html = document.documentElement;
  const isDark = html.getAttribute("data-theme") !== "light";
  const next = isDark ? "light" : "dark";
  html.setAttribute("data-theme", next);
  localStorage.setItem("ssc_central_theme", next);
  document.getElementById("themeIcon").textContent = next === "dark" ? "🌙" : "☀";
  document.getElementById("themeLabel").textContent = next === "dark" ? "DARK" : "LIGHT";
  updateMapTileLayer(next);
  updateChartsTheme();
}

(function initTheme() {
  const saved = localStorage.getItem("ssc_central_theme") || "dark";
  document.documentElement.setAttribute("data-theme", saved);
  const ic = document.getElementById("themeIcon");
  const lb = document.getElementById("themeLabel");
  if (ic) ic.textContent = saved === "dark" ? "🌙" : "☀";
  if (lb) lb.textContent = saved === "dark" ? "DARK" : "LIGHT";
})();

// ---------------- LEAFLET MAP ----------------
function initMap() {
  const container = document.getElementById("fleetMap");
  if (!container || typeof L === "undefined") {
    if (container) {
      container.innerHTML = `<div style="display:flex;height:100%;align-items:center;justify-content:center;color:#94a3b8;font-size:0.85rem;">Peta interaktif membutuhkan akses Leaflet CDN.</div>`;
    }
    return;
  }

  appState.map = L.map("fleetMap", {
    center: [-7.7, 126.5],
    zoom: 6,
    zoomControl: true
  });

  const theme = document.documentElement.getAttribute("data-theme") || "dark";
  updateMapTileLayer(theme);
}

function setMapStyle(style) {
  appState.mapStyle = style;
  document.getElementById("btnStyleOsm")?.classList.toggle("active", style === "osm");
  document.getElementById("btnStyleSat")?.classList.toggle("active", style === "satellite");
  const theme = document.documentElement.getAttribute("data-theme") || "dark";
  updateMapTileLayer(theme);
}

function updateMapTileLayer(theme) {
  if (!appState.map || typeof L === "undefined") return;
  if (appState.tileLayer) {
    appState.map.removeLayer(appState.tileLayer);
  }
  const mapEl = document.getElementById("fleetMap");
  if (appState.mapStyle === "satellite") {
    if (mapEl) mapEl.classList.remove("map-osm-dark");
    appState.tileLayer = L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      { attribution: "Tiles &copy; Esri World Imagery", maxZoom: 18 }
    ).addTo(appState.map);
  } else {
    if (mapEl) mapEl.classList.add("map-osm-dark");
    appState.tileLayer = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18
    }).addTo(appState.map);
  }
}

function zoomMap(target) {
  ["btnZoomAll", "btnZoomW3", "btnZoomW5"].forEach((id) => {
    document.getElementById(id)?.classList.remove("active");
  });
  if (!appState.map) return;

  if (target === "W3") {
    document.getElementById("btnZoomW3")?.classList.add("active");
    appState.map.flyTo([-7.18, 131.43], 9, { duration: 0.9 });
  } else if (target === "W5") {
    document.getElementById("btnZoomW5")?.classList.add("active");
    appState.map.flyTo([-8.23, 121.93], 10, { duration: 0.9 });
  } else {
    document.getElementById("btnZoomAll")?.classList.add("active");
    appState.map.flyTo([-7.7, 126.5], 6, { duration: 0.9 });
  }
}

function syncMapMarkers(areas) {
  if (!appState.map || typeof L === "undefined") return;

  areas.forEach((a) => {
    const m = a.metrics || {};
    const icon = L.divIcon({
      className: "",
      html: `<div class="custom-pin ${a.health}" title="${a.areaName}"></div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9]
    });

    const popupHtml = `
      <div style="font-family:Inter,sans-serif;min-width:210px;">
        <div style="font-weight:800;font-size:0.92rem;margin-bottom:3px;">${a.areaName}</div>
        <div style="font-size:0.72rem;color:#64748b;margin-bottom:8px;">${a.subTitle} • ${a.capacityKw} kWp</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:0.78rem;margin-bottom:8px;">
          <div>☀ PV: <strong>${Number(m.pvKw || 0).toFixed(1)} kW</strong></div>
          <div>⚡ Beban: <strong>${Number(m.loadKw || 0).toFixed(1)} kW</strong></div>
          <div>🔋 SOC: <strong>${Number(m.avgSoc || 0).toFixed(1)}%</strong></div>
          <div>🌤 GHI: <strong>${Math.round(m.irradiance || 0)} W/m²</strong></div>
        </div>
        <button onclick="openAreaDrawer('${a.areaId}')" style="width:100%;padding:5px 8px;border:none;border-radius:6px;background:#0284c7;color:#fff;font-weight:700;font-size:0.74rem;cursor:pointer;">
          Lihat Detail Perangkat →
        </button>
      </div>
    `;

    if (!appState.markers[a.areaId]) {
      const marker = L.marker([a.lat, a.lng], { icon }).addTo(appState.map);
      marker.bindPopup(popupHtml);
      appState.markers[a.areaId] = marker;
    } else {
      appState.markers[a.areaId].setIcon(icon);
      appState.markers[a.areaId].setPopupContent(popupHtml);
    }
  });
}

// ---------------- CHART.JS GRAPHS ----------------
function getChartColors() {
  const isLight = document.documentElement.getAttribute("data-theme") === "light";
  return {
    text: isLight ? "#475569" : "#94a3b8",
    grid: isLight ? "rgba(15, 23, 42, 0.08)" : "rgba(148, 163, 184, 0.12)"
  };
}

function initCharts() {
  if (typeof Chart === "undefined") return;
  const col = getChartColors();

  const ctxTrend = document.getElementById("fleetTrendChart")?.getContext("2d");
  if (ctxTrend) {
    appState.trendChart = new Chart(ctxTrend, {
      type: "line",
      data: {
        labels: [],
        datasets: [
          {
            label: "Total PV (kW)",
            data: [],
            borderColor: "#F3BD44",
            backgroundColor: "rgba(243, 189, 68, 0.14)",
            borderWidth: 2,
            fill: true,
            tension: 0.3,
            pointRadius: 2,
            yAxisID: "y"
          },
          {
            label: "Total Beban Warga (kW)",
            data: [],
            borderColor: "#6FD5C3",
            backgroundColor: "rgba(111, 213, 195, 0.12)",
            borderWidth: 2,
            fill: true,
            tension: 0.3,
            pointRadius: 2,
            yAxisID: "y"
          },
          {
            label: "Radiasi Rata-rata (W/m²)",
            data: [],
            borderColor: "#5B9BD5",
            borderDash: [5, 4],
            borderWidth: 1.8,
            fill: false,
            tension: 0.3,
            pointRadius: 0,
            yAxisID: "y1"
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { labels: { color: col.text, font: { size: 11, weight: "600" } } },
          tooltip: {
            callbacks: {
              title(items) {
                if (!items.length) return "";
                const idx = items[0].dataIndex;
                return (appState.trendFullTs && appState.trendFullTs[idx]) || items[0].label || "";
              }
            }
          }
        },
        scales: {
          x: { ticks: { color: col.text, maxTicksLimit: 10 }, grid: { color: col.grid } },
          y: {
            position: "left",
            beginAtZero: true,
            title: { display: true, text: "Daya (kW)", color: col.text, font: { size: 11 } },
            ticks: { color: col.text },
            grid: { color: col.grid }
          },
          y1: {
            position: "right",
            beginAtZero: true,
            suggestedMax: 1000,
            title: { display: true, text: "GHI (W/m²)", color: col.text, font: { size: 11 } },
            ticks: { color: col.text },
            grid: { drawOnChartArea: false }
          }
        }
      }
    });
  }

  const ctxComp = document.getElementById("areaCompareChart")?.getContext("2d");
  if (ctxComp) {
    appState.compareChart = new Chart(ctxComp, {
      type: "bar",
      data: {
        labels: [],
        datasets: [
          {
            label: "Solar PV (kW)",
            data: [],
            backgroundColor: "rgba(243, 189, 68, 0.8)",
            borderRadius: 5
          },
          {
            label: "Beban Warga (kW)",
            data: [],
            backgroundColor: "rgba(111, 213, 195, 0.85)",
            borderRadius: 5
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: col.text, font: { size: 11, weight: "600" } } }
        },
        scales: {
          x: { ticks: { color: col.text, font: { size: 10 } }, grid: { display: false } },
          y: {
            beginAtZero: true,
            title: { display: true, text: "Daya (kW)", color: col.text, font: { size: 11 } },
            ticks: { color: col.text },
            grid: { color: col.grid }
          }
        }
      }
    });
  }

  initKpiPieCharts();
}

function getPieBorderColor() {
  return document.documentElement.getAttribute("data-theme") === "light" ? "#FFFFFF" : "#13263E";
}

function createKpiDoughnut(canvasId, unit, clickableAreaSlices = true) {
  const el = document.getElementById(canvasId);
  if (!el || typeof Chart === "undefined") return null;
  const chart = new Chart(el.getContext("2d"), {
    type: "doughnut",
    data: {
      labels: ["Menunggu data"],
      datasets: [{
        data: [1],
        backgroundColor: ["rgba(148, 163, 184, 0.22)"],
        borderColor: getPieBorderColor(),
        borderWidth: 1.5,
        hoverOffset: 3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "62%",
      animation: { duration: 250 },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label(ctx) {
              if (ctx.chart.$emptyData) {
                return `Belum ada data aktif (0 ${unit})`;
              }
              const val = Number(ctx.raw || 0);
              const total = ctx.dataset.data.reduce((a, b) => a + Number(b || 0), 0);
              const pct = total > 0 ? (val / total) * 100 : 0;
              const formatted = unit === "Area" ? `${Math.round(val)}` : val.toFixed(1);
              return ` ${ctx.label}: ${formatted} ${unit} (${pct.toFixed(0)}%)`;
            }
          }
        }
      },
      onClick(_evt, elements) {
        if (!clickableAreaSlices || !elements.length || chart.$emptyData) return;
        const idx = elements[0].index;
        const areaId = chart.$areaIds && chart.$areaIds[idx];
        if (areaId) openAreaDrawer(areaId);
      }
    }
  });
  chart.$emptyData = true;
  chart.$areaIds = [];
  return chart;
}

function initKpiPieCharts() {
  appState.kpiPieCharts = {
    pv: createKpiDoughnut("kpiPiePv", "kW", true),
    load: createKpiDoughnut("kpiPieLoad", "kW", true),
    bess: createKpiDoughnut("kpiPieBess", "%", true),
    energy: createKpiDoughnut("kpiPieEnergy", "kWh", true),
    health: createKpiDoughnut("kpiPieHealth", "Area", false)
  };
}

function applyDoughnutData(chart, labels, values, colors, areaIds) {
  if (!chart) return;
  const total = values.reduce((a, b) => a + Number(b || 0), 0);
  const borderCol = getPieBorderColor();
  if (total <= 0) {
    chart.$emptyData = true;
    chart.$areaIds = [];
    chart.data.labels = ["Tidak ada data aktif"];
    chart.data.datasets[0].data = [1];
    chart.data.datasets[0].backgroundColor = ["rgba(148, 163, 184, 0.22)"];
    chart.data.datasets[0].borderColor = borderCol;
  } else {
    chart.$emptyData = false;
    chart.$areaIds = areaIds || [];
    chart.data.labels = labels;
    chart.data.datasets[0].data = values;
    chart.data.datasets[0].backgroundColor = colors;
    chart.data.datasets[0].borderColor = borderCol;
  }
  chart.update("none");
}

function updateKpiPieCharts(areas, clusters) {
  const pies = appState.kpiPieCharts || {};
  const list = areas || [];
  const labels = list.map((a) => a.areaName.replace("Desa ", ""));
  const colors = list.map((a) => AREA_PIE_COLORS[a.areaId] || "#6FD5C3");
  const ids = list.map((a) => a.areaId);

  applyDoughnutData(pies.pv, labels, list.map((a) => Math.max(0, Number(a.metrics?.pvKw || 0))), colors, ids);
  applyDoughnutData(pies.load, labels, list.map((a) => Math.max(0, Number(a.metrics?.loadKw || 0))), colors, ids);
  applyDoughnutData(pies.bess, labels, list.map((a) => (a.online ? Math.max(0, Number(a.metrics?.avgSoc || 0)) : 0)), colors, ids);
  applyDoughnutData(pies.energy, labels, list.map((a) => Math.max(0, Number(a.metrics?.todayPvKwh || 0))), colors, ids);

  let w3Online = 0;
  let w5Online = 0;
  if (clusters && clusters.length >= 2) {
    w3Online = Number((clusters.find((c) => c.id === "W3") || {}).online || 0);
    w5Online = Number((clusters.find((c) => c.id === "W5") || {}).online || 0);
  } else {
    w3Online = list.filter((a) => a.cluster === "W3" && a.online).length;
    w5Online = list.filter((a) => a.cluster === "W5" && a.online).length;
  }
  const totalAreas = list.length || 7;
  const offlineCount = Math.max(0, totalAreas - w3Online - w5Online);
  applyDoughnutData(
    pies.health,
    ["W3 Online", "W5 Online", "Offline"],
    [w3Online, w5Online, offlineCount],
    ["#34D399", "#6FD5C3", "rgba(148, 163, 184, 0.28)"],
    []
  );

  const legendEl = document.getElementById("kpiAreaLegend");
  if (legendEl) {
    legendEl.innerHTML = list
      .map((a) => {
        const c = AREA_PIE_COLORS[a.areaId] || "#6FD5C3";
        const nm = a.areaName.replace("Desa ", "");
        const offCls = a.online ? "" : "is-offline";
        return `<span class="kpi-legend-item ${offCls}" onclick="openAreaDrawer('${a.areaId}')" title="Klik untuk detail ${a.areaName}"><span class="kpi-legend-dot" style="background:${c};"></span><span>${nm}</span></span>`;
      })
      .join("");
  }
}

function updateChartsTheme() {
  const col = getChartColors();
  [appState.trendChart, appState.compareChart, appState.areaDetailChart].forEach((ch) => {
    if (!ch) return;
    ch.options.plugins.legend.labels.color = col.text;
    Object.values(ch.options.scales).forEach((sc) => {
      if (sc.ticks) sc.ticks.color = col.text;
      if (sc.title) sc.title.color = col.text;
      if (sc.grid && sc.grid.drawOnChartArea !== false) sc.grid.color = col.grid;
    });
    ch.update("none");
  });
  const borderCol = getPieBorderColor();
  Object.values(appState.kpiPieCharts || {}).forEach((ch) => {
    if (!ch) return;
    ch.data.datasets[0].borderColor = borderCol;
    ch.update("none");
  });
}

function setHistoryHours(hrs) {
  appState.historyHours = hrs;
  ["btnHist1h", "btnHist6h", "btnHist24h", "btnHist168h", "btnHist720h"].forEach((id) => document.getElementById(id)?.classList.remove("active"));
  document.getElementById(`btnHist${hrs}h`)?.classList.add("active");
  fetchFleetHistory();
}

async function fetchFleetHistory() {
  if (!appState.trendChart) return;
  try {
    const res = await fetch(`/api/fleet/history?hours=${appState.historyHours}`);
    if (!res.ok) return;
    const data = await res.json();
    const series = data.series || [];
    appState.trendFullTs = series.map((p) => p.fullTs || p.ts);
    appState.trendChart.data.labels = series.map((p) => p.ts);
    appState.trendChart.data.datasets[0].data = series.map((p) => p.pvKw);
    appState.trendChart.data.datasets[1].data = series.map((p) => p.loadKw);
    appState.trendChart.data.datasets[2].data = series.map((p) => p.irradiance);
    appState.trendChart.update("none");
  } catch (e) {
    // abaikan sementara
  }
}

function updateCompareChart(areas) {
  if (!appState.compareChart || !areas) return;
  appState.compareChart.data.labels = areas.map((a) => a.areaName.replace("Desa ", ""));
  appState.compareChart.data.datasets[0].data = areas.map((a) => Number(a.metrics?.pvKw || 0));
  appState.compareChart.data.datasets[1].data = areas.map((a) => Number(a.metrics?.loadKw || 0));
  appState.compareChart.update("none");
}

// ---------------- FETCH & RENDER FLEET ----------------
async function fetchFleet() {
  try {
    const res = await fetch("/api/fleet");
    if (!res.ok) return;
    const data = await res.json();
    appState.fleet = data;
    renderHeaderMqtt(data.mqtt);
    renderKpis(data.summary, data.clusters, data.mqtt);
    updateKpiPieCharts(data.areas || [], data.clusters || []);
    renderOverviewPanels(data.summary, data.areas || []);
    updateCompareChart(data.areas || []);
    if (appState.map) syncMapMarkers(data.areas || []);
    renderAreaCards();

    if (appState.selectedAreaId) {
      refreshOpenDrawer(appState.selectedAreaId);
    }
  } catch (err) {
    const dot = document.getElementById("mqttDot");
    const txt = document.getElementById("mqttStatusText");
    if (dot) dot.className = "dot offline";
    if (txt) txt.textContent = "Server Pusat Terputus";
  }
}

function renderHeaderMqtt(mqtt) {
  const dot = document.getElementById("mqttDot");
  const txt = document.getElementById("mqttStatusText");
  if (!mqtt) return;
  if (mqtt.connected) {
    dot.className = "dot online";
    const modeLabel = mqtt.mode === "built-in-broker" ? "Built-in Broker :1883" : mqtt.broker;
    txt.textContent = `MQTT Aktif (${modeLabel})`;
  } else {
    dot.className = "dot offline";
    txt.textContent = `MQTT Offline (${mqtt.broker || "-"})`;
  }
}

function renderKpis(s, clusters, mqtt) {
  if (!s) return;
  document.getElementById("kpiTotalPv").textContent = s.totalPvKw.toFixed(1);
  document.getElementById("kpiTotalCap").textContent = `${s.totalCapacityKw.toLocaleString("id-ID")} kWp`;
  document.getElementById("kpiUtilPct").textContent = `${s.utilizationPct.toFixed(1)}%`;
  const pvBar = document.getElementById("kpiPvBar");
  if (pvBar) pvBar.style.width = `${Math.min(100, s.utilizationPct)}%`;

  document.getElementById("kpiTotalLoad").textContent = s.totalLoadKw.toFixed(1);
  document.getElementById("kpiLoadKwh").textContent = `${s.totalTodayLoadKwh.toFixed(1)} kWh`;
  const netKw = s.totalPvKw - s.totalLoadKw;
  const netFlowEl = document.getElementById("kpiNetFlow");
  netFlowEl.textContent = netKw >= 0 ? `Surplus +${netKw.toFixed(1)} kW` : `Beban ${netKw.toFixed(1)} kW`;
  netFlowEl.className = netKw >= 0 ? "text-green" : "text-amber";

  document.getElementById("kpiAvgSoc").textContent = s.avgFleetSoc.toFixed(1);
  const socBar = document.getElementById("kpiSocBar");
  if (socBar) socBar.style.width = `${Math.min(100, s.avgFleetSoc)}%`;
  document.getElementById("kpiBatKw").textContent = `${s.totalBatKw >= 0 ? "+" : ""}${s.totalBatKw.toFixed(1)} kW`;

  document.getElementById("kpiPvKwh").textContent = s.totalTodayPvKwh.toFixed(1);
  const netKwhEl = document.getElementById("kpiNetKwh");
  netKwhEl.textContent = `${s.fleetNetTodayKwh >= 0 ? "+" : ""}${s.fleetNetTodayKwh.toFixed(1)} kWh`;
  netKwhEl.className = s.fleetNetTodayKwh >= 0 ? "text-green" : "text-red";
  document.getElementById("kpiPacketCount").textContent = `${(mqtt?.totalPackets || 0).toLocaleString("id-ID")} pkt`;

  document.getElementById("kpiOnlineAreas").textContent = s.onlineAreas;
  const totalAreasUnit = document.getElementById("kpiTotalAreasUnit");
  if (totalAreasUnit) totalAreasUnit.textContent = `/ ${s.totalAreas || 0} Online`;
  const navBadge = document.getElementById("navOnlineBadge");
  if (navBadge) navBadge.textContent = `${s.onlineAreas}/${s.totalAreas}`;

  const alertEl = document.getElementById("kpiAlertSummaryText");
  if (s.criticalAlerts > 0) {
    alertEl.innerHTML = `Proteksi: <strong class="text-red">${s.criticalAlerts} Fault Kritis</strong>`;
  } else if (s.warningAlerts > 0) {
    alertEl.innerHTML = `Proteksi: <strong class="text-amber">${s.warningAlerts} Peringatan</strong>`;
  } else {
    alertEl.innerHTML = `Proteksi: <strong class="text-green">Normal (0 Alarm)</strong>`;
  }

  if (clusters && clusters.length >= 2) {
    const w3 = clusters.find((c) => c.id === "W3");
    const w5 = clusters.find((c) => c.id === "W5");
    if (w3) document.getElementById("kpiW3Stat").textContent = `W3 Maluku: ${w3.online}/${w3.total} Online`;
    if (w5) document.getElementById("kpiW5Stat").textContent = `W5 NTT: ${w5.online}/${w5.total} Online`;
  }
}

// ---------------- OVERVIEW 7 WILAYAH PANELS ----------------
function getWeatherIcon(cond) {
  if (cond === "Cerah Terik") return "☀";
  if (cond === "Cerah Berawan") return "⛅";
  if (cond === "Berawan / Mendung") return "☁";
  if (cond === "Gelap / Malam") return "🌙";
  return "—";
}

function renderOverviewPanels(s, areas) {
  if (!s) return;

  // 1. Weather Summary
  document.getElementById("ovWeatherOnlinePill").textContent = `${s.weatherOnlineCount || 0}/${s.totalAreas || 0} Sensor Aktif`;
  document.getElementById("ovAvgIrrad").textContent = `${Math.round(s.avgFleetIrradiance || 0)} W/m²`;
  document.getElementById("ovAvgTemp").textContent = `${Number(s.avgFleetTemp || 0).toFixed(1)} °C`;
  document.getElementById("ovAvgHum").textContent = `${Number(s.avgFleetHumidity || 0).toFixed(1)} %`;
  document.getElementById("ovAvgInsol").textContent = `${Number(s.avgFleetInsolation || 0).toFixed(2)} kWh/m²`;

  const wList = document.getElementById("ovWeatherList");
  if (wList) {
    const nowDt = new Date();
    wList.innerHTML = areas
      .map((a) => {
        const m = a.metrics || {};
        const cond = a.online ? m.weatherCondition || "Standby" : "Offline";
        const icon = getWeatherIcon(cond);
        const tzLbl = a.tzLabel || (a.cluster === "W3" ? "WIT" : "WITA");
        const tzIana = a.timezone || (a.cluster === "W3" ? "Asia/Jayapura" : "Asia/Makassar");
        const localHm = formatTzTime(nowDt, tzIana, false);
        const tzCls = tzLbl === "WITA" ? "wita" : "";
        return `
          <div class="ov-row" onclick="openAreaDrawer('${a.areaId}')">
            <div class="ov-row-left">
              <span class="ov-row-icon">${icon}</span>
              <div>
                <div class="ov-row-title">${a.areaName} <span class="tz-pill-inline ${tzCls}">${localHm} ${tzLbl}</span></div>
                <div class="ov-row-sub">Klaster ${a.cluster} • ${cond}</div>
              </div>
            </div>
            <div class="ov-row-metrics">
              <span class="text-amber">${Math.round(m.irradiance || 0)} W/m²</span>
              <span class="text-cyan">${Number(m.ambientTemp || 0).toFixed(1)}°C</span>
              <span>${Number(m.humidity || 0).toFixed(0)}%RH</span>
              <span>${Number(m.windSpeed || 0).toFixed(1)} m/s</span>
            </div>
          </div>
        `;
      })
      .join("");
  }

  // 2. Battery Health Summary
  document.getElementById("ovBatOnlinePill").textContent = `${s.totalBatOnline || 0}/${s.totalBatInstalled || 26} BMS Online`;
  document.getElementById("ovTotalBatCap").textContent = `${Number(s.totalBatteryCapacityKwh || 7966.72).toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kWh`;
  document.getElementById("ovBatAvgSoc").textContent = `${Number(s.avgFleetSoc || 0).toFixed(1)} %`;
  document.getElementById("ovBatAvgSoh").textContent = `${Number(s.avgFleetSoh || 0).toFixed(1)} %`;
  document.getElementById("ovBatTempStat").textContent = `${Number(s.avgFleetBatTemp || 0).toFixed(1)} / ${Number(s.maxFleetBatTemp || 0).toFixed(1)} °C`;

  const bList = document.getElementById("ovBatteryList");
  if (bList) {
    bList.innerHTML = areas
      .map((a) => {
        const m = a.metrics || {};
        const bh = a.online ? m.batHealthStatus || "OFFLINE" : "OFFLINE";
        const badgeCls =
          bh === "SEHAT" ? "online" : bh === "PERHATIAN" ? "warning" : bh === "ALARM" ? "critical" : "offline";
        const soc = Number(m.avgSoc || 0);
        return `
          <div class="ov-row" onclick="openAreaDrawer('${a.areaId}')">
            <div class="ov-row-left">
              <span class="ov-row-icon">🔋</span>
              <div>
                <div class="ov-row-title">${a.areaName}</div>
                <div class="ov-row-sub">${m.batOnline || 0}/${m.batTotal || 4} BMS • ${Number(a.batteryCapacityKwh || 0).toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kWh</div>
              </div>
            </div>
            <div class="ov-row-metrics">
              <div class="ov-bar-mini"><div class="kpi-bar-fill bess" style="width:${Math.min(100, soc)}%;"></div></div>
              <span>SOC <strong>${soc.toFixed(0)}%</strong></span>
              <span>SOH ${Number(m.avgSoh || 0).toFixed(0)}%</span>
              <span>${Number(m.avgBatTemp || 0).toFixed(1)}°C</span>
              <span class="badge-state ${badgeCls}">${bh}</span>
            </div>
          </div>
        `;
      })
      .join("");
  }

  // 3. Performance & Status PLTS Matrix Table
  document.getElementById("ovFleetPr").textContent = `${Number(s.avgFleetPrPct || 0).toFixed(1)}%`;
  document.getElementById("ovFleetYield").textContent = `${Number(s.fleetSpecificYield || 0).toFixed(2)} kWh/kWp`;
  document.getElementById("ovInvTotalStat").textContent = `${s.totalInvOnline || 0}/${s.totalInvInstalled || 26}`;
  document.getElementById("ovContactorStat").textContent = `${s.contactorsOn || 0}/${s.totalAreas || 0}`;

  const tbody = document.getElementById("ovStatusTableBody");
  if (tbody) {
    tbody.innerHTML = areas
      .map((a) => {
        const m = a.metrics || {};
        const stateText =
          a.health === "online"
            ? "ONLINE"
            : a.health === "warning"
            ? "PERINGATAN"
            : a.health === "critical"
            ? "FAULT"
            : "OFFLINE";
        const contHtml = !a.online
          ? `<span style="color:var(--text-dim);">OFFLINE</span>`
          : m.contactorClosed
          ? `<span class="text-green">● ON (Closed)</span>`
          : `<span class="text-amber">○ OFF (Open)</span>`;
        const alarmHtml =
          m.criticalCount > 0
            ? `<span class="text-red">${m.criticalCount} Fault</span>`
            : m.warningCount > 0
            ? `<span class="text-amber">${m.warningCount} Warn</span>`
            : `<span class="text-green">Normal</span>`;
        const tzLbl = a.tzLabel || (a.cluster === "W3" ? "WIT" : "WITA");
        const tzCls = tzLbl === "WITA" ? "wita" : "";
        return `
          <tr onclick="openAreaDrawer('${a.areaId}')">
            <td><strong>${a.areaName}</strong><div style="font-size:0.69rem;color:var(--text-muted);">${a.areaId.toUpperCase()} • Klaster ${a.cluster} <span class="tz-pill-inline ${tzCls}">${tzLbl}</span></div></td>
            <td><span class="badge-state ${a.health}">${stateText}</span></td>
            <td class="mono">${m.invOnline || 0}/${m.invTotal || 4}</td>
            <td class="mono">${m.batOnline || 0}/${m.batTotal || 4} (${Number(m.avgSoc || 0).toFixed(0)}%)</td>
            <td>${contHtml}</td>
            <td class="mono text-amber">${Number(m.pvKw || 0).toFixed(1)} / ${a.capacityKw} kW</td>
            <td class="mono text-cyan">${Number(m.loadKw || 0).toFixed(1)} kW</td>
            <td class="mono">${Number(m.todayPvKwh || 0).toFixed(1)} kWh</td>
            <td class="mono">${Number(m.performanceRatioPct || 0).toFixed(1)}% • ${Number(m.specificYield || 0).toFixed(2)}</td>
            <td>${alarmHtml}</td>
          </tr>
        `;
      })
      .join("");
  }
}

// ---------------- FILTER & AREA CARDS (PAGE 2) ----------------
function setClusterFilter(cluster, btn) {
  appState.clusterFilter = cluster;
  document.querySelectorAll(".cluster-tabs .btn-chip").forEach((b) => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
  renderAreaCards();
}

function renderAreaCards() {
  const grid = document.getElementById("areasGrid");
  if (!grid || !appState.fleet) return;

  const statusFilter = document.getElementById("statusFilter")?.value || "ALL";
  const q = (document.getElementById("searchAreaInput")?.value || "").trim().toLowerCase();

  const filtered = (appState.fleet.areas || []).filter((a) => {
    if (appState.clusterFilter !== "ALL" && a.cluster !== appState.clusterFilter) return false;
    if (statusFilter === "ONLINE" && !a.online) return false;
    if (statusFilter === "OFFLINE" && a.online) return false;
    if (statusFilter === "ALERT" && a.health !== "warning" && a.health !== "critical") return false;
    if (q && !a.areaName.toLowerCase().includes(q) && !a.areaId.toLowerCase().includes(q)) return false;
    return true;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:28px;color:var(--text-muted);">Tidak ada area yang sesuai dengan filter.</div>`;
    return;
  }

  grid.innerHTML = filtered
    .map((a) => {
      const m = a.metrics || {};
      const stateText =
        a.health === "online"
          ? "ONLINE"
          : a.health === "warning"
          ? "PERINGATAN"
          : a.health === "critical"
          ? "FAULT KRITIS"
          : "OFFLINE";

      const contactorBadge = m.contactorClosed
        ? `<span class="text-green">● Kontaktor ON</span>`
        : `<span class="text-amber">○ ${m.contactorStatus || "OFF"}</span>`;

      const lastSeen = a.online
        ? `Update ${a.ageSeconds}d lalu`
        : a.lastUpdated
        ? `Terakhir: ${a.lastUpdated}`
        : "Belum ada data uplink";

      const tzLbl = a.tzLabel || (a.cluster === "W3" ? "WIT" : "WITA");
      const tzIana = a.timezone || (a.cluster === "W3" ? "Asia/Jayapura" : "Asia/Makassar");
      const localHm = formatTzTime(new Date(), tzIana, false);
      const tzCls = tzLbl === "WITA" ? "wita" : "";

      return `
        <article class="area-card health-${a.health}" onclick="openAreaDrawer('${a.areaId}')">
          <div class="area-card-top">
            <div>
              <div class="area-name">${a.areaName}</div>
              <div class="area-meta">${a.areaId.toUpperCase()} • Klaster ${a.cluster} • ${a.capacityKw} kWp <span class="tz-pill-inline ${tzCls}">${localHm} ${tzLbl}</span></div>
            </div>
            <span class="badge-state ${a.health}">${stateText}</span>
          </div>

          <div class="area-metrics-grid">
            <div class="metric-box">
              <div class="metric-box-label">☀ DAYA SOLAR PV</div>
              <div class="metric-box-val text-amber">${Number(m.pvKw || 0).toFixed(1)} kW</div>
            </div>
            <div class="metric-box">
              <div class="metric-box-label">⚡ BEBAN WARGA</div>
              <div class="metric-box-val text-cyan">${Number(m.loadKw || 0).toFixed(1)} kW</div>
            </div>
            <div class="metric-box">
              <div class="metric-box-label">📈 ENERGI PV HARI INI</div>
              <div class="metric-box-val">${Number(m.todayPvKwh || 0).toFixed(1)} kWh</div>
            </div>
            <div class="metric-box">
              <div class="metric-box-label">🌤 RADIASI / SUHU</div>
              <div class="metric-box-val">${Math.round(m.irradiance || 0)} W/m² • ${Number(m.ambientTemp || 0).toFixed(1)}°C</div>
            </div>
          </div>

          <div class="area-soc-row">
            <div class="area-soc-head">
              <span>🔋 Baterai BESS (${m.batOnline || 0}/${m.batTotal || 4} Unit)</span>
              <strong>${Number(m.avgSoc || 0).toFixed(1)}% (${m.batKw >= 0 ? "+" : ""}${Number(m.batKw || 0).toFixed(1)} kW)</strong>
            </div>
            <div class="kpi-bar-track">
              <div class="kpi-bar-fill bess" style="width:${Math.min(100, Number(m.avgSoc || 0))}%;"></div>
            </div>
          </div>

          <div class="area-card-foot">
            <span>${contactorBadge} • Inv ${m.invOnline || 0}/${m.invTotal || 4}</span>
            <span>${lastSeen}</span>
          </div>
        </article>
      `;
    })
    .join("");
}

// ---------------- AREA DETAIL DRAWER ----------------
async function openAreaDrawer(areaId) {
  appState.selectedAreaId = areaId;
  appState.lastDrawerHistFetch = 0;
  document.getElementById("drawerBackdrop").classList.add("open");
  document.getElementById("areaDrawer").classList.add("open");
  syncDrawerToolbarActive();
  await Promise.all([refreshOpenDrawer(areaId), fetchDrawerHistory(areaId, true)]);
}

function closeAreaDrawer() {
  appState.selectedAreaId = null;
  document.getElementById("drawerBackdrop").classList.remove("open");
  document.getElementById("areaDrawer").classList.remove("open");
}

function syncDrawerToolbarActive() {
  ["btnDrHist1h", "btnDrHist6h", "btnDrHist24h", "btnDrHist168h", "btnDrHist720h"].forEach((id) => {
    document.getElementById(id)?.classList.remove("active");
  });
  document.getElementById(`btnDrHist${appState.drawerHours}h`)?.classList.add("active");
  document.getElementById("btnDrModePower")?.classList.toggle("active", appState.drawerChartMode === "power");
  document.getElementById("btnDrModeBattery")?.classList.toggle("active", appState.drawerChartMode === "battery");
}

function setDrawerHistoryHours(hrs) {
  appState.drawerHours = hrs;
  syncDrawerToolbarActive();
  if (appState.selectedAreaId) {
    fetchDrawerHistory(appState.selectedAreaId, true);
  }
}

function setDrawerChartMode(mode) {
  appState.drawerChartMode = mode;
  syncDrawerToolbarActive();
  initOrUpdateDrawerChart(appState.drawerSeries || [], appState.drawerStats, appState.drawerMeta);
}

async function fetchDrawerHistory(areaId, force = false) {
  if (!areaId) return;
  const now = Date.now();
  if (!force && now - (appState.lastDrawerHistFetch || 0) < 30000) return;
  appState.lastDrawerHistFetch = now;
  const metaEl = document.getElementById("drChartMeta");
  if (metaEl && force) metaEl.textContent = "Memuat riwayat area...";
  try {
    const res = await fetch(`/api/fleet/history?areaId=${encodeURIComponent(areaId)}&hours=${appState.drawerHours}`);
    if (!res.ok) return;
    const data = await res.json();
    if (appState.selectedAreaId !== areaId) return;
    appState.drawerSeries = data.series || [];
    appState.drawerStats = data.stats || null;
    appState.drawerMeta = {
      bucketMinutes: data.bucketMinutes || 1,
      retentionDays: data.retentionDays || 30,
      hours: data.hours || appState.drawerHours
    };
    initOrUpdateDrawerChart(appState.drawerSeries, appState.drawerStats, appState.drawerMeta);
  } catch (e) {
    if (metaEl) metaEl.textContent = "Gagal memuat riwayat grafik.";
  }
}

function initOrUpdateDrawerChart(series, stats, metaInfo) {
  const canvas = document.getElementById("areaDetailChart");
  const emptyEl = document.getElementById("drawerChartEmpty");
  const metaEl = document.getElementById("drChartMeta");

  const s = stats || {};
  const setTxt = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  setTxt("drStatPeakPv", `${Number(s.peakPvKw || 0).toFixed(1)} kW`);
  setTxt("drStatPeakLoad", `${Number(s.peakLoadKw || 0).toFixed(1)} kW`);
  setTxt("drStatPeakGhi", `${Math.round(Number(s.peakIrradiance || 0))} W/m²`);
  if (Number(s.maxSoc || 0) > 0) {
    setTxt("drStatSocRange", `${Number(s.minSoc || 0).toFixed(0)}–${Number(s.maxSoc || 0).toFixed(0)}%`);
  } else {
    setTxt("drStatSocRange", "-");
  }

  if (emptyEl) emptyEl.classList.toggle("show", !series || series.length === 0);

  if (metaEl) {
    if (series && series.length > 0) {
      const first = s.firstTs || series[0].fullTs || "";
      const last = s.lastTs || series[series.length - 1].fullTs || "";
      const bMin = (metaInfo && metaInfo.bucketMinutes) ? metaInfo.bucketMinutes : 1;
      const bLbl = bMin >= 60 ? `${bMin / 60} jam` : `${bMin} mnt`;
      metaEl.textContent = `${series.length} titik (interval ${bLbl}) • ${first} s/d ${last}`;
    } else {
      metaEl.textContent = "0 titik data pada rentang ini.";
    }
  }

  if (!canvas || typeof Chart === "undefined") return;
  const col = getChartColors();
  const labels = (series || []).map((p) => p.ts);
  const fullTsList = (series || []).map((p) => p.fullTs || p.ts);
  const isBat = appState.drawerChartMode === "battery";

  const datasets = isBat
    ? [
        {
          label: "SOC Baterai (%)",
          data: (series || []).map((p) => p.avgSoc),
          borderColor: "#10b981",
          backgroundColor: "rgba(16, 185, 129, 0.14)",
          borderWidth: 2,
          fill: true,
          tension: 0.28,
          pointRadius: series.length <= 45 ? 2.5 : 0,
          yAxisID: "y"
        },
        {
          label: "Daya Baterai (kW)",
          data: (series || []).map((p) => p.batKw),
          borderColor: "#a78bfa",
          backgroundColor: "rgba(167, 139, 250, 0.10)",
          borderWidth: 1.9,
          fill: false,
          tension: 0.28,
          pointRadius: series.length <= 45 ? 2 : 0,
          yAxisID: "y1"
        }
      ]
    : [
        {
          label: "Solar PV (kW)",
          data: (series || []).map((p) => p.pvKw),
          borderColor: "#F3BD44",
          backgroundColor: "rgba(243, 189, 68, 0.14)",
          borderWidth: 2,
          fill: true,
          tension: 0.28,
          pointRadius: series.length <= 45 ? 2.2 : 0,
          yAxisID: "y"
        },
        {
          label: "Beban Warga (kW)",
          data: (series || []).map((p) => p.loadKw),
          borderColor: "#6FD5C3",
          backgroundColor: "rgba(111, 213, 195, 0.12)",
          borderWidth: 2,
          fill: true,
          tension: 0.28,
          pointRadius: series.length <= 45 ? 2.2 : 0,
          yAxisID: "y"
        },
        {
          label: "Radiasi GHI (W/m²)",
          data: (series || []).map((p) => p.irradiance),
          borderColor: "#60a5fa",
          borderDash: [5, 4],
          borderWidth: 1.7,
          fill: false,
          tension: 0.28,
          pointRadius: 0,
          yAxisID: "y1"
        }
      ];

  const scales = isBat
    ? {
        x: { ticks: { color: col.text, maxTicksLimit: 7, font: { size: 10 } }, grid: { color: col.grid } },
        y: {
          position: "left",
          min: 0,
          max: 100,
          title: { display: true, text: "SOC (%)", color: col.text, font: { size: 10 } },
          ticks: { color: col.text, font: { size: 10 } },
          grid: { color: col.grid }
        },
        y1: {
          position: "right",
          title: { display: true, text: "Daya (+Dis / -Chg kW)", color: col.text, font: { size: 10 } },
          ticks: { color: col.text, font: { size: 10 } },
          grid: { drawOnChartArea: false }
        }
      }
    : {
        x: { ticks: { color: col.text, maxTicksLimit: 7, font: { size: 10 } }, grid: { color: col.grid } },
        y: {
          position: "left",
          beginAtZero: true,
          title: { display: true, text: "Daya (kW)", color: col.text, font: { size: 10 } },
          ticks: { color: col.text, font: { size: 10 } },
          grid: { color: col.grid }
        },
        y1: {
          position: "right",
          beginAtZero: true,
          suggestedMax: 1000,
          title: { display: true, text: "GHI (W/m²)", color: col.text, font: { size: 10 } },
          ticks: { color: col.text, font: { size: 10 } },
          grid: { drawOnChartArea: false }
        }
      };

  if (appState.areaDetailChart) {
    appState.areaDetailChart.data.labels = labels;
    appState.areaDetailChart.data.datasets = datasets;
    appState.areaDetailChart.options.scales = scales;
    appState.areaDetailChart.$fullTs = fullTsList;
    appState.areaDetailChart.update("none");
    return;
  }

  const ch = new Chart(canvas.getContext("2d"), {
    type: "line",
    data: { labels, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 150 },
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { labels: { color: col.text, font: { size: 10, weight: "600" }, boxWidth: 12 } },
        tooltip: {
          callbacks: {
            title(items) {
              if (!items.length) return "";
              const idx = items[0].dataIndex;
              return (ch.$fullTs && ch.$fullTs[idx]) || items[0].label || "";
            }
          }
        }
      },
      scales
    }
  });
  ch.$fullTs = fullTsList;
  appState.areaDetailChart = ch;
}

function downloadDrawerAreaCsv() {
  const aid = appState.selectedAreaId;
  if (!aid) return;
  const now = new Date();
  const from = new Date(now.getTime() - appState.drawerHours * 3600 * 1000);
  const fmtDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const fmtTime = (d) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  const params = new URLSearchParams({
    scope: aid,
    mode: "raw",
    dateFrom: fmtDate(from),
    timeFrom: fmtTime(from),
    dateTo: fmtDate(now),
    timeTo: fmtTime(now)
  });
  const a = document.createElement("a");
  a.href = `/api/export/csv?${params.toString()}`;
  a.download = "";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

async function refreshOpenDrawer(areaId) {
  fetchDrawerHistory(areaId, false);
  try {
    const res = await fetch(`/api/area/${areaId}`);
    if (!res.ok) return;
    const d = await res.json();
    const meta = d.meta || {};
    const m = d.metrics || {};
    const p = d.payload || {};

    const tzLbl = meta.tzLabel || (meta.cluster === "W3" ? "WIT" : "WITA");
    const tzIana = meta.timezone || (meta.cluster === "W3" ? "Asia/Jayapura" : "Asia/Makassar");
    const localTimeStr = formatTzTime(new Date(), tzIana, true);
    document.getElementById("drawerAreaId").textContent = (meta.areaId || "").toUpperCase();
    document.getElementById("drawerCluster").textContent = `KLASTER ${meta.cluster || "-"} • ${tzLbl}`;
    document.getElementById("drawerAreaName").textContent = meta.areaName || "-";
    document.getElementById("drawerLocation").textContent = `${meta.location || "-"} • ${meta.capacityKw || 0} kWp • Waktu Lokal: ${localTimeStr} ${tzLbl}`;

    const badge = document.getElementById("drawerOnlineBadge");
    badge.textContent = d.online ? "ONLINE" : "OFFLINE";
    badge.className = `badge-state ${d.online ? "online" : "offline"}`;

    const inverters = p.inverters || [];
    const batteries = p.batteries || [];
    const pm = p.pm2230 || {};
    const plc = p.plc || {};
    const weather = p.weather || {};
    const alerts = p.alerts || [];

    const invRows =
      inverters.length > 0
        ? inverters
            .map(
              (inv) => `
          <tr>
            <td>${inv.name || "INV"}</td>
            <td class="mono">${Number(inv.powerKw || 0).toFixed(1)} kW</td>
            <td class="mono">${Number(inv.todayKwh || 0).toFixed(1)} kWh</td>
            <td><span class="${inv.connected ? "text-green" : "text-red"}">${inv.connected ? "Online" : "Offline"}</span></td>
          </tr>`
            )
            .join("")
        : `<tr><td colspan="4" style="color:var(--text-muted);">Belum ada data inverter.</td></tr>`;

    const batRows =
      batteries.length > 0
        ? batteries
            .map(
              (b) => `
          <tr>
            <td>${b.name || b.code || "BESS"}</td>
            <td class="mono">${Number(b.soc || 0).toFixed(1)}%</td>
            <td class="mono">${Number(b.volt || 0).toFixed(1)} V</td>
            <td class="mono">${Number(b.temp || 0).toFixed(1)} °C</td>
          </tr>`
            )
            .join("")
        : `<tr><td colspan="4" style="color:var(--text-muted);">Belum ada data baterai.</td></tr>`;

    const alertHtml =
      alerts.length > 0
        ? alerts
            .map(
              (al) =>
                `<div style="padding:6px 8px;border-radius:6px;background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.3);font-size:0.75rem;margin-bottom:6px;">
                  <strong>${al.code || "ALARM"}</strong> — ${al.title || al.message || "-"}
                </div>`
            )
            .join("")
        : `<div class="text-green" style="font-size:0.78rem;">✓ Tidak ada alarm aktif di lokasi ini.</div>`;

    const detailsEl = document.getElementById("drawerDetailsContainer");
    if (detailsEl) detailsEl.innerHTML = `
      <div class="drawer-section">
        <h3>Ringkasan Telemetri Live</h3>
        <div class="detail-kv-grid">
          <div class="detail-kv"><span>Total Daya Solar PV</span><strong class="text-amber">${Number(m.pvKw || 0).toFixed(2)} kW</strong></div>
          <div class="detail-kv"><span>Beban Warga (PM2230)</span><strong class="text-cyan">${Number(m.loadKw || 0).toFixed(2)} kW</strong></div>
          <div class="detail-kv"><span>Energi PV Hari Ini</span><strong>${Number(m.todayPvKwh || 0).toFixed(1)} kWh</strong></div>
          <div class="detail-kv"><span>Beban Hari Ini</span><strong>${Number(m.todayLoadKwh || 0).toFixed(1)} kWh</strong></div>
          <div class="detail-kv"><span>Rata-rata SOC / SOH</span><strong class="text-green">${Number(m.avgSoc || 0).toFixed(1)}% / ${Number(m.avgSoh || 0).toFixed(0)}%</strong></div>
          <div class="detail-kv"><span>Kontaktor Beban PLC Q0.0</span><strong>${plc.contactorClosed ? "ON (Closed)" : plc.status || "OFF"}</strong></div>
        </div>
      </div>

      <div class="drawer-section">
        <h3>Stasiun Cuaca & Pyranometer</h3>
        <div class="detail-kv-grid">
          <div class="detail-kv"><span>Radiasi Matahari (GHI)</span><strong>${Math.round(weather.irradiance || 0)} W/m²</strong></div>
          <div class="detail-kv"><span>Insolasi Harian (PSH)</span><strong>${Number(m.dailyInsolationKwhM2 || 0).toFixed(2)} kWh/m²</strong></div>
          <div class="detail-kv"><span>Suhu Ambien Area</span><strong>${Number(weather.temp || 0).toFixed(1)} °C</strong></div>
          <div class="detail-kv"><span>Kelembaban & Angin</span><strong>${Number(weather.humidity || 0).toFixed(0)} %RH • ${Number(weather.windSpeed || 0).toFixed(1)} m/s</strong></div>
        </div>
      </div>

      <div class="drawer-section">
        <h3>Inverter Deye (${inverters.length} Unit)</h3>
        <table class="mini-table">
          <thead><tr><th>Unit</th><th>Daya</th><th>Hari Ini</th><th>Status</th></tr></thead>
          <tbody>${invRows}</tbody>
        </table>
      </div>

      <div class="drawer-section">
        <h3>Baterai BESS (${batteries.length} Unit)</h3>
        <table class="mini-table">
          <thead><tr><th>Unit</th><th>SOC</th><th>Tegangan</th><th>Suhu</th></tr></thead>
          <tbody>${batRows}</tbody>
        </table>
      </div>

      <div class="drawer-section">
        <h3>LVMDP (Power Meter PM2230)</h3>
        <div class="detail-kv-grid">
          <div class="detail-kv"><span>Daya Aktif / Semu</span><strong>${Number(pm.activePowerKw || 0).toFixed(2)} kW / ${Number(pm.apparentPowerKva || 0).toFixed(2)} kVA</strong></div>
          <div class="detail-kv"><span>Faktor Daya / Frekuensi</span><strong>PF ${Number(pm.pf || 0).toFixed(3)} • ${Number(pm.freqHz || 0).toFixed(2)} Hz</strong></div>
        </div>
      </div>

      <div class="drawer-section">
        <h3>Alarm & Proteksi Aktif</h3>
        ${alertHtml}
      </div>

      <div style="font-size:0.72rem;color:var(--text-dim);text-align:center;">
        Topik MQTT: <code>${meta.topicTelemetry || "-"}</code> • Koordinat: ${meta.lat}, ${meta.lng}
      </div>
    `;
  } catch (e) {
    console.error("Drawer error:", e);
  }
}

// ---------------- EXPORT ANALITIK (CSV / EXCEL) ----------------
function toLocalYmd(d) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function toLocalHm(d) {
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function setExportPreset(preset) {
  ["expPresetToday", "expPreset24h", "expPreset7d", "expPreset30d", "expPresetAll"].forEach((id) => {
    document.getElementById(id)?.classList.remove("active");
  });
  const now = new Date();
  const elFromD = document.getElementById("exportDateFrom");
  const elFromT = document.getElementById("exportTimeFrom");
  const elToD = document.getElementById("exportDateTo");
  const elToT = document.getElementById("exportTimeTo");
  if (!elFromD || !elToD) return;

  if (preset === "today") {
    document.getElementById("expPresetToday")?.classList.add("active");
    elFromD.value = toLocalYmd(now);
    elFromT.value = "00:00";
    elToD.value = toLocalYmd(now);
    elToT.value = "23:59";
  } else if (preset === "24h") {
    document.getElementById("expPreset24h")?.classList.add("active");
    const past = new Date(now.getTime() - 24 * 3600 * 1000);
    elFromD.value = toLocalYmd(past);
    elFromT.value = toLocalHm(past);
    elToD.value = toLocalYmd(now);
    elToT.value = toLocalHm(now);
  } else if (preset === "7d") {
    document.getElementById("expPreset7d")?.classList.add("active");
    const past = new Date(now.getTime() - 7 * 24 * 3600 * 1000);
    elFromD.value = toLocalYmd(past);
    elFromT.value = "00:00";
    elToD.value = toLocalYmd(now);
    elToT.value = "23:59";
  } else if (preset === "30d") {
    document.getElementById("expPreset30d")?.classList.add("active");
    const past = new Date(now.getTime() - 30 * 24 * 3600 * 1000);
    elFromD.value = toLocalYmd(past);
    elFromT.value = "00:00";
    elToD.value = toLocalYmd(now);
    elToT.value = "23:59";
  } else {
    document.getElementById("expPresetAll")?.classList.add("active");
    elFromD.value = "";
    elFromT.value = "00:00";
    elToD.value = "";
    elToT.value = "23:59";
  }
  onExportFilterChanged();
}

function onExportFilterChanged() {
  appState.exportPage = 1;
  refreshExportStats();
  if (appState.activePage === "export") {
    loadExportPreview(1);
  }
}

function buildExportQuery(extra = {}) {
  const scope = document.getElementById("exportScope")?.value || "ALL";
  const mode = document.getElementById("exportMode")?.value || "raw";
  const dateFrom = document.getElementById("exportDateFrom")?.value || "";
  const timeFrom = document.getElementById("exportTimeFrom")?.value || "00:00";
  const dateTo = document.getElementById("exportDateTo")?.value || "";
  const timeTo = document.getElementById("exportTimeTo")?.value || "23:59";
  const params = new URLSearchParams({ scope, mode, dateFrom, timeFrom, dateTo, timeTo, ...extra });
  return params.toString();
}

async function refreshExportStats() {
  const badge = document.getElementById("exportStatsBadge");
  if (!badge) return;
  try {
    const res = await fetch(`/api/export/stats?${buildExportQuery()}`);
    if (!res.ok) return;
    const d = await res.json();
    if (d.count > 0) {
      badge.innerHTML = `<strong class="text-green">${d.count.toLocaleString("id-ID")} baris</strong> data siap diunduh`;
    } else {
      badge.innerHTML = `<strong class="text-amber">0 baris</strong> pada rentang ini`;
    }
  } catch (e) {
    badge.textContent = "Gagal cek jumlah data";
  }
}

async function loadExportPreview(page = 1) {
  const thead = document.getElementById("exportPreviewTableHead");
  const tbody = document.getElementById("exportPreviewTableBody");
  const info = document.getElementById("exportPaginationInfo");
  const btnPrev = document.getElementById("btnExportPrev");
  const btnNext = document.getElementById("btnExportNext");
  const pageSize = document.getElementById("exportPageSize")?.value || "25";
  if (!thead || !tbody) return;

  try {
    const res = await fetch(`/api/export/preview?${buildExportQuery({ page: String(page), pageSize })}`);
    if (!res.ok) return;
    const d = await res.json();
    appState.exportPage = d.page || 1;
    appState.exportTotalPages = d.totalPages || 1;

    const cols = d.columns || [];
    thead.innerHTML = `<tr>${cols.map((c) => `<th>${c}</th>`).join("")}</tr>`;

    const rows = d.rows || [];
    if (rows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="${Math.max(1, cols.length)}" style="text-align:center;padding:28px;color:var(--text-muted);">Belum ada data log pada rentang tanggal & wilayah ini.</td></tr>`;
    } else {
      tbody.innerHTML = rows
        .map((row) => {
          const cells = row
            .map((val, idx) => {
              const cls = idx === 0 || typeof val === "number" ? "mono" : "";
              return `<td class="${cls}">${val}</td>`;
            })
            .join("");
          return `<tr>${cells}</tr>`;
        })
        .join("");
    }

    if (info) {
      info.textContent = `Halaman ${appState.exportPage} dari ${appState.exportTotalPages} • Total ${(d.total || 0).toLocaleString("id-ID")} baris`;
    }
    if (btnPrev) btnPrev.disabled = appState.exportPage <= 1;
    if (btnNext) btnNext.disabled = appState.exportPage >= appState.exportTotalPages;
  } catch (e) {
    tbody.innerHTML = `<tr><td style="text-align:center;padding:24px;color:var(--accent-red);">Gagal memuat pratinjau data.</td></tr>`;
  }
}

function changeExportPage(delta) {
  const next = appState.exportPage + delta;
  if (next < 1 || next > appState.exportTotalPages) return;
  loadExportPreview(next);
}

function downloadAnalyticsCsv() {
  const url = `/api/export/csv?${buildExportQuery()}`;
  const a = document.createElement("a");
  a.href = url;
  a.download = "";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// ---------------- INIT ----------------
window.addEventListener("DOMContentLoaded", () => {
  initCharts();
  setExportPreset("today");
  fetchFleet();
  fetchFleetHistory();
  setInterval(fetchFleet, 3000);
  setInterval(fetchFleetHistory, 10000);
});
