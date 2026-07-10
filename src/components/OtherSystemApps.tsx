import React, { useState, useEffect } from 'react';
import { 
  Phone, MessageSquare, Users, Settings, Clock, Calculator, Calendar, Folder, 
  Sparkles, Search, User, Mail, Send, Check, RefreshCw, Layers, Trash2, Shield, Battery, Grid, Play, Pause, RotateCcw
} from 'lucide-react';
import { 
  Contact, CallRecord, MessageThread, SamsungNote, ClockAlarm, CalendarEvent, GalleryPhoto, InstalledApk 
} from '../types';

interface OtherSystemAppsProps {
  appId: 'phone' | 'messages' | 'contacts' | 'settings' | 'clock' | 'calculator' | 'calendar' | 'my_files' | 'galaxy_store' | 'play_store';
  contacts: Contact[];
  calls: CallRecord[];
  threads: MessageThread[];
  alarms: ClockAlarm[];
  events: CalendarEvent[];
  photos: GalleryPhoto[];
  notes: SamsungNote[];
  apks: InstalledApk[];
  
  // Callbacks to mutate top state
  onCallSuccess: (call: CallRecord) => void;
  onSendMessageSuccess: (threadId: string, text: string) => void;
  onAlarmToggle: (id: string) => void;
  onWallpaperSelect: (id: string) => void;
  onInstallApk: (id: string) => void;
  
  // Layout utilities
  activeWallpaperId: string;
  onOpenApp: (appId: any) => void;
}

