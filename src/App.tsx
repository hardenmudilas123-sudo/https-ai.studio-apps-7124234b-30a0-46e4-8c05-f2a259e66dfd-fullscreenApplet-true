import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Smartphone, Cpu, Sparkles, PenTool, LayoutGrid, Info, Search, Bot, Send, RefreshCw, Layers, Shield, ChevronRight, HelpCircle, Download,
  Phone, MessageSquare, Users, Camera, Folder, Settings, Clock, Calculator, Calendar, Image as ImageIcon
} from 'lucide-react';
import { 
  AppId, Contact, CallRecord, MessageThread, SamsungNote, ClockAlarm, CalendarEvent, GalleryPhoto, InstalledApk 
} from './types';
import { 
  DEFAULT_CONTACTS, DEFAULT_CALLS, DEFAULT_THREADS, DEFAULT_ALARMS, DEFAULT_EVENTS, DEFAULT_GALLERY, DOWNLOADABLE_APKS, WALLPAPERS 
} from './data';
import S23Frame from './components/S23Frame';
import ChromeBrowserApp from './components/ChromeBrowserApp';
import YouTubeApp from './components/YouTubeApp';
import ChromeTubeApp from './components/ChromeTubeApp';
import CameraApp from './components/CameraApp';
import NotesApp from './components/NotesApp';
import PackageInstallerApp from './components/PackageInstallerApp';
import OtherSystemApps from './components/OtherSystemApps';
import PythonAcademyApp from './components/PythonAcademyApp';
import FacebookApp from './components/FacebookApp';

