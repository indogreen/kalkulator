/**
 * PT. Indogreen Technology And Management
 * Solar Energy Calculator - Unified PLTS Hybrid Off-Grid Sizing Engine
 *
 * Compliant with:
 * - Hybrid Off-Grid Sizing Formula (Sun Hour 3–4.5 jam/hari, PR 100%, Panel 550–720 Wp)
 * - Standard Hybrid Off-Grid Inverter sizing table (3 kW - 100 kW+)
 * - LiFePO4 Battery Bank sizing (DoD 85%, Efficiency 95%, Modular 5.12 kWh)
 * - PLN Tariff Table Triwulan IV 2026 (Residential R-1..R-3 & Bisnis B-1..B-3)
 * - Pricing/Cost module intentionally deferred to next phase (pricing: null)
 */

import {
  HYBRID_TECH_CONFIG,
  HYBRID_SUN_HOUR_OPTIONS,
  getHybridTariffOption,
  getHybridSolarPanel,
  getBatteryConfigurationOptions
} from './constants.js';

/**
 * Memilih ukuran kapasitas inverter standar terdekat ke atas
 * @param {number} minInverterReq - Kebutuhan minimum inverter dalam kW
 * @returns {number} Kapasitas inverter standar dalam kW
 */
function resolveStandardInverterKw(minInverterReq) {
  if (minInverterReq <= 0) return 0;
  const matched = HYBRID_TECH_CONFIG.STANDARD_INVERTER_KW.find(sz => sz >= minInverterReq);
  if (matched) return matched;
  return Math.ceil(minInverterReq / 10) * 10;
}

/**
 * Menghitung sizing teknis PLTS Hybrid Off-Grid untuk Residential maupun Bisnis
 *
 * @param {Object} params
 * @param {'Residential'|'Bisnis'} [params.kategori='Residential'] - Kategori pelanggan PLN
 * @param {string} [params.dayaId] - ID golongan daya PLN (misal: 'R1-1300' atau 'B2-6600')
 * @param {number} [params.biayaBulanan=2500000] - Tagihan listrik rata-rata per bulan (Rp)
 * @param {number} [params.persenSiang=40] - Persentase pemakaian listrik siang hari (0-100)
 * @param {number} [params.persenMalam] - Opsional, dipakai jika persenSiang tidak diberikan
 * @param {string} [params.sistem='Hybrid Offgrid'] - Jenis arsitektur sistem PLTS
 * @param {number} [params.persenCover=100] - Target persentase kebutuhan listrik dicover PLTS (25, 50, 75, 100)
 * @param {number|string} [params.panelWp=615] - Pilihan kapasitas modul surya (550, 610, 615, 620, 720 Wp)
 * @param {number} [params.batteryUnitKwh=5] - Pilihan kapasitas 1 unit baterai (5, 10, atau 15 kWh)
 * @param {number} [params.sunHour=3] - Pilihan Sun Hour / Peak Sun Hours (3, 3.5, 4, atau 4.5 jam/hari)
 * @returns {Object} Hasil kalkulasi teknis terstruktur
 */
