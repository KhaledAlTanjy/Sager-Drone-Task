export function buildPointsGeoJSON(drones) {
  const features = [];
  drones.forEach((d) => {
    features.push({
      type: "Feature",
      geometry: { type: "Point", coordinates: d.coords },
      properties: {
        id: d.id,
        registration: d.registration,
        altitude: d.altitude,
        yaw: d.yaw,
        allowed: d.allowed,
        firstSeen: d.firstSeen,
        lastSeen: d.lastSeen,
        name: d.name,
      },
    });
  });
  return { type: "FeatureCollection", features };
}

export function buildLinesGeoJSON(drones) {
  const features = [];
  drones.forEach((d) => {
    if (d.path.length < 2) return;
    features.push({
      type: "Feature",
      geometry: { type: "LineString", coordinates: d.path },
      properties: { id: d.id, allowed: d.allowed },
    });
  });
  return { type: "FeatureCollection", features };
}
