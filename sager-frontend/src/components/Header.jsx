export default function Header() {
  return (
    <div className="h-14 border-b border-gray-800 flex items-center justify-between px-4">
      <div className="flex items-center gap-3">
        <img src="/icons/dashboard-svgrepo-com-2.svg" className="w-5 h-5" />
        <span className="font-semibold tracking-wide">SAGER • Drone Flying</span>
      </div>
      <div className="flex items-center gap-4">
        <img src="/icons/capture-svgrepo-com.svg" className="w-5 h-5" />
        <img src="/icons/language-svgrepo-com.svg" className="w-5 h-5" />
        <img src="/icons/bell.svg" className="w-5 h-5" />
        <div className="flex items-center gap-2">
          <img src="/icons/drone.svg" className="w-5 h-5" />
          <span className="text-sm opacity-70">Technical Support</span>
        </div>
      </div>
    </div>
  );
}

