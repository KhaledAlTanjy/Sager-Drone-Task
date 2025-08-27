// // // src/map/MapView.jsx
// // import { useEffect, useRef } from "react";
// // import mapboxgl from "mapbox-gl";
// // import useDroneStore from "../store";
// // import { buildLinesGeoJSON, buildPointsGeoJSON } from "../utils/geo";
// // import { fmtDuration } from "../utils/format";

// // const token = import.meta.env.VITE_MAPBOX_TOKEN;
// // if (!token) throw new Error("Missing VITE_MAPBOX_TOKEN in .env");
// // mapboxgl.accessToken = token;

// // src/map/MapView.jsx
// import "mapbox-gl/dist/mapbox-gl.css";
// import { useEffect, useRef } from "react";
// import mapboxgl from "mapbox-gl";
// import useDroneStore from "../store";
// import { buildLinesGeoJSON, buildPointsGeoJSON } from "../utils/geo";
// import { fmtDuration } from "../utils/format";

// const token = import.meta.env.VITE_MAPBOX_TOKEN;
// if (!token) throw new Error("Missing VITE_MAPBOX_TOKEN in .env");
// mapboxgl.accessToken = token;



// mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

// export default function MapView() {
//   const containerRef = useRef(null);
//   const mapRef = useRef(null); // holds the map instance
//   const loadedRef = useRef(false); // style 'load' flag
//   const popupRef = useRef(null);

//   const { drones, highlightedId, setSelected } = useDroneStore();

//   // One-time init (guard StrictMode double-mount)
//   useEffect(() => {
//     if (mapRef.current) return;

//     const map = new mapboxgl.Map({
//       container: containerRef.current,
//       style: "mapbox://styles/mapbox/dark-v11",
//       center: [35.93, 31.95],
//       zoom: 12,
//     });
//     mapRef.current = map;

//     map.on("load", () => {
//       loadedRef.current = true;

//       // Make arrow icons once
//       const arrow = (color) => {
//         const c = document.createElement("canvas");
//         c.width = c.height = 48;
//         const ctx = c.getContext("2d");
//         ctx.lineWidth = 4;
//         ctx.lineJoin = "round";
//         ctx.lineCap = "round";
//         ctx.strokeStyle = color;
//         ctx.fillStyle = color;
//         ctx.translate(24, 24);
//         ctx.beginPath();
//         ctx.moveTo(0, -14);
//         ctx.lineTo(10, 6);
//         ctx.lineTo(0, 2);
//         ctx.lineTo(-10, 6);
//         ctx.closePath();
//         ctx.stroke();
//         ctx.fill();
//         return c;
//       };
//       if (!map.hasImage("drone-green"))
//         map.addImage("drone-green", arrow("#10b981"), { pixelRatio: 2 });
//       if (!map.hasImage("drone-red"))
//         map.addImage("drone-red", arrow("#ef4444"), { pixelRatio: 2 });

//       // Sources
//       if (!map.getSource("drones")) {
//         map.addSource("drones", {
//           type: "geojson",
//           data: { type: "FeatureCollection", features: [] },
//         });
//       }
//       if (!map.getSource("paths")) {
//         map.addSource("paths", {
//           type: "geojson",
//           data: { type: "FeatureCollection", features: [] },
//         });
//       }

//       // Layers
//       if (!map.getLayer("paths")) {
//         map.addLayer({
//           id: "paths",
//           type: "line",
//           source: "paths",
//           paint: {
//             "line-color": [
//               "case",
//               ["==", ["get", "allowed"], true],
//               "#10b981",
//               "#ef4444",
//             ],
//             "line-width": 2,
//             "line-opacity": 0.85,
//           },
//         });
//       }
//       if (!map.getLayer("drones")) {
//         map.addLayer({
//           id: "drones",
//           type: "symbol",
//           source: "drones",
//           layout: {
//             "icon-image": [
//               "case",
//               ["==", ["get", "allowed"], true],
//               "drone-green",
//               "drone-red",
//             ],
//             "icon-allow-overlap": true,
//             "icon-size": 0.6,
//             "icon-rotate": ["to-number", ["get", "yaw"]],
//             "icon-rotation-alignment": "map",
//           },
//         });
//       }