export default function App() {
  // Mobile app navigation state
  const [activeApp, setActiveApp] = useState<AppId>('home');
  const [appHistory, setAppHistory] = useState<AppId[]>(['home']);

  // Wallpapers & Thèmes
  const [wallpaperId, setWallpaperId] = useState('lavender');
  const activeWallpaper = WALLPAPERS.find(w => w.id === wallpaperId) || WALLPAPERS[0];

  // S-Pen Stylus state
  const [sPenActive, setSPenActive] = useState(false);
  const [isDrawingMode, setIsDrawingMode] = useState(false);
  const [drawColor, setDrawColor] = useState('#ffffff');
  const [drawSize, setDrawSize] = useState(3);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Core System States
  const [contacts, setContacts] = useState<Contact[]>(DEFAULT_CONTACTS);
  const [calls, setCalls] = useState<CallRecord[]>(DEFAULT_CALLS);
  const [threads, setThreads] = useState<MessageThread[]>(DEFAULT_THREADS);
  const [alarms, setAlarms] = useState<ClockAlarm[]>(DEFAULT_ALARMS);
  const [events, setEvents] = useState<CalendarEvent[]>(DEFAULT_EVENTS);
  const [photos, setPhotos] = useState<GalleryPhoto[]>(DEFAULT_GALLERY);
  const [apks, setApks] = useState<InstalledApk[]>(DOWNLOADABLE_APKS);
  const [notes, setNotes] = useState<SamsungNote[]>(() => {
    const local = localStorage.getItem('s23_samsung_notes');
    if (local) {
      try { return JSON.parse(local); } catch (e) { }
    }
    return [
      {
        id: 'note-1',
        title: '💡 Idée d\'application hybride',
        content: 'Faire une seule application Android contenant à la fois Chrome et YouTube scindés !\nIdéal pour suivre un tutoriel vidéo sur YouTube tout en codant sur GitHub dans la partie Chrome.',
        updatedAt: 'Aujourd\'hui, 10:15'
      }
    ];
  });

  // Left Sidebar: Galaxy AI interactive chat state
  const [aiMessage, setAiMessage] = useState('');
  const [aiHistory, setAiHistory] = useState<{ role: 'user' | 'model'; text: string }[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [tabLeft, setTabLeft] = useState<'ai' | 'features'>('ai');

  // Python Integration States & Handlers
  const [isDesktopView, setIsDesktopView] = useState(false);

  const handlePythonCall = (number: string) => {
    const newCall: CallRecord = {
      id: 'call-' + Date.now(),
      contactName: number,
      phone: number,
      timestamp: 'Maintenant',
      type: 'outgoing',
      duration: '0s'
    };
    handleCallAdded(newCall);
    setActiveApp('phone');
  };

  const handlePythonSendMessage = (contactName: string, text: string) => {
    const existingThread = threads.find(t => t.contactName.toLowerCase().includes(contactName.toLowerCase()));
    const threadId = existingThread ? existingThread.id : 't-' + Date.now();
    
    if (!existingThread) {
      const newThread: MessageThread = {
        id: threadId,
        contactName,
        phone: '+33 6 00 00 00 00',
        avatarColor: 'bg-indigo-500',
        messages: [{
          id: 'm-' + Date.now(),
          sender: 'user',
          text,
          timestamp: 'Maintenant'
        }]
      };
      setThreads(prev => [newThread, ...prev]);
    } else {
      handleSendMessageAdded(threadId, text);
    }
    setActiveApp('messages');
  };

  const handlePythonTakePhoto = (zoom: number, filter: string) => {
    const newPhoto: GalleryPhoto = {
      id: 'p-' + Date.now(),
      title: `Photo Python (${filter})`,
      url: 'https://images.unsplash.com/photo-1522030299830-16b8d3d049fe?auto=format&fit=crop&q=80&w=400',
      timestamp: 'Maintenant',
      zoomLevel: `${zoom}x`,
      filter: filter
    };
    handlePhotoCapturedAdded(newPhoto);
  };

  const handlePythonAddNote = (title: string, content: string) => {
    const newNote: SamsungNote = {
      id: 'note-' + Date.now(),
      title,
      content,
      updatedAt: 'Maintenant'
    };
    setNotes(prev => [newNote, ...prev]);
    setActiveApp('notes');
  };

  // Orange RDC SIM Card simulated state
  const [orangeSimStatus, setOrangeSimStatus] = useState({
    carrier: 'Orange RDC',
    signal: 'Excellent',
    dataRate: '4G+',
    balance: '4.5 GB',
    activeForfait: 'Maxi Net 2 Go'
  });

  const handleBuyForfait = (type: string) => {
    let bonusData = '2.0 GB';
    let label = 'Maxi Net 2 Go';
    if (type === '2Go') {
      bonusData = '2.0 GB';
      label = 'Maxi Net 2 Go';
    } else if (type === '10Go') {
      bonusData = '10.0 GB';
      label = 'Giga Net 10 Go';
    } else if (type === '50Go') {
      bonusData = '50.0 GB';
      label = 'Pro Illimité 50 Go';
    }

    setOrangeSimStatus(prev => {
      const prevVal = parseFloat(prev.balance) || 0;
      const addVal = parseFloat(bonusData) || 0;
      return {
        ...prev,
        balance: `${(prevVal + addVal).toFixed(1)} GB`,
        activeForfait: label,
        dataRate: type === '50Go' ? '5G (Orange Pro)' : '4G+'
      };
    });

    const confirmText = `Félicitations ! Votre forfait Orange RDC ${label} a été activé avec succès. Votre nouveau solde internet est disponible. Merci de faire confiance à Orange ! 🇨🇩🍊`;
    
    // Auto insert an SMS notification from Orange RDC in the messages thread
    const threadId = 't-orange-rdc';
    setThreads(prev => {
      const existing = prev.find(t => t.id === threadId);
      if (existing) {
        return prev.map(t => {
          if (t.id === threadId) {
            return {
              ...t,
              messages: [
                ...t.messages,
                {
                  id: 'm-confirm-' + Date.now(),
                  sender: 'contact',
                  text: confirmText,
                  timestamp: 'Maintenant'
                }
              ]
            };
          }
          return t;
        });
      } else {
        const newThread: MessageThread = {
          id: threadId,
          contactName: 'Orange RDC 🇨🇩',
          phone: '1111',
          avatarColor: 'bg-orange-500',
          messages: [{
            id: 'm-confirm-' + Date.now(),
            sender: 'contact',
            text: confirmText,
            timestamp: 'Maintenant'
          }]
        };
        return [newThread, ...prev];
      }
    });
  };

  // Launch app in the phone
  const handleOpenApp = (id: AppId) => {
    setActiveApp(id);
    setAppHistory(prev => [...prev, id]);
  };

  const handleBackNavigation = () => {
    if (appHistory.length > 1) {
      const nextHistory = appHistory.slice(0, -1);
      setAppHistory(nextHistory);
      setActiveApp(nextHistory[nextHistory.length - 1]);
    } else {
      setActiveApp('home');
    }
  };

  const handleHomeNavigation = () => {
    setActiveApp('home');
    setAppHistory(['home']);
  };

  const handleClearOverlayCanvas = () => {
    if (canvasRef.current) {
      const g = canvasRef.current.getContext('2d');
      if (g) g.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  };

  // State mutations
  const handleCallAdded = (call: CallRecord) => {
    setCalls(prev => [call, ...prev]);
  };

  const handleSendMessageAdded = (threadId: string, text: string) => {
    setThreads(prev => prev.map(t => {
      if (t.id === threadId) {
        return {
          ...t,
          messages: [
            ...t.messages,
            {
              id: 'msg-' + Date.now(),
              sender: 'user',
              text,
              timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
            }
          ]
        };
      }
      return t;
    }));
  };

  const handleAlarmToggled = (id: string) => {
    setAlarms(prev => prev.map(a => a.id === id ? { ...a, enabled: !a.enabled } : a));
  };

  const handlePhotoCapturedAdded = (photo: GalleryPhoto) => {
    setPhotos(prev => [photo, ...prev]);
    // Navigate immediately to Gallery to view photo
    setActiveApp('gallery');
  };

  const handleApkInstalled = (id: string) => {
    setApks(prev => prev.map(apk => apk.id === id ? { ...apk, status: 'installed' } : apk));
  };

  const handleApkUninstalled = (id: string) => {
    setApks(prev => prev.map(apk => apk.id === id ? { ...apk, status: 'not_installed' } : apk));
  };

  const handleAddCustomApk = (name: string, description: string, icon: string) => {
    const rawName = name.toLowerCase().replace(/[^a-z0-9]/g, '');
    const custom: InstalledApk = {
      id: 'custom-package-' + Date.now(),
      name,
      packageName: `com.custom.${rawName || 'app'}`,
      version: '1.0.0',
      description,
      iconCode: icon,
      status: 'installed' // Installed on custom compilation!
    };
    setApks(prev => [...prev, custom]);
  };

  // Left Sidebar: Galaxy AI message submission
  const handleAiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiMessage.trim() || aiLoading) return;

    const userText = aiMessage.trim();
    setAiMessage('');
    setAiHistory(prev => [...prev, { role: 'user', text: userText }]);
    setAiLoading(true);

    try {
      const response = await fetch('/api/galaxy-ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          history: aiHistory
        })
      });

      if (response.ok) {
        const data = await response.json();
        setAiHistory(prev => [...prev, { role: 'model', text: data.reply }]);
      } else {
        throw new Error('Erreur API');
      }
    } catch (err: any) {
      console.error(err);
      setAiHistory(prev => [...prev, { 
        role: 'model', 
        text: "Mince, mon canal d'IA Galaxy Assistant est actuellement congestionné ou la clé d'API de l'espace n'a pas été enregistrée. Je fonctionne en mode d'évaluation locale pour cet appareil !" 
      }]);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070b19] text-[#f1f5f9] flex flex-col justify-between font-sans relative overflow-x-hidden selection:bg-indigo-500/30 selection:text-indigo-100">
      
      {/* Dynamic Background visual glows */}
      <div className="absolute top-0 right-1/4 w-[480px] h-[380px] rounded-full bg-indigo-500/5 pointer-events-none filter blur-[120px]"></div>
      <div className="absolute top-1/2 left-10 w-[380px] h-[380px] rounded-full bg-indigo-600/5 pointer-events-none filter blur-[100px]"></div>

      {/* 1. APP GRAND SPEC/HEADER */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-4 flex-grow relative z-10">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-4 border-b border-slate-900/80">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-tr from-indigo-500 to-indigo-700 rounded-2xl shadow-xl shadow-indigo-950/20 ring-1 ring-indigo-400/25">
              <Smartphone className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black bg-gradient-to-r from-white via-indigo-100 to-slate-400 bg-clip-text text-transparent tracking-tight">
                Samsung S23 Ultra Virtual Simulator
              </h1>
              <p className="text-[10px] text-indigo-400 font-extrabold tracking-widest uppercase">
                ANDROID 14 &bull; ONE UI 6.1 PROTOTYPER &bull; CHROMETUBE INTERACTION
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 p-1 rounded-xl">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse ml-2"></div>
            <span className="text-[10px] font-mono tracking-wider font-extrabold text-slate-400 pr-2">PLATFORM: LIVE 🟢</span>
          </div>
        </header>

        {/* 2. DUAL COLUMN WORKSPACE */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT COLUMN: GALAXY SPEC & ASSISTANCE OR PYTHON ACADEMY IN DESKTOP MODE */}
          {activeApp === 'python_academy' && isDesktopView ? (
            <div className="lg:col-span-8 bg-slate-900/50 border border-slate-900 rounded-3xl p-1 backdrop-blur-sm self-stretch overflow-hidden flex flex-col justify-between h-[780px] shadow-2xl">
              <PythonAcademyApp
                isDesktopView={isDesktopView}
                setIsDesktopView={setIsDesktopView}
                onCall={handlePythonCall}
                onSendMessage={handlePythonSendMessage}
                onTakePhoto={handlePythonTakePhoto}
                onAddNote={handlePythonAddNote}
                onSetWallpaper={setWallpaperId}
                onOpenApp={(id) => handleOpenApp(id as any)}
                currentWallpaperId={wallpaperId}
              />
            </div>
          ) : (
            <div className="lg:col-span-4 bg-slate-900/50 border border-slate-900 rounded-3xl p-5 backdrop-blur-sm self-stretch flex flex-col justify-between">
              <div>
              {/* Tab Navigation header */}
              <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-900 select-none text-[11px] font-black uppercase tracking-wider mb-4">
                <button
                  id="tab-left-ai"
                  onClick={() => setTabLeft('ai')}
                  className={`w-1/2 py-2 text-center rounded-lg transition-all cursor-pointer ${tabLeft === 'ai' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  ✨ Galaxy AI
                </button>
                <button
                  id="tab-left-specs"
                  onClick={() => setTabLeft('features')}
                  className={`w-1/2 py-2 text-center rounded-lg transition-all cursor-pointer ${tabLeft === 'features' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  📊 Fiche S23
                </button>
              </div>

              {tabLeft === 'ai' ? (
                /* GALAXY AI INTERACTIVE CONSOL */
                <div className="space-y-4 text-left">
                  <div className="flex items-center gap-2 pb-2 border-b border-indigo-950/40">
                    <Bot className="w-5 h-5 text-indigo-400" />
                    <h3 className="font-extrabold text-[12px] uppercase text-indigo-200">Assistant Galaxy AI</h3>
                  </div>

                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Découvrez l'intégration de Galaxy AI. Posez vos questions sur la performance, les caméras de 200MP, ou comment le S-Pen assiste la productivité.
                  </p>

                  {/* Chat logs */}
                  <div className="bg-slate-950/80 rounded-2xl p-3 border border-slate-900 h-56 overflow-y-auto space-y-3 font-medium text-[11px] max-h-[224px] pr-2 shrink-0">
                    {aiHistory.length === 0 && (
                      <div className="h-full flex flex-col items-center justify-center text-center text-slate-650 italic text-[11px] p-2 space-y-1">
                        <span>✨ "Bonjour ! Comment optimiser l'appareil photo ?"</span>
                        <span>"Raconte-moi l'histoire d'Android Studio."</span>
                      </div>
                    )}

                    {aiHistory.map((item, index) => (
                      <div key={index} className={`space-y-1 leading-relaxed ${item.role === 'user' ? 'text-right' : 'text-left'}`}>
                        <span className={`text-[9px] uppercase font-bold block ${item.role === 'user' ? 'text-indigo-400' : 'text-amber-400'}`}>
                          {item.role === 'user' ? 'Vous' : 'Galaxy AI'}
                        </span>
                        <div className={`p-2.5 rounded-xl text-left inline-block max-w-[90%] whitespace-pre-wrap ${item.role === 'user' ? 'bg-indigo-650 text-white' : 'bg-slate-900 text-slate-300'}`}>
                          {item.text}
                        </div>
                      </div>
                    ))}

                    {aiLoading && (
                      <div className="text-left py-1 text-slate-500 flex items-center gap-1.5 font-bold italic animate-pulse">
                        <RefreshCw className="w-3 h-3 animate-spin text-indigo-400" />
                        <span>Galaxy AI réfléchit...</span>
                      </div>
                    )}
                  </div>

                  {/* Submit message form */}
                  <form onSubmit={handleAiSubmit} className="flex gap-2">
                    <input
                      id="galaxy-ai-message-input"
                      type="text"
                      placeholder="Comment dessiner avec le S Pen ?"
                      className="flex-grow bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-700 focus:outline-none focus:border-indigo-500 font-medium"
                      value={aiMessage}
                      onChange={(e) => setAiMessage(e.target.value)}
                    />
                    <button
                      id="btn-ai-submit"
                      type="submit"
                      className="p-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0 shadow"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </div>
              ) : (
                /* DETAILED SPECIFICATIONS PANELS */
                <div className="space-y-4 text-left animate-fade-in text-[11px]">
                  <div className="flex items-center gap-2 pb-2 border-b border-indigo-950/40">
                    <Info className="w-5 h-5 text-indigo-400" />
                    <h3 className="font-extrabold text-[12px] uppercase text-indigo-200">Fiche Technique Premium</h3>
                  </div>

                  <div className="space-y-3">
                    <div className="bg-slate-950 p-3 rounded-2xl space-y-1 bg-slate-950 border border-slate-900">
                      <h4 className="font-extrabold text-indigo-300 uppercase tracking-widest text-[9.5px]">Écran &amp; Affichage</h4>
                      <p className="text-slate-400">Dynamic AMOLED 2X de 6.8 pouces incurvé à 120Hz adaptatif, verre Gorilla Glass Victus 2 extrêmement résistant.</p>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-2xl space-y-1 bg-slate-950 border border-slate-900">
                      <h4 className="font-extrabold text-indigo-300 uppercase tracking-widest text-[9.5px]">Appareil Photo 200MP</h4>
                      <p className="text-slate-400">Super quad-capteur à stabilisation optique, combinant un zoom optique x3 et x10 avec le puissant Space Zoom numérique x100 lunaire.</p>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-2xl space-y-1 bg-slate-950 border border-slate-900">
                      <h4 className="font-extrabold text-indigo-300 uppercase tracking-widest text-[9.5px]">Stylet S Pen de Châssis</h4>
                      <p className="text-slate-400">Inséré au bas de l'appareil. Idéal pour griffonner des croquis, annoter des photos ou piloter l'appareil photo à distance.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Hardware badges inside left sidebar bottom */}
            <div className="mt-8 border-t border-slate-900 pt-4 flex gap-2.5 flex-wrap">
              <span className="text-[9px] bg-slate-950 text-indigo-400 font-extrabold tracking-wider px-2.5 py-1 rounded-lg border border-slate-900 uppercase">One UI v6.1</span>
              <span className="text-[9px] bg-slate-950 text-indigo-400 font-extrabold tracking-wider px-2.5 py-1 rounded-lg border border-slate-900 uppercase">TSMC 4nm</span>
              <span className="text-[9px] bg-slate-950 text-indigo-400 font-extrabold tracking-wider px-2.5 py-1 rounded-lg border border-slate-900 uppercase">IP68 Waterproof</span>
            </div>
          </div>
          )}

          {/* RIGHT COLUMN: SMARTPHONE RENDER CHASSIS (S23 FRAME) */}
          <div className={`${activeApp === 'python_academy' && isDesktopView ? 'lg:col-span-4' : 'lg:col-span-8'} flex justify-center transition-all duration-300`}>
            
            <S23Frame
              activeApp={activeApp}
              onBackClick={handleBackNavigation}
              onHomeClick={handleHomeNavigation}
              wallpaperClass={activeWallpaper.Class}
              sPenActive={sPenActive}
              setSPenActive={setSPenActive}
              canvasRef={canvasRef}
              isDrawingMode={isDrawingMode}
              setIsDrawingMode={setIsDrawingMode}
              drawColor={drawColor}
              setDrawColor={setDrawColor}
              drawSize={drawSize}
              setDrawSize={setDrawSize}
              onClearOverlay={handleClearOverlayCanvas}
            >
              
              {/* INNER CONTEXTUAL SCREEN ROUTING ROUTE */}
              {activeApp === 'home' ? (
                /* ONE UI DEFAULT HOME LAUNCHER BOARD */
                <div className="h-full relative overflow-y-auto p-5 pb-16 flex flex-col justify-between scrollbar-none text-left select-none bg-black/10">
                  
                  {/* Digital Clock Widget & Search widget */}
                  <div className="space-y-4">
                    
                    {/* Modern weather/time digital launcher widget */}
                    <div className="bg-slate-900/35 border border-white/5 p-4 rounded-3xl backdrop-blur-md text-slate-100 flex justify-between items-center premium shadow-lg select-none">
                      <div>
                        <span className="text-[9.5px] uppercase font-mono tracking-widest text-indigo-300 font-extrabold block">Séoul, Corée 🇰🇷</span>
                        <h2 className="text-xl font-black font-mono tracking-tighter mt-1">{new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</h2>
                        <span className="text-[9.5px] text-slate-400 font-bold block mt-0.5">Samedi, 13 Juin 2026</span>
                      </div>
                      <div className="text-right">
                        <span className="text-2xl">☀️</span>
                        <span className="text-[10px] font-black font-mono block mt-0.5 text-amber-400">24°C Soleil</span>
                      </div>
                    </div>

                    {/* Quick Simulated Widget Google Search Bar */}
                    <div 
                      onClick={() => handleOpenApp('chrome')}
                      className="bg-slate-900/60 hover:bg-slate-900/90 border border-white/5 rounded-full px-3.5 py-2 flex items-center justify-between text-[10.5px] text-slate-400 cursor-pointer backdrop-blur-md shadow-md"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-indigo-400 font-black text-sm tracking-tighter">G</span>
                        <span>Rechercher complices ou sites...</span>
                      </div>
                      <span className="text-slate-500">🎙️</span>
                    </div>

                  </div>

                  {/* GRID SYSTEM APPLIANCE ICONS */}
                  <div className="grid grid-cols-4 gap-x-3.5 gap-y-5 my-6 max-h-[360px] overflow-y-auto scrollbar-none py-2 pr-1 shrink-0">
                    
                    {/* Phone */}
                    <div 
                      onClick={() => handleOpenApp('phone')}
                      className="flex flex-col items-center gap-1.5 cursor-pointer group"
                      id="app-icon-phone"
                    >
                      <div className="w-11 h-11 rounded-3xl bg-emerald-500 text-slate-950 flex items-center justify-center shadow-lg hover:scale-105 duration-150 relative">
                        <Phone className="w-5 h-5 fill-current" />
                      </div>
                      <span className="text-[9.5px] font-extrabold text-white text-center truncate w-full shadow-sm drop-shadow">Téléphone</span>
                    </div>

                    {/* Messages */}
                    <div 
                      onClick={() => handleOpenApp('messages')}
                      className="flex flex-col items-center gap-1.5 cursor-pointer group"
                      id="app-icon-messages"
                    >
                      <div className="w-11 h-11 rounded-3xl bg-blue-500 text-white flex items-center justify-center shadow-lg hover:scale-105 duration-150">
                        <MessageSquare className="w-5 h-5 fill-current" />
                      </div>
                      <span className="text-[9.5px] font-extrabold text-white text-center truncate w-full shadow-sm drop-shadow">Messages</span>
                    </div>

                    {/* Contacts */}
                    <div 
                      onClick={() => handleOpenApp('contacts')}
                      className="flex flex-col items-center gap-1.5 cursor-pointer group"
                      id="app-icon-contacts"
                    >
                      <div className="w-11 h-11 rounded-3xl bg-amber-500 text-slate-950 flex items-center justify-center shadow-lg hover:scale-105 duration-150">
                        <Users className="w-5 h-5" />
                      </div>
                      <span className="text-[9.5px] font-extrabold text-white text-center truncate w-full shadow-sm drop-shadow">Contacts</span>
                    </div>

                    {/* Camera */}
                    <div 
                      onClick={() => handleOpenApp('camera')}
                      className="flex flex-col items-center gap-1.5 cursor-pointer group"
                      id="app-icon-camera"
                    >
                      <div className="w-11 h-11 rounded-3xl bg-slate-900 border border-slate-800 text-amber-500 flex items-center justify-center shadow-lg hover:scale-105 duration-150">
                        <Camera className="w-5 h-5" />
                      </div>
                      <span className="text-[9.5px] font-extrabold text-white text-center truncate w-full shadow-sm drop-shadow">Appareil photo</span>
                    </div>

                    {/* Gallery */}
                    <div 
                      onClick={() => handleOpenApp('gallery')}
                      className="flex flex-col items-center gap-1.5 cursor-pointer group"
                      id="app-icon-gallery"
                    >
                      <div className="w-11 h-11 rounded-3xl bg-indigo-600 text-white flex items-center justify-center shadow-lg hover:scale-105 duration-150 font-black">
                        🖼️
                      </div>
                      <span className="text-[9.5px] font-extrabold text-white text-center truncate w-full shadow-sm drop-shadow">Galerie</span>
                    </div>

                    {/* Samsung Notes */}
                    <div 
                      onClick={() => handleOpenApp('notes')}
                      className="flex flex-col items-center gap-1.5 cursor-pointer group"
                      id="app-icon-notes"
                    >
                      <div className="w-11 h-11 rounded-3xl bg-amber-600 text-white flex items-center justify-center shadow-lg hover:scale-105 duration-150 font-black">
                        📝
                      </div>
                      <span className="text-[9.5px] font-extrabold text-white text-center truncate w-full shadow-sm drop-shadow">Notes</span>
                    </div>

                    {/* My Files */}
                    <div 
                      onClick={() => handleOpenApp('my_files')}
                      className="flex flex-col items-center gap-1.5 cursor-pointer group"
                      id="app-icon-myfiles"
                    >
                      <div className="w-11 h-11 rounded-3xl bg-slate-900 border border-slate-800 text-indigo-400 flex items-center justify-center shadow-lg hover:scale-105 duration-150">
                        <Folder className="w-5 h-5 fill-current" />
                      </div>
                      <span className="text-[9.5px] font-extrabold text-white text-center truncate w-full shadow-sm drop-shadow">Mes Fichiers</span>
                    </div>

                    {/* Settings */}
                    <div 
                      onClick={() => handleOpenApp('settings')}
                      className="flex flex-col items-center gap-1.5 cursor-pointer group"
                      id="app-icon-settings"
                    >
                      <div className="w-11 h-11 rounded-3xl bg-slate-900 border border-slate-750 text-slate-400 flex items-center justify-center shadow-lg hover:scale-105 duration-150">
                        <Settings className="w-5 h-5 animate-spin-slow" />
                      </div>
                      <span className="text-[9.5px] font-extrabold text-white text-center truncate w-full shadow-sm drop-shadow">Paramètres</span>
                    </div>

                    {/* Clock */}
                    <div 
                      onClick={() => handleOpenApp('clock')}
                      className="flex flex-col items-center gap-1.5 cursor-pointer group"
                      id="app-icon-clock"
                    >
                      <div className="w-11 h-11 rounded-3xl bg-slate-900 border border-slate-800 text-amber-500 flex items-center justify-center shadow-lg hover:scale-105 duration-150">
                        <Clock className="w-5 h-5" />
                      </div>
                      <span className="text-[9.5px] font-extrabold text-white text-center truncate w-full shadow-sm drop-shadow">Horloge</span>
                    </div>

                    {/* Calculator */}
                    <div 
                      onClick={() => handleOpenApp('calculator')}
                      className="flex flex-col items-center gap-1.5 cursor-pointer group"
                      id="app-icon-calculator"
                    >
                      <div className="w-11 h-11 rounded-3xl bg-slate-900 border border-slate-805 text-indigo-300 flex items-center justify-center shadow-lg hover:scale-105 duration-150">
                        <Calculator className="w-5 h-5" />
                      </div>
                      <span className="text-[9.5px] font-extrabold text-white text-center truncate w-full shadow-sm drop-shadow">Calculatrice</span>
                    </div>

                    {/* Calendar */}
                    <div 
                      onClick={() => handleOpenApp('calendar')}
                      className="flex flex-col items-center gap-1.5 cursor-pointer group"
                      id="app-icon-calendar"
                    >
                      <div className="w-11 h-11 rounded-3xl bg-rose-600 text-white flex items-center justify-center shadow-lg hover:scale-105 duration-150">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <span className="text-[9.5px] font-extrabold text-white text-center truncate w-full shadow-sm drop-shadow">Calendrier</span>
                    </div>

                    {/* Play Store */}
                    <div 
                      onClick={() => handleOpenApp('play_store')}
                      className="flex flex-col items-center gap-1.5 cursor-pointer group"
                      id="app-icon-playstore"
                    >
                      <div className="w-11 h-11 rounded-3xl bg-slate-900 border border-slate-800 text-emerald-400 flex items-center justify-center shadow-lg hover:scale-105 duration-150 font-black">
                        ▶️
                      </div>
                      <span className="text-[9.5px] font-extrabold text-white text-center truncate w-full shadow-sm drop-shadow">Play Store</span>
                    </div>

                    {/* Python Pro Academy */}
                    <div 
                      onClick={() => handleOpenApp('python_academy')}
                      className="flex flex-col items-center gap-1.5 cursor-pointer group"
                      id="app-icon-pythonacademy"
                    >
                      <div className="w-11 h-11 rounded-3xl bg-gradient-to-tr from-blue-600 via-indigo-950 to-yellow-500 text-white flex items-center justify-center shadow-lg hover:scale-110 duration-150 relative ring-2 ring-indigo-400/30 animate-pulse">
                        <span className="text-xl">🐍</span>
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-indigo-500 rounded-full border border-slate-950 flex items-center justify-center text-[7px] font-black text-white">PRO</span>
                      </div>
                      <span className="text-[9.5px] font-extrabold text-indigo-200 text-center truncate w-full shadow-sm drop-shadow">Python Pro</span>
                    </div>

                    {/* Dynamic pre-installed Chrome Web browser */}
                    <div 
                      onClick={() => handleOpenApp('chrome')}
                      className="flex flex-col items-center gap-1.5 cursor-pointer group"
                      id="app-icon-chrome"
                    >
                      <div className="w-11 h-11 rounded-3xl bg-slate-905 border border-slate-800 text-indigo-400 flex items-center justify-center shadow-lg hover:scale-105 duration-150 font-black">
                        🌐
                      </div>
                      <span className="text-[9.5px] font-extrabold text-white text-center truncate w-full shadow-sm drop-shadow">Google Chrome</span>
                    </div>

                    {/* Dynamic pre-installed YouTube app */}
                    <div 
                      onClick={() => handleOpenApp('youtube')}
                      className="flex flex-col items-center gap-1.5 cursor-pointer group"
                      id="app-icon-youtube"
                    >
                      <div className="w-11 h-11 rounded-3xl bg-slate-900 border border-slate-800 text-red-500 flex items-center justify-center shadow-lg hover:scale-105 duration-150 font-black">
                        📺
                      </div>
                      <span className="text-[9.5px] font-extrabold text-white text-center truncate w-full shadow-sm drop-shadow">YouTube</span>
                    </div>

                    {/* Facebook App with Orange RDC SIM support */}
                    <div 
                      onClick={() => handleOpenApp('facebook')}
                      className="flex flex-col items-center gap-1.5 cursor-pointer group"
                      id="app-icon-facebook"
                    >
                      <div className="w-11 h-11 rounded-3xl bg-[#1877F2] text-white flex items-center justify-center shadow-lg hover:scale-110 duration-150 relative ring-2 ring-blue-400/30">
                        <span className="text-xl font-black">f</span>
                        <span className="absolute -bottom-1.5 -right-1.5 px-1 py-0.2 bg-orange-600 text-[6.5px] font-black rounded-md border border-slate-950 text-white shadow-sm font-mono">RDC</span>
                      </div>
                      <span className="text-[9.5px] font-extrabold text-blue-200 text-center truncate w-full shadow-sm drop-shadow">Facebook</span>
                    </div>

                    {/* DYNAMIC INSTALLED APK APPLICATIONS (E.g. ChromeTube hybrid app requested by user!) */}
                    {apks.filter(apk => apk.status === 'installed').map((installed) => (
                      <div
                        key={installed.id}
                        onClick={() => {
                          if (installed.id === 'apk-1' || installed.packageName.includes('chrometube')) {
                            handleOpenApp('chrome_tube');
                          } else {
                            alert(`Lancement de l'application compilée : "${installed.name}" !`);
                          }
                        }}
                        className="flex flex-col items-center gap-1.5 cursor-pointer group animate-fade-in"
                        id={`installed-app-${installed.id}`}
                      >
                        <div className="w-11 h-11 rounded-3xl bg-gradient-to-tr from-indigo-900 to-indigo-650 text-white flex items-center justify-center shadow-xl hover:scale-105 duration-150 text-xl font-bold border border-indigo-400/20 relative">
                          {installed.iconCode}
                          {/* Mini badge code download */}
                          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-indigo-500 rounded-full border border-slate-950 flex items-center justify-center text-[7px] font-black">N</span>
                        </div>
                        <span className="text-[9.5px] font-extrabold text-white text-center truncate w-full tracking-tighter drop-shadow">{installed.name}</span>
                      </div>
                    ))}

                    {/* Android Package Installer Shortcut */}
                    <div 
                      onClick={() => handleOpenApp('package_installer')}
                      className="flex flex-col items-center gap-1.5 cursor-pointer group text-slate-400 hover:text-white"
                      id="app-icon-packageinstaller"
                    >
                      <div className="w-11 h-11 rounded-3xl bg-slate-950 border border-indigo-900/40 text-indigo-400 flex items-center justify-center shadow-lg hover:bg-slate-900 relative">
                        📦
                      </div>
                      <span className="text-[9.5px] font-extrabold text-white text-center truncate w-full shadow-sm drop-shadow">Installer APK</span>
                    </div>

                  </div>

                  {/* Hotseat pinned applications dock at bottom */}
                  <div className="bg-white/10 p-2.5 rounded-[24px] grid grid-cols-4 gap-4 backdrop-blur-md border border-white/5 select-none my-1">
                    <div onClick={() => handleOpenApp('phone')} className="flex justify-center cursor-pointer">
                      <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-slate-950 flex items-center justify-center"><Phone className="w-4.5 h-4.5 fill-current" /></div>
                    </div>
                    <div onClick={() => handleOpenApp('messages')} className="flex justify-center cursor-pointer">
                      <div className="w-10 h-10 rounded-2xl bg-blue-500 text-white flex items-center justify-center"><MessageSquare className="w-4.5 h-4.5 fill-current" /></div>
                    </div>
                    <div onClick={() => handleOpenApp('chrome_tube')} className="flex justify-center cursor-pointer relative">
                      <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center text-lg shadow-lg animate-bounce">📺</div>
                      <span className="absolute top-0 right-1 w-2.5 h-2.5 bg-red-600 rounded-full ring-2 ring-indigo-950"></span>
                    </div>
                    <div onClick={() => handleOpenApp('notes')} className="flex justify-center cursor-pointer">
                      <div className="w-10 h-10 rounded-2xl bg-amber-600 text-white flex items-center justify-center text-lg">📝</div>
                    </div>
                  </div>

                </div>
              ) : activeApp === 'chrome' ? (
                <ChromeBrowserApp />
              ) : activeApp === 'youtube' ? (
                <YouTubeApp />
              ) : activeApp === 'chrome_tube' ? (
                <ChromeTubeApp />
              ) : activeApp === 'camera' ? (
                <CameraApp
                  photos={photos}
                  onPhotoCaptured={handlePhotoCapturedAdded}
                  onOpenGallery={() => setActiveApp('gallery')}
                />
              ) : activeApp === 'notes' ? (
                <NotesApp sPenActive={sPenActive} />
              ) : activeApp === 'package_installer' ? (
                <PackageInstallerApp
                  apks={apks}
                  onInstallApk={handleApkInstalled}
                  onUninstallApk={handleApkUninstalled}
                  onAddCustomApk={handleAddCustomApk}
                />
              ) : activeApp === 'python_academy' ? (
                isDesktopView ? (
                  /* Show compact status control inside the phone when IDE is maximized on desktop */
                  <div className="h-full bg-slate-950 p-4 text-left flex flex-col justify-between select-none">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 pb-2 border-b border-indigo-950/40">
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></div>
                        <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Contrôle Python Actif</span>
                      </div>
                      
                      <div className="bg-slate-900/50 p-3 rounded-2xl border border-slate-900 space-y-2">
                        <div className="text-[11px] text-slate-200 font-bold">L'IDE est déporté sur grand écran 🖥️</div>
                        <p className="text-[9.5px] text-slate-450 leading-relaxed font-medium">
                          Rédigez votre script dans le grand panneau interactif à gauche pour apprendre les concepts de Bases à Pro.
                        </p>
                      </div>

                      <div className="space-y-1 bg-slate-950 p-2.5 rounded-xl border border-slate-900 text-[10px] font-mono text-slate-600 leading-normal">
                        <div># Pilotage en direct...</div>
                        <div className="text-emerald-500">&gt;&gt;&gt; import s23</div>
                        <div className="text-indigo-400">&gt;&gt;&gt; s23.set_wallpaper()</div>
                        <div className="text-indigo-400">&gt;&gt;&gt; s23.take_photo()</div>
                      </div>
                    </div>

                    <button
                      id="btn-rejoin-phone"
                      onClick={() => setIsDesktopView(false)}
                      className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold rounded-xl text-[11px] transition-all cursor-pointer shadow-md shadow-indigo-950"
                    >
                      Réintégrer l'IDE dans le S23
                    </button>
                  </div>
                ) : (
                  /* Standard app layout inside the phone screen */
                  <PythonAcademyApp
                    isDesktopView={isDesktopView}
                    setIsDesktopView={setIsDesktopView}
                    onCall={handlePythonCall}
                    onSendMessage={handlePythonSendMessage}
                    onTakePhoto={handlePythonTakePhoto}
                    onAddNote={handlePythonAddNote}
                    onSetWallpaper={setWallpaperId}
                    onOpenApp={(id) => handleOpenApp(id as any)}
                    currentWallpaperId={wallpaperId}
                  />
                )
              ) : activeApp === 'facebook' ? (
                <FacebookApp
                  orangeSimStatus={orangeSimStatus}
                  onBuyForfait={handleBuyForfait}
                />
              ) : activeApp === 'gallery' ? (
                /* GALLERY VIEWER SCREEN */
                <div className="h-full overflow-y-auto p-4 flex flex-col justify-between bg-slate-950 text-left">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center select-none border-b border-slate-900 pb-2">
                      <span className="text-xs font-black tracking-widest text-[#f1f5f9] uppercase">Dossier photo S23</span>
                      <span className="text-[10px] text-slate-500 font-bold">{photos.length} photos</span>
                    </div>

                    {photos.length === 0 ? (
                      <div className="h-44 flex flex-col items-center justify-center text-slate-500 gap-1.5">
                        <ImageIcon className="w-8 h-8 text-slate-650" />
                        <span className="text-xs">Album vide. Prenez des photos avec l'appareil !</span>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        {photos.map((item) => (
                          <div
                            key={item.id}
                            className="bg-slate-900/60 rounded-2xl border border-slate-900 hover:border-slate-800 transition-all cursor-pointer p-1.5 text-slate-300 relative group select-none overflow-hidden"
                            onClick={() => alert(`S23 Ultra Galerie - Cliché: ${item.title}\nMode: ${item.filter || 'Filtre Neutre'}\nDate: ${item.timestamp}\nZoom: ${item.zoomLevel}`)}
                          >
                            <div className="aspect-square bg-slate-950 rounded-xl overflow-hidden relative">
                              <img
                                src={item.url}
                                alt={item.title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-200"
                              />
                              <span className="absolute bottom-1 right-1 text-[7.5px] bg-black/8 w-max text-slate-300 px-1 py-0.2 rounded font-mono font-bold tracking-tight">
                                {item.zoomLevel}
                              </span>
                            </div>
                            
                            <div className="mt-1.5 p-1 text-left">
                              <h5 className="text-[8px] font-black text-slate-200 truncate leading-snug">{item.title}</h5>
                              <div className="flex justify-between items-center text-[7.5px] text-slate-500 mt-0.5">
                                <span className="font-bold underline">{item.filter || 'Standard'}</span>
                                <span className="font-mono">{item.timestamp}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                /* OTHER SHARED SYSTEM APPS MODULE */
                <OtherSystemApps
                  appId={activeApp as any}
                  contacts={contacts}
                  calls={calls}
                  threads={threads}
                  alarms={alarms}
                  events={events}
                  photos={photos}
                  notes={notes}
                  apks={apks}
                  onCallSuccess={handleCallAdded}
                  onSendMessageSuccess={handleSendMessageAdded}
                  onAlarmToggle={handleAlarmToggled}
                  onWallpaperSelect={(id) => setWallpaperId(id)}
                  onInstallApk={handleApkInstalled}
                  activeWallpaperId={wallpaperId}
                  onOpenApp={(id) => handleOpenApp(id)}
                />
              )}

            </S23Frame>

          </div>

        </div>

      </div>

      {/* 3. CONCISE FOOTER DESIGN CREDITS */}
      <footer className="border-t border-slate-900 bg-[#03050c] py-4 text-center text-xs text-slate-600 relative z-10 shrink-0">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p>© 2026 Samsung Galaxy S23 Ultra - Android One UI Web Simulator. Conçu pour démontrer la convergence Chrome + YouTube.</p>
          <p className="font-mono text-[9px] text-slate-700 font-extrabold uppercase tracking-widest">Powered by Google Gemini 3.5 &amp; Antigravity</p>
        </div>
      </footer>

    </div>
  );
}
