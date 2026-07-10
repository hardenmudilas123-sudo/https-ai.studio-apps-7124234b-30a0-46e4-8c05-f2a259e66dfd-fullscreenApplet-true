import React, { useState } from 'react';
import { 
  Camera, Aperture, RefreshCw, ZoomIn, ZoomOut, Sparkles, Filter, Sliders, Image as ImageIcon, Circle
} from 'lucide-react';
import { GalleryPhoto } from '../types';

interface CameraAppProps {
  onPhotoCaptured: (photo: GalleryPhoto) => void;
  photos: GalleryPhoto[];
  onOpenGallery: () => void;
}

// Pictures that change based on zoom to simulate the actual 100x optical/digital hybrid space zoom of S23 Ultra!
const ZOOM_IMAGES: { [key: string]: { url: string; title: string; desc: string } } = {
  '1x': {
    url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=400',
    title: 'Vue panoramique des Alpes',
    desc: 'Grand angle standard. Paysage alpin magnifique.'
  },
  '3x': {
    url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&q=80&w=400',
    title: 'Petit chalet au creux de la vallée',
    desc: 'Zoom optique 3x intermédiaire sans aucune perte de pixels.'
  },
  '10x': {
    url: 'https://images.unsplash.com/photo-1548247416-ec66f4900b2e?auto=format&fit=crop&q=80&w=400',
    title: 'Oiseau perché sur le toit du chalet',
    desc: 'Zoom optique 10x de précision. Les détails restent extrêmement précis.'
  },
  '30x': {
    url: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=400',
    title: 'Visage de l\'oiseau exotique',
    desc: 'Space Zoom 30x assisté par processeur de traitement d\'image NPU.'
  },
  '100x': {
    url: 'https://images.unsplash.com/photo-1522030299830-16b8d3d049fe?auto=format&fit=crop&q=80&w=400',
    title: 'Cratères lunaires géants',
    desc: 'L\'algorithme ultra-zoom 100x reconstruit la surface de la Lune grâce à l\'IA !'
  }
};

