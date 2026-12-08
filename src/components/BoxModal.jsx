export default function BoxModal() {
  return (
    <div id="boxModal" className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="boxModalTitle">
      <div className="modal-card">
        <div className="modal-header">
          <span id="boxModalTitle" className="modal-title">Pengaturan Box</span>
          <button type="button" id="closeBoxModalBtn" className="modal-close" aria-label="Tutup" title="Tutup (Esc)">✕</button>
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
          <div className="input-group" style={{ justifyContent: "flex-end", borderBottom: "none" }}>
            <button type="button" id="swapBoxDimsBtn" className="room-preset-btn" title="Putar box 90° (Tukar P dan L)" aria-label="Putar box 90 derajat">Putar P↔L</button>
          </div>
          <div className="modal-section-title">Tampilan &amp; Susunan</div>
          <div className="input-group">
            <label htmlFor="boxColorSelect">Warna</label>
            <select id="boxColorSelect" defaultValue="white" aria-label="Warna box">
              <option value="white">Putih Klasik</option>
              <option value="kraft">Kraft Kardus</option>
              <option value="blue">Biru Arsip</option>
              <option value="gray">Abu Minimalis</option>
            </select>
          </div>
          <div className="input-group full-row">
            <label htmlFor="boxStackToggle">Tumpuk ke Atas</label>
            <button type="button" id="boxStackToggle" className="sketch-toggle active" role="switch" aria-checked="true" aria-label="Tumpuk box ke atas" title="Tumpuk box ke atas (B)">
              <span className="sketch-toggle-knob"></span>
            </button>
          </div>
          <div className="input-group full-row">
            <label htmlFor="refPersonToggle">Orang Pembanding</label>
            <button type="button" id="refPersonToggle" className="sketch-toggle active" role="switch" aria-checked="true" aria-label="Tampilkan orang pembanding" title="Tampilkan orang pembanding (V)">
              <span className="sketch-toggle-knob"></span>
            </button>
          </div>
          <div className="input-group full-row" style={{ flexDirection: "column", alignItems: "flex-start", gap: "0.25rem" }}>
            <label>Preset Ukuran Box</label>
            <div className="room-presets">
              <button type="button" className="room-preset-btn box-preset-btn" data-l="40" data-w="30" data-h="30">Kardus 40×30×30</button>
              <button type="button" className="room-preset-btn box-preset-btn" data-l="55" data-w="40" data-h="25">Koper 55×40×25</button>
              <button type="button" className="room-preset-btn box-preset-btn" data-l="120" data-w="100" data-h="15">Palet 120×100×15</button>
              <button type="button" className="room-preset-btn box-preset-btn" data-l="120" data-w="60" data-h="75">Meja 120×60×75</button>
              <button type="button" className="room-preset-btn box-preset-btn" data-l="30" data-w="30" data-h="50">Drum 30×30×50</button>
              <button type="button" className="room-preset-btn box-preset-btn" data-l="80" data-w="40" data-h="180">Rak 80×40×180</button>
              <button type="button" className="room-preset-btn box-preset-btn" data-l="100" data-w="50" data-h="200">Lemari 100×50×200</button>
              <button type="button" className="room-preset-btn box-preset-btn" data-l="100" data-w="100" data-h="100">Kubus 100×100×100</button>
            </div>
          </div>
          <div id="boxCapacitySummary" className="full-row" aria-live="polite" style={{ fontSize: "0.78rem", lineHeight: "1.4", color: "#525252", borderTop: "1px solid #ececec", paddingTop: "0.5rem" }}></div>
        </div>
        <div className="modal-footer">
          <button type="button" id="saveBoxModalBtn" className="action-btn">Selesai</button>
        </div>
      </div>
    </div>
  );
}
