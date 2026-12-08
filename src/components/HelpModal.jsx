export default function HelpModal() {
  return (
    <div id="helpModal" className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="helpModalTitle">
      <div className="modal-card modal-card-sm">
        <div className="modal-header">
          <span id="helpModalTitle" className="modal-title">Pintasan &amp; Bantuan</span>
          <button type="button" id="closeHelpModalBtn" className="modal-close" aria-label="Tutup" title="Tutup (Esc)">✕</button>
        </div>
        <div style={{ fontSize: "0.78rem", color: "#525252", textAlign: "center", paddingBottom: "0.25rem" }}>
          Seret: Putar · Scroll: Zoom · Klik kanan: Geser
        </div>
        <div className="shortcut-list" style={{ gap: "0.6rem" }}>
          <div className="shortcut-row"><span>Sudut Isometrik / Reset Kamera</span><span><span className="kbd-key">1</span> / <span className="kbd-key">R</span></span></div>
          <div className="shortcut-row"><span>Sesuaikan Kamera ke Ruangan</span><span className="kbd-key">0</span></div>
          <div className="shortcut-row"><span>Tampak Atas (Denah)</span><span className="kbd-key">2</span></div>
          <div className="shortcut-row"><span>Tampak Depan / Samping</span><span><span className="kbd-key">3</span> / <span className="kbd-key">4</span></span></div>
          <div className="shortcut-row"><span>Tampak Belakang / Kiri</span><span><span className="kbd-key">5</span> / <span className="kbd-key">6</span></span></div>
          <div className="shortcut-row"><span>Tampilkan / Sembunyikan Grid</span><span className="kbd-key">G</span></div>
          <div className="shortcut-row"><span>Ganti Mode (Orang / Box)</span><span className="kbd-key">M</span></div>
          <div className="shortcut-row"><span>Layar Penuh</span><span className="kbd-key">F</span></div>
          <div className="shortcut-row"><span>Putar Otomatis</span><span className="kbd-key">T</span></div>
          <div className="shortcut-row"><span>Perbesar / Perkecil Zoom</span><span><span className="kbd-key">+</span> / <span className="kbd-key">-</span></span></div>
          <div className="shortcut-row"><span>Ganti Satuan (m / mm)</span><span className="kbd-key">U</span></div>
          <div className="shortcut-row"><span>Mode Presentasi (Sembunyikan UI)</span><span className="kbd-key">H</span></div>
          <div className="shortcut-row"><span>Lingkar Jarak 1 m</span><span className="kbd-key">S</span></div>
          <div className="shortcut-row"><span>Pintu &amp; Jendela</span><span className="kbd-key">D</span></div>
          <div className="shortcut-row"><span>Label Ukuran Lantai</span><span className="kbd-key">L</span></div>
          <div className="shortcut-row"><span>Mode Penamaan 3D</span><span className="kbd-key">N</span></div>
          <div className="shortcut-row"><span>Kelompok Warna</span><span className="kbd-key">C</span></div>
          <div className="shortcut-row"><span>Acak Ulang Posisi Orang</span><span className="kbd-key">Space</span></div>
          <div className="shortcut-row"><span>Buka Skenario</span><span className="kbd-key">K</span></div>
          <div className="shortcut-row"><span>Pengaturan Objek / Ruangan</span><span><span className="kbd-key">P</span> / <span className="kbd-key">O</span></span></div>
          <div className="shortcut-row"><span>Tumpuk Box (Mode Box)</span><span className="kbd-key">B</span></div>
          <div className="shortcut-row"><span>Orang Pembanding (Mode Box)</span><span className="kbd-key">V</span></div>
          <div className="shortcut-row"><span>Bayangan Lantai</span><span className="kbd-key">W</span></div>
          <div className="shortcut-row"><span>Tooltip Tinggi 3D</span><span className="kbd-key">I</span></div>
          <div className="shortcut-row"><span>Sembunyikan Label Nama</span><span className="kbd-key">Q</span></div>
          <div className="shortcut-row"><span>Ruangan Otomatis / Kustom</span><span className="kbd-key">A</span></div>
          <div className="shortcut-row"><span>Ganti Warna Lantai</span><span className="kbd-key">E</span></div>
          <div className="shortcut-row"><span>Ganti Warna Box</span><span className="kbd-key">X</span></div>
          <div className="shortcut-row"><span>Ganti Formasi Orang</span><span className="kbd-key">Y</span></div>
          <div className="shortcut-row"><span>Variasi Tinggi Orang</span><span className="kbd-key">Z</span></div>
          <div className="shortcut-row"><span>Arah Hadap Orang</span><span className="kbd-key">J</span></div>
          <div className="shortcut-row"><span>Kurangi / Tambah 5 Item</span><span><span className="kbd-key">[</span> / <span className="kbd-key">]</span></span></div>
          <div className="shortcut-row"><span>Kurangi / Tambah 1 Item</span><span><span className="kbd-key">,</span> / <span className="kbd-key">.</span></span></div>
          <div className="shortcut-row"><span>Putar Kamera</span><span className="kbd-key">Panah</span></div>
          <div className="shortcut-row"><span>Tutup Modal</span><span className="kbd-key">Esc</span></div>
        </div>
        <div style={{ borderTop: "1.5px dashed #d4d4d4", paddingTop: "0.65rem", marginTop: "0.15rem", fontSize: "0.72rem", color: "#737373", textAlign: "center" }}>
          Develop by <a href="https://tanbopp.my.id" target="_blank" rel="noopener noreferrer" style={{ color: "#1a1a1a", fontWeight: 700, textDecoration: "underline" }}>Tanbopp</a>
        </div>
      </div>
    </div>
  );
}
