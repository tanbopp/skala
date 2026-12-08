export default function PersonModal() {
  return (
    <div id="personModal" className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="personModalTitle">
      <div className="modal-card">
        <div className="modal-header">
          <span id="personModalTitle" className="modal-title">Pengaturan Orang</span>
          <button type="button" id="closePersonModalBtn" className="modal-close" aria-label="Tutup" title="Tutup (Esc)">✕</button>
        </div>
        <div className="modal-grid">
          <div className="modal-section-title">Ukuran &amp; Formasi</div>
          <div className="input-group">
            <label htmlFor="modalPeopleInput">Jumlah</label>
            <input type="number" id="modalPeopleInput" defaultValue="25" min="1" max="2000" step="1" inputMode="numeric" />
          </div>
          <div className="input-group full-row" style={{ flexDirection: "column", alignItems: "flex-start", gap: "0.25rem" }}>
            <label>Preset Jumlah</label>
            <div className="room-presets">
              <button type="button" className="room-preset-btn people-preset-btn" data-n="10">10</button>
              <button type="button" className="room-preset-btn people-preset-btn" data-n="25">25</button>
              <button type="button" className="room-preset-btn people-preset-btn" data-n="50">50</button>
              <button type="button" className="room-preset-btn people-preset-btn" data-n="100">100</button>
              <button type="button" className="room-preset-btn people-preset-btn" data-n="200">200</button>
              <button type="button" className="room-preset-btn people-preset-btn" data-n="500">500</button>
              <button type="button" className="room-preset-btn people-preset-btn" data-n="1000">1.000</button>
            </div>
          </div>
          <div className="input-group">
            <label htmlFor="personHeightInput">Tinggi (cm)</label>
            <input type="number" id="personHeightInput" defaultValue="158" min="50" max="260" step="1" inputMode="numeric" />
          </div>
          <div className="input-group full-row" style={{ flexDirection: "column", alignItems: "flex-start", gap: "0.25rem" }}>
            <label>Preset Tinggi</label>
            <div className="room-presets">
              <button type="button" className="room-preset-btn height-preset-btn" data-h="95">Balita 95 cm</button>
              <button type="button" className="room-preset-btn height-preset-btn" data-h="120">Anak 120 cm</button>
              <button type="button" className="room-preset-btn height-preset-btn" data-h="158">Dewasa 158 cm</button>
              <button type="button" className="room-preset-btn height-preset-btn" data-h="175">Tinggi 175 cm</button>
            </div>
          </div>
          <div className="input-group full-row">
            <label htmlFor="personRandomSelect">Variasi Tinggi</label>
            <select id="personRandomSelect" defaultValue="no">
              <option value="no">Seragam</option>
              <option value="yes">Acak (±12 cm)</option>
            </select>
          </div>
          <div className="input-group full-row">
            <label htmlFor="personFormationSelect">Formasi</label>
            <select id="personFormationSelect" defaultValue="natural">
              <option value="natural">Acak Natural</option>
              <option value="grid">Rapi (Grid)</option>
              <option value="circle">Melingkar</option>
            </select>
          </div>
          <div className="input-group full-row">
            <label htmlFor="personOrientSelect">Arah Hadap</label>
            <select id="personOrientSelect" defaultValue="front">
              <option value="front">Menghadap Depan</option>
              <option value="random">Bervariasi</option>
            </select>
          </div>
          <div className="input-group full-row">
            <label htmlFor="densityPresetSelect">Kepadatan Ruangan</label>
            <select id="densityPresetSelect" defaultValue="1.0" aria-label="Kepadatan ruangan otomatis">
              <option value="2.0">Longgar (2 m²/org)</option>
              <option value="1.0">Normal (1 m²/org)</option>
              <option value="0.5">Padat (0,5 m²/org)</option>
            </select>
          </div>
          <div className="modal-section-title" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>Interaksi &amp; Label</span>
            <span id="namedCountBadge" className="slot-badge">0 bernamakan</span>
          </div>
          <div className="input-group full-row">
            <label htmlFor="namingModeToggle">Penamaan 3D</label>
            <button type="button" id="namingModeToggle" className="sketch-toggle" role="switch" aria-checked="false" aria-label="Aktifkan penamaan orang">
              <span className="sketch-toggle-knob"></span>
            </button>
          </div>
          <div className="input-group full-row">
            <label htmlFor="spacingRingsToggle">Lingkar Jarak (1 m)</label>
            <button type="button" id="spacingRingsToggle" className="sketch-toggle" role="switch" aria-checked="false" aria-label="Tampilkan lingkar jarak aman 1 meter">
              <span className="sketch-toggle-knob"></span>
            </button>
          </div>
          <div className="input-group full-row">
            <label htmlFor="hoverMeasureToggle">Tooltip Tinggi 3D</label>
            <button type="button" id="hoverMeasureToggle" className="sketch-toggle active" role="switch" aria-checked="true" aria-label="Tampilkan tooltip tinggi saat hover" title="Tooltip tinggi saat hover (I)">
              <span className="sketch-toggle-knob"></span>
            </button>
          </div>
          <div className="input-group full-row">
            <label htmlFor="personSearchInput">Cari Nama</label>
            <input type="text" id="personSearchInput" className="group-name-input" placeholder="Ketik untuk sorot..." aria-label="Cari nama orang" autoComplete="off" spellCheck={false} />
            <button type="button" id="clearSearchBtn" className="search-clear-btn hidden-group" aria-label="Hapus pencarian" title="Hapus pencarian">✕</button>
          </div>
          <div className="modal-section-title">Kelompok Warna</div>
          <div className="input-group full-row">
            <label htmlFor="groupModeToggle">Kelompok Warna</label>
            <button type="button" id="groupModeToggle" className="sketch-toggle" role="switch" aria-checked="false" aria-label="Aktifkan kelompok warna">
              <span className="sketch-toggle-knob"></span>
            </button>
          </div>
          <div id="groupSection" className="group-section hidden-group">
            <div className="input-group full-row" style={{ marginBottom: "0.25rem" }}>
              <label htmlFor="groupCountModeSelect">Mode Jumlah</label>
              <select id="groupCountModeSelect" defaultValue="static">
                <option value="static">Statis (Seimbang)</option>
                <option value="group">Per Kelompok (Min. 1)</option>
              </select>
            </div>
            <div className="group-section-header">
              <label>Daftar Kelompok</label>
              <div style={{ display: "flex", gap: "0.4rem" }}>
                <button type="button" id="resetGroupsBtn" className="room-preset-btn" title="Kembalikan ke 1 kelompok default">Reset</button>
                <button type="button" id="shuffleGroupColorsBtn" className="room-preset-btn" title="Acak warna kelompok">Acak Warna</button>
                <button type="button" id="addGroupBtn" className="action-btn">+ Kelompok</button>
              </div>
            </div>
            <div id="groupList" className="group-list"></div>
          </div>
        </div>
        <div className="modal-footer" style={{ justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
            <button type="button" id="clearNamesBtn" className="room-preset-btn" title="Hapus semua nama orang" aria-label="Hapus semua nama orang">Hapus Nama</button>
            <button type="button" id="fillSampleNamesBtn" className="room-preset-btn" title="Isi contoh nama hingga 10 orang" aria-label="Isi contoh nama">Isi Contoh</button>
            <button type="button" id="reshuffleLayoutBtn" className="room-preset-btn" title="Acak ulang posisi orang" aria-label="Acak ulang posisi orang">Acak Posisi</button>
          </div>
          <button type="button" id="savePersonModalBtn" className="action-btn">Selesai</button>
        </div>
      </div>
    </div>
  );
}