export function calculateHybridOffGrid(params = {}) {
  const kategori = params.kategori === 'Bisnis' ? 'Bisnis' : 'Residential';
  const dayaObj = getHybridTariffOption(kategori, params.dayaId);
  const panelConfig = getHybridSolarPanel(params.panelWp || HYBRID_TECH_CONFIG.PANEL_WP_DEFAULT);
  const panelWp = panelConfig.wp;

  const validBatteryUnits = [5, 10, 15, 20];
  const batteryUnitKwh = validBatteryUnits.includes(Number(params.batteryUnitKwh))
    ? Number(params.batteryUnitKwh)
    : HYBRID_TECH_CONFIG.BATTERY_MODULE_KWH;

  const validSunHours = HYBRID_SUN_HOUR_OPTIONS.map(opt => opt.value);
  const rawSunHour = Number(params.sunHour);
  const sunHour = validSunHours.includes(rawSunHour) ? rawSunHour : HYBRID_TECH_CONFIG.PSH_HOURS;

  const rawBiaya = Number(params.biayaBulanan);
  const biayaBulanan = isNaN(rawBiaya) ? 0 : Math.max(0, rawBiaya);

  // Resolusi persentase siang & malam berimbang 100%
  let persenSiang = 40;
  if (params.persenSiang !== undefined && params.persenSiang !== null && !isNaN(Number(params.persenSiang))) {
    persenSiang = Math.max(0, Math.min(100, Math.round(Number(params.persenSiang))));
  } else if (params.persenMalam !== undefined && params.persenMalam !== null && !isNaN(Number(params.persenMalam))) {
    persenSiang = 100 - Math.max(0, Math.min(100, Math.round(Number(params.persenMalam))));
  }
  const persenMalam = 100 - persenSiang;

  const rawCover = params.persenCover !== undefined && params.persenCover !== null ? Number(params.persenCover) : 100;
  const persenCover = isNaN(rawCover) ? 100 : Math.max(0, Math.min(100, rawCover));
  const sistem = params.sistem || 'Hybrid Offgrid';

  // 1. Profil Konsumsi Energi Pelanggan
  const tariff = dayaObj.tariff;
  const totalKwhBulan = tariff > 0 ? biayaBulanan / tariff : 0;
  const totalKwhHari = totalKwhBulan / HYBRID_TECH_CONFIG.DAYS_PER_MONTH;

  const coverRatio = persenCover / 100;
  const targetKwhHari = totalKwhHari * coverRatio;

  const siangRatio = persenSiang / 100;
  const malamRatio = persenMalam / 100;
  const kwhSiangHari = targetKwhHari * siangRatio;
  const kwhMalamHari = targetKwhHari * malamRatio;

  // 2. Sizing Kapasitas PV Array & Luas Atap (Panel Wp dinamis, Margin 1%)
  let jumlahPanel = 0;
  let kapasitasPvKwp = 0;
  let luasNetM2 = 0;
  let luasAtapM2 = 0;
  if (targetKwhHari > 0) {
    const rawPvKwp = targetKwhHari / (sunHour * HYBRID_TECH_CONFIG.PERFORMANCE_RATIO);
    jumlahPanel = Math.max(1, Math.ceil((rawPvKwp * 1000) / panelWp));
    // Potong ke 2 digit desimal tanpa pembulatan ke atas (misal 7.995 Wp -> 7,99 kWp)
    const totalPanelWp = jumlahPanel * panelWp;
    kapasitasPvKwp = Math.floor(totalPanelWp / 10) / 100;
    luasNetM2 = Number((jumlahPanel * panelConfig.areaM2).toFixed(2));
    luasAtapM2 = Number((luasNetM2 * HYBRID_TECH_CONFIG.ROOF_MARGIN_FACTOR).toFixed(1));
  }

  // 3. Sizing Kapasitas Inverter Hybrid Off-Grid
  let minInverterReq = 0;
  let kapasitasInverterKw = 0;
  if (targetKwhHari > 0) {
    minInverterReq = Math.max(
      kapasitasPvKwp * HYBRID_TECH_CONFIG.INVERTER_PV_FACTOR,
      targetKwhHari / HYBRID_TECH_CONFIG.INVERTER_DAILY_DIVISOR
    );
    kapasitasInverterKw = resolveStandardInverterKw(minInverterReq);
  }

  // 4. Sizing Kapasitas Battery Bank LiFePO4 Simetris (Modular 5, 10, 15, atau 20 kWh per unit)
  let rawBatteryKwh = 0;
  let baseCapacityKwh = 0;
  let batteryOptions = [];
  let selectedConfig = null;
  let jumlahModulBattery = 0;
  let kapasitasBatteryKwh = 0;
  let batteryFormula = '';
  let batteryModuleKwh = batteryUnitKwh;

  if (targetKwhHari > 0) {
    if (kwhMalamHari > 0) {
      rawBatteryKwh = kwhMalamHari / (HYBRID_TECH_CONFIG.BATTERY_DOD * HYBRID_TECH_CONFIG.BATTERY_EFFICIENCY);
      baseCapacityKwh = Math.max(5, Math.ceil(rawBatteryKwh / 5) * 5);
    } else {
      // Buffer minimum 1 unit (5 kWh) untuk stabilitas arsitektur Hybrid Off-Grid
      baseCapacityKwh = 5;
    }

    batteryOptions = getBatteryConfigurationOptions(baseCapacityKwh);

    // Cari konfigurasi yang sesuai dengan batteryUnitKwh yang dipilih pengguna
    selectedConfig = batteryOptions.find(opt => opt.unitKwh === batteryUnitKwh);
    if (!selectedConfig) {
      // Fallback ke opsi default (misal opsi pertama atau unit 5 kWh)
      selectedConfig = batteryOptions.find(opt => opt.unitKwh === 5) || batteryOptions[0];
    }

    jumlahModulBattery = selectedConfig.count;
    batteryModuleKwh = selectedConfig.unitKwh;
    kapasitasBatteryKwh = selectedConfig.totalKwh;
    batteryFormula = selectedConfig.formula;
  }

  return {
    mode: 'hybrid',
    inputs: {
      kategori,
      dayaId: dayaObj.id,
      dayaLabel: dayaObj.label,
      dayaStatus: dayaObj.status,
      tariff,
      biayaBulanan,
      persenSiang,
      persenMalam,
      sistem,
      persenCover,
      panelWp,
      batteryUnitKwh,
      sunHour
    },
    energy: {
      totalKwhBulan: Number(totalKwhBulan.toFixed(2)),
      totalKwhHari: Number(totalKwhHari.toFixed(2)),
      targetKwhHari: Number(targetKwhHari.toFixed(2)),
      kwhSiangHari: Number(kwhSiangHari.toFixed(2)),
      kwhMalamHari: Number(kwhMalamHari.toFixed(2))
    },
    pv: {
      kapasitasPvKwp,
      jumlahPanel,
      panelWp,
      panelLabel: panelConfig.label,
      panelWidthM: panelConfig.widthM,
      panelLengthM: panelConfig.lengthM,
      panelAreaM2: panelConfig.areaM2,
      luasNetM2,
      luasAtapM2,
      pshJam: sunHour,
      performanceRatio: HYBRID_TECH_CONFIG.PERFORMANCE_RATIO
    },
    inverter: {
      kapasitasInverterKw,
      kapasitasInverterW: kapasitasInverterKw * 1000,
      minInverterReq: Number(minInverterReq.toFixed(2))
    },
    battery: {
      kapasitasBatteryKwh,
      jumlahModulBattery,
      batteryModuleKwh,
      batteryFormula,
      batteryDesc: selectedConfig ? selectedConfig.description : '',
      options: batteryOptions,
      selectedOption: selectedConfig,
      batteryDoD: HYBRID_TECH_CONFIG.BATTERY_DOD,
      batteryEfficiency: HYBRID_TECH_CONFIG.BATTERY_EFFICIENCY,
      rawBatteryKwh: Number(rawBatteryKwh.toFixed(2))
    },
    // Perhitungan biaya / harga ditunda ke perintah selanjutnya
    pricing: null
  };
}
