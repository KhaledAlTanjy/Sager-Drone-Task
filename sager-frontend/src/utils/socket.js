import { io } from "socket.io-client";

export function connectSocket(onMessage) {
//   const url = import.meta.env.VITE_SOCKET_URL || "http://localhost:3000";
const url = import.meta.env.VITE_SOCKET_URL || window.location.origin;
  const socket = io(url, { transports: ["polling"] });

  socket.on("connect", () => {
    // console.debug("socket connected", socket.id);
  });

  socket.on("message", (payload) => {
    // payload is a GeoJSON FeatureCollection (from backend)
    onMessage?.(payload);
  });

  socket.on("disconnect", () => {
    // console.debug("socket disconnected");
  });

  return {
    close: () => {
      // eslint-disable-next-line no-empty
      try { socket.close(); } catch {}
    },
  };
}
