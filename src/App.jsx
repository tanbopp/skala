import { useEffect, useRef } from "react";
import { initSimulation } from "./engine/initSimulation.js";

export default function App() {
  const initializedRef = useRef(false);
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    initSimulation();
  }, []);

  return (
    <>
<header>
    <div className="controls-row">
      <div className="input-group">
        <label htmlFor="modeSelect">Objek</label>
        <select id="modeSelect" defaultValue="person">
          <option value="person">Orang</option>
          <option value="box">Box</option>
        </select>
      </div>

      <div id="personControls" className="sub-controls">
        <div className="input-group">
          <label htmlFor="peopleInput">Jumlah</label>
          <button type="button" id="peopleDecBtn" className="room-preset-btn" style={{ padding: "0.05rem 0.4rem" }} aria-label="Kurangi 1">−</button>
          <input type="number" id="peopleInput" defaultValue="25" min="1" max="2000" step="1" inputMode="numeric" style={{ width: "46px", textAlign: "center" }} />
          <button type="button" id="peopleIncBtn" className="room-preset-btn" style={{ padding: "0.05rem 0.4rem" }} aria-label="Tambah 1">+</button>
        </div>
        <button type="button" id="openPersonModalBtn" className="action-btn">Atur Orang</button>
      </div>

      <div id="boxControls" className="sub-controls hidden-group">
        <div className="input-group">
          <label htmlFor="boxQuickCountInput">Jumlah</label>
          <button type="button" id="boxQuickDecBtn" className="room-preset-btn" style={{ padding: "0.05rem 0.4rem" }} aria-label="Kurangi 1">−</button>
          <input type="number" id="boxQuickCountInput" defaultValue="10" min="1" max="2000" step="1" inputMode="numeric" style={{ width: "46px", textAlign: "center" }} />
          <button type="button" id="boxQuickIncBtn" className="room-preset-btn" style={{ padding: "0.05rem 0.4rem" }} aria-label="Tambah 1">+</button>
        </div>
        <button type="button" id="openBoxModalBtn" className="action-btn">Atur Box</button>
      </div>

      <button type="button" id="openRoomModalBtn" className="action-btn">Atur Ruangan</button>
    </div>

    <div id="noticeBanner" className="notice-banner">
      Maksimal 2.000 item agar tetap ringan.
    </div>
    <div id="namingModeBanner" className="naming-mode-banner">
      <span>Mode Penamaan Aktif — Klik orang di 3D</span>
      <button type="button" id="exitNamingModeBtn" className="naming-exit-btn">Selesai</button>
    </div>
    <div id="groupLegendBar" className="group-legend-bar"></div>
  </header>
  <div id="toastBanner" className="toast-banner" role="status" aria-live="polite"></div>

  
  <div id="personModal" className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="personModalTitle">
    <div className="modal-card">
      <div className="modal-header">
        <span id="personModalTitle" className="modal-title">Pengaturan Orang</span>
        <button type="button" id="closePersonModalBtn" className="modal-close" aria-label="Tutup">✕</button>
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
          </div>
        </div>
        <div className="input-group">
          <label htmlFor="personHeightInput">Tinggi (cm)</label>
          <input type="number" id="personHeightInput" defaultValue="158" min="50" max="260" step="1" inputMode="numeric" />
        </div>
        <div className="input-group full-row" style={{ flexDirection: "column", alignItems: "flex-start", gap: "0.25rem" }}>
          <label>Preset Tinggi</label>
          <div className="room-presets">
            <button type="button" className="room-preset-btn height-preset-btn" data-h="120">Anak 120 cm</button>
            <button type="button" className="room-preset-btn height-preset-btn" data-h="158">Dewasa 158 cm</button>
            <button type="button" className="room-preset-btn height-preset-btn" data-h="175">Tinggi 175 cm</button>
          </div>
        </div>
        <div className="input-group full-row">
          <label htmlFor="personRandomSelect">Variasi Tinggi</label>
          <select id="personRandomSelect" defaultValue="no">
            <option value="no">Seragam (Tidak Acak)</option>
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
        <div className="modal-section-title">Interaksi &amp; Label</div>
        <div className="input-group full-row">
          <label htmlFor="namingModeToggle">Penamaan Orang (Klik di 3D)</label>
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
          <label htmlFor="personSearchInput">Cari Nama</label>
          <input type="text" id="personSearchInput" className="group-name-input" placeholder="Ketik untuk sorot..." />
          <button type="button" id="clearSearchBtn" className="search-clear-btn hidden-group" aria-label="Hapus pencarian" title="Hapus pencarian">✕</button>
        </div>
        <div className="modal-section-title">Kelompok Warna</div>
        <div className="input-group full-row">
          <label htmlFor="groupModeToggle">Kelompok Warna (Maks. 6)</label>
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
              <button type="button" id="shuffleGroupColorsBtn" className="room-preset-btn" title="Acak warna kelompok">Acak Warna</button>
              <button type="button" id="addGroupBtn" className="action-btn">+ Kelompok</button>
            </div>
          </div>
          <div id="groupList" className="group-list"></div>
        </div>
      </div>
      <div className="modal-footer" style={{ justifyContent: "space-between" }}>
        <button type="button" id="clearNamesBtn" className="room-preset-btn" title="Hapus semua nama orang">Hapus Nama</button>
        <button type="button" id="savePersonModalBtn" className="action-btn">Selesai</button>
      </div>
    </div>
  </div>

  
  <div id="personDetailModal" className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="personDetailTitle">
    <div className="modal-card">
      <div className="modal-header">
        <span id="personDetailTitle" className="modal-title">Orang #1</span>
        <button type="button" id="closePersonDetailBtn" className="modal-close" aria-label="Tutup">✕</button>
      </div>
      <div className="modal-grid">
        <div className="input-group full-row">
          <label htmlFor="personNameInput">Nama</label>
          <input type="text" id="personNameInput" className="group-name-input" placeholder="Opsional (mis. Budi)" />
        </div>
        <div className="input-group full-row">
          <label htmlFor="personGroupSelect">Kelompok</label>
          <select id="personGroupSelect"></select>
        </div>
      </div>
      <div className="modal-footer">
        <button type="button" id="savePersonDetailBtn" className="action-btn">Selesai</button>
      </div>
    </div>
  </div>

  
  <div id="boxModal" className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="boxModalTitle">
    <div className="modal-card">
      <div className="modal-header">
        <span id="boxModalTitle" className="modal-title">Pengaturan Box</span>
        <button type="button" id="closeBoxModalBtn" className="modal-close" aria-label="Tutup">✕</button>
      </div>
      <div className="modal-grid">
        <div className="modal-section-title">Dimensi &amp; Jumlah</div>
        <div className="input-group">
          <label htmlFor="boxLengthInput">P (cm)</label>
          <input type="number" id="boxLengthInput" defaultValue="100" min="1" max="5000" step="1" inputMode="numeric" />
        </div>
        <div className="input-group">
          <label htmlFor="boxWidthInput">L (cm)</label>
          <input type="number" id="boxWidthInput" defaultValue="100" min="1" max="5000" step="1" inputMode="numeric" />
        </div>
        <div className="input-group">
          <label htmlFor="boxHeightInput">T (cm)</label>
          <input type="number" id="boxHeightInput" defaultValue="100" min="1" max="5000" step="1" inputMode="numeric" />
        </div>
        <div className="input-group">
          <label htmlFor="boxGapInput">Gap (cm)</label>
          <input type="number" id="boxGapInput" defaultValue="8" min="0" max="2000" step="1" inputMode="numeric" />
        </div>
        <div className="input-group">
          <label htmlFor="boxCountInput">Jumlah</label>
          <input type="number" id="boxCountInput" defaultValue="10" min="1" max="2000" step="1" inputMode="numeric" />
        </div>
        <div className="modal-section-title">Tampilan &amp; Susunan</div>
        <div className="input-group">
          <label htmlFor="boxColorSelect">Warna</label>
          <select id="boxColorSelect" defaultValue="white">
            <option value="white">Putih Klasik</option>
            <option value="kraft">Kraft Kardus</option>
            <option value="blue">Biru Arsip</option>
            <option value="gray">Abu Minimalis</option>
          </select>
        </div>
        <div className="input-group full-row">
          <label htmlFor="boxStackToggle">Tumpuk ke Atas</label>
          <button type="button" id="boxStackToggle" className="sketch-toggle active" role="switch" aria-checked="true" aria-label="Tumpuk box ke atas">
            <span className="sketch-toggle-knob"></span>
          </button>
        </div>
        <div className="input-group full-row">
          <label htmlFor="refPersonToggle">Orang Pembanding</label>
          <button type="button" id="refPersonToggle" className="sketch-toggle active" role="switch" aria-checked="true" aria-label="Tampilkan orang pembanding">
            <span className="sketch-toggle-knob"></span>
          </button>
        </div>
        <div className="input-group full-row" style={{ flexDirection: "column", alignItems: "flex-start", gap: "0.25rem" }}>
          <label>Preset Ukuran Box</label>
          <div className="room-presets">
            <button type="button" className="room-preset-btn box-preset-btn" data-l="40" data-w="30" data-h="30">Kardus 40×30×30</button>
            <button type="button" className="room-preset-btn box-preset-btn" data-l="55" data-w="40" data-h="25">Koper 55×40×25</button>
            <button type="button" className="room-preset-btn box-preset-btn" data-l="120" data-w="100" data-h="15">Palet 120×100×15</button>
            <button type="button" className="room-preset-btn box-preset-btn" data-l="100" data-w="100" data-h="100">Kubus 100×100×100</button>
          </div>
        </div>
        <div id="boxCapacitySummary" className="full-row" style={{ fontSize: "0.78rem", color: "#525252", borderTop: "1px solid #ececec", paddingTop: "0.5rem" }}></div>
      </div>
      <div className="modal-footer">
        <button type="button" id="saveBoxModalBtn" className="action-btn">Selesai</button>
      </div>
    </div>
  </div>

  
  <div id="roomModal" className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="roomModalTitle">
    <div className="modal-card">
      <div className="modal-header">
        <span id="roomModalTitle" className="modal-title">Pengaturan Ruangan</span>
        <button type="button" id="closeRoomModalBtn" className="modal-close" aria-label="Tutup">✕</button>
      </div>
      <div className="modal-grid">
        <div className="modal-section-title">Dimensi Ruangan</div>
        <div className="input-group full-row">
          <label htmlFor="roomModeSelect">Mode Ukuran</label>
          <select id="roomModeSelect" defaultValue="auto">
            <option value="auto">Otomatis</option>
            <option value="custom">Kustom</option>
          </select>
        </div>
        <div className="input-group full-row" style={{ flexDirection: "column", alignItems: "flex-start", gap: "0.25rem" }}>
          <label>Preset Ruangan</label>
          <div className="room-presets">
            <button type="button" className="room-preset-btn" data-l="1.5" data-w="1.5" data-h="2.4">Lift 1,5×1,5 m</button>
            <button type="button" className="room-preset-btn" data-l="3" data-w="4" data-h="3">Kamar 3×4 m</button>
            <button type="button" className="room-preset-btn" data-l="7" data-w="8" data-h="3.2">Kelas 7×8 m</button>
            <button type="button" className="room-preset-btn" data-l="12" data-w="15" data-h="4">Aula 12×15 m</button>
          </div>
        </div>
        <div id="customRoomControls" className="full-row hidden-group" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "0.5rem" }}>
          <div className="input-group">
            <label htmlFor="roomLengthInput">P (m)</label>
            <input type="number" id="roomLengthInput" defaultValue="6" min="0.5" max="100" step="0.1" inputMode="decimal" />
          </div>
          <div className="input-group">
            <label htmlFor="roomWidthInput">L (m)</label>
            <input type="number" id="roomWidthInput" defaultValue="6" min="0.5" max="100" step="0.1" inputMode="decimal" />
          </div>
          <div className="input-group">
            <label htmlFor="roomHeightInput">T (m)</label>
            <input type="number" id="roomHeightInput" defaultValue="3" min="0.5" max="50" step="0.1" inputMode="decimal" />
          </div>
        </div>
        <div className="modal-section-title">Tampilan &amp; Visual</div>
        <div className="input-group full-row">
          <label htmlFor="gridVisibleToggle">Grid Lantai (1m / 5m)</label>
          <button type="button" id="gridVisibleToggle" className="sketch-toggle active" role="switch" aria-checked="true" aria-label="Tampilkan grid lantai">
            <span className="sketch-toggle-knob"></span>
          </button>
        </div>
        <div className="input-group full-row">
          <label htmlFor="archVisibleToggle">Pintu &amp; Jendela</label>
          <button type="button" id="archVisibleToggle" className="sketch-toggle active" role="switch" aria-checked="true" aria-label="Tampilkan pintu dan jendela">
            <span className="sketch-toggle-knob"></span>
          </button>
        </div>
        <div className="input-group full-row">
          <label htmlFor="roomOpacitySlider">Opasitas Garis</label>
          <input type="range" id="roomOpacitySlider" min="0.2" max="1" step="0.05" defaultValue="1" style={{ width: "120px", accentColor: "#1a1a1a", cursor: "pointer" }} />
        </div>
        <div className="input-group full-row">
          <label htmlFor="roomFloorSelect">Warna Lantai</label>
          <select id="roomFloorSelect" defaultValue="white">
            <option value="white">Putih</option>
            <option value="cream">Krem Kertas</option>
            <option value="gray">Abu Terang</option>
          </select>
        </div>
        <div className="input-group full-row">
          <label htmlFor="dimLabelsToggle">Label Ukuran Lantai</label>
          <button type="button" id="dimLabelsToggle" className="sketch-toggle" role="switch" aria-checked="false" aria-label="Tampilkan label ukuran lantai">
            <span className="sketch-toggle-knob"></span>
          </button>
        </div>
        <div id="roomCapacitySummary" className="full-row" style={{ fontSize: "0.78rem", color: "#525252", borderTop: "1px solid #ececec", paddingTop: "0.5rem" }}></div>
      </div>
      <div className="modal-footer">
        <button type="button" id="saveRoomModalBtn" className="action-btn">Selesai</button>
      </div>
    </div>
  </div>

  
  <div id="scenarioModal" className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="scenarioModalTitle">
    <div className="modal-card">
      <div className="modal-header">
        <span id="scenarioModalTitle" className="modal-title">Skenario</span>
        <button type="button" id="closeScenarioModalBtn" className="modal-close" aria-label="Tutup">✕</button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        <p style={{ fontSize: "0.82rem", color: "#525252", lineHeight: "1.45" }}>Simpan atau muat ulang seluruh pengaturan ruangan, kelompok warna, dan daftar nama.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem" }}>
          <button type="button" id="exportJsonBtn" className="action-btn">Export JSON</button>
          <button type="button" id="importJsonBtn" className="action-btn">Import JSON</button>
          <button type="button" id="shareLinkBtn" className="action-btn">Salin Link</button>
          <button type="button" id="resetAllBtn" className="room-preset-btn" style={{ color: "#b91c1c", borderColor: "#dc2626" }}>Reset Default</button>
          <input type="file" id="importJsonFile" accept=".json,application/json" style={{ display: "none" }} />
        </div>
      </div>
    </div>
  </div>

  
  <div id="helpModal" className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="helpModalTitle">
    <div className="modal-card">
      <div className="modal-header">
        <span id="helpModalTitle" className="modal-title">Pintasan &amp; Bantuan</span>
        <button type="button" id="closeHelpModalBtn" className="modal-close" aria-label="Tutup">✕</button>
      </div>
      <div className="shortcut-list" style={{ gap: "0.6rem" }}>
        <div className="shortcut-row"><span>Sudut Isometrik / Reset Kamera</span><span><span className="kbd-key">1</span> / <span className="kbd-key">R</span></span></div>
        <div className="shortcut-row"><span>Tampak Atas (Denah)</span><span className="kbd-key">2</span></div>
        <div className="shortcut-row"><span>Tampak Depan / Samping</span><span><span className="kbd-key">3</span> / <span className="kbd-key">4</span></span></div>
        <div className="shortcut-row"><span>Tampilkan / Sembunyikan Grid</span><span className="kbd-key">G</span></div>
        <div className="shortcut-row"><span>Ganti Mode (Orang / Box)</span><span className="kbd-key">M</span></div>
        <div className="shortcut-row"><span>Tutup Modal</span><span className="kbd-key">Esc</span></div>
      </div>
      <div style={{ borderTop: "1.5px dashed #d4d4d4", paddingTop: "0.8rem", marginTop: "0.2rem", fontSize: "0.78rem", color: "#525252", textAlign: "center" }}>
        Develop by <a href="https://tanbopp.my.id" target="_blank" rel="noopener noreferrer" style={{ color: "#1a1a1a", fontWeight: 700, textDecoration: "underline" }}>Tanbopp</a>
      </div>
    </div>
  </div>

  <main id="canvas-container">
    <div id="personLabelsLayer" className="person-labels-layer"></div>
    <div id="roomDimLabelL" className="person-head-label" style={{ display: "none", zIndex: "16" }}><span className="label-person-name" style={{ fontSize: "0.72rem", color: "#525252" }}></span></div>
    <div id="roomDimLabelW" className="person-head-label" style={{ display: "none", zIndex: "16" }}><span className="label-person-name" style={{ fontSize: "0.72rem", color: "#525252" }}></span></div>
    <div id="heightTooltip" className="height-tooltip">1.580 mm</div>
    <div id="inlineNameBox" className="inline-name-box">
      <input type="text" id="inlineNameInput" placeholder="Ketik nama..." />
    </div>
    <div className="canvas-help-action">
      <button type="button" id="helpBtn" className="action-btn icon-action-btn" title="Bantuan & Pintasan Keyboard (?)" aria-label="Bantuan">?</button>
    </div>
    <div className="canvas-quick-actions">
      <button type="button" id="resetCameraBtn" className="action-btn icon-action-btn" title="Reset Kamera (R)" aria-label="Reset Kamera">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="1 4 1 10 7 10"/>
          <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
        </svg>
      </button>
      <button type="button" id="scenarioBtn" className="action-btn icon-action-btn" title="Skenario (Export / Import)" aria-label="Skenario">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="12" y1="18" x2="12" y2="12"/>
          <line x1="9" y1="15" x2="15" y2="15"/>
        </svg>
      </button>
      <button type="button" id="exportPngBtn" className="action-btn icon-action-btn" title="Unduh PNG" aria-label="Unduh PNG">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="7 10 12 15 17 10"/>
          <line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
      </button>
      <svg id="axisGizmo" className="axis-gizmo" viewBox="-32 -32 64 64" title="Klik sumbu X/Y/Z atau tengah (Isometrik)">
        <line id="axisLineX" x1="0" y1="0" x2="20" y2="0" stroke="#dc2626" strokeWidth="2.2" strokeLinecap="round"/>
        <line id="axisLineY" x1="0" y1="0" x2="0" y2="-20" stroke="#16a34a" strokeWidth="2.2" strokeLinecap="round"/>
        <line id="axisLineZ" x1="0" y1="0" x2="-14" y2="14" stroke="#2563eb" strokeWidth="2.2" strokeLinecap="round"/>
        <g id="axisNodeX" className="axis-node">
          <circle className="axis-dot" cx="20" cy="0" r="6.5" fill="#dc2626"/>
          <text x="20" y="3" textAnchor="middle" fill="#ffffff" fontSize="8.5" fontWeight="700">X</text>
        </g>
        <g id="axisNodeY" className="axis-node">
          <circle className="axis-dot" cx="0" cy="-20" r="6.5" fill="#16a34a"/>
          <text x="0" y="-17" textAnchor="middle" fill="#ffffff" fontSize="8.5" fontWeight="700">Y</text>
        </g>
        <g id="axisNodeZ" className="axis-node">
          <circle className="axis-dot" cx="-14" cy="14" r="6.5" fill="#2563eb"/>
          <text x="-14" y="17" textAnchor="middle" fill="#ffffff" fontSize="8.5" fontWeight="700">Z</text>
        </g>
        <circle id="axisCenter" cx="0" cy="0" r="4.5" fill="#1a1a1a" stroke="#ffffff" strokeWidth="1.5"/>
      </svg>
    </div>
  </main>

  <footer>
    <div className="stats-bar" id="statsBar" title="Klik untuk menyalin ringkasan">
      <span>25 orang</span>
      <span className="sep">·</span>
      <span>5.000 × 5.000 mm (25 m²)</span>
      <span className="sep">·</span>
      <span>1,00 orang/m²</span>
    </div>
    <p className="scale-note">Tinggi orang mengacu rata-rata orang Indonesia ±1.580 mm.</p>
  </footer>

  
    </>
  );
}