//       // Popup (one instance)
//       popupRef.current = new mapboxgl.Popup({
//         closeButton: false,
//         closeOnClick: false,
//       });

//       // Hover
//       map.on("mousemove", "drones", (e) => {
//         const f = e.features?.[0];
//         if (!f) return;
//         const p = f.properties;
//         const elapsed = Date.now() - Number(p.firstSeen);
//         popupRef.current
//           .setLngLat(e.lngLat)
//           .setHTML(
//             `
//             <div class="text-sm">
//               <div class="font-semibold">${p.name || "Drone"}</div>
//               <div>Altitude: ${p.altitude} m</div>
//               <div>Flight time: ${fmtDuration(elapsed)}</div>
//             </div>
//           `
//           )
//           .addTo(map);
//       });
//       map.on("mouseleave", "drones", () => popupRef.current?.remove());

//       // Click select
//       map.on("click", "drones", (e) => {
//         const f = e.features?.[0];
//         if (!f) return;
//         setSelected(f.properties.id);
//         map.flyTo({ center: f.geometry.coordinates, zoom: 14, speed: 0.8 });
//       });
//     });

//     return () => {
//       try {
//         mapRef.current?.remove();
//       } finally {
//         mapRef.current = null;
//         loadedRef.current = false;
//       }
//     };
//   }, [setSelected]);

//   // Update geojson whenever drones change
//   useEffect(() => {
//     const map = mapRef.current;
//     if (!map || !loadedRef.current) return;

//     const points = buildPointsGeoJSON(useDroneStore.getState().drones);
//     const lines = buildLinesGeoJSON(useDroneStore.getState().drones);

//     map.getSource("drones")?.setData(points);
//     map.getSource("paths")?.setData(lines);

//     if (points.features.length && !map.__fitOnce) {
//       const coords = points.features.map((f) => f.geometry.coordinates);
//       const bounds = coords.reduce(
//         (b, c) => b.extend(c),
//         new mapboxgl.LngLatBounds(coords[0], coords[0])
//       );
//       map.fitBounds(bounds, { padding: 60, duration: 600 });
//       map.__fitOnce = true;
//     }
//   }, [drones]);

//   // Thicken selected path on highlight change
//   useEffect(() => {
//     const map = mapRef.current;
//     if (!map || !loadedRef.current || !map.getLayer("paths")) return;
//     map.setPaintProperty("paths", "line-width", [
//       "case",
//       ["==", ["get", "id"], highlightedId || ""],
//       4,
//       2,
//     ]);
//   }, [highlightedId]);

//   return <div ref={containerRef} className="absolute inset-0" />;
// }


// src/map/MapView.jsx
import "mapbox-gl/dist/mapbox-gl.css";
import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import useDroneStore from "../store";
import { buildLinesGeoJSON, buildPointsGeoJSON } from "../utils/geo";
import { fmtDuration } from "../utils/format";

// ---- Mapbox token (must be a real pk.* token in .env) ----
const token = (import.meta.env.VITE_MAPBOX_TOKEN || "").trim();
if (!token || !token.startsWith("pk.")) {
  throw new Error("Missing/invalid VITE_MAPBOX_TOKEN in .env (must start with pk.)");
}
mapboxgl.accessToken = token;

