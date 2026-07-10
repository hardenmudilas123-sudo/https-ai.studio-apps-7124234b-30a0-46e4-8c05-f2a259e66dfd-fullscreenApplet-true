import React, { useState, useEffect } from 'react';
import { 
  Wifi, Battery, Bluetooth, Volume2, ArrowLeft, Square, Circle, 
  Sparkles, PenTool, Eraser, Check, RotateCcw, HelpCircle, CornerDownLeft
} from 'lucide-react';

interface S23FrameProps {
  children: React.ReactNode;
  activeApp: string;
  onHomeClick: () => void;
  onBackClick: () => void;
  wallpaperClass: string;
  sPenActive: boolean;
  setSPenActive: (active: boolean) => void;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  isDrawingMode: boolean;
  setIsDrawingMode: (active: boolean) => void;
  drawColor: string;
  setDrawColor: (color: string) => void;
  drawSize: number;
  setDrawSize: (size: number) => void;
  onClearOverlay: () => void;
}

export default function S23Frame({
  children,
  activeApp,
  onHomeClick,
  onBackClick,
  wallpaperClass,
  sPenActive,
  setSPenActive,
  canvasRef,
  isDrawingMode,
  setIsDrawingMode,
  drawColor,
  setDrawColor,
  drawSize,
  setDrawSize,
  onClearOverlay
}: S23FrameProps) {
  const [time, setTime] = useState('');
  const [battery, setBattery] = useState(88);
  const [isFlipped, setIsFlipped] = useState(false);
  const [wifiOn, setWifiOn] = useState(true);
  const [bluetoothOn, setBluetoothOn] = useState(true);

  // Update time
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  // Simulate Battery drains slightly over time
  useEffect(() => {
    const interval = setInterval(() => {
      setBattery(b => (b > 5 ? b - 1 : 99));
    }, 180000);
    return () => clearInterval(interval);
  }, []);

  // Free S-Pen drawing handlers for the system-wide transparent S-Pen overlay
  const [isDrawing, setIsDrawing] = useState(false);
  const tempDrawCanvas = canvasRef;

  const getCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!tempDrawCanvas.current) return { x: 0, y: 0 };
    const canvas = tempDrawCanvas.current;
    const rect = canvas.getBoundingClientRect();
    
    // Check if Touch or Mouse
    if ('touches' in e) {
      if (e.touches.length === 0) return { x: 0, y: 0 };
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top
      };
    } else {
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawingMode || !tempDrawCanvas.current) return;
    const { x, y } = getCoordinates(e);
    const ctx = tempDrawCanvas.current.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = drawColor;
    ctx.lineWidth = drawSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !isDrawingMode || !tempDrawCanvas.current) return;
    e.preventDefault(); // Stop scrolling on touch
    const { x, y } = getCoordinates(e);
    const ctx = tempDrawCanvas.current.getContext('2d');
    if (!ctx) return;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const toggleSPenSlot = () => {
    const nextState = !sPenActive;
    setSPenActive(nextState);
    if (nextState) {
      setIsDrawingMode(true);
    } else {
      setIsDrawingMode(false);
    }
  };

  return (
    <div className="flex flex-col xl:flex-row items-center justify-center gap-8 w-full max-w-6xl mx-auto py-4 px-2">
      
      {/* 1. Control / Physical presentation panel */}
      <div className="flex flex-col gap-4 w-full xl:w-72 bg-slate-900/60 border border-slate-800 rounded-3xl p-5 backdrop-blur-md">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
          <Sparkles className="w-5 h-5 text-amber-500" />
          <h2 className="font-sans font-bold text-sm tracking-tight text-slate-100 uppercase">S23 Ultra Centre Phys</h2>
        </div>
        
        <p className="text-xs text-slate-400 leading-relaxed">
          Bienvenue sur le simulateur virtuel du <b>Samsung Galaxy S23 Ultra</b> fonctionnant avec <b>One UI</b>.
        </p>

        <div className="space-y-3 pt-2">
          {/* Flip Device */}
          <button
            id="btn-flip-device"
            onClick={() => setIsFlipped(!isFlipped)}
            className="w-full flex items-center justify-between text-xs bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-xl text-slate-200 transition-colors"
          >
            <span>👁️ Retourner le smartphone</span>
            <span className="font-semibold text-[10px] text-amber-400 uppercase">
              {isFlipped ? 'Vue Face' : 'Vue Dos (Appareil)'}
            </span>
          </button>

          {/* Quick System Settings */}
          <div className="bg-slate-950 p-3 rounded-xl space-y-2.5">
            <h3 className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">État Matériel</h3>
            
            <div className="flex justify-between items-center text-xs text-slate-300">
              <span>Batterie (S23 Ultra)</span>
              <span className="font-mono text-emerald-400 font-bold">{battery}%</span>
            </div>
            
            <div className="flex justify-between items-center text-xs text-slate-300">
              <span>Wi-Fi 6E</span>
              <button 
                id="btn-toggle-wifi"
                onClick={() => setWifiOn(!wifiOn)} 
                className={`px-2 py-0.5 rounded text-[10px] font-bold ${wifiOn ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}
              >
                {wifiOn ? 'Actif' : 'Bloqué'}
              </button>
            </div>

            <div className="flex justify-between items-center text-xs text-slate-300">
              <span>Bluetooth 5.3</span>
              <button 
                id="btn-toggle-bt"
                onClick={() => setBluetoothOn(!bluetoothOn)} 
                className={`px-2 py-0.5 rounded text-[10px] font-bold ${bluetoothOn ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}
              >
                {bluetoothOn ? 'Actif' : 'Bloqué'}
              </button>
            </div>
          </div>

          {/* S-Pen Stylus Box */}
          <div className="bg-slate-950 p-3 rounded-xl border border-indigo-900/30">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
                <PenTool className="w-3 h-3 text-indigo-400" />
                Stylet S Pen
              </span>
              <span className={`w-2 h-2 rounded-full ${sPenActive ? 'bg-indigo-400 animate-pulse' : 'bg-slate-600'}`}></span>
            </div>
            
            <p className="text-[11px] text-slate-400 mb-2 leading-snug">
              Retirez le stylet du coin inférieur pour annoter l'écran ou dessiner dans <i>Samsung Notes</i> !
            </p>

            <button
              id="btn-toggle-spen"
              onClick={toggleSPenSlot}
              className={`w-full py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${
                sPenActive 
                  ? 'bg-rose-600 hover:bg-rose-700 text-white' 
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md'
              }`}
            >
              {sPenActive ? '📥 Insérer et ranger le S Pen' : '✒️ Sortir le Stylet S Pen'}
            </button>
          </div>
        </div>

        {/* Tip section */}
        <div className="text-[10px] text-slate-500 border-t border-slate-800/60 pt-2 flex items-start gap-1">
          <HelpCircle className="w-3.5 h-3.5 shrink-0 text-slate-600 mt-0.5" />
          <span>Essayez d'utiliser le Package Installer pour uploader et tester des APKs !</span>
        </div>
      </div>

      {/* 2. Physical Smartphone chassis */}
      <div className="relative select-none transition-transform duration-500 ease-out">
        {/* Physical buttons on right bezel */}
        <div className="absolute right-[-3px] top-28 w-[4px] h-[35px] bg-slate-700 rounded-l shadow-md z-0"></div>
        <div className="absolute right-[-3px] top-44 w-[4px] h-[55px] bg-slate-700 rounded-l shadow-md z-0"></div>

        {!isFlipped ? (
          /* FRONT SIDE S23 ULTRA */
          <div className="w-[375px] h-[780px] bg-slate-950 rounded-[48px] p-[10px] shadow-[0_25px_60px_-15px_rgba(0,0,0,1)] border-4 border-slate-800 relative ring-1 ring-slate-700 overflow-hidden flex flex-col justify-between">
            
            {/* Screen edge curve borders */}
            <div className="absolute inset-0 rounded-[44px] border border-slate-900 pointer-events-none z-50"></div>
            
            {/* Top selfie punch hole & speaker grill inside frame */}
            <div className="absolute top-1.5 left-1/2 transform -translate-x-1/2 w-48 h-[3px] bg-black rounded-b pointer-events-none z-50"></div>
            <div className="absolute top-4 left-1/2 transform -translate-x-1/2 w-[11px] h-[11px] bg-slate-900 rounded-full border-2 border-slate-950 pointer-events-none z-50 flex items-center justify-center">
              <div className="w-[4px] h-[4px] bg-indigo-950 rounded-full"></div>
            </div>

            {/* S-Pen Active Canvas Overlay */}
            {isDrawingMode && (
              <div className="absolute inset-[10px] rounded-[38px] overflow-hidden z-40 pointer-events-auto">
                <canvas
                  id="spen-overlay-canvas"
                  ref={canvasRef}
                  width={355}
                  height={760}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  className="absolute inset-0 w-full h-full cursor-crosshair z-40 pointer-events-auto bg-transparent"
                ></canvas>

                {/* S-Pen drawing controls toolbar inside the overlay */}
                <div className="absolute bottom-16 left-4 right-4 bg-slate-900/95 border border-slate-800 rounded-2xl p-2 shadow-2xl z-50 flex items-center justify-between backdrop-blur-md">
                  <div className="flex items-center gap-1.5">
                    <div className="p-1.5 bg-indigo-950 text-indigo-400 rounded-lg">
                      <PenTool className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-bold text-slate-200">S Pen Activé</span>
                  </div>

                  {/* Colors */}
                  <div className="flex gap-1">
                    {['#f43f5e', '#10b981', '#3b82f6', '#f59e0b', '#ffffff'].map((c) => (
                      <button
                        key={c}
                        onClick={() => setDrawColor(c)}
                        className={`w-4 h-4 rounded-full border-2 transition-transform ${drawColor === c ? 'scale-125 border-indigo-400' : 'border-transparent'}`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      id="btn-clear-canvas"
                      onClick={onClearOverlay}
                      title="Effacer le dessin"
                      className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      id="btn-hide-tools"
                      onClick={() => setIsDrawingMode(false)}
                      title="Masquer le stylet temporairement"
                      className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[9px] font-bold"
                    >
                      Masquer
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* SCREEN CONTENT AREA */}
            <div className={`w-full h-full rounded-[38px] overflow-hidden relative flex flex-col justify-between ${wallpaperClass}`}>
              
              {/* STATUS BAR (Android Status Bar in S23) */}
              <div className="h-9 px-6 flex items-center justify-between text-white text-xs select-none z-30 font-semibold pt-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="font-medium tracking-tight text-[11px] drop-shadow-sm">{time}</span>
                  <span className="text-[8px] bg-orange-600 text-white font-black px-1 py-0.2 rounded-md tracking-tighter shadow-sm">Orange RDC</span>
                </div>
                
                <div className="flex items-center gap-1.5 text-[10px] drop-shadow-sm">
                  {sPenActive && (
                    <PenTool className="w-3 h-3 text-indigo-300 animate-pulse" title="S-Pen Connecté" />
                  )}
                  {wifiOn && <Wifi className="w-3 h-3" />}
                  {bluetoothOn && <Bluetooth className="w-3 h-3" />}
                  <Volume2 className="w-3 h-0.5 hidden sm:inline" />
                  <span className="font-mono font-bold tracking-tighter text-[9px] bg-black/20 px-1 py-0.5 rounded">{battery}%</span>
                  <Battery className="w-3.5 h-3.5 fill-current" />
                </div>
              </div>

              {/* ACTIVE SYSTEM APP SCREEN */}
              <div className="flex-grow w-full h-[calc(100%-80px)] overflow-hidden relative z-20">
                {children}
              </div>

              {/* NAVIGATION BAR Gestures/Buttons (One UI classic bar) */}
              <div className="h-10 px-14 flex items-center justify-between bg-black/40 backdrop-blur-md rounded-b-[38px] text-slate-400 z-30 border-t border-white/5">
                <button
                  id="nav-back-btn"
                  onClick={onBackClick}
                  className="p-2 hover:text-white transition-colors active:scale-90 duration-75"
                  title="Retour arrière"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  id="nav-home-btn"
                  onClick={onHomeClick}
                  className="p-2 hover:text-white transition-colors active:scale-90 duration-75"
                  title="Écran d'accueil"
                >
                  <Circle className="w-4 h-4 fill-current text-slate-300/60" />
                </button>
                <button
                  id="nav-recents-btn"
                  onClick={onHomeClick} // Recents goes home or resets in our mock app
                  className="p-2 hover:text-white transition-colors active:scale-90 duration-75"
                  title="Applications récentes"
                >
                  <Square className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>

            {/* Bottom physical stylus insertion simulation visual highlight */}
            <button
              id="btn-stylus-bottom"
              onClick={toggleSPenSlot}
              className="absolute bottom-2.5 right-10 w-6 h-[4px] rounded-t bg-indigo-500 pointer-events-auto z-40 cursor-pointer hover:bg-indigo-300"
              title="Cliquer pour sortir le S-Pen"
            ></button>
          </div>
        ) : (
          /* REAR SIDE S23 ULTRA DESIGN */
          <div className="w-[375px] h-[780px] bg-slate-900 rounded-[48px] p-6 shadow-[0_25px_60px_-15px_rgba(0,0,0,1)] border-4 border-slate-800 relative ring-1 ring-slate-700 flex flex-col justify-between">
            
            {/* Top Samsung premium logo */}
            <div className="w-full text-center mt-12 tracking-[4px] text-slate-500 font-bold text-xs uppercase select-none">
              SAMSUNG
            </div>

            {/* S23 Ultra Camera Cluster */}
            <div className="absolute top-10 left-8 flex flex-row gap-4">
              {/* Column 1: Triple circular lenses (200MP Main, Ultra-Wide, Telephoto 10x) */}
              <div className="flex flex-col gap-5">
                {/* 200MP wide */}
                <div className="w-14 h-14 bg-black rounded-full border border-slate-700 shadow-inner flex items-center justify-center p-2 relative">
                  <div className="w-10 h-10 bg-slate-950 rounded-full border-2 border-slate-800 flex items-center justify-center">
                    <div className="w-4 h-4 bg-emerald-950 rounded-full border border-indigo-500/50 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                    </div>
                  </div>
                  <div className="absolute right-[-4px] top-4 text-[7px] text-slate-500 font-mono font-bold uppercase rotate-95">200MP</div>
                </div>

                {/* Ultra-wide */}
                <div className="w-13 h-13 bg-black rounded-full border border-slate-700 shadow-inner flex items-center justify-center p-2">
                  <div className="w-9 h-9 bg-slate-950 rounded-full border border-slate-800 flex items-center justify-center">
                    <div className="w-3.5 h-3.5 bg-emerald-950 rounded-full flex items-center justify-center">
                      <div className="w-1 h-1 bg-teal-300 rounded-full"></div>
                    </div>
                  </div>
                </div>

                {/* Telephoto 10x Periscope zoom */}
                <div className="w-13 h-13 bg-black rounded-full border border-slate-700 shadow-inner flex items-center justify-center p-2">
                  <div className="w-9 h-9 bg-slate-950 rounded-full border border-slate-800 flex items-center justify-center relative">
                    {/* Periscope square shape center */}
                    <div className="w-4 h-4 bg-slate-900 border border-slate-700 rounded-sm"></div>
                  </div>
                </div>
              </div>

              {/* Column 2: Flash, Laser Autofocus, and Secondary Telephoto 3x */}
              <div className="flex flex-col gap-6 pt-3 pl-1">
                {/* Laser sensor */}
                <div className="w-6 h-6 bg-slate-950 rounded-full border border-rose-950/80 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-rose-600 rounded-full animate-ping"></div>
                </div>

                {/* Flash LED */}
                <div className="w-6 h-6 bg-slate-800 rounded-full border border-amber-400 flex items-center justify-center">
                  <div className="w-3.5 h-3.5 bg-amber-200 rounded-full"></div>
                </div>

                {/* telephoto 3x */}
                <div className="w-11 h-11 bg-black rounded-full border border-slate-700 shadow-inner flex items-center justify-center p-1.5">
                  <div className="w-7 h-7 bg-slate-950 rounded-full border border-slate-800 flex items-center justify-center">
                    <div className="w-2.5 h-2.5 bg-indigo-950 rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Middle decorative details */}
            <div className="px-6 py-4 bg-slate-800/10 border border-slate-700/20 rounded-2xl mx-4 text-center mt-20">
              <span className="text-[10px] font-bold text-slate-400 block tracking-widest uppercase mb-1">
                Snapdragon® 8 Gen 2 Mobile Platform
              </span>
              <p className="text-[9px] text-slate-500 leading-relaxed">
                Gravure TSMC 4nm &bull; One UI 6 &bull; Antenne 5G MIMO dynamique
              </p>
            </div>

            {/* Bottom stylus S-Pen insertion point indicator */}
            <div className="w-full flex justify-between items-center px-8 mb-4">
              <div className="text-[10px] text-slate-500 font-mono">
                Model: SM-S918B/DS
              </div>
              <div className="flex flex-col items-center gap-1">
                <div className="w-8 h-8 rounded-full bg-indigo-600/80 ring-2 ring-indigo-500 flex items-center justify-center border border-slate-900">
                  <PenTool className="w-4 h-4 text-white" />
                </div>
                <span className="text-[9px] text-slate-400 font-bold uppercase">S-Pen Inn</span>
              </div>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