export default function CameraApp({ onPhotoCaptured, photos, onOpenGallery }: CameraAppProps) {
  const [zoom, setZoom] = useState<'1x' | '3x' | '10' | '30' | '100'>('1x');
  const [activeMode, setActiveMode] = useState<'photo' | 'portrait' | 'night' | 'video'>('photo');
  const [flashOn, setFlashOn] = useState(false);
  const [showFlashOverlay, setShowFlashOverlay] = useState(false);
  const [cameraFilter, setCameraFilter] = useState('Standard');

  const handleShoot = () => {
    // Shutter flash animation trigger
    setShowFlashOverlay(true);
    setTimeout(() => {
      setShowFlashOverlay(false);
    }, 150);

    // Create a new Gallery photo element
    const activeZoomKey = zoom === '10' ? '10x' : zoom === '30' ? '30x' : zoom === '100' ? '100x' : zoom;
    const currentSubject = ZOOM_IMAGES[activeZoomKey] || ZOOM_IMAGES['1x'];

    const newPhoto: GalleryPhoto = {
      id: 'photo-' + Date.now(),
      url: currentSubject.url,
      timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      zoomLevel: activeZoomKey,
      filter: activeMode === 'night' ? 'Mode Nuit' : activeMode === 'portrait' ? 'Portrait Bokeh' : cameraFilter,
      title: `${currentSubject.title} (S23 Ultra Capture)`
    };

    onPhotoCaptured(newPhoto);
  };

  const getZoomLabel = () => {
    if (zoom === '10') return '10x';
    if (zoom === '30') return '30x';
    if (zoom === '100') return '100x';
    return zoom;
  };

  const activeZoomKey = zoom === '10' ? '10x' : zoom === '30' ? '30x' : zoom === '100' ? '100x' : zoom;
  const activeImage = ZOOM_IMAGES[activeZoomKey] || ZOOM_IMAGES['1x'];

  return (
    <div className="flex flex-col h-full bg-black text-slate-100 font-sans relative select-none">
      
      {/* 1. Camera Top controls */}
      <div className="h-12 bg-black px-4 flex items-center justify-between text-xs z-10 shrink-0">
        <button
          id="btn-camera-flash"
          onClick={() => setFlashOn(!flashOn)}
          className={`font-semibold p-1.5 rounded-lg transition-all ${flashOn ? 'bg-amber-500/20 text-amber-400' : 'text-slate-400'}`}
        >
          ⚡ {flashOn ? 'Flash ON' : 'Flash OFF'}
        </button>

        <span className="text-[10px] font-extrabold text-slate-400 tracking-widest uppercase font-mono">
          200 Megapixels Active
        </span>

        <button
          id="btn-camera-filter"
          onClick={() => {
            const filters = ['Standard', 'Chaud', 'Froid', 'Vivid', 'Nostalgie'];
            const currentIdx = filters.indexOf(cameraFilter);
            setCameraFilter(filters[(currentIdx + 1) % filters.length]);
          }}
          className="text-slate-400 hover:text-white flex items-center gap-1 font-bold text-[10px]"
          title="Changer de filtre de coloration"
        >
          <Filter className="w-3.5 h-3.5" />
          <span>{cameraFilter}</span>
        </button>
      </div>

      {/* 2. CAMERA VIEWPORT DIALOG */}
      <div className="flex-grow bg-slate-950 relative overflow-hidden flex items-center justify-center">
        
        {/* Shutter flash animation overlay */}
        {showFlashOverlay && (
          <div className="absolute inset-0 bg-white z-50 animate-pulse duration-100 flex items-center justify-center pointer-events-none"></div>
        )}

        {/* Viewfinder simulation with dynamic zoom crop scale */}
        <div className="w-full h-full relative group">
          <img
            src={activeImage.url}
            alt="Viewfinder preview"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-all duration-700 ease-in-out"
            style={{
              filter: 
                activeMode === 'night' ? 'brightness(1.1) contrast(1.05) saturate(1.15)' :
                activeMode === 'portrait' ? 'contrast(1.02) saturate(1.05)' :
                cameraFilter === 'Chaud' ? 'sepia(0.2) saturate(1.15)' :
                cameraFilter === 'Froid' ? 'hue-rotate(15deg) saturate(1.08)' :
                cameraFilter === 'Vivid' ? 'saturate(1.4)' :
                cameraFilter === 'Nostalgie' ? 'sepia(0.35) brightness(0.95)' : 'none'
            }}
          />

          {/* Portrait mode background blur simulation overlay */}
          {activeMode === 'portrait' && (
            <div className="absolute inset-0 border-[35px] border-black/10 backdrop-blur-[3px] pointer-events-none rounded-xl transition-all">
              <div className="absolute top-4 left-4 text-[9px] bg-indigo-500/80 text-white font-bold p-1 rounded font-mono uppercase tracking-widest leading-none">
                BOKEH 3x Optique
              </div>
            </div>
          )}

          {/* Grid Viewfinder lines helper */}
          <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none">
            <div className="border-r border-b border-white/10"></div>
            <div className="border-r border-b border-white/10"></div>
            <div className="border-b border-white/10"></div>
            <div className="border-r border-b border-white/10"></div>
            <div className="border-r border-b border-white/10"></div>
            <div className="border-b border-white/10"></div>
            <div className="border-r border-white/10"></div>
            <div className="border-r border-white/10"></div>
            <div></div>
          </div>

          {/* Text indicator overlay explaining the zoom item */}
          <div className="absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur-md p-2 rounded-xl text-left border border-white/5 pointer-events-none">
            <div className="flex items-center justify-between">
              <span className="text-[9.5px] font-mono text-indigo-400 font-bold uppercase tracking-wider">{getZoomLabel()} Space Zoom</span>
              <span className="text-[10px] font-mono bg-white/20 px-1 py-0.2 rounded font-black text-white">{activeMode.toUpperCase()}</span>
            </div>
            <h5 className="text-[10.5px] font-bold text-slate-100 mt-1 truncate">{activeImage.title}</h5>
            <p className="text-[9px] text-slate-400 leading-normal line-clamp-1 mt-0.5">{activeImage.desc}</p>
          </div>
        </div>

      </div>

      {/* 3. MULTIPLE CAMERA ZOOM CONTROLLERS ROW */}
      <div className="bg-black/90 p-3 flex flex-col items-center gap-2shrink-0">
        
        {/* Absolute Zoom Picker buttons */}
        <div className="flex gap-1.5 p-1 bg-slate-900 rounded-full border border-slate-800 shrink-0 select-none scale-90">
          {(['1x', '3x', '10', '30', '100'] as const).map((zVal) => (
            <button
              key={zVal}
              id={`btn-zoom-value-${zVal}`}
              onClick={() => setZoom(zVal)}
              className={`w-10 h-10 rounded-full text-[10.5px] font-black transition-all cursor-pointer flex items-center justify-center ${
                zoom === zVal 
                  ? 'bg-amber-500 text-slate-950 scale-110 shadow shadow-amber-500/20 shadow-md font-black' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {zVal === '10' ? '10x' : zVal === '30' ? '30x' : zVal === '100' ? '100x' : zVal}
            </button>
          ))}
        </div>

        {/* Carousel modes */}
        <div className="flex gap-4 overflow-x-auto scrollbar-none text-[10.5px] font-bold text-slate-500 py-1 uppercase select-none w-full max-w-xs justify-center border-t border-slate-905 mt-1.5">
          {[
            { id: 'portrait' as const, label: 'Portrait' },
            { id: 'photo' as const, label: 'Photo' },
            { id: 'night' as const, label: 'Nuit 🌙' },
            { id: 'video' as const, label: 'Vidéo' }
          ].map((mode) => (
            <button
              key={mode.id}
              id={`btn-camera-mode-${mode.id}`}
              onClick={() => setActiveMode(mode.id)}
              className={`shrink-0 transition-colors cursor-pointer ${activeMode === mode.id ? 'text-amber-400 font-extrabold border-b border-amber-400 pb-0.5' : 'hover:text-slate-300'}`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4. ACTIONS SHUTTER ROW */}
      <div className="h-20 bg-black/95 border-t border-slate-900 px-8 flex items-center justify-between shrink-0 select-none">
        
        {/* Gallerie Shortcut bubble (shows the last taken photo or general stock icon!) */}
        <button
          id="btn-camera-gallery-shortcut"
          onClick={onOpenGallery}
          className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden flex items-center justify-center transition-all cursor-pointer active:scale-90"
        >
          {photos.length > 0 ? (
            <img
              src={photos[photos.length - 1].url}
              alt="Last captured"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <ImageIcon className="w-5 h-5 text-slate-400" />
          )}
        </button>

        {/* Shoot shutter button styled in classic Android core trigger style */}
        <button
          id="btn-camera-shutter"
          onClick={handleShoot}
          className="w-16 h-16 rounded-full border-4 border-slate-300 bg-white shadow-xl hover:bg-slate-100 flex items-center justify-center transition-transform active:scale-90 cursor-pointer"
          title="Déclencher photo"
        >
          <div className="w-[48px] h-[48px] rounded-full border-2 border-slate-300 bg-white"></div>
        </button>

        {/* Camera Flipping rotation simulation */}
        <button
          id="btn-camera-flip-hardware"
          className="w-10 h-10 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-all active:rotate-180 cursor-pointer"
          onClick={() => alert("Simulateur d'appareil photo : rotation vers l'objectif frontal S Pen.")}
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}