export default function MapView() {
  const containerRef = useRef(null);
  const mapRef = useRef(null);      // Map instance
  const loadedRef = useRef(false);  // style 'load' flag
  const popupRef = useRef(null);

  const { drones, highlightedId, setSelected } = useDroneStore();

  // One-time init (guard StrictMode double-mount)
  useEffect(() => {
    if (mapRef.current) return; // already created

    // Ensure container is empty before making a new map
    if (containerRef.current) containerRef.current.innerHTML = "";

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: "mapbox://styles/mapbox/dark-v11",
      center: [35.93, 31.95],
      zoom: 12,
    });
    mapRef.current = map;

    map.on("load", async () => {
      loadedRef.current = true;

      // ---- Add rotated drone icons via ImageBitmap (fixes mismatched image size) ----
      async function drawArrowCanvas(color, size = 64) {
        const c = document.createElement("canvas");
        c.width = c.height = size;
        const ctx = c.getContext("2d");
        ctx.clearRect(0, 0, size, size);
        ctx.save();
        ctx.translate(size / 2, size / 2);
        ctx.fillStyle = color;
        ctx.strokeStyle = color;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.lineWidth = Math.max(2, size / 16);
        ctx.beginPath();
        ctx.moveTo(0, -size * 0.32);
        ctx.lineTo(size * 0.24, size * 0.16);
        ctx.lineTo(0, size * 0.04);
        ctx.lineTo(-size * 0.24, size * 0.16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        return c;
      }
      async function addDroneImages(m) {
        if (m.hasImage("drone-green")) m.removeImage("drone-green");
        if (m.hasImage("drone-red")) m.removeImage("drone-red");
        const greenBmp = await createImageBitmap(await drawArrowCanvas("#10b981", 64));
        const redBmp   = await createImageBitmap(await drawArrowCanvas("#ef4444", 64));
        m.addImage("drone-green", greenBmp, { pixelRatio: 1 });
        m.addImage("drone-red",   redBmp,   { pixelRatio: 1 });
      }
      await addDroneImages(map);

      // ---- Sources ----
      if (!map.getSource("drones")) {
        map.addSource("drones", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
      }
      if (!map.getSource("paths")) {
        map.addSource("paths", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
      }

      // ---- Layers ----
      if (!map.getLayer("paths")) {
        map.addLayer({
          id: "paths",
          type: "line",
          source: "paths",
          paint: {
            "line-color": ["case", ["==", ["get","allowed"], true], "#10b981", "#ef4444"],
            "line-width": 2,
            "line-opacity": 0.85,
          },
        });
      }
      if (!map.getLayer("drones")) {
        map.addLayer({
          id: "drones",
          type: "symbol",
          source: "drones",
          layout: {
            "icon-image": ["case", ["==", ["get","allowed"], true], "drone-green", "drone-red"],
            "icon-allow-overlap": true,
            "icon-size": 0.6,
            "icon-rotate": ["to-number", ["get","yaw"]],
            "icon-rotation-alignment": "map",
          },
        });
      }

      // ---- Popup (single instance) ----
      popupRef.current = new mapboxgl.Popup({ closeButton: false, closeOnClick: false });

      // Hover popup
      map.on("mousemove", "drones", (e) => {
        const f = e.features?.[0];
        if (!f) return;
        const p = f.properties;
        const elapsed = Date.now() - Number(p.firstSeen);
        popupRef.current
          .setLngLat(e.lngLat)
          .setHTML(`
            <div class="text-sm">
              <div class="font-semibold">${p.name || "Drone"}</div>
              <div>Altitude: ${p.altitude} m</div>
              <div>Flight time: ${fmtDuration(elapsed)}</div>
            </div>
          `)
          .addTo(map);
      });
      map.on("mouseleave", "drones", () => popupRef.current?.remove());

      // Click select
      map.on("click", "drones", (e) => {
        const f = e.features?.[0];
        if (!f) return;
        setSelected(f.properties.id);
        map.flyTo({ center: f.geometry.coordinates, zoom: 14, speed: 0.8 });
      });
    });

    return () => {
      try { mapRef.current?.remove(); } finally {
        mapRef.current = null;
        loadedRef.current = false;
      }
    };
  }, [setSelected]);

  // Update GeoJSON whenever drones change
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loadedRef.current) return;

    const points = buildPointsGeoJSON(useDroneStore.getState().drones);
    const lines  = buildLinesGeoJSON(useDroneStore.getState().drones);

    map.getSource("drones")?.setData(points);
    map.getSource("paths")?.setData(lines);

    // Initial fit to bounds on first data
    if (points.features.length && !map.__fitOnce) {
      const coords = points.features.map(f => f.geometry.coordinates);
      const bounds = coords.reduce(
        (b, c) => b.extend(c),
        new mapboxgl.LngLatBounds(coords[0], coords[0])
      );
      map.fitBounds(bounds, { padding: 60, duration: 600 });
      map.__fitOnce = true;
    }
  }, [drones]);

  // Thicken highlighted path
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loadedRef.current || !map.getLayer("paths")) return;
    map.setPaintProperty(
      "paths",
      "line-width",
      ["case", ["==", ["get","id"], highlightedId || ""], 4, 2]
    );
  }, [highlightedId]);

  return <div ref={containerRef} className="absolute inset-0" />;
}
