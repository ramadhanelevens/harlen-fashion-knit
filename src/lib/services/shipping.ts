export type CourierCode = "jne" | "jnt" | "sicepat";

export type ShippingRateOption = {
  courierCode: CourierCode;
  courierName: string;
  service: string;
  cost: number; // integer Rupiah
  etd: string;
};

const BASE_PROVINCE_SURCHARGE: Record<string, number> = {
  "DKI Jakarta": 0,
  "Jawa Barat": 0,
  "Banten": 2000,
  "Jawa Tengah": 5000,
  "DI Yogyakarta": 5000,
  "Jawa Timur": 7000,
};

/**
 * Menghitung tarif ongkos kirim simulasi (JNE, J&T, SiCepat) dalam integer Rupiah.
 */
export function getSimulatedShippingRates(province: string): ShippingRateOption[] {
  const surcharge = BASE_PROVINCE_SURCHARGE[province] ?? 12000;

  return [
    {
      courierCode: "jne",
      courierName: "JNE Express",
      service: "REG",
      cost: 15000 + surcharge,
      etd: "2–3 hari",
    },
    {
      courierCode: "jne",
      courierName: "JNE Express",
      service: "YES",
      cost: 24000 + surcharge,
      etd: "1 hari",
    },
    {
      courierCode: "jnt",
      courierName: "J&T Express",
      service: "EZ",
      cost: 14000 + surcharge,
      etd: "2–3 hari",
    },
    {
      courierCode: "sicepat",
      courierName: "SiCepat",
      service: "REG",
      cost: 13000 + surcharge,
      etd: "2–3 hari",
    },
    {
      courierCode: "sicepat",
      courierName: "SiCepat",
      service: "BEST",
      cost: 22000 + surcharge,
      etd: "1 hari",
    },
  ];
}
