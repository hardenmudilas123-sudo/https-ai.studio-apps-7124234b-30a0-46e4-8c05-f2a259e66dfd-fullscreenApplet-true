import React, { useState, useEffect } from 'react';
import { 
  Search, ArrowLeft, ArrowRight, RotateCw, Home, Star, Plus, X, Globe, ExternalLink, ShieldAlert
} from 'lucide-react';
import { ChromeTab } from '../types';

interface ChromeBrowserAppProps {
  onBrowseUrl?: (url: string) => void;
  embedMode?: boolean; // Set true if nested in ChromeTube hybrid app
}

export default function ChromeBrowserApp({ onBrowseUrl, embedMode = false }: ChromeBrowserAppProps) {
  const [tabs, setTabs] = useState<ChromeTab[]>([
    {
      id: 'tab-1',
      url: 'https://www.google.fr',
      title: 'Google',
      icon: '🔍',
      history: ['https://www.google.fr'],
      historyIndex: 0
    }
  ]);
  const [activeTabId, setActiveTabId] = useState<string>('tab-1');
  const [addressInput, setAddressInput] = useState('https://www.google.fr');
  const [bookmarks, setBookmarks] = useState<string[]>([
    'https://www.google.fr',
    'https://fr.wikipedia.org',
    'https://news.samsung.com'
  ]);
  const [pageData, setPageData] = useState<{
    title: string;
    icon: string;
    header: string;
    description: string;
    sections: { heading: string; text: string }[];
    suggestedLinks?: { anchorText: string; url: string }[];
  } | null>(null);
  
  const [isLoading, setIsLoading] = useState(false);
  const activeTab = tabs.find(t => t.id === activeTabId) || tabs[0];

  useEffect(() => {
    if (activeTab) {
      setAddressInput(activeTab.url);
      fetchPageContent(activeTab.url);
    }
  }, [activeTabId, activeTab?.url]);

  const fetchPageContent = async (urlToLoad: string) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/chrome/browse', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ url: urlToLoad })
      });
      if (res.ok) {
        const data = await res.json();
        setPageData(data);
        
        // Update browser tab title
        setTabs(prev => prev.map(t => {
          if (t.id === activeTabId) {
            return {
              ...t,
              title: data.title || urlToLoad,
              icon: data.icon || '🌐'
            };
          }
          return t;
        }));
      } else {
        throw new Error("HTTP " + res.status);
      }
    } catch (err: any) {
      console.error(err);
      setPageData({
        title: "Inaccessible",
        icon: "⚠️",
        header: "Réseau indisponible",
        description: "Impossible de résoudre le nom DNS de cette URL sous simulation.",
        sections: [{ heading: "Échec", text: "Vérifiez que l'URL est correcte ou que votre serveur est fluide." }]
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleNavigate = (targetUrl: string) => {
    let cleanUrl = targetUrl.trim();
    if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
      if (cleanUrl.includes('.') && !cleanUrl.includes(' ')) {
        cleanUrl = 'https://' + cleanUrl;
      } else {
        cleanUrl = 'https://www.google.fr/search?q=' + encodeURIComponent(cleanUrl);
      }
    }

    // Update active tab history
    setTabs(prev => prev.map(t => {
      if (t.id === activeTabId) {
        const nextHistory = t.history.slice(0, t.historyIndex + 1);
        nextHistory.push(cleanUrl);
        return {
          ...t,
          url: cleanUrl,
          history: nextHistory,
          historyIndex: nextHistory.length - 1
        };
      }
      return t;
    }));

    if (onBrowseUrl) {
      onBrowseUrl(cleanUrl);
    }
  };

  const handleBack = () => {
    if (activeTab.historyIndex > 0) {
      setTabs(prev => prev.map(t => {
        if (t.id === activeTabId) {
          const nextIdx = t.historyIndex - 1;
          return {
            ...t,
            url: t.history[nextIdx],
            historyIndex: nextIdx
          };
        }
        return t;
      }));
    }
  };

  const handleForward = () => {
    if (activeTab.historyIndex < activeTab.history.length - 1) {
      setTabs(prev => prev.map(t => {
        if (t.id === activeTabId) {
          const nextIdx = t.historyIndex + 1;
          return {
            ...t,
            url: t.history[nextIdx],
            historyIndex: nextIdx
          };
        }
        return t;
      }));
    }
  };

  const handleHome = () => {
    handleNavigate('https://www.google.fr');
  };

  const handleCreateTab = () => {
    const newId = 'tab-' + Date.now();
    const newTab: ChromeTab = {
      id: newId,
      url: 'https://www.google.fr',
      title: 'Google',
      icon: '🔍',
      history: ['https://www.google.fr'],
      historyIndex: 0
    };
    setTabs([...tabs, newTab]);
    setActiveTabId(newId);
  };

  const handleCloseTab = (idToClose: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (tabs.length === 1) return; // Keep at least one
    const remaining = tabs.filter(t => t.id !== idToClose);
    setTabs(remaining);
    
    if (activeTabId === idToClose) {
      setActiveTabId(remaining[remaining.length - 1].id);
    }
  };

  const toggleBookmark = () => {
    const currentUrl = activeTab.url;
    if (bookmarks.includes(currentUrl)) {
      setBookmarks(bookmarks.filter(b => b !== currentUrl));
    } else {
      setBookmarks([...bookmarks, currentUrl]);
    }
  };

  return (
    <div className={`flex flex-col h-full bg-slate-950 text-slate-100 font-sans ${embedMode ? 'rounded-none' : ''}`}>
      
      {/* 1. Chrome Multi-Tabs Header Row */}
      <div className="flex items-center gap-1 bg-slate-900 px-2 py-1 overflow-x-auto scrollbar-none border-b border-slate-800 shrink-0">
        <div className="flex gap-1 items-center flex-grow">
          {tabs.map((tab) => (
            <div
              key={tab.id}
              onClick={() => setActiveTabId(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-t-xl text-[10px] min-w-[70px] max-w-[110px] truncate cursor-pointer select-none transition-all ${
                tab.id === activeTabId 
                  ? 'bg-slate-950 text-slate-100 font-bold border-t border-indigo-500' 
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
              }`}
            >
              <span>{tab.icon}</span>
              <span className="truncate flex-grow">{tab.title}</span>
              {tabs.length > 1 && (
                <button
                  id={`btn-close-tab-${tab.id}`}
                  onClick={(e) => handleCloseTab(tab.id, e)}
                  className="p-0.5 hover:bg-slate-700 hover:text-white rounded-full ml-1"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              )}
            </div>
          ))}

          {/* New Tab Button */}
          <button
            id="btn-new-tab"
            onClick={handleCreateTab}
            className="p-1 text-slate-400 hover:text-slate-100 bg-slate-800 hover:bg-slate-700 rounded-lg shrink-0"
            title="Nouvel Onglet"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Incognito decoration */}
        <span className="text-[9px] bg-indigo-950 text-indigo-300 font-bold px-1.5 py-0.5 rounded uppercase font-mono tracking-wider shrink-0">Chrome</span>
      </div>

      {/* 2. Omnibox Toolbar Row */}
      <div className="bg-slate-950 p-2 border-b border-slate-800 flex items-center gap-1.5 shrink-0 select-none">
        <div className="flex items-center gap-1">
          <button
            id="btn-chrome-back"
            onClick={handleBack}
            disabled={activeTab.historyIndex <= 0}
            className={`p-1.5 rounded-full ${activeTab.historyIndex <= 0 ? 'text-slate-700' : 'text-slate-300 hover:bg-slate-800'}`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          
          <button
            id="btn-chrome-forward"
            onClick={handleForward}
            disabled={activeTab.historyIndex >= activeTab.history.length - 1}
            className={`p-1.5 rounded-full ${activeTab.historyIndex >= activeTab.history.length - 1 ? 'text-slate-700' : 'text-slate-300 hover:bg-slate-800'}`}
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            id="btn-chrome-reload"
            onClick={() => fetchPageContent(activeTab.url)}
            className="p-1.5 text-slate-300 hover:bg-slate-800 rounded-full"
          >
            <RotateCw className={`w-3 h-3 ${isLoading ? 'animate-spin text-indigo-400' : ''}`} />
          </button>

          <button
            id="btn-chrome-home"
            onClick={handleHome}
            className="p-1.5 text-slate-300 hover:bg-slate-800 rounded-full"
          >
            <Home className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Address Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleNavigate(addressInput);
          }}
          className="flex-grow flex items-center bg-slate-900 border border-slate-800 focus-within:border-indigo-500 rounded-full px-3 py-1 text-xs"
        >
          <Globe className="w-3 h-3 text-slate-500 mr-1.5 shrink-0" />
          <input
            id="chrome-address-input"
            type="text"
            value={addressInput}
            onChange={(e) => setAddressInput(e.target.value)}
            className="w-full bg-transparent border-none text-slate-100 focus:outline-none placeholder-slate-600 text-[11px]"
            placeholder="Rechercher ou saisir une adresse"
          />
          {isLoading ? (
            <div className="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></div>
          ) : (
            <button
              id="btn-chrome-bookmark"
              type="button"
              onClick={toggleBookmark}
              className="text-slate-400 hover:text-amber-400"
            >
              <Star className={`w-3.5 h-3.5 ${bookmarks.includes(activeTab.url) ? 'fill-amber-400 text-amber-400' : 'text-slate-500'}`} />
            </button>
          )}
        </form>
      </div>

      {/* 3. Quick Bookmark Bar */}
      <div className="bg-slate-950 p-1 px-4 border-b border-slate-900 flex gap-2 overflow-x-auto scrollbar-none select-none shrink-0">
        {bookmarks.map((bUrl, idx) => {
          let bLabel = bUrl.replace('https://', '').replace('www.', '').split('/')[0];
          if (bLabel.length > 12) bLabel = bLabel.slice(0, 10) + '..';

          return (
            <button
              key={idx}
              onClick={() => handleNavigate(bUrl)}
              className="text-[9px] bg-slate-900 text-slate-300 hover:text-white px-2 py-0.5 rounded border border-slate-800 flex items-center gap-1 shrink-0"
            >
              <Star className="w-2 h-2 text-amber-400 fill-amber-400" />
              <span>{bLabel}</span>
            </button>
          );
        })}
      </div>

      {/* 4. WEB VIEW CONTENT RENDERER */}
      <div className="flex-grow overflow-y-auto p-4 bg-slate-950 text-slate-200">
        
        {/* If isLoading on first load */}
        {isLoading && !pageData ? (
          <div className="h-48 flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 rounded-full border-4 border-slate-800 border-t-indigo-500 animate-spin"></div>
            <p className="text-xs text-slate-500 font-medium">Chargement à la vitesse 5G de One UI...</p>
          </div>
        ) : activeTab.url === 'https://www.google.fr' ? (
          /* GOOGLE HOME COMPONENT */
          <div className="flex flex-col items-center pt-8">
            <span className="text-3xl font-black tracking-tighter bg-gradient-to-r from-blue-400 via-rose-500 to-amber-500 bg-clip-text text-transparent mb-6">
              Google
            </span>
            
            {/* Centered Search SearchBar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleNavigate(addressInput);
              }}
              className="w-full max-w-sm bg-slate-90 estimates flex items-center bg-slate-900 border border-slate-850 hover:border-slate-700/80 rounded-2xl px-3.5 py-2.5 shadow-xl"
            >
              <Search className="w-4 h-4 text-slate-500 mr-2.5 shrink-0" />
              <input
                id="google-search-home-input"
                type="text"
                placeholder="Rechercher sur Google ou écrire un message..."
                value={addressInput === 'https://www.google.fr' ? '' : addressInput}
                onChange={(e) => setAddressInput(e.target.value)}
                className="w-full bg-transparent border-none text-slate-100 focus:outline-none placeholder-slate-600 text-xs text-[11px]"
              />
            </form>

            <div className="mt-8 grid grid-cols-4 gap-4 w-full max-w-sm text-center">
              {[
                { name: 'Samsung', emoji: '📱', url: 'https://news.samsung.com' },
                { name: 'Wikipédia', emoji: '📚', url: 'https://fr.wikipedia.org' },
                { name: 'GitHub', emoji: '🐙', url: 'https://github.com' },
                { name: 'Gemini AI', emoji: '✨', url: 'https://gemini.google.com' }
              ].map((site) => (
                <div
                  key={site.name}
                  onClick={() => handleNavigate(site.url)}
                  className="flex flex-col items-center gap-1 bg-slate-900/60 p-2.5 rounded-xl border border-slate-850 hover:bg-slate-800 cursor-pointer active:scale-95 duration-75"
                >
                  <span className="text-lg">{site.emoji}</span>
                  <span className="text-[9px] text-slate-400 font-bold truncate w-full">{site.name}</span>
                </div>
              ))}
            </div>

            {/* Simulated News Feed below search */}
            <div className="mt-10 w-full max-w-sm border-t border-slate-900 pt-5 text-left">
              <h4 className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider mb-3">Découvrir (One UI News Feed)</h4>
              
              <div 
                onClick={() => handleNavigate('https://fr.wikipedia.org')}
                className="bg-slate-900/50 p-3 rounded-xl border border-slate-900 mb-2 hover:bg-slate-900 transition-colors cursor-pointer"
              >
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h5 className="text-[11px] font-bold text-slate-200 leading-snug">Tout savoir sur l'écran AMOLED 2X du S23 Ultra à 120Hz</h5>
                    <p className="text-[9px] text-slate-500 mt-1">Wikipédia &bull; Il y a 1 heure</p>
                  </div>
                  <span className="text-lg shrink-0">📱</span>
                </div>
              </div>

              <div 
                onClick={() => handleNavigate('https://news.samsung.com')}
                className="bg-slate-900/50 p-3 rounded-xl border border-slate-900 hover:bg-slate-900 transition-colors cursor-pointer"
              >
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h5 className="text-[11px] font-bold text-slate-200 leading-snug">Samsung annonce le support complet de Chrome et YouTube combinés</h5>
                    <p className="text-[9px] text-slate-500 mt-1">Samsung News &bull; Il y a 5 heures</p>
                  </div>
                  <span className="text-lg shrink-0">📰</span>
                </div>
              </div>
            </div>
          </div>
        ) : pageData ? (
          /* STANDARD RENDERED WEBPAGE WITH ACCENT COLORS */
          <div className="animate-fade-in">
            {/* Header / Brand Area */}
            <div className="flex items-center gap-2 mb-3 bg-slate-900/40 p-2.5 rounded-xl border border-slate-850">
              <span className="text-xl">{pageData.icon}</span>
              <div>
                <h3 className="text-xs font-black text-slate-100">{pageData.header}</h3>
                <span className="text-[9px] text-indigo-400 font-mono italic truncate max-w-xs block">{activeTab.url}</span>
              </div>
            </div>

            {/* Description Text */}
            <p className="text-xs text-slate-400 leading-relaxed mb-4 italic pl-1 border-l border-indigo-500/50 font-medium">
              "{pageData.description}"
            </p>

            {/* Sections */}
            <div className="space-y-4 mb-6">
              {pageData.sections.map((section, sidx) => (
                <div key={sidx} className="bg-slate-900/40 p-3.5 rounded-xl border border-slate-900">
                  <h4 className="text-[11px] font-bold text-indigo-300 uppercase tracking-wide mb-1.5">{section.heading}</h4>
                  <p className="text-[10px] sm:text-xs text-slate-300 leading-relaxed whitespace-pre-line">{section.text}</p>
                </div>
              ))}
            </div>

            {/* Suggested Related Links */}
            {pageData.suggestedLinks && pageData.suggestedLinks.length > 0 && (
              <div className="border-t border-slate-900 pt-4 pb-2 text-left">
                <h5 className="text-[10px] text-indigo-400/80 font-black uppercase tracking-wider mb-2">Liens suggérés sur cette page</h5>
                <div className="grid grid-cols-1 gap-1.5">
                  {pageData.suggestedLinks.map((link, lidx) => (
                    <button
                      key={lidx}
                      id={`btn-chrome-link-${lidx}`}
                      onClick={() => handleNavigate(link.url)}
                      className="text-[11px] text-slate-300 hover:text-white bg-slate-900/80 hover:bg-slate-900 border border-slate-850 px-3 py-2 rounded-lg flex items-center justify-between text-left shrink-0 font-medium transition-colors cursor-pointer group"
                    >
                      <span className="group-hover:underline">{link.anchorText}</span>
                      <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-indigo-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="h-48 flex flex-col items-center justify-center gap-2">
            <ShieldAlert className="w-8 h-8 text-rose-500" />
            <p className="text-xs text-slate-400">Erreur lors de la récupération.</p>
          </div>
        )}

      </div>

    </div>
  );
}
