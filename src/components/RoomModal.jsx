export default function RoomModal() {
  return (
    <div id="roomModal" className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="roomModalTitle">
      <div className="modal-card">
        <div className="modal-header">
          <span id="roomModalTitle" className="modal-title">Pengaturan Ruangan</span>
          <button type="button" id="closeRoomModalBtn" className="modal-close" aria-label="Tutup" title="Tutup (Esc)">✕</button>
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
              <button type="button" className="room-preset-btn" data-l="2" data-w="10" data-h="2.8">Koridor 2×10 m</button>
              <button type="button" className="room-preset-btn" data-l="3" data-w="4" data-h="3">Kamar 3×4 m</button>
              <button type="button" className="room-preset-btn" data-l="5" data-w="6" data-h="3">Studio 5×6 m</button>
              <button type="button" className="room-preset-btn" data-l="6" data-w="8" data-h="3">Kantor 6×8 m</button>
              <button type="button" className="room-preset-btn" data-l="7" data-w="8" data-h="3.2">Kelas 7×8 m</button>
              <button type="button" className="room-preset-btn" data-l="12" data-w="15" data-h="4">Aula 12×15 m</button>
              <button type="button" className="room-preset-btn" data-l="20" data-w="30" data-h="6">Gudang 20×30 m</button>
            </div>
          </div>
          <div id="customRoomControls" className="full-row hidden-group" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "0.65rem" }}>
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
            <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end" }}>
              <button type="button" id="swapRoomDimsBtn" className="room-preset-btn" title="Tukar Panjang dan Lebar ruangan" aria-label="Tukar Panjang dan Lebar ruangan">Tukar P↔L</button>
            </div>
          </div>
          <div className="modal-section-title">Tampilan &amp; Visual</div>
          <div className="input-group full-row">
            <label htmlFor="gridVisibleToggle">Grid Lantai</label>
            <button type="button" id="gridVisibleToggle" className="sketch-toggle active" role="switch" aria-checked="true" aria-label="Tampilkan grid lantai" title="Tampilkan grid lantai (G)">
              <span className="sketch-toggle-knob"></span>
            </button>
          </div>
          <div className="input-group full-row">
            <label htmlFor="archVisibleToggle">Pintu &amp; Jendela</label>
            <button type="button" id="archVisibleToggle" className="sketch-toggle active" role="switch" aria-checked="true" aria-label="Tampilkan pintu dan jendela" title="Tampilkan pintu dan jendela (D)">
              <span className="sketch-toggle-knob"></span>
            </button>
          </div>
          <div className="input-group full-row">
            <label htmlFor="roomOpacitySlider">Opasitas Garis</label>
            <input type="range" id="roomOpacitySlider" min="0.2" max="1" step="0.05" defaultValue="1" aria-label="Opasitas garis ruangan" style={{ width: "120px", accentColor: "#1a1a1a", cursor: "pointer" }} />
          </div>
          <div className="input-group full-row">
            <label htmlFor="roomFloorSelect">Warna Lantai</label>
            <select id="roomFloorSelect" defaultValue="white" aria-label="Warna lantai ruangan">
              <option value="white">Putih</option>
              <option value="cream">Krem Kertas</option>
              <option value="gray">Abu Terang</option>
            </select>
          </div>
          <div className="input-group full-row">
            <label htmlFor="dimLabelsToggle">Label Ukuran Lantai</label>
            <button type="button" id="dimLabelsToggle" className="sketch-toggle" role="switch" aria-checked="false" aria-label="Tampilkan label ukuran lantai" title="Tampilkan label ukuran lantai (L)">
              <span className="sketch-toggle-knob"></span>
            </button>
          </div>
          <div className="input-group full-row">
            <label htmlFor="autoRotateToggle">Putar Otomatis</label>
            <button type="button" id="autoRotateToggle" className="sketch-toggle" role="switch" aria-checked="false" aria-label="Putar kamera otomatis" title="Putar kamera otomatis (T)">
              <span className="sketch-toggle-knob"></span>
            </button>
          </div>
          <div className="input-group full-row">
            <label htmlFor="floorShadowToggle">Bayangan Lantai</label>
            <button type="button" id="floorShadowToggle" className="sketch-toggle" role="switch" aria-checked="false" aria-label="Tampilkan bayangan lembut di bawah lantai" title="Bayangan lembut di bawah lantai (W)">
              <span className="sketch-toggle-knob"></span>
            </button>
          </div>
          <div id="roomCapacitySummary" className="full-row" aria-live="polite" style={{ fontSize: "0.78rem", lineHeight: "1.4", color: "#525252", borderTop: "1px solid #ececec", paddingTop: "0.5rem" }}></div>
        </div>
        <div className="modal-footer">
          <button type="button" id="saveRoomModalBtn" className="action-btn">Selesai</button>
        </div>
      </div>
    </div>
  );
}
