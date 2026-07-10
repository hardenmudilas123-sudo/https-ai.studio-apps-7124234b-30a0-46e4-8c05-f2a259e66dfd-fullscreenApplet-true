import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, RotateCcw, BookOpen, Terminal, Sparkles, Code2, 
  CheckCircle2, XCircle, ChevronRight, HelpCircle, Info, Maximize2, Minimize2,
  Cpu, Smartphone, Database, AlertCircle, RefreshCw, Layers
} from 'lucide-react';

interface PythonAcademyAppProps {
  isDesktopView: boolean;
  setIsDesktopView: (val: boolean) => void;
  onCall: (phone: string) => void;
  onSendMessage: (contactName: string, text: string) => void;
  onTakePhoto: (zoom: number, filter: string) => void;
  onAddNote: (title: string, content: string) => void;
  onSetWallpaper: (id: string) => void;
  onOpenApp: (appId: string) => void;
  currentWallpaperId: string;
}

interface Lesson {
  id: number;
  title: string;
  level: 'Bases' | 'Intermédiaire' | 'Avancé' | 'Expert';
  category: string;
  description: string;
  instructions: string;
  templateCode: string;
  challengeText: string;
  verify: (output: string, getVar: (name: string) => any) => boolean;
  solutionHint: string;
}

