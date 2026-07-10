import React, { useState } from 'react';
import { 
  Chrome, Tv, SplitSquareVertical, User, LogIn, LogOut, Check, Globe, HelpCircle, Star, Sparkles, Smartphone, ArrowRight, AppWindow, X
} from 'lucide-react';
import ChromeBrowserApp from './ChromeBrowserApp';
import YouTubeApp from './YouTubeApp';

export default function ChromeTubeApp() {
  const [activeLayout, setActiveLayout] = useState<'split' | 'chrome' | 'youtube' | 'home'>('home');
  const [userEmail, setUserEmail] = useState('hardenmudilas123@gmail.com');
  const [userName, setUserName] = useState('Utilisateur Samsung S23');
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [syncEnabled, setSyncEnabled] = useState(true);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (userEmail.trim()) {
      setIsLoggedIn(true);
      setShowLoginModal(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-100 font-sans relative">
      
      {/* 1. APP HEADER / HYBRID BAR */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-red-950 p-3 flex items-center justify-between border-b border-indigo-900/60 shrink-0">
        <div className="flex items-center gap-1.5 select-none animate-pulse">
          <AppWindow className="w-5 h-5 text-indigo-400" />
          <span className="text-[12px] font-black tracking-tight bg-gradient-to-r from-indigo-300 via-amber-200 to-red-300 bg-clip-text text-transparent">
            ChromeTube Hybrid Pro
          </span>
        </div>

        {/* Sync & User Indicator */}
        <div className="flex items-center gap-2">
          {isLoggedIn ? (
            <div 
              onClick={() => setShowLoginModal(true)}
              className="flex items-center gap-1 bg-slate-900/90 border border-indigo-500/20 px-2 py-0.5 rounded-full text-[9px] text-slate-300 cursor-pointer hover:bg-slate-800"
            >
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
              <span className="truncate max-w-[80px] font-bold font-mono">{userEmail.split('@')[0]}</span>
            </div>
          ) : (
            <button 
              id="btn-chrometube-signin"
              onClick={() => setShowLoginModal(true)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-md px-2 py-0.5 text-[9px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <LogIn className="w-2.5 h-2.5" /> Connexion
            </button>
          )}
        </div>
      </div>

      {/* 2. LAYOUT SWITCHER NAV */}
      <div className="bg-slate-900 px-3 py-1 flex justify-around border-b border-slate-800 text-[10px] uppercase font-bold text-slate-400 shrink-0 select-none">
        <button
          id="btn-chrometube-layout-home"
          onClick={() => setActiveLayout('home')}
          className={`flex items-center gap-1 py-1.5 px-2.5 rounded-lg transition-all cursor-pointer ${activeLayout === 'home' ? 'bg-indigo-600 text-white shadow' : 'hover:bg-slate-800 hover:text-slate-200'}`}
        >
          🏠 Accueil
        </button>
        <button
          id="btn-chrometube-layout-split"
          onClick={() => setActiveLayout('split')}
          className={`flex items-center gap-1 py-1.5 px-2.5 rounded-lg transition-all cursor-pointer ${activeLayout === 'split' ? 'bg-indigo-600 text-white shadow' : 'hover:bg-slate-800 hover:text-slate-200'}`}
        >
          <SplitSquareVertical className="w-3.5 h-3.5 text-indigo-400" /> Écran Scindé
        </button>
        <button
          id="btn-chrometube-layout-chrome"
          onClick={() => setActiveLayout('chrome')}
          className={`flex items-center gap-1 py-1.5 px-2.5 rounded-lg transition-all cursor-pointer ${activeLayout === 'chrome' ? 'bg-indigo-600 text-white shadow' : 'hover:bg-slate-800 hover:text-slate-200'}`}
        >
          <Chrome className="w-3.5 h-3.5 text-indigo-400" /> Chrome
        </button>
        <button
          id="btn-chrometube-layout-youtube"
          onClick={() => setActiveLayout('youtube')}
          className={`flex items-center gap-1 py-1.5 px-2.5 rounded-lg transition-all cursor-pointer ${activeLayout === 'youtube' ? 'bg-indigo-600 text-white shadow' : 'hover:bg-slate-800 hover:text-slate-200'}`}
        >
          <Tv className="w-3.5 h-3.5 text-red-500" /> YouTube
        </button>
      </div>

      {/* 3. DYNAMIC VIEWS */}
      <div className="flex-grow min-h-0 overflow-hidden relative">
        
        {/* VIEW A: UNIFIED PAGE HOME */}
        {activeLayout === 'home' && (
          <div className="h-full overflow-y-auto p-4 flex flex-col justify-between bg-slate-950">
            <div>
              {/* Profile Card Summary */}
              <div className="bg-gradient-to-tr from-indigo-950/40 to-slate-900 border border-indigo-900/40 p-4 rounded-2xl mb-4 text-left shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-600/20 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
                    <User className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-slate-100">{isLoggedIn ? userName : 'Utilisateur invité'}</h3>
                    <p className="text-[10px] text-slate-400 font-mono italic">{isLoggedIn ? userEmail : 'Compte Google déconnecté'}</p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 pt-3 border-t border-indigo-950/80">
                  <div className="bg-black/40 p-2 rounded-xl text-center">
                    <div className="text-[8px] text-slate-500 uppercase tracking-wider mb-0.5">Favoris Simuels</div>
                    <span className="text-xs font-bold font-mono text-indigo-400">{isLoggedIn ? '3 Synchronisés' : 'Aucun'}</span>
                  </div>
                  <div className="bg-black/40 p-2 rounded-xl text-center">
                    <div className="text-[8px] text-slate-500 uppercase tracking-wider mb-0.5">Historiques</div>
                    <span className="text-xs font-bold font-mono text-indigo-400">{isLoggedIn ? 'Actif' : 'Désactivé'}</span>
                  </div>
                </div>
              </div>

              {/* Title explaining hybridization */}
              <div className="text-center my-6">
                <h4 className="text-sm font-black text-slate-100 tracking-tight">Le Navigateur Tout-en-Un</h4>
                <p className="text-[11px] text-slate-400 mt-2 max-w-xs mx-auto leading-normal">
                  "Une seule application Android peut accueillir un navigateur web complet tout en affichant un lecteur vidéo en tâche scindée."
                </p>
              </div>

              {/* Launcher widgets */}
              <div className="space-y-3 mt-4">
                <button
                  id="btn-launch-split"
                  onClick={() => setActiveLayout('split')}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 p-3 rounded-2xl flex items-center justify-between font-bold text-xs shadow-md shadow-indigo-950/40 text-left transition-all"
                >
                  <div className="flex items-center gap-2.5">
                    <SplitSquareVertical className="w-5 h-5 text-white animate-bounce" />
                    <div>
                      <span className="block text-white">Lancer l'Écran Scindé</span>
                      <span className="block text-[9px] text-indigo-200 mt-0.5 font-normal">Chrome en haut &bull; YouTube en bas</span>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-white" />
                </button>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    id="btn-launch-chrome"
                    onClick={() => setActiveLayout('chrome')}
                    className="bg-slate-900 border border-slate-800 p-3 rounded-2xl text-center flex flex-col items-center gap-1.5 hover:bg-slate-850 cursor-pointer"
                  >
                    <Chrome className="w-5 h-5 text-indigo-400" />
                    <span className="text-[10px] font-extrabold text-slate-200">Chrome</span>
                  </button>
                  <button
                    id="btn-launch-youtube"
                    onClick={() => setActiveLayout('youtube')}
                    className="bg-slate-900 border border-slate-800 p-3 rounded-2xl text-center flex flex-col items-center gap-1.5 hover:bg-slate-850 cursor-pointer"
                  >
                    <Tv className="w-5 h-5 text-red-500" />
                    <span className="text-[10px] font-extrabold text-slate-200">YouTube Player</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Quick S23 Ultra info */}
            <div className="mt-8 bg-indigo-950/20 border border-indigo-900/30 p-3 rounded-xl flex items-start gap-2 text-left">
              <HelpCircle className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <div className="text-[9.5px] text-slate-400 leading-normal">
                Cette brique logicielle fait office d'outil hybride. Sous Android Studio, nous utiliserions un <b>Fragment</b> avec une <b>WebView</b> et une dépendance Gradle <b>YouTubePlayerView</b> pour assembler ce système.
              </div>
            </div>
          </div>
        )}

        {/* VIEW B: CHROME COMPONENT */}
        {activeLayout === 'chrome' && (
          <div className="h-full">
            <ChromeBrowserApp embedMode={true} />
          </div>
        )}

        {/* VIEW C: YOUTUBE COMPONENT */}
        {activeLayout === 'youtube' && (
          <div className="h-full">
            <YouTubeApp embedMode={true} />
          </div>
        )}

        {/* VIEW D: SPLIT-SCREEN LAYOUT! */}
        {activeLayout === 'split' && (
          <div className="h-full flex flex-col">
            {/* Top Half: Chrome Browser */}
            <div className="h-[48%] border-b-2 border-indigo-800/80 min-h-[150px] relative">
              <div className="absolute top-0 right-4 z-40 bg-indigo-600 text-white text-[8px] uppercase font-mono font-bold px-1.5 py-0.5 rounded-b">
                WEB (Chrome)
              </div>
              <ChromeBrowserApp embedMode={true} />
            </div>

            {/* Middle Divider bar indicator */}
            <div className="h-1 bg-gradient-to-r from-indigo-700 via-rose-500 to-red-700 select-none cursor-row-resize flex items-center justify-center shrink-0">
              <div className="w-12 h-1 bg-white/40 rounded-full"></div>
            </div>

            {/* Bottom Half: YouTube Player */}
            <div className="h-[52%] min-h-[150px] relative">
              <div className="absolute top-0 right-4 z-40 bg-red-600 text-white text-[8px] uppercase font-mono font-bold px-1.5 py-0.5 rounded-b animate-pulse">
                VIDEO (YouTube)
              </div>
              <YouTubeApp embedMode={true} />
            </div>
          </div>
        )}

      </div>

      {/* Connection / Sync Account Modal Dialog */}
      {showLoginModal && (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 w-full max-w-xs text-left shadow-2xl animate-fade-in relative">
            <button
              id="btn-chrometube-modal-close"
              onClick={() => setShowLoginModal(false)}
              className="absolute top-3 right-3 text-slate-500 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <span className="text-[9px] bg-indigo-600/20 text-indigo-400 font-extrabold px-2 py-0.5 rounded uppercase font-mono tracking-wider mb-2 inline-block">
              Compte Google
            </span>

            {isLoggedIn ? (
              <div className="space-y-4">
                <h4 className="text-xs font-black text-slate-100">Votre compte est connecté</h4>
                
                <div className="p-3 bg-slate-950 rounded-xl space-y-2">
                  <p className="text-[10px] text-slate-400 font-bold">Email : <span className="font-mono text-slate-300 font-normal">{userEmail}</span></p>
                  <p className="text-[10px] text-slate-400 font-bold">Nom : <span className="text-slate-300 font-normal">{userName}</span></p>
                </div>

                {/* Toggle sync option */}
                <div className="flex items-center justify-between text-[10px] text-slate-300 bg-slate-950 p-2.5 rounded-xl">
                  <span>Synchronisation Cloud</span>
                  <button
                    id="btn-toggle-sync"
                    onClick={() => setSyncEnabled(!syncEnabled)}
                    className={`px-2 py-0.5 rounded text-[9px] font-bold ${syncEnabled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'}`}
                  >
                    {syncEnabled ? 'Activé' : 'Désactivé'}
                  </button>
                </div>

                <button
                  id="btn-chrometube-logout"
                  onClick={() => {
                    setIsLoggedIn(false);
                    setShowLoginModal(false);
                  }}
                  className="w-full py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[10px] font-bold font-mono transition-colors cursor-pointer"
                >
                  Se déconnecter
                </button>
              </div>
            ) : (
              <form onSubmit={handleLogin} className="space-y-3 pt-2">
                <h4 className="text-xs font-black text-slate-100 mb-1">Associer une adresse mail</h4>
                
                <div>
                  <label className="text-[9px] text-slate-400 uppercase font-black block mb-1">Adresse Email</label>
                  <input
                    id="chrometube-email-input"
                    type="email"
                    required
                    placeholder="ex: hardenmudilas123@gmail.com"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 text-[10px] font-mono"
                  />
                </div>

                <div>
                  <label className="text-[9px] text-slate-400 uppercase font-black block mb-1">Nom d'affichage</label>
                  <input
                    id="chrometube-name-input"
                    type="text"
                    placeholder="Mon Profil Samsung S23"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 text-[10px]"
                  />
                </div>

                <button
                  id="btn-chrometube-login-submit"
                  type="submit"
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-bold transition-colors cursor-pointer mt-2"
                >
                  Associer l'adresse et Synchroniser
                </button>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
