import { useEffect, useRef } from "react";
import { initSimulation } from "./engine/initSimulation.js";
import HeaderControls from "./components/HeaderControls.jsx";
import PersonModal from "./components/PersonModal.jsx";
import PersonDetailModal from "./components/PersonDetailModal.jsx";
import BoxModal from "./components/BoxModal.jsx";
import RoomModal from "./components/RoomModal.jsx";
import ScenarioModal from "./components/ScenarioModal.jsx";
import HelpModal from "./components/HelpModal.jsx";
import CanvasWorkspace from "./components/CanvasWorkspace.jsx";
import FooterStats from "./components/FooterStats.jsx";

export default function App() {
  const initializedRef = useRef(false);
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    initSimulation();
  }, []);

  return (
    <>
      <HeaderControls />
      <PersonModal />
      <PersonDetailModal />
      <BoxModal />
      <RoomModal />
      <ScenarioModal />
      <HelpModal />
      <CanvasWorkspace />
      <FooterStats />
    </>
  );
}
