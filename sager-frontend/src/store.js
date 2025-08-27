import { create } from "zustand";

/**
 * Drone shape:
 * {
 *   id, name, registration, altitude, yaw,
 *   coords: [lng,lat],
 *   path: Array<[lng,lat]>,
 *   firstSeen: number, lastSeen: number,
 *   allowed: boolean
 * }
 */

const useDroneStore = create((set, get) => ({
  drones: new Map(),
  selectedId: null,
  highlightedId: null,

  upsertFromFeatureCollection: (fc) => {
    // fc: GeoJSON FeatureCollection with features[0] a Point
    const now = Date.now();
    const m = new Map(get().drones);

    for (const f of fc.features || []) {
      const p = f.properties || {};
      const id = p.serial;
      const [lng, lat] = f.geometry?.coordinates || [0, 0];

      if (!id) continue;

      const reg = String(p.registration || "");
      // Allowed if token after '-' starts with B (per task)
      const regPart = reg.includes("-") ? reg.split("-")[1] : reg;
      const allowed = (regPart || "").startsWith("B");

      const prev = m.get(id);
      const base = prev || {
        id,
        name: p.Name || "Drone",
        registration: reg,
        altitude: p.altitude || 0,
        yaw: p.yaw || 0,
        coords: [lng, lat],
        path: [],
        firstSeen: now,
        lastSeen: now,
        allowed,
      };

      base.altitude = p.altitude || 0;
      base.yaw = p.yaw || 0;
      base.coords = [lng, lat];
      base.registration = reg;
      base.allowed = allowed;
      base.lastSeen = now;
      base.path = prev ? [...prev.path, [lng, lat]] : [[lng, lat]];
      m.set(id, base);
    }
    set({ drones: m });
  },

  setSelected: (id) => set({ selectedId: id }),
  setHighlighted: (id) => set({ highlightedId: id }),

  greenCount: () => {
    let n = 0;
    for (const d of get().drones.values()) if (d.allowed) n++;
    return n;
  },
  redCount: () => {
    let n = 0;
    for (const d of get().drones.values()) if (!d.allowed) n++;
    return n;
  },
}));

export default useDroneStore;