export default function OtherSystemApps({
  appId,
  contacts,
  calls,
  threads,
  alarms,
  events,
  photos,
  notes,
  apks,
  onCallSuccess,
  onSendMessageSuccess,
  onAlarmToggle,
  onWallpaperSelect,
  onInstallApk,
  activeWallpaperId,
  onOpenApp
}: OtherSystemAppsProps) {
  
  // =====================================
  // 1. PHONE (TELEPHONE) APP CORE STATE
  // =====================================
  const [phoneDial, setPhoneDial] = useState('');
  const [activeCallName, setActiveCallName] = useState<string | null>(null);
  const [callDuration, setCallDuration] = useState(0);

  useEffect(() => {
    let callTimer: NodeJS.Timeout;
    if (activeCallName) {
      callTimer = setInterval(() => {
        setCallDuration(d => d + 1);
      }, 1000);
    }
    return () => clearInterval(callTimer);
  }, [activeCallName]);

  const handleDialClick = (key: string) => {
    setPhoneDial(prev => prev + key);
  };

  const startDialingCall = (numberOrName: string) => {
    setActiveCallName(numberOrName);
    setCallDuration(0);
  };

  const hangUpCall = () => {
    if (!activeCallName) return;

    const record: CallRecord = {
      id: 'call-' + Date.now(),
      contactName: activeCallName,
      phone: activeCallName.startsWith('+') ? activeCallName : '+33 6 ' + Math.floor(Math.random() * 900000 + 100000),
      timestamp: 'Aujourd\'hui, ' + new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      type: 'outgoing',
      duration: `${Math.floor(callDuration / 60)}m ${callDuration % 60}s`
    };

    onCallSuccess(record);
    setActiveCallName(null);
    setPhoneDial('');
  };

  // =====================================
  // 2. MESSAGES APP CORE STATE
  // =====================================
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [smsInput, setSmsInput] = useState('');
  const activeThread = threads.find(t => t.id === selectedThreadId);

  const handleSendSms = (e: React.FormEvent) => {
    e.preventDefault();
    if (!smsInput.trim() || !selectedThreadId) return;
    onSendMessageSuccess(selectedThreadId, smsInput.trim());
    setSmsInput('');
  };

  // =====================================
  // 3. CONTACTS APP STATE
  // =====================================
  const [contactSearch, setContactSearch] = useState('');
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const filteredContacts = contacts.filter(c => 
    c.name.toLowerCase().includes(contactSearch.toLowerCase()) || 
    c.phone.includes(contactSearch)
  );

  // =====================================
  // 4. CLOCK APP STATE (CLOCK / STOPWATCH)
  // =====================================
  const [stopwatchState, setStopwatchState] = useState<'idle' | 'running' | 'paused'>('idle');
  const [stopwatchTime, setStopwatchTime] = useState(0);
  const [swLaps, setSwLaps] = useState<number[]>([]);

  useEffect(() => {
    let swTimer: NodeJS.Timeout;
    if (stopwatchState === 'running') {
      swTimer = setInterval(() => {
        setStopwatchTime(t => t + 10);
      }, 10);
    }
    return () => clearInterval(swTimer);
  }, [stopwatchState]);

  const handleStopwatchLap = () => {
    setSwLaps([stopwatchTime, ...swLaps]);
  };

  const resetStopwatch = () => {
    setStopwatchState('idle');
    setStopwatchTime(0);
    setSwLaps([]);
  };

  const formatMs = (timeMs: number) => {
    const min = Math.floor(timeMs / 60000);
    const sec = Math.floor((timeMs % 60000) / 1000);
    const ms = Math.floor((timeMs % 1000) / 10);
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };

  // =====================================
  // 5. CALCULATOR APP STATE
  // =====================================
  const [calcDisplay, setCalcDisplay] = useState('0');
  const [calcMemory, setCalcMemory] = useState<string | null>(null);

  const handleCalcBtn = (val: string) => {
    if (val === 'C') {
      setCalcDisplay('0');
      return;
    }
    if (val === '=') {
      try {
        // Safe evaluation of basic mathematical computations
        const sanitized = calcDisplay.replace(/[^0-9+\-*/.]/g, '');
        const res = Function(`"use strict"; return (${sanitized})`)();
        setCalcDisplay(Number(res).toString());
      } catch (e) {
        setCalcDisplay('Erreur');
      }
      return;
    }
    setCalcDisplay(prev => (prev === '0' || prev === 'Erreur' ? val : prev + val));
  };

  // =====================================
  // 6. CALENDAR APP STATE
  // =====================================
  const [eventTitle, setEventTitle] = useState('');
  const [eventHour, setEventHour] = useState('14:00');
  const [activeDate, setActiveDate] = useState('2026-06-13');

  // =====================================
  // 7. MY FILES SYSTEM EXTRAS
  // =====================================
  const [activeFileCategory, setActiveFileCategory] = useState<'all' | 'images' | 'notes' | 'apks'>('all');

  return (
    <div className="h-full bg-slate-950 text-slate-100 flex flex-col justify-between select-none">
      
      {/* APP WRAPPERS */}
      <div className="flex-grow overflow-y-auto p-4 relative">
        
        {/* ======================================================== */}
        {/* PHONE (TÉLÉPHONE) APP */}
        {/* ======================================================== */}
        {appId === 'phone' && (
          <div className="h-full flex flex-col justify-between text-left">
            {!activeCallName ? (
              <div className="space-y-4">
                {/* Dial top view */}
                <div className="p-3 bg-slate-900 rounded-2xl flex items-center justify-between text-lg font-black font-mono select-all">
                  <span className="text-secondary tracking-widest">{phoneDial || 'Saisir numéro'}</span>
                  {phoneDial && (
                    <button
                      id="btn-dialer-delete"
                      onClick={() => setPhoneDial(phoneDial.slice(0, -1))}
                      className="text-slate-400 hover:text-white px-2"
                    >
                      ⌫
                    </button>
                  )}
                </div>

                {/* Dial key grid */}
                <div className="grid grid-cols-3 gap-3 max-w-[280px] mx-auto text-center font-bold text-base select-none">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((k) => (
                    <button
                      key={k}
                      id={`btn-dial-${k}`}
                      onClick={() => handleDialClick(k)}
                      className="w-13 h-13 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-200 transition-colors flex items-center justify-center font-mono active:scale-95 duration-75 cursor-pointer"
                    >
                      {k}
                    </button>
                  ))}
                </div>

                {/* Call Outgoing Trigger */}
                <div className="flex justify-center select-none pt-2">
                  <button
                    id="btn-phone-call-trigger"
                    onClick={() => startDialingCall(phoneDial || '+33 6 12 34 56 78')}
                    className="w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 flex items-center justify-center shadow-lg cursor-pointer transform active:scale-95"
                  >
                    <Phone className="w-6 h-6 fill-current" />
                  </button>
                </div>

                {/* Recent Calls Log */}
                <div className="mt-4 border-t border-slate-900 pt-3">
                  <h4 className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider mb-2.5">Historique récents</h4>
                  
                  <div className="space-y-2">
                    {calls.map((call) => (
                      <div 
                        key={call.id}
                        onClick={() => startDialingCall(call.contactName)}
                        className="bg-slate-900/60 hover:bg-slate-900 p-2.5 rounded-xl border border-slate-900 flex justify-between items-center text-xs cursor-pointer select-none"
                      >
                        <div>
                          <span className={`font-black ${call.type === 'missed' ? 'text-rose-400' : 'text-slate-200'}`}>{call.contactName}</span>
                          <p className="text-[9px] text-slate-500 mt-0.5">{call.timestamp} &bull; {call.type === 'incoming' ? 'Reçu' : call.type === 'outgoing' ? 'Émis' : 'Manqué'}</p>
                        </div>
                        {call.duration && <span className="font-mono text-[9px] text-slate-500">{call.duration}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* OUTGOING ACTIVE LINE OVERLAY SCREEN */
              <div className="h-64 flex flex-col justify-between items-center py-6 text-center animate-fade-in relative z-20">
                <div className="space-y-2.5">
                  <div className="w-16 h-16 rounded-full bg-indigo-600/25 border border-indigo-500/20 text-indigo-400 flex items-center justify-center text-2xl mx-auto font-black shadow-lg shadow-indigo-950/20">
                    ☎️
                  </div>
                  <h3 className="text-sm font-black text-slate-100">{activeCallName}</h3>
                  <span className="text-[10px] bg-emerald-500/15 text-emerald-400 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse flex items-center gap-1 mx-auto w-max">
                    <Sparkles className="w-2.5 h-2.5" /> Appel en cours
                  </span>
                  <p className="font-mono text-xs text-slate-400 mt-2">
                    {Math.floor(callDuration / 60).toString().padStart(2, '0')}:{(callDuration % 60).toString().padStart(2, '0')}
                  </p>
                </div>

                <button
                  id="btn-phone-hangup"
                  onClick={hangUpCall}
                  className="px-6 py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-full text-xs font-black shadow-lg cursor-pointer transform active:scale-95 duration-100"
                >
                  Raccrocher
                </button>
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* MESSAGES CORE SMS SYSTEM */}
        {/* ======================================================== */}
        {appId === 'messages' && (
          <div className="h-full flex flex-col justify-between text-left">
            {!selectedThreadId ? (
              /* THREADS DIRECTORY LIST */
              <div className="space-y-3">
                <h3 className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">SMS / MMS</h3>
                
                <div className="space-y-2">
                  {threads.map((t) => (
                    <div
                      key={t.id}
                      onClick={() => setSelectedThreadId(t.id)}
                      className="bg-slate-900/60 p-3 rounded-2xl border border-slate-900 hover:border-slate-800 transition-all cursor-pointer flex gap-3 items-center text-left"
                    >
                      <div className={`w-9 h-9 rounded-full ${t.avatarColor} text-white font-extrabold flex items-center justify-center shrink-0`}>
                        {t.contactName[0]}
                      </div>
                      
                      <div className="flex-grow min-w-0">
                        <h4 className="text-[11px] font-extrabold text-slate-200 truncate">{t.contactName}</h4>
                        <p className="text-[9.5px] text-slate-400 truncate mt-0.5">{t.messages[t.messages.length - 1]?.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* INDIVIDUAL THREAD INTERACTION CHAT */
              <div className="flex flex-col h-[calc(100vh-140px)] min-h-[350px] justify-between">
                {/* Header */}
                <div className="flex items-center gap-2 border-b border-slate-900 pb-2 mb-2 select-none">
                  <button
                    id="btn-messages-back"
                    onClick={() => setSelectedThreadId(null)}
                    className="text-[10px] text-slate-400 hover:text-white font-bold"
                  >
                    ◀ Fils
                  </button>
                  <span className="text-xs font-black text-slate-100">{activeThread?.contactName}</span>
                </div>

                {/* Messages feed scrolling box */}
                <div className="flex-grow overflow-y-auto space-y-3.5 pr-1 py-1.5 flex flex-col shrink-0 min-h-0">
                  {activeThread?.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`max-w-[75%] p-2.5 rounded-2xl text-[10.5px] leading-relaxed text-left ${
                        m.sender === 'user'
                          ? 'bg-indigo-600 text-white rounded-br-none ml-auto'
                          : 'bg-slate-900 text-slate-200 rounded-bl-none Mr-0'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{m.text}</p>
                      <span className="text-[7.5px] text-slate-400 font-mono text-right block mt-1">{m.timestamp}</span>
                    </div>
                  ))}
                </div>

                {/* Send typing input container */}
                <form onSubmit={handleSendSms} className="flex gap-1.5 items-center mt-2 shrink-0">
                  <input
                    id="messages-typing-input"
                    type="text"
                    className="flex-grow bg-slate-900 border border-slate-850 focus:border-indigo-500 rounded-xl px-3 py-2 text-[10.5px] placeholder-slate-650 text-slate-100 focus:outline-none"
                    placeholder="Saisir SMS..."
                    value={smsInput}
                    onChange={(e) => setSmsInput(e.target.value)}
                  />
                  <button
                    id="btn-sms-submit"
                    type="submit"
                    className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* CONTACTS LIST DIRECTORY APP */}
        {/* ======================================================== */}
        {appId === 'contacts' && (
          <div className="space-y-3 text-left">
            <h3 className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">Carnet d'adresses</h3>
            
            {/* Search Bar */}
            <div className="flex items-center bg-slate-900 border border-slate-850 rounded-xl px-2.5 py-1.5 focus-within:border-indigo-500">
              <Search className="w-3.5 h-3.5 text-slate-500 mr-2 shrink-0" />
              <input
                id="contacts-search-input"
                type="text"
                placeholder="Rechercher complices..."
                className="w-full bg-transparent border-none text-[10px] focus:outline-none placeholder-slate-600 text-slate-100"
                value={contactSearch}
                onChange={(e) => setContactSearch(e.target.value)}
              />
            </div>

            {!selectedContact ? (
              <div className="space-y-1.5">
                {filteredContacts.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => setSelectedContact(c)}
                    className="p-3 bg-slate-900/40 hover:bg-slate-900 rounded-xl border border-slate-900 hover:border-slate-800 transition-all cursor-pointer flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full ${c.avatarColor} text-white font-extrabold uppercase flex items-center justify-center`}>
                        {c.name[0]}
                      </div>
                      <div>
                        <h4 className="text-[10.5px] font-black text-slate-200">{c.name}</h4>
                        <span className="text-[9px] text-slate-500 font-mono">{c.phone}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* SELECTED SINGLE CONTACT PROFILE MODAL CARD */
              <div className="p-4 bg-slate-900 border border-indigo-900/20 rounded-2xl space-y-4 animate-fade-in">
                <div className="flex justify-between select-none">
                  <button
                    id="btn-contacts-back-to-list"
                    onClick={() => setSelectedContact(null)}
                    className="text-[10px] text-slate-400 hover:text-white"
                  >
                    ◀ Contacts
                  </button>
                  <span className="text-[9px] text-amber-400 font-bold uppercase tracking-widest font-mono">Profile</span>
                </div>

                <div className="text-center space-y-2">
                  <div className={`w-14 h-14 rounded-full ${selectedContact.avatarColor} text-white text-xl font-black mx-auto flex items-center justify-center shadow-lg`}>
                    {selectedContact.name[0]}
                  </div>
                  <h3 className="text-xs font-black text-slate-100">{selectedContact.name}</h3>
                  <p className="text-[10px] text-slate-400 font-mono">{selectedContact.phone}</p>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl space-y-2">
                  <p className="text-[10px] text-slate-400 font-bold flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Email : </span>
                    <span className="text-slate-300 font-normal font-mono">{selectedContact.email}</span>
                  </p>
                </div>

                {/* Outgoing Call button */}
                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <button
                    id="btn-contact-action-call"
                    onClick={() => {
                      onOpenApp('phone');
                      startDialingCall(selectedContact.name);
                    }}
                    className="py-2.5 bg-emerald-600 hover:bg-emerald-500 text-slate-950 text-xs font-black rounded-xl transition-colors cursor-pointer text-center"
                  >
                    Appeler
                  </button>
                  <button
                    id="btn-contact-action-message"
                    onClick={() => {
                      // Check or build thread
                      const exist = threads.find(t => t.contactName === selectedContact.name);
                      if (exist) {
                        setSelectedThreadId(exist.id);
                      } else {
                        // Create fake thread transition
                        alert(`Démarrage SMS avec ${selectedContact.name}`);
                      }
                      onOpenApp('messages');
                    }}
                    className="py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black rounded-xl transition-colors cursor-pointer text-center"
                  >
                    Message
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* SETTINGS (PARAMÈTRES) WALLPAPER & HARDWARE THEMES */}
        {/* ======================================================== */}
        {appId === 'settings' && (
          <div className="space-y-4 text-left">
            <h3 className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">Paramètres du smartphone</h3>
            
            <div className="bg-slate-900 border border-slate-850 rounded-2xl p-4 space-y-4">
              <h4 className="text-xs font-black text-slate-100 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-indigo-400" />
                <span>One UI Thèmes &amp; Fonds d'Écran</span>
              </h4>

              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'lavender', name: 'Lilac', preview: 'bg-violet-900' },
                  { id: 'mystic', name: 'Slate', preview: 'bg-slate-900' },
                  { id: 'cream', name: 'Cream', preview: 'bg-teal-100' },
                  { id: 'botanical', name: 'Emerald', preview: 'bg-emerald-950' },
                  { id: 'synthwave', name: 'Cosmic', preview: 'bg-purple-950' }
                ].map((theme) => (
                  <button
                    key={theme.id}
                    id={`btn-setting-theme-${theme.id}`}
                    onClick={() => onWallpaperSelect(theme.id)}
                    className={`p-2.5 border rounded-xl flex items-center gap-2 text-[10px] font-bold text-left transition-all cursor-pointer ${
                      activeWallpaperId === theme.id 
                        ? 'border-indigo-400 bg-indigo-600/10' 
                        : 'border-slate-800 bg-slate-950 hover:bg-slate-900'
                    }`}
                  >
                    <div className={`w-3.5 h-3.5 rounded-full ${theme.preview}`} />
                    <span className="truncate">{theme.name}</span>
                    {activeWallpaperId === theme.id && <Check className="w-3 h-3 text-emerald-400 ml-auto shrink-0" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Storage metric */}
            <div className="bg-slate-900 border border-slate-850 rounded-2xl p-4 space-y-3">
              <h4 className="text-xs font-black text-slate-100 flex items-center gap-1.5">
                <Folder className="w-4 h-4 text-amber-500" />
                <span>Stockage S23 Ultra</span>
              </h4>
              
              <div className="w-full h-1.5 bg-slate-950 border border-slate-850 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: '42%' }} />
              </div>
              <div className="flex justify-between items-center text-[9.5px] text-slate-400">
                <span>Mémoire occupée</span>
                <span className="font-mono">214 Go libres / 512 Go total</span>
              </div>
            </div>

            {/* Device specs */}
            <div className="bg-slate-900/50 p-3.5 rounded-2xl border border-slate-900 space-y-1 text-slate-400 text-[10px]">
              <p><b>Modèle d'appareil :</b> Samsung Galaxy S23 Ultra (SM-S918B)</p>
              <p><b>Processeur :</b> Snapdragon 8 Gen 2 for Galaxy</p>
              <p><b>Système :</b> Android 14 &bull; One UI v6.1</p>
              <p><b>Protection :</b> Samsung Knox sécurisé</p>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* CLOCK ALARMS & STOPWATCH */}
        {/* ======================================================== */}
        {appId === 'clock' && (
          <div className="space-y-4 text-left">
            <h3 className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">Horloge &amp; Chronomètre</h3>
            
            {/* Stopwatch Section */}
            <div className="bg-slate-900 border border-slate-850 p-4 rounded-2xl text-center space-y-3">
              <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Chronomètre de Précision</span>
              <div id="sw-display" className="font-mono text-xl sm:text-2xl text-amber-400 font-extrabold tracking-widest">{formatMs(stopwatchTime)}</div>
              
              <div className="flex justify-center gap-2 select-none">
                {stopwatchState === 'idle' ? (
                  <button
                    id="btn-sw-start"
                    onClick={() => setStopwatchState('running')}
                    className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-bold cursor-pointer"
                  >
                    Démarrer
                  </button>
                ) : stopwatchState === 'running' ? (
                  <div className="flex gap-2">
                    <button
                      id="btn-sw-lap"
                      onClick={handleStopwatchLap}
                      className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-lg text-[10px] font-medium cursor-pointer"
                    >
                      Tour
                    </button>
                    <button
                      id="btn-sw-pause"
                      onClick={() => setStopwatchState('paused')}
                      className="p-1 px-3 bg-amber-500 text-slate-950 font-black rounded-lg text-[10px] cursor-pointer"
                    >
                      Pause
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <button
                      id="btn-sw-reset"
                      onClick={resetStopwatch}
                      className="px-3 py-1.5 bg-slate-800 text-slate-400 rounded-lg text-[10px] font-medium cursor-pointer"
                    >
                      RàZ
                    </button>
                    <button
                      id="btn-sw-resume"
                      onClick={() => setStopwatchState('running')}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-bold cursor-pointer"
                    >
                      Reprendre
                    </button>
                  </div>
                )}
              </div>

              {/* Laps */}
              {swLaps.length > 0 && (
                <div className="max-h-20 overflow-y-auto space-y-1 pt-2 border-t border-slate-950">
                  {swLaps.slice(0, 3).map((lap, i) => (
                    <div key={i} className="flex justify-between text-[9px] font-mono text-slate-500">
                      <span>Tour {swLaps.length - i}</span>
                      <span className="font-bold">{formatMs(lap)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Alarms Folder */}
            <div className="bg-slate-900 border border-slate-850 p-4 rounded-2xl space-y-3">
              <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Mes Réveils</span>
              
              <div className="space-y-2">
                {alarms.map((alarm) => (
                  <div key={alarm.id} className="bg-slate-950 p-3 rounded-xl flex items-center justify-between border border-slate-900">
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-black font-mono text-slate-200">{alarm.time}</span>
                        <span className="text-[9px] text-slate-500 font-bold">{alarm.label}</span>
                      </div>
                      <p className="text-[8px] text-indigo-400 font-mono mt-0.5">{alarm.days.join(', ')}</p>
                    </div>
                    
                    {/* Toggle */}
                    <button
                      id={`btn-toggle-alarm-${alarm.id}`}
                      onClick={() => onAlarmToggle(alarm.id)}
                      className={`px-2 py-0.5 rounded text-[8.5px] font-bold ${
                        alarm.enabled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      {alarm.enabled ? 'Actif' : 'Désactivé'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* CALCULATOR APP SCIENTIFIC LOGIC */}
        {/* ======================================================== */}
        {appId === 'calculator' && (
          <div className="h-full flex flex-col justify-between text-left">
            <div className="space-y-4">
              <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider block">Calculatrice One UI</span>
              
              {/* Display panel */}
              <div id="calc-panel" className="bg-slate-900 rounded-2xl p-4 text-right font-mono text-xl sm:text-2xl font-black text-amber-400 overflow-x-auto border border-slate-850">
                {calcDisplay}
              </div>

              {/* Pad buttons */}
              <div className="grid grid-cols-4 gap-2 text-center font-bold text-xs select-none">
                {['C', '(', ')', '/', '7', '8', '9', '*', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', '%', '='].map((btn) => (
                  <button
                    key={btn}
                    id={`btn-calc-btn-${btn === '(' ? 'open' : btn === ')' ? 'close' : btn}`}
                    onClick={() => handleCalcBtn(btn)}
                    className={`w-11 h-11 rounded-full flex items-center justify-center font-bold active:scale-90 transition-all cursor-pointer ${
                      btn === '=' 
                        ? 'bg-amber-500 text-slate-950 font-black' 
                        : ['C', '/', '*', '-', '+'].includes(btn) 
                        ? 'bg-slate-800 text-indigo-400' 
                        : 'bg-slate-900 text-slate-200'
                    }`}
                  >
                    {btn}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* CALENDAR APP */}
        {/* ======================================================== */}
        {appId === 'calendar' && (
          <div className="space-y-4 text-left">
            <h3 className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">Calendrier S-Planner</h3>
            
            {/* June month preview */}
            <div className="bg-slate-900 border border-slate-850 p-3.5 rounded-2xl space-y-3">
              <div className="flex justify-between items-center text-xs font-black">
                <span className="text-slate-100">Juin 2026</span>
                <span className="text-[9px] text-indigo-400">One UI Sync</span>
              </div>

              {/* Grid 7 days */}
              <div className="grid grid-cols-7 gap-1.5 text-center text-[9px] font-black text-slate-500 uppercase">
                <span>D</span><span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span>
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold text-slate-300 font-mono">
                {Array.from({ length: 30 }).map((_, i) => {
                  const day = i + 1;
                  const isCurrent = day === 13;
                  return (
                    <button
                      key={i}
                      onClick={() => setActiveDate(`2026-06-${day.toString().padStart(2, '0')}`)}
                      className={`w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer transition-colors ${
                        isCurrent 
                          ? 'bg-indigo-600 font-black text-white scale-110 shadow' 
                          : 'hover:bg-slate-800 text-slate-400'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scheduled events */}
            <div className="bg-slate-900 border border-slate-850 p-4 rounded-2xl space-y-3">
              <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Événements</span>
              
              <div className="space-y-2">
                {events.map((ev) => (
                  <div key={ev.id} className="bg-slate-950 p-2.5 rounded-xl border border-slate-905 flex justify-between items-center">
                    <div>
                      <h4 className="text-[10.5px] font-extrabold text-slate-200">{ev.title}</h4>
                      <p className="text-[8.5px] text-slate-500 font-mono mt-0.5">{ev.date} &bull; {ev.time}</p>
                    </div>
                    <span className="text-[8px] bg-indigo-950 text-indigo-300 font-bold px-1.5 py-0.5 rounded">{ev.category}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* MY FILES (MES FICHIERS) DIRECTORY BOX */}
        {/* ======================================================== */}
        {appId === 'my_files' && (
          <div className="space-y-4 text-left">
            <h3 className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">Mes Fichiers (S23 Storage)</h3>
            
            {/* Category tabs */}
            <div className="flex gap-2 text-[9px] uppercase font-bold select-none overflow-x-auto scrollbar-none">
              <button
                id="btn-files-cat-all"
                onClick={() => setActiveFileCategory('all')}
                className={`px-3 py-1 rounded-full border ${activeFileCategory === 'all' ? 'bg-indigo-600 border-indigo-500 text-white font-bold' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'}`}
              >
                Tous
              </button>
              <button
                id="btn-files-cat-images"
                onClick={() => setActiveFileCategory('images')}
                className={`px-3 py-1 rounded-full border ${activeFileCategory === 'images' ? 'bg-indigo-600 border-indigo-500 text-white font-bold' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'}`}
              >
                Photos ({photos.length})
              </button>
              <button
                id="btn-files-cat-notes"
                onClick={() => setActiveFileCategory('notes')}
                className={`px-3 py-1 rounded-full border ${activeFileCategory === 'notes' ? 'bg-indigo-600 border-indigo-500 text-white font-bold' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'}`}
              >
                Samsung Notes ({notes.length})
              </button>
            </div>

            {/* List rendered files */}
            <div className="space-y-2 max-h-[280px] overflow-y-auto">
              {/* Images */}
              {(activeFileCategory === 'all' || activeFileCategory === 'images') && photos.map((p) => (
                <div key={p.id} className="p-2.5 bg-slate-900/60 rounded-xl border border-slate-900 flex items-center justify-between">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-xl shrink-0">🖼️</span>
                    <div className="min-w-0">
                      <h4 className="text-[10.5px] font-black text-slate-200 truncate">{p.title}</h4>
                      <p className="text-[8.5px] text-slate-500 font-mono mt-0.5">Capturé avec zoom {p.zoomLevel} &bull; {p.timestamp}</p>
                    </div>
                  </div>
                </div>
              ))}

              {/* Notes */}
              {(activeFileCategory === 'all' || activeFileCategory === 'notes') && notes.map((n) => (
                <div key={n.id} className="p-2.5 bg-slate-900/60 rounded-xl border border-slate-900 flex items-center justify-between">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-xl shrink-0">📝</span>
                    <div className="min-w-0">
                      <h4 className="text-[10.5px] font-black text-slate-200 truncate">{n.title}</h4>
                      <p className="text-[8.5px] text-slate-400 truncate mt-0.5">{n.content}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* GALAXY STORE THEME CENTER */}
        {/* ======================================================== */}
        {appId === 'galaxy_store' && (
          <div className="space-y-4 text-left">
            <h3 className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">Galaxy Store</h3>
            
            <div className="p-3 bg-gradient-to-tr from-pink-600/20 via-slate-900 to-indigo-900/20 border border-slate-800 rounded-2xl flex gap-3 text-left">
              <div className="p-2.5 bg-rose-500/20 rounded-xl flex items-center justify-center shrink-0">
                ⭐
              </div>
              <div>
                <h4 className="text-xs font-black text-slate-100">Boutique d'Éléments Spéciaux</h4>
                <p className="text-[9.5px] text-slate-400 leading-relaxed mt-1">
                  Téléchargez des fonds d'écrans animés ou configurez l'application <b>ChromeTube Hybrid</b> de l'AI Studio !
                </p>
              </div>
            </div>

            <div className="space-y-3.5">
              <h4 className="text-[9.5px] text-indigo-400 font-extrabold uppercase tracking-widest leading-none">Exclusivités S23</h4>
              
              <div className="bg-slate-900 p-3 rounded-2xl border border-slate-850 flex justify-between items-center text-[11px]">
                <div className="flex items-center gap-2">
                  <span className="text-lg">📺</span>
                  <div>
                    <h5 className="font-extrabold text-slate-200">ChromeTube Hybrid Web</h5>
                    <span className="text-[8.5px] text-slate-500">Android Application &bull; Recommandé</span>
                  </div>
                </div>
                
                <button
                  id="btn-galaxystore-launch-chrometube"
                  onClick={() => onOpenApp('chrome_tube')}
                  className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[9.5px] font-black cursor-pointer shadow"
                >
                  Ouvrir
                </button>
              </div>
            </div>

            <p className="text-[8px] text-slate-600 text-center select-none pt-4">Géré sous la licence Knox Enterprise de Samsung Corp © 2026</p>
          </div>
        )}

        {/* ======================================================== */}
        {/* PLAY STORE DIRECTORY */}
        {/* ======================================================== */}
        {appId === 'play_store' && (
          <div className="space-y-4 text-left">
            <h3 className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">Google Play Store</h3>
            
            <div className="flex items-center bg-slate-900 border border-slate-850 rounded-xl px-2.5 py-1.5 focus-within:border-indigo-500 text-[10px]">
              <Search className="w-3.5 h-3.5 text-slate-500 mr-2 shrink-0" />
              <input
                id="playstore-search-input"
                type="text"
                placeholder="Rechercher des jeux et utilitaires de test..."
                className="w-full bg-transparent border-none text-[10px] focus:outline-none placeholder-slate-600 text-slate-100"
              />
            </div>

            <div className="space-y-3 pt-1">
              <h4 className="text-[9.5px] text-slate-400 font-black uppercase tracking-wider leading-none">Meilleurs Téléchargements</h4>
              
              <div 
                onClick={() => onOpenApp('package_installer')}
                className="bg-slate-900/60 p-3 rounded-2xl border border-slate-900 hover:border-slate-800 transition-all cursor-pointer flex justify-between items-center gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-lg">📦</span>
                  <div className="min-w-0">
                    <h5 className="text-[10.5px] font-black text-slate-200">Gérer mes APKs</h5>
                    <p className="text-[9px] text-slate-500 truncate">Vérifier et installer les paquets Android disponibles</p>
                  </div>
                </div>
                <span className="text-[10px] text-indigo-400 font-bold">Installer ▶</span>
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
