// Konstanta skala, kepadatan, dan konfigurasi default simulasi
export const LUAS_PER_ORANG = 1.0;     // Acuan luas lantai per orang (1 m²/orang)
export const SISI_MINIMAL = 5;         // Ukuran sisi ruangan minimal (5 meter)
export const TINGGI_DINDING = 3.0;     // Tinggi langit-langit ruangan (3 meter)
export const TINGGI_ORANG = 1.58;      // Tinggi rata-rata orang Indonesia dewasa (1,58 m)
export const RASIO_LEBAR_ORANG = 0.34; // Proporsi lebar total siluet (bahu + lengan) terhadap tinggi
export const MAKS_ORANG = 2000;        // Batas atas jumlah orang agar ringan di semua perangkat

export const STORAGE_KEY = 'gyouya_sim_state_v1';

export const PRESET_GROUP_COLORS = [
  '#111111',
  '#2563eb',
  '#dc2626',
  '#16a34a',
  '#ea580c',
  '#9333ea'
];
