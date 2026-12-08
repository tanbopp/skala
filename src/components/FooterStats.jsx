export default function FooterStats() {
  return (
    <footer>
      <div className="stats-bar" id="statsBar" role="region" aria-label="Statistik ruangan" title="Klik: Salin ringkasan · Shift+Klik: Ganti m/mm">
        <span>25 orang</span>
        <span className="sep">·</span>
        <span>5.000 × 5.000 mm (25 m²)</span>
        <span className="sep">·</span>
        <span>1,00 orang/m²</span>
      </div>
      <p className="scale-note">Acuan tinggi rata-rata ±158 cm.</p>
    </footer>
  );
}
