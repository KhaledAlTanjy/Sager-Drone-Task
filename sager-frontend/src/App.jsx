import { useEffect } from "react";
import Header from "./components/Header";
import SidePanel from "./components/SidePanel";
import MapView from "./map/MapView";
import useDroneStore from "./store";
import { connectSocket } from "./utils/socket";
import "mapbox-gl/dist/mapbox-gl.css";


export default function App() {
  const { upsertFromFeatureCollection } = useDroneStore();

  useEffect(() => {
    const socket = connectSocket((fc) => {
      upsertFromFeatureCollection(fc);
    });
    return () => socket.close();
  }, [upsertFromFeatureCollection]);

  return (
    <div className="h-screen w-screen bg-[#0b0f14] text-gray-100">
      <Header />
      <div className="flex h-[calc(100vh-56px)]">
        <SidePanel />
        <div className="flex-1 relative">
          <MapView />
        </div>
      </div>
    </div>
  );
}
