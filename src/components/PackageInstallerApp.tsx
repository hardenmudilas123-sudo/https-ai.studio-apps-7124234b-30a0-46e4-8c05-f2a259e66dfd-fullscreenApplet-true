import React, { useState } from 'react';
import { 
  FolderOpen, ShieldAlert, Cpu, AlertTriangle, ArrowRight, Download, Check, RefreshCw, Smartphone, Play, Sliders, Gamepad2, Sparkles, X, Terminal
} from 'lucide-react';
import { InstalledApk } from '../types';

interface PackageInstallerAppProps {
  apks: InstalledApk[];
  onInstallApk: (id: string) => void;
  onUninstallApk: (id: string) => void;
  onAddCustomApk: (name: string, description: string, icon: string) => void;
}

export default function PackageInstallerApp({ 
  apks, 
  onInstallApk, 
  onUninstallApk,
  onAddCustomApk
}: PackageInstallerAppProps) {
  const [activeApk, setActiveApk] = useState<InstalledApk | null>(null);
  const [installingState, setInstallingState] = useState<'idle' | 'authorizations' | 'loading' | 'success'>('idle');
  const [installProgress, setInstallProgress] = useState(0);
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([
    'Accès au réseau sans fil (Internet)', 'Utilisation du Stylet S Pen'
  ]);

  // Custom APK fields
  const [customName, setCustomName] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [customIcon, setCustomIcon] = useState('🌟');
  const [showCustomModal, setShowCustomModal] = useState(false);

  const startInstallSequence = (apk: InstalledApk) => {
    setActiveApk(apk);
    setInstallingState('authorizations');
  };

  const handleConfirmPermissions = () => {
    if (!activeApk) return;
    setInstallingState('loading');
    setInstallProgress(0);

    const interval = setInterval(() => {
      setInstallProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setInstallingState('success');
          onInstallApk(activeApk.id);
          return 100;
        }
        return p + Math.floor(Math.random() * 15) + 5;
      });
    }, 200);
  };

  const handleCustomApkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customName.trim() && customDesc.trim()) {
      onAddCustomApk(customName.trim(), customDesc.trim(), customIcon);
      setCustomName('');
      setCustomDesc('');
      setShowCustomModal(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-100 font-sans">
      
      {/* 1. Header Package Installer */}
      <div className="bg-indigo-950/15 border-b border-indigo-950/30 p-3 flex items-center justify-between shrink-0 select-none">
        <div className="flex items-center gap-1.5 p-1">
          <Terminal className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-black tracking-widest text-indigo-400 uppercase">Package Installer</span>
        </div>
        <span className="text-[8.5px] text-slate-500 font-bold font-mono">v14.0 (Android)</span>
      </div>

      {/* 2. DYNAMIC WORKFLOWS */}
      <div className="flex-grow overflow-y-auto p-4 relative text-left">
        
        {installingState === 'idle' ? (
          /* MAIN APKS BROWSER */
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">APKs Disponibles</span>
              <button
                id="btn-open-compile-apk-modal"
                onClick={() => setShowCustomModal(true)}
                className="text-[9.5px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-2 py-1 rounded-xl transition-all cursor-pointer"
              >
                🛠️ Créer APK Perso
              </button>
            </div>

            <div className="space-y-3">
              {apks.map((apk) => (
                <div 
                  key={apk.id}
                  className="bg-slate-900/60 p-3.5 rounded-2xl border border-slate-900 flex justify-between items-center gap-4 hover:border-slate-800 transition-all text-left"
                >
                  <div className="w-10 h-10 rounded-xl bg-slate-950 flex items-center justify-center text-xl shrink-0 border border-slate-800 select-none">
                    {apk.iconCode}
                  </div>

                  <div className="flex-grow min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h4 className="text-[11px] font-extrabold text-slate-100 truncate">{apk.name}</h4>
                      <span className="text-[8px] text-slate-500 font-mono font-bold">v{apk.version}</span>
                    </div>
                    <p className="text-[9px] text-slate-400 mt-0.5 line-clamp-2 leading-relaxed">{apk.description}</p>
                    <span className="text-[8px] text-indigo-400 font-mono truncate max-w-[150px] block mt-1">{apk.packageName}</span>
                  </div>

                  <div className="shrink-0 select-none">
                    {apk.status === 'installed' ? (
                      <div className="flex flex-col gap-1.5">
                        <span className="text-[8.5px] bg-emerald-500/15 text-emerald-400 font-extrabold px-2 py-0.5 rounded-full text-center">Installé</span>
                        <button
                          id={`btn-apk-uninstall-${apk.id}`}
                          onClick={() => onUninstallApk(apk.id)}
                          className="text-[8px] text-rose-500 hover:text-rose-400 hover:underline font-bold"
                        >
                          Désinstaller
                        </button>
                      </div>
                    ) : (
                      <button
                        id={`btn-apk-install-${apk.id}`}
                        onClick={() => startInstallSequence(apk)}
                        className="p-1 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[10px] font-bold flex items-center gap-1 cursor-pointer shadow"
                      >
                        <Download className="w-3 h-3" /> Installer
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Android architecture tips for the user */}
            <div className="bg-slate-900/40 p-3 rounded-2xl border border-slate-900 mt-6 space-y-2 text-left">
              <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider flex items-center gap-1">
                <Cpu className="w-3.5 h-3.5 text-indigo-400" /> Notes Techniques de Compilation
              </span>
              <p className="text-[9px] text-slate-400 leading-relaxed leading-normal">
                Les fichiers APK (Android Package) encapsulent les fichiers de classes compilées Dex, les ressources graphiques (drawables) et le code natif (C++). Capacitor transpose notre code Web vers ce format natif.
              </p>
            </div>
          </div>
        ) : installingState === 'authorizations' ? (
          /* AUTH MANIFEST AND SAFETY REVIEW STAGE */
          <div className="space-y-4 animate-fade-in text-left">
            <div className="p-3.5 bg-slate-905 border border-slate-900 rounded-2xl flex gap-3">
              <span className="text-3xl shrink-0">{activeApk?.iconCode}</span>
              <div>
                <h3 className="text-xs font-black text-slate-100">{activeApk?.name}</h3>
                <p className="text-[9px] text-slate-500 font-mono italic">{activeApk?.packageName}</p>
              </div>
            </div>

            <div className="p-4 bg-rose-950/15 border border-rose-900/30 rounded-2xl flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0" />
              <div>
                <h4 className="text-[11px] font-extrabold text-rose-400">Autorisations Requises</h4>
                <p className="text-[9.5px] text-slate-400 leading-relaxed mt-1">
                  Cette application demande l'accès aux privilèges du système d'exploitation One UI. Veuillez vérifier ci-dessous :
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {['Réseau internet sans fil', 'Affichage au-dessus d\'autres apps', 'Accès mémoire (My Files)'].map((p, idx) => (
                <div key={idx} className="flex items-center gap-2.5 p-2 px-3 bg-slate-900/50 rounded-xl border border-slate-900 text-[10px]">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-slate-300 font-bold">{p}</span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-4 select-none">
              <button
                id="btn-cancel-install"
                onClick={() => setInstallingState('idle')}
                className="py-2.5 bg-slate-90 border border-slate-800 text-slate-400 rounded-xl text-xs hover:text-white transition-all font-bold cursor-pointer"
              >
                Annuler
              </button>
              <button
                id="btn-confirm-install"
                onClick={handleConfirmPermissions}
                className="py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs transition-all font-extrabold cursor-pointer flex items-center justify-center gap-1.5"
              >
                Autoriser &amp; Installer
              </button>
            </div>
          </div>
        ) : installingState === 'loading' ? (
          /* ANIMATED INSTALLATION PROGRESS BAR */
          <div className="h-64 flex flex-col justify-center items-center gap-6 animate-fade-in text-center">
            <span className="text-3xl shrink-0 animate-bounce">{activeApk?.iconCode}</span>
            
            <div className="w-full max-w-xs">
              <div className="flex justify-between text-[10px] text-slate-400 mb-1.5 font-bold font-mono">
                <span>Installation de {activeApk?.name}..</span>
                <span>{installProgress}%</span>
              </div>
              <div className="w-full h-2 bg-slate-900 border border-slate-850 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${installProgress}%` }} />
              </div>
            </div>

            <p className="text-[9px] text-slate-500 animate-pulse font-mono font-bold leading-none">
              Copie des APK dex • Écriture One UI sandbox • Sécurité Samsung Knox...
            </p>
          </div>
        ) : (
          /* SUCCESS DISPLAY MODULE */
          <div className="h-64 flex flex-col justify-center items-center gap-4 text-center animate-fade-in">
            <div className="w-12 h-12 bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 rounded-full flex items-center justify-center">
              <Check className="w-6 h-6 stroke-[3]" />
            </div>

            <div className="my-1">
              <h3 className="text-xs font-black text-slate-100">Application installée avec succès !</h3>
              <p className="text-[9.5px] text-slate-400 mt-1">L'icône a été ajoutée sur l'écran d'accueil tactile de One UI.</p>
            </div>

            <button
              id="btn-installer-back-to-list"
              onClick={() => setInstallingState('idle')}
              className="px-6 py-2 bg-slate-900 border border-slate-800 hover:bg-indigo-600 hover:text-white transition-all text-xs font-black rounded-xl cursor-pointer"
            >
              Retourner à l'installateur
            </button>
          </div>
        )}

      </div>

      {/* Compile/Create Custom APK Modal Dialog */}
      {showCustomModal && (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form 
            onSubmit={handleCustomApkSubmit}
            className="bg-slate-900 border border-slate-800 rounded-3xl p-5 w-full max-w-xs text-left shadow-2xl animate-fade-in relative space-y-3"
          >
            <button
               id="btn-custom-apk-close"
               type="button"
               onClick={() => setShowCustomModal(false)}
               className="absolute top-3 right-3 text-slate-500 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <span className="text-[8.5px] bg-indigo-600/20 text-indigo-400 font-extrabold px-2 py-0.5 rounded uppercase font-mono tracking-wider mb-2 inline-block">
              Compilateur APK d'AI Studio
            </span>

            <div>
              <label className="text-[9px] text-slate-400 uppercase font-black block mb-1">Nom du Package S23</label>
              <input
                id="custom-apk-name"
                type="text"
                required
                placeholder="ex: Space Invaders S23"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 text-[10px]"
              />
            </div>

            <div>
              <label className="text-[9px] text-slate-400 uppercase font-black block mb-1">Description</label>
              <textarea
                id="custom-apk-desc"
                required
                placeholder="Cette application s'exécute de manière tactile..."
                value={customDesc}
                onChange={(e) => setCustomDesc(e.target.value)}
                className="w-full bg-slate-950 border border-slate-805 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 text-[10px]' resize-none"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[9px] text-slate-400 uppercase font-black block mb-1">Icône Emoji</label>
                <select
                  id="custom-apk-icon-select"
                  value={customIcon}
                  onChange={(e) => setCustomIcon(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-[11px] font-sans text-slate-100 focus:outline-none focus:border-indigo-500"
                >
                  <option value="🕹️">🕹️ Arcade Retro</option>
                  <option value="🎲">🎲 Mini Dés</option>
                  <option value="🎵">🎵 Lecteur Musique</option>
                  <option value="💖">💖 Fitness Tracker</option>
                  <option value="🌞">🌞 Climat Express</option>
                </select>
              </div>

              <div className="flex items-end justify-end select-none">
                <button
                  id="btn-custom-apk-submit"
                  type="submit"
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[9.5px] font-extrabold transition-colors cursor-pointer"
                >
                  Générer &amp; Compiler
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
