import clsx from "classnames";
import useDroneStore from "../store";
import { fmtDuration } from "../utils/format";

export default function SidePanel() {
  const { drones, selectedId, setSelected, setHighlighted, redCount } = useDroneStore();
  const list = Array.from(drones.values()).sort((a,b)=>a.name.localeCompare(b.name));

  return (
    <aside className="w-[320px] border-r border-gray-800 hidden md:flex flex-col">
      <div className="p-3 border-b border-gray-800">
        <div className="text-xs uppercase text-gray-400">Drones</div>
        <div className="text-2xl font-bold">Drone Flying</div>
      </div>

      <div className="flex-1 overflow-auto scroll-thin">
        {list.map((d)=>(
          <button
            key={d.id}
            className={clsx(
              "w-full text-left px-3 py-3 border-b border-gray-900 hover:bg-gray-900/40 transition",
              selectedId===d.id && "bg-gray-900/70"
            )}
            onClick={()=>{
              setSelected(d.id);
              setHighlighted(d.id);
              window.dispatchEvent(new CustomEvent("fly-to-drone",{detail:{id:d.id}}));
            }}
            onMouseEnter={()=>setHighlighted(d.id)}
            onMouseLeave={()=>setHighlighted(null)}
          >
            <div className="flex items-center gap-2">
              <div className={clsx("w-2 h-2 rounded-full",
                d.allowed ? "bg-emerald-500" : "bg-red-500")} />
              <div className="flex-1">
                <div className="font-medium">{d.name}</div>
                <div className="text-xs text-gray-400">
                  Reg: {d.registration} • Alt: {d.altitude}m • Time: {fmtDuration(Date.now()-d.firstSeen)}
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="p-3 border-t border-gray-800 flex items-center justify-between">
        <div className="text-sm text-gray-400">Unsafe (Red) Drones</div>
        <div className="px-3 py-1 rounded bg-red-500/10 text-red-400 font-semibold">
          {redCount()}
        </div>
      </div>
    </aside>
  );
}
