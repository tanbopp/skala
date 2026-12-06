export default function HeaderControls() {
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
    </>
  );
}