export default function PythonAcademyApp({
  isDesktopView,
  setIsDesktopView,
  onCall,
  onSendMessage,
  onTakePhoto,
  onAddNote,
  onSetWallpaper,
  onOpenApp,
  currentWallpaperId
}: PythonAcademyAppProps) {
  
  // Pyodide Loading States
  const [pyodideLoaded, setPyodideLoaded] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState("En attente d'initialisation...");
  const [pyodideInstance, setPyodideInstance] = useState<any>(null);
  
  // Editor State
  const [code, setCode] = useState('');
  const [terminalLogs, setTerminalLogs] = useState<{ type: 'info' | 'stdout' | 'stderr' | 'success' | 'system'; text: string }[]>([]);
  const [isExecuting, setIsExecuting] = useState(false);
  
  // Course State
  const [activeLessonIndex, setActiveLessonIndex] = useState(0);
  const [completedLessons, setCompletedLessons] = useState<number[]>([]);
  const [activeTab, setActiveTab] = useState<'lessons' | 's23_api' | 'variables'>('lessons');
  const [showHint, setShowHint] = useState(false);
  
  // Variables inspector state
  const [pythonVariables, setPythonVariables] = useState<{ name: string; type: string; value: string }[]>([]);
  
  // Notification alert when python interacts with hardware
  const [hardwareAlert, setHardwareAlert] = useState<{ title: string; desc: string; icon: string } | null>(null);

  // Lessons definition
  const lessons: Lesson[] = [
    {
      id: 1,
      title: "Hello World & Variables",
      level: "Bases",
      category: "Introduction",
      description: "Bienvenue en Python ! Commençons par afficher un message à l'écran. La fonction `print()` permet d'envoyer du texte sur la sortie standard. Les variables se déclarent simplement en leur assignant une valeur avec `=` sans spécifier de type de donnée préalable.",
      instructions: "Modifiez le code ci-dessous pour créer une variable nommée `message` contenant exactement la chaîne de caractères `'Python Pro'` puis affichez-la à l'aide de `print(message)`.",
      templateCode: `# Déclarez une variable message
message = "Bonjour le S23 Ultra !"

# Affichez la variable
print(message)
`,
      challengeText: "Affichez exactement la chaîne 'Python Pro' via une variable nommée `message`.",
      verify: (output, getVar) => {
        return output.trim() === "Python Pro" && getVar('message') === "Python Pro";
      },
      solutionHint: "Déclarez : message = \"Python Pro\" puis faites print(message)."
    },
    {
      id: 2,
      title: "Structures de Contrôle (Conditions)",
      level: "Bases",
      category: "Logique",
      description: "En Python, l'indentation (4 espaces ou 1 tabulation) est obligatoire et structure le code ! On utilise `if`, `elif` et `else` pour orienter le déroulement d'un programme en fonction de tests logiques.",
      instructions: "Modifiez la valeur de la variable `score` pour qu'elle passe à `95` afin que la condition `score >= 90` soit validée et que le terminal affiche `'Excellent'`. Lancez ensuite le code.",
      templateCode: `# Changez cette valeur à 95
score = 75

if score >= 90:
    print("Excellent")
elif score >= 70:
    print("Bien")
else:
    print("À revoir")
`,
      challengeText: "Modifiez `score` à 95 pour afficher 'Excellent'.",
      verify: (output, getVar) => {
        return output.trim() === "Excellent" && getVar('score') === 95;
      },
      solutionHint: "Remplacez score = 75 par score = 95 à la ligne 2."
    },
    {
      id: 3,
      title: "Boucles for & while",
      level: "Bases",
      category: "Répétition",
      description: "On utilise la boucle `for` pour itérer sur une séquence de valeurs. La fonction `range(start, end)` génère une plage de nombres entiers allant de `start` à `end - 1`.",
      instructions: "Écrivez une boucle `for` simple qui calcule et affiche les nombres pairs de 2 à 10 inclus (c'est-à-dire : 2, 4, 6, 8, 10), chacun sur une nouvelle ligne du terminal.",
      templateCode: `# Écrivez votre boucle ici pour afficher :
# 2
# 4
# 6
# 8
# 10

`,
      challengeText: "Affichez les nombres pairs de 2 à 10 inclus sur des lignes séparées.",
      verify: (output, getVar) => {
        const cleaned = output.trim().replace(/\r/g, "");
        return cleaned === "2\n4\n6\n8\n10";
      },
      solutionHint: "Utilisez : for i in range(2, 11, 2): print(i)"
    },
    {
      id: 4,
      title: "Compréhensions de listes",
      level: "Intermédiaire",
      category: "Optimisation",
      description: "Les compréhensions de listes (list comprehensions) offrent une syntaxe extrêmement élégante et rapide pour filtrer et transformer des collections de données en une seule ligne de code.",
      instructions: "Créez une nouvelle liste nommée `impairs` qui contient le carré (`x**2`) uniquement des nombres impairs présents dans la liste `nombres`. Affichez ensuite cette liste `impairs`. Le résultat attendu est `[1, 9, 25]`.",
      templateCode: `nombres = [1, 2, 3, 4, 5]

# Créez la liste impairs en filtrant les nombres impairs et en les élevant au carré
impairs = [x**2 for x in nombres if x % 2 != 0]

# Affichez la liste
print(impairs)
`,
      challengeText: "Filtrez et transformez pour générer [1, 9, 25] dans la variable `impairs`.",
      verify: (output, getVar) => {
        const listVal = getVar('impairs');
        return output.trim() === "[1, 9, 25]" || (listVal && listVal.toJs && listVal.toJs().toString() === "1,9,25");
      },
      solutionHint: "La formule de compréhension est : impairs = [x**2 for x in nombres if x % 2 != 0]"
    },
    {
      id: 5,
      title: "Classes & Programmation Orientée Objet",
      level: "Avancé",
      category: "Architecture",
      description: "Python est un langage entièrement orienté objet (POO). Une classe se définit par le mot-clé `class`. Son constructeur se nomme `__init__`, et le premier argument de chaque méthode d'instance doit être `self` représentant l'objet lui-même.",
      instructions: "Ajoutez une méthode nommée `mettre_a_jour(self)` à la classe `Robot` qui incrémente la version du robot de `1.0`. Appelez cette méthode sur l'instance `r`, puis affichez la nouvelle version de `r` à l'aide de `print(r.version)` pour obtenir `7.1`.",
      templateCode: `class Robot:
    def __init__(self, nom, version):
        self.nom = nom
        self.version = version
        
    def saluer(self):
        return f"Bip Boop, je suis {self.nom} !"
        
    # Déclarez la méthode mettre_a_jour ici
    def mettre_a_jour(self):
        self.version += 1.0

r = Robot("S23-Ultra-Bot", 6.1)

# Appelez la mise à jour et affichez la version
r.mettre_a_jour()
print(r.version)
`,
      challengeText: "Implémentez `mettre_a_jour` pour faire passer la version de r à 7.1.",
      verify: (output, getVar) => {
        return output.includes("7.1");
      },
      solutionHint: "Définissez : def mettre_a_jour(self): self.version += 1.0"
    },
    {
      id: 6,
      title: "Les Décorateurs de fonction",
      level: "Avancé",
      category: "Méta-programmation",
      description: "Un décorateur est une fonction de haut niveau qui prend une fonction en argument, enveloppe (wrap) son exécution pour ajouter des comportements transversaux (logs, formatage, sécurité) et renvoie la nouvelle fonction.",
      instructions: "Modifiez la fonction `dire_bonjour()` pour qu'elle renvoie `'python c'est super'`. Le décorateur `@majuscule` interceptant le retour transformera automatiquement la chaîne pour afficher `'PYTHON C'EST SUPER'`.",
      templateCode: `def majuscule(fonction_a_decorer):
    def wrapper():
        resultat = fonction_a_decorer()
        return resultat.upper()
    return wrapper

@majuscule
def dire_bonjour():
    return "python c'est super"

print(dire_bonjour())
`,
      challengeText: "Modifiez dire_bonjour pour obtenir 'PYTHON C'EST SUPER'.",
      verify: (output, getVar) => {
        return output.trim() === "PYTHON C'EST SUPER";
      },
      solutionHint: "Changez le retour de dire_bonjour() pour renvoyer la phrase exacte sans majuscule."
    },
    {
      id: 7,
      title: "Domptez le S23 Ultra par Scripting !",
      level: "Expert",
      category: "Système S23",
      description: "Mettons en pratique la puissance de Python sur le système d'exploitation virtuel ! Nous avons intégré un pont logiciel complet : le module `s23`. Vous pouvez l'importer et appeler ses méthodes pour interagir en direct avec le smartphone dans lequel cette application tourne !",
      instructions: "Écrivez un script Python qui : 1) Change le fond d'écran avec `s23.set_wallpaper('synthwave')`. 2) Enregistre une photo en zoom 10x de type 'Portrait' via `s23.take_photo(10, 'Portrait')`. 3) Envoie un SMS de confirmation à 'Jean Dupont' avec `s23.send_message('Jean Dupont', 'Mission Python validée ! 🐍📱')`.",
      templateCode: `import s23

# Étape 1 : Changez le fond d'écran en 'synthwave'
s23.set_wallpaper('synthwave')

# Étape 2 : Prenez une photo en zoom 10.0 avec le filtre 'Portrait'
s23.take_photo(10.0, 'Portrait')

# Étape 3 : Envoyez un message à Jean Dupont
s23.send_message('Jean Dupont', 'Mission Python validée ! 🐍📱')

# Optionnel : Ouvrons la Galerie pour regarder notre cliché !
s23.open_app('gallery')
`,
      challengeText: "Pilotez le smartphone virtuel par script : changez le thème, prenez une photo portrait zoom 10x et envoyez un SMS.",
      verify: (output, getVar) => {
        return output.includes("Wallpaper") && output.includes("Photo") && output.includes("Message");
      },
      solutionHint: "Utilisez s23.set_wallpaper('synthwave'), s23.take_photo(10.0, 'Portrait') et s23.send_message('Jean Dupont', '...')."
    }
  ];

  const activeLesson = lessons[activeLessonIndex];

  // Initialize Pyodide WebAssembly compiler
  useEffect(() => {
    let active = true;
    
    const initPyodide = async () => {
      try {
        setLoadingProgress("Chargement du noyau WebAssembly...");
        
        // Load Pyodide script dynamically if not present
        if (!document.getElementById('pyodide-cdn')) {
          const script = document.createElement('script');
          script.id = 'pyodide-cdn';
          script.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js';
          document.head.appendChild(script);
          await new Promise((resolve, reject) => {
            script.onload = () => setTimeout(resolve, 100);
            script.onerror = () => reject(new Error("Impossible de charger le script Pyodide CDN."));
          });
        }

        if (!active) return;
        setLoadingProgress("Attente du chargement des composants WebAssembly...");

        // Robust polling helper to ensure loadPyodide is defined on window
        const getLoadPyodide = async (maxAttempts = 50): Promise<any> => {
          for (let i = 0; i < maxAttempts; i++) {
            if (typeof (window as any).loadPyodide === 'function') {
              return (window as any).loadPyodide;
            }
            await new Promise(resolve => setTimeout(resolve, 150));
          }
          throw new Error("Le chargeur Pyodide (loadPyodide) n'a pas pu être initialisé.");
        };

        const loadPyodideFn = await getLoadPyodide();

        if (!active) return;
        setLoadingProgress("Initialisation de l'interpréteur Python...");

        // Load Pyodide Instance using the resolved function
        const pyodide = await loadPyodideFn({
          indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.2/full/"
        });

        if (!active) return;
        
        // Set standard outputs
        pyodide.runPython(`
import sys
import io
class CustomOutput:
    def __init__(self):
        self.buffer = ""
    def write(self, text):
        self.buffer += text
    def flush(self):
        pass
`);

        setPyodideInstance(pyodide);
        setPyodideLoaded(true);
        setTerminalLogs([
          { type: 'info', text: "Python 3.11 (Pyodide WASM Runtime) initialisé." },
          { type: 'info', text: "Le compilateur s'exécute localement à 100% de manière réelle sans simulation." },
          { type: 'system', text: "💡 Importez le module 's23' pour contrôler ce smartphone par code !" }
        ]);
      } catch (err: any) {
        console.error("Pyodide Load Error:", err);
        if (active) {
          setTerminalLogs(prev => [...prev, { type: 'stderr', text: `Erreur de chargement de l'interpréteur : ${err.message || err}` }]);
          setLoadingProgress("Erreur. Rechargement local...");
        }
      }
    };

    initPyodide();

    // Create the system bridge for Python to interact with React state
    (window as any).s23Bridge = {
      makeCall: (number: string) => {
        onCall(number);
        triggerHardwareAlert("Appel téléphonique", `Appel automatique composé vers ${number}`, "📞");
      },
      sendMessage: (contact: string, text: string) => {
        onSendMessage(contact, text);
        triggerHardwareAlert("SMS Automatique", `Message envoyé à ${contact} : "${text}"`, "💬");
      },
      takePhoto: (zoom: number, filter: string) => {
        onTakePhoto(zoom, filter);
        triggerHardwareAlert("Appareil Photo", `Cliché capturé en zoom ${zoom}x [Filtre: ${filter}]`, "📷");
      },
      addNote: (title: string, content: string) => {
        onAddNote(title, content);
        triggerHardwareAlert("Samsung Notes", `Nouvelle note sauvegardée : "${title}"`, "📝");
      },
      setWallpaper: (id: string) => {
        onSetWallpaper(id);
        triggerHardwareAlert("One UI Personnalisation", `Fond d'écran configuré sur '${id}'`, "🎨");
      },
      openApp: (appId: string) => {
        onOpenApp(appId);
        triggerHardwareAlert("Lanceur One UI", `Ouverture de l'application : ${appId}`, "🚀");
      }
    };

    return () => {
      active = false;
      delete (window as any).s23Bridge;
    };
  }, []);

  // Sync editor code with current lesson
  useEffect(() => {
    setCode(activeLesson.templateCode);
    setShowHint(false);
  }, [activeLessonIndex]);

  // Show a float notification alert inside our UI when Python calls phone API
  const triggerHardwareAlert = (title: string, desc: string, icon: string) => {
    setHardwareAlert({ title, desc, icon });
    setTimeout(() => {
      setHardwareAlert(null);
    }, 4500);
  };

  // Run the code using Pyodide
  const handleExecuteCode = async () => {
    if (!pyodideLoaded || !pyodideInstance || isExecuting) return;

    setIsExecuting(true);
    setTerminalLogs(prev => [...prev, { type: 'info', text: `>>> Exécution du script à ${new Date().toLocaleTimeString()}...` }]);

    try {
      // Setup the python standard output capturer
      let stdoutStr = "";
      pyodideInstance.setStdout({
        write: (text: string) => {
          stdoutStr += text;
          return text.length;
        }
      });
      pyodideInstance.setStderr({
        write: (text: string) => {
          stdoutStr += text;
          return text.length;
        }
      });

      // Inject the 's23' module wrapper into the pyodide namespace
      pyodideInstance.runPython(`
class S23Module:
    def make_call(self, number):
        import js
        js.window.s23Bridge.makeCall(str(number))
        return f"📞 [Python S23] Appel composé vers : {number}"
        
    def send_message(self, contact, text):
        import js
        js.window.s23Bridge.sendMessage(str(contact), str(text))
        return f"💬 [Python S23] Message envoyé à {contact}."
        
    def take_photo(self, zoom=1.0, filter="Standard"):
        import js
        js.window.s23Bridge.takePhoto(float(zoom), str(filter))
        return f"📷 [Python S23] Photo prise en zoom {zoom}x, filtre {filter}."
        
    def add_note(self, title, content):
        import js
        js.window.s23Bridge.addNote(str(title), str(content))
        return f"📝 [Python S23] Note '{title}' ajoutée."
        
    def set_wallpaper(self, wallpaper_id):
        import js
        js.window.s23Bridge.setWallpaper(str(wallpaper_id))
        return f"🎨 [Python S23] Fond d'écran changé pour '{wallpaper_id}'."
        
    def open_app(self, app_id):
        import js
        js.window.s23Bridge.openApp(str(app_id))
        return f"🚀 [Python S23] Application '{app_id}' ouverte !"

import sys
import sys as _sys
_sys.modules['s23'] = S23Module()
`);

      // Run user script
      await pyodideInstance.runPythonAsync(code);

      // Print output
      const logsToPrint = stdoutStr.split("\n");
      const tempLogs: typeof terminalLogs = [];
      logsToPrint.forEach(l => {
        if (l.trim() !== "") {
          if (l.includes("[Python S23]")) {
            tempLogs.push({ type: 'system', text: l });
          } else {
            tempLogs.push({ type: 'stdout', text: l });
          }
        }
      });

      if (tempLogs.length === 0) {
        tempLogs.push({ type: 'info', text: "Le script s'est terminé sans sortie (aucun print)." });
      }

      // Check challenge compliance
      const getVarFn = (name: string) => {
        try {
          return pyodideInstance.globals.get(name);
        } catch (e) {
          return undefined;
        }
      };

      const success = activeLesson.verify(stdoutStr, getVarFn);

      if (success) {
        tempLogs.push({ type: 'success', text: "🎉 EXCELLENT ! Défi relevé avec succès !" });
        if (!completedLessons.includes(activeLesson.id)) {
          setCompletedLessons(prev => [...prev, activeLesson.id]);
        }
      }

      setTerminalLogs(prev => [...prev, ...tempLogs]);

      // Inspect global Python variables to populate variables table
      try {
        const globalsObj = pyodideInstance.runPython(`
import json
import types
output_vars = []
for k, v in list(globals().items()):
    if not k.startswith('_') and k != 'pyodide' and k != 'S23Module' and k != 'sys' and k != 'io' and k != 'CustomOutput' and not isinstance(v, types.ModuleType) and not isinstance(v, types.FunctionType) and not isinstance(v, type):
        try:
            output_vars.append({"name": k, "type": type(v).__name__, "value": str(v)})
        except:
            pass
json.dumps(output_vars)
`);
        const parsedVars = JSON.parse(globalsObj);
        setPythonVariables(parsedVars);
      } catch (e) {
        console.error("Variable parsing error", e);
      }

    } catch (err: any) {
      console.error("Pyodide Runtime Error:", err);
      setTerminalLogs(prev => [
        ...prev, 
        { type: 'stderr', text: `⚠️ Traceback (most recent call last):\n${err.message || err}` }
      ]);
    } finally {
      setIsExecuting(false);
    }
  };

  const resetCode = () => {
    setCode(activeLesson.templateCode);
    setTerminalLogs(prev => [...prev, { type: 'info', text: "Code réinitialisé au modèle par défaut." }]);
  };

  const handleNextLesson = () => {
    if (activeLessonIndex < lessons.length - 1) {
      setActiveLessonIndex(prev => prev + 1);
    }
  };

  const handlePrevLesson = () => {
    if (activeLessonIndex > 0) {
      setActiveLessonIndex(prev => prev - 1);
    }
  };

  return (
    <div className="h-full flex flex-col bg-slate-950 text-slate-100 overflow-hidden font-sans relative">
      
      {/* Floating System-Wide Python Bridge Notifications */}
      {hardwareAlert && (
        <div className="absolute top-12 left-4 right-4 bg-slate-900 border-2 border-indigo-500 rounded-2xl p-3 shadow-2xl z-50 flex items-center gap-3 animate-bounce max-w-[90%] mx-auto">
          <div className="text-2xl">{hardwareAlert.icon}</div>
          <div className="text-left text-xs">
            <h4 className="font-bold text-indigo-400">Pont Python &bull; {hardwareAlert.title}</h4>
            <p className="text-slate-300 font-medium leading-tight">{hardwareAlert.desc}</p>
          </div>
        </div>
      )}

      {/* Main Header inside S23 */}
      <div className="bg-slate-900 px-4 py-2.5 border-b border-slate-800 flex justify-between items-center select-none shrink-0">
        <div className="flex items-center gap-1.5">
          <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-blue-500 to-yellow-400 flex items-center justify-center text-xs text-slate-950 font-black font-mono">
            Py
          </div>
          <div>
            <h3 className="font-extrabold text-[12px] tracking-tight text-white flex items-center gap-1">
              Python Academy Pro
              <span className="text-[8px] bg-indigo-900/80 text-indigo-300 px-1.5 py-0.2 rounded font-mono">IDE REEL</span>
            </h3>
            <p className="text-[8.5px] text-slate-400 leading-none">Compilateur WASM ultra-rapide</p>
          </div>
        </div>

        {/* Layout Mode Trigger */}
        <button
          id="btn-toggle-desktop"
          onClick={() => setIsDesktopView(!isDesktopView)}
          className="p-1 bg-slate-800 hover:bg-slate-700 text-indigo-300 hover:text-indigo-200 rounded-lg transition-colors cursor-pointer"
          title={isDesktopView ? "Ranger l'IDE dans le téléphone" : "Agrandir l'IDE sur grand écran"}
        >
          {isDesktopView ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Compiler Initialization Overlay */}
      {!pyodideLoaded && (
        <div className="absolute inset-0 bg-slate-950/95 z-50 flex flex-col items-center justify-center p-6 text-center">
          <div className="p-4 bg-slate-900 border border-slate-800 rounded-3xl shadow-xl flex flex-col items-center gap-4 max-w-xs">
            <div className="relative">
              <div className="w-12 h-12 rounded-full border-4 border-indigo-900/30 border-t-indigo-500 animate-spin"></div>
              <span className="absolute inset-0 flex items-center justify-center text-xs">🐍</span>
            </div>
            
            <div className="space-y-1">
              <h4 className="font-bold text-sm text-slate-200">Démarrage du compilateur</h4>
              <p className="text-[10px] text-slate-400">{loadingProgress}</p>
            </div>
            
            <span className="text-[8px] bg-slate-950 text-indigo-400/80 font-mono py-1 px-2.5 rounded border border-slate-850">
              Exécution locale sécurisée (WebAssembly)
            </span>
          </div>
        </div>
      )}

      {/* DUAL MODE CONTAINER SPLIT */}
      <div className="flex-grow flex flex-col md:flex-row overflow-hidden">
        
        {/* LEFT COLUMN: Lesson text (or full grid when in desktop view) */}
        <div className={`${isDesktopView ? 'w-full md:w-1/2' : 'w-full'} flex flex-col border-r border-slate-900 overflow-hidden bg-slate-950`}>
          
          {/* Tabs header inside S23 App */}
          <div className="flex bg-slate-900/50 p-1 border-b border-slate-900 select-none text-[10px] font-bold uppercase shrink-0">
            <button
              id="tab-btn-lessons"
              onClick={() => setActiveTab('lessons')}
              className={`flex-grow py-1.5 text-center rounded-md transition-all cursor-pointer ${activeTab === 'lessons' ? 'bg-slate-800 text-white font-black border-b-2 border-indigo-400' : 'text-slate-500 hover:text-slate-300'}`}
            >
              📚 Cours &amp; Défis
            </button>
            <button
              id="tab-btn-s23"
              onClick={() => setActiveTab('s23_api')}
              className={`flex-grow py-1.5 text-center rounded-md transition-all cursor-pointer ${activeTab === 's23_api' ? 'bg-slate-800 text-white font-black border-b-2 border-indigo-400' : 'text-slate-500 hover:text-slate-300'}`}
            >
              📱 API S23 Ultra
            </button>
            <button
              id="tab-btn-variables"
              onClick={() => setActiveTab('variables')}
              className={`flex-grow py-1.5 text-center rounded-md transition-all cursor-pointer ${activeTab === 'variables' ? 'bg-slate-800 text-white font-black border-b-2 border-indigo-400' : 'text-slate-500 hover:text-slate-300'}`}
            >
              🔍 Variables ({pythonVariables.length})
            </button>
          </div>

          <div className="flex-grow overflow-y-auto p-4 space-y-4 scrollbar-none text-left">
            
            {activeTab === 'lessons' ? (
              /* LESSON CONTENT MODE */
              <div className="space-y-4">
                
                {/* Lesson Header card */}
                <div className="bg-slate-900 border border-slate-850 p-3 rounded-2xl space-y-2">
                  <div className="flex justify-between items-center text-[9px] font-extrabold uppercase tracking-widest text-indigo-400">
                    <span>{activeLesson.category}</span>
                    <span className={`px-2 py-0.5 rounded ${activeLesson.level === 'Bases' ? 'bg-emerald-500/10 text-emerald-400' : activeLesson.level === 'Intermédiaire' ? 'bg-blue-500/10 text-blue-400' : 'bg-amber-500/10 text-amber-400'}`}>
                      {activeLesson.level}
                    </span>
                  </div>
                  
                  <h4 className="font-extrabold text-sm text-white flex items-center gap-1.5">
                    {completedLessons.includes(activeLesson.id) && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    )}
                    {activeLesson.id}. {activeLesson.title}
                  </h4>
                  
                  <p className="text-[11px] text-slate-300 leading-relaxed font-medium">
                    {activeLesson.description}
                  </p>
                </div>

                {/* Challenge instruction block */}
                <div className="bg-slate-900/40 border border-indigo-950/50 p-3 rounded-2xl space-y-2">
                  <h5 className="text-[10px] uppercase font-bold text-indigo-300 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    Défi de validation :
                  </h5>
                  <p className="text-[10.5px] text-slate-200 font-semibold leading-relaxed">
                    {activeLesson.instructions}
                  </p>
                </div>

                {/* Code Solution Hint */}
                <div>
                  <button 
                    id="btn-toggle-hint"
                    onClick={() => setShowHint(!showHint)}
                    className="text-[10.5px] text-slate-500 hover:text-slate-300 underline font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    {showHint ? "Masquer l'indice" : "Afficher l'indice de résolution"}
                  </button>
                  
                  {showHint && (
                    <div className="mt-2 bg-slate-900 p-2.5 rounded-xl border border-slate-800 text-[10.5px] font-mono text-amber-300/90 whitespace-pre-wrap leading-relaxed">
                      {activeLesson.solutionHint}
                    </div>
                  )}
                </div>

                {/* Previous / Next Lesson controls */}
                <div className="flex justify-between items-center pt-2 select-none">
                  <button
                    id="btn-lesson-prev"
                    disabled={activeLessonIndex === 0}
                    onClick={handlePrevLesson}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-850 disabled:opacity-30 rounded-xl text-xs font-bold text-slate-300 flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    Précédent
                  </button>

                  <div className="text-[10px] text-slate-500 font-bold">
                    Chapitre {activeLessonIndex + 1} / {lessons.length}
                  </div>

                  <button
                    id="btn-lesson-next"
                    disabled={activeLessonIndex === lessons.length - 1}
                    onClick={handleNextLesson}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 rounded-xl text-xs font-bold text-white flex items-center gap-1 cursor-pointer transition-colors shadow"
                  >
                    Suivant <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            ) : activeTab === 's23_api' ? (
              /* PHONE INTERACTION SYSTEM DOCUMENTATION */
              <div className="space-y-3.5 text-[11px] leading-relaxed">
                <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl">
                  <h4 className="font-extrabold text-indigo-300 text-[11.5px] uppercase mb-1 flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4 text-indigo-400" />
                    Le module Python `s23`
                  </h4>
                  <p className="text-slate-400">
                    Notre smartphone simulé expose une interface de scripting réelle. Vous pouvez écrire des scripts pour piloter l'appareil à distance !
                  </p>
                </div>

                <div className="space-y-2 font-mono">
                  
                  {/* API function 1 */}
                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-900">
                    <div className="text-indigo-400 font-bold text-[10.5px]">s23.set_wallpaper(wallpaper_id)</div>
                    <div className="text-slate-450 text-[10px] mt-0.5">Change le fond d'écran. Valeurs : 'lavender', 'mystic', 'cream', 'botanical', 'synthwave'.</div>
                  </div>

                  {/* API function 2 */}
                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-900">
                    <div className="text-indigo-400 font-bold text-[10.5px]">s23.take_photo(zoom, filter)</div>
                    <div className="text-slate-450 text-[10px] mt-0.5">Déclenche l'appareil photo. Zoom de 1.0 à 100.0. Filtres : 'Standard', 'Mode Nuit', 'Portrait'.</div>
                  </div>

                  {/* API function 3 */}
                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-900">
                    <div className="text-indigo-400 font-bold text-[10.5px]">s23.send_message(contact, text)</div>
                    <div className="text-slate-450 text-[10px] mt-0.5">Envoie un SMS à Jean Dupont ou Élise Martin. Le message s'affiche dans l'app Messages.</div>
                  </div>

                  {/* API function 4 */}
                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-900">
                    <div className="text-indigo-400 font-bold text-[10.5px]">s23.open_app(app_id)</div>
                    <div className="text-slate-450 text-[10px] mt-0.5">Ouvre n'importe quelle application (ex: 'gallery', 'camera', 'notes', 'home').</div>
                  </div>

                  {/* API function 5 */}
                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-900">
                    <div className="text-indigo-400 font-bold text-[10.5px]">s23.add_note(title, content)</div>
                    <div className="text-slate-450 text-[10px] mt-0.5">Génère et sauvegarde une nouvelle note dans Samsung Notes.</div>
                  </div>

                </div>

                <div className="pt-2">
                  <button
                    id="btn-load-scripting-demo"
                    onClick={() => {
                      setCode(lessons[6].templateCode);
                      setActiveLessonIndex(6);
                      setActiveTab('lessons');
                      setTerminalLogs(prev => [...prev, { type: 'info', text: "Chargement du script de démonstration S23 Ultra." }]);
                    }}
                    className="w-full py-2 bg-indigo-650/20 hover:bg-indigo-650/30 text-indigo-300 font-bold rounded-xl border border-indigo-500/30 transition-all cursor-pointer text-center"
                  >
                    🛠️ Charger le défi de Scripting S23
                  </button>
                </div>
              </div>
            ) : (
              /* VARIABLES INSPECTOR */
              <div className="space-y-4">
                <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl">
                  <h4 className="font-extrabold text-indigo-300 text-[11.5px] uppercase mb-1 flex items-center gap-1.5">
                    <Database className="w-4 h-4 text-indigo-400" />
                    Inspecteur de variables réel
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Une fois votre code exécuté, cette table extrait en direct toutes les variables stockées en mémoire dans le processeur WebAssembly !
                  </p>
                </div>

                {pythonVariables.length === 0 ? (
                  <div className="h-40 flex flex-col items-center justify-center text-slate-600 italic text-[11.5px] p-4 text-center">
                    <span>Aucune variable déclarée pour le moment.</span>
                    <span>Déclarez par exemple : a = 12 dans l'éditeur et cliquez sur Exécuter.</span>
                  </div>
                ) : (
                  <div className="border border-slate-900 rounded-xl overflow-hidden text-xs">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-900 text-slate-400 font-bold text-[10px] uppercase border-b border-slate-800">
                          <th className="p-2">Variable</th>
                          <th className="p-2">Type</th>
                          <th className="p-2">Valeur</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-900 font-mono text-[10.5px]">
                        {pythonVariables.map((v, i) => (
                          <tr key={i} className="hover:bg-slate-900/40 text-slate-300">
                            <td className="p-2 text-indigo-300 font-bold">{v.name}</td>
                            <td className="p-2 text-amber-500">{v.type}</td>
                            <td className="p-2 max-w-[120px] truncate" title={v.value}>{v.value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

          </div>

        </div>

        {/* RIGHT COLUMN: Real Code Editor and Console */}
        <div className={`${isDesktopView ? 'w-full md:w-1/2' : 'w-full'} flex flex-col h-1/2 md:h-full bg-[#050811]`}>
          
          {/* Editor Header panel */}
          <div className="bg-slate-900 px-4 py-1.5 border-b border-slate-800 flex justify-between items-center shrink-0">
            <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1.5">
              <Code2 className="w-3.5 h-3.5 text-indigo-400" />
              Éditeur de Code Python
            </span>
            
            <div className="flex gap-2">
              <button
                id="btn-reset-code"
                onClick={resetCode}
                className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors cursor-pointer"
                title="Réinitialiser le fichier"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              
              <button
                id="btn-run-code"
                disabled={isExecuting}
                onClick={handleExecuteCode}
                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-[10.5px] font-black rounded-lg transition-colors cursor-pointer flex items-center gap-1"
              >
                {isExecuting ? (
                  <>
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    Calcul...
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 fill-current" />
                    Exécuter
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Interactive Editable area */}
          <div className="flex-grow relative overflow-hidden flex bg-slate-950">
            {/* Simple responsive editor with line numbers */}
            <div className="bg-slate-900/60 p-2 border-r border-slate-900 font-mono text-[11px] text-slate-600 text-right select-none w-8 pt-3 leading-relaxed">
              {Array.from({ length: Math.max(12, code.split('\n').length + 1) }).map((_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>

            <textarea
              id="python-code-textarea"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="flex-grow p-3 bg-transparent text-slate-100 font-mono text-[11px] leading-relaxed resize-none focus:outline-none scrollbar-thin select-text placeholder-slate-700"
              placeholder="# Saisissez votre code Python ici..."
              spellCheck={false}
              autoCapitalize="none"
              autoComplete="off"
              autoCorrect="off"
            />
          </div>

          {/* Terminal output console panel */}
          <div className="h-44 border-t border-slate-900 bg-black flex flex-col overflow-hidden shrink-0">
            <div className="bg-slate-900 px-3 py-1 border-b border-slate-900 flex justify-between items-center shrink-0">
              <span className="text-[9.5px] font-black uppercase text-slate-400 flex items-center gap-1">
                <Terminal className="w-3.5 h-3.5 text-slate-500" />
                Sortie Console &bull; Terminal interactif
              </span>
              
              <button
                id="btn-clear-terminal"
                onClick={() => setTerminalLogs([])}
                className="text-[9px] font-bold text-slate-500 hover:text-slate-300 uppercase cursor-pointer"
              >
                Effacer
              </button>
            </div>

            <div className="flex-grow overflow-y-auto p-3 font-mono text-[10px] space-y-1.5 text-left scrollbar-thin bg-black select-text selection:bg-indigo-500/25">
              {terminalLogs.length === 0 && (
                <div className="text-slate-700 italic">La console est vide. Cliquez sur 'Exécuter' pour compiler et lancer votre code Python.</div>
              )}
              
              {terminalLogs.map((log, index) => {
                let colorClass = "text-slate-300";
                let prefix = "";
                
                if (log.type === 'info') {
                  colorClass = "text-slate-500 font-medium";
                } else if (log.type === 'stderr') {
                  colorClass = "text-rose-450 font-semibold whitespace-pre-wrap";
                } else if (log.type === 'success') {
                  colorClass = "text-emerald-400 font-extrabold flex items-center gap-1.5 bg-emerald-950/20 p-2 rounded-lg border border-emerald-900/30";
                  prefix = "✔ ";
                } else if (log.type === 'system') {
                  colorClass = "text-indigo-400 font-bold bg-indigo-950/20 p-2 rounded-lg border border-indigo-900/30 flex items-center gap-1";
                  prefix = "⚙ ";
                }
                
                return (
                  <div key={index} className={`${colorClass} leading-relaxed`}>
                    {prefix}{log.text}
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
