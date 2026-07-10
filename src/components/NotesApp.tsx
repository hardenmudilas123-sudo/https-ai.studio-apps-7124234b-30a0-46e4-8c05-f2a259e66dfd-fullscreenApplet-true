import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, Trash2, Edit3, Check, Palette, RotateCcw, PenTool, HelpCircle, FileText, ChevronLeft, Save
} from 'lucide-react';
import { SamsungNote } from '../types';

interface NotesAppProps {
  sPenActive: boolean;
}

export default function NotesApp({ sPenActive }: NotesAppProps) {
  const [notes, setNotes] = useState<SamsungNote[]>(() => {
    const local = localStorage.getItem('s23_samsung_notes');
    if (local) {
      try { return JSON.parse(local); } catch (e) { /* ignore */ }
    }
    return [
      {
        id: 'note-1',
        title: '💡 Idée d\'application hybride',
        content: 'Faire une seule application Android contenant à la fois Chrome et YouTube scindés !\nIdéal pour suivre un tutoriel vidéo sur YouTube tout en codant sur GitHub dans la partie Chrome.\n\nTechno: Kotlin ou Java + WebView + YouTubePlayerApi.',
        updatedAt: 'Aujourd\'hui, 10:15'
      },
      {
        id: 'note-2',
        title: '📸 Test Zoom S23 Ultra',
        content: 'Prendre une photo de la lune en zoom 100x ce soir.\nLa technologie Space Zoom utilise un empilement d\'images brutes assemblées pour éliminer le bruit.\n\nOne UI 6 dispose de widgets appareils photos prédéfinis très utiles.',
        updatedAt: 'Hier, 18:22'
      }
    ];
  });

  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [editorTitle, setEditorTitle] = useState('');
  const [editorContent, setEditorContent] = useState('');
  
  // S-Pen local drawing canvas ref inside note editor
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [drawColor, setDrawColor] = useState('#ffffff');
  const [drawSize, setDrawSize] = useState(3);
  const [isDrawing, setIsDrawing] = useState(false);

  // Save notes locally
  useEffect(() => {
    localStorage.setItem('s23_samsung_notes', JSON.stringify(notes));
  }, [notes]);

  const activeNote = notes.find(n => n.id === activeNoteId);

  const handleOpenNote = (note: SamsungNote) => {
    setActiveNoteId(note.id);
    setEditorTitle(note.title);
    setEditorContent(note.content);
    
    // Clear canvas when switching editor
    setTimeout(() => {
      loadDrawingToCanvas(note.sPenDrawing);
    }, 100);
  };

  const handleCreateNote = () => {
    const newNote: SamsungNote = {
      id: 'note-' + Date.now(),
      title: 'Note sans titre',
      content: '',
      updatedAt: new Date().toLocaleDateString('fr-FR') + ' ' + new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    };
    setNotes([newNote, ...notes]);
    setActiveNoteId(newNote.id);
    setEditorTitle(newNote.title);
    setEditorContent(newNote.content);
  };

  const handleDeleteNote = (idToDelete: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const remaining = notes.filter(n => n.id !== idToDelete);
    setNotes(remaining);
    if (activeNoteId === idToDelete) {
      setActiveNoteId(null);
    }
  };

  const handleSaveNote = () => {
    if (!activeNoteId) return;

    // Retrieve canvas image data
    let drawingDataUrl = activeNote?.sPenDrawing;
    if (canvasRef.current) {
      drawingDataUrl = canvasRef.current.toDataURL();
    }

    setNotes(prev => prev.map(n => {
      if (n.id === activeNoteId) {
        return {
          ...n,
          title: editorTitle || 'Note sans titre',
          content: editorContent,
          updatedAt: 'Modifié à ' + new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
          sPenDrawing: drawingDataUrl
        };
      }
      return n;
    }));
  };

  // Canvas drawing mechanisms
  const getCoordinates = (e: React.MouseEvent | React.TouchEvent | any) => {
    if (!canvasRef.current) return { x: 0, y: 0 };
    const rect = canvasRef.current.getBoundingClientRect();
    if (e.touches && e.touches.length > 0) {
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

  const startDraw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;
    const { x, y } = getCoordinates(e);
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = drawColor;
    ctx.lineWidth = drawSize;
    ctx.lineCap = 'round';
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !canvasRef.current) return;
    e.preventDefault(); // Stop mobile scrolling
    const { x, y } = getCoordinates(e);
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDraw = () => {
    setIsDrawing(false);
    handleSaveNote(); // Auto-save notes on pen up
  };

  const loadDrawingToCanvas = (dataUrl?: string) => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (dataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0);
      };
      img.src = dataUrl;
    }
  };

  const handleClearCanvas = () => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // update state
    setNotes(prev => prev.map(n => {
      if (n.id === activeNoteId) {
        return { ...n, sPenDrawing: undefined };
      }
      return n;
    }));
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-100 font-sans">
      
      {/* 1. Header Samsung Notes */}
      <div className="bg-amber-600/15 border-b border-amber-950/40 p-3 flex items-center justify-between shrink-0 select-none">
        <div className="flex items-center gap-1.5 p-1">
          <Edit3 className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-black tracking-widest text-amber-400 uppercase">Samsung Notes</span>
        </div>

        {sPenActive && (
          <span className="text-[9px] bg-indigo-950 text-indigo-400 font-bold px-2 py-0.5 rounded-full flex items-center gap-1 animate-pulse border border-indigo-900/40">
            <PenTool className="w-2.5 h-2.5" /> S-Pen Prêt !
          </span>
        )}
      </div>

      {/* 2. BODY SCENARIOS */}
      <div className="flex-grow overflow-hidden relative">
        
        {!activeNoteId ? (
          /* NOTES LIST SCREEN */
          <div className="h-full overflow-y-auto p-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">Toutes mes notes</span>
                <span className="text-[10px] font-bold font-mono text-amber-500">{notes.length} notes</span>
              </div>

              {notes.length === 0 ? (
                <div className="h-44 flex flex-col items-center justify-center gap-2 border border-dashed border-slate-800 rounded-2xl p-6 text-slate-650">
                  <FileText className="w-8 h-8 text-slate-600" />
                  <p className="text-xs text-slate-400 text-center">Aucune note. Cliquez sur le bouton + pour commencer à écrire.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2.5">
                  {notes.map((note) => (
                    <div
                      key={note.id}
                      onClick={() => handleOpenNote(note)}
                      className="bg-slate-900/60 p-3.5 rounded-2xl border border-slate-900 hover:border-amber-500/20 hover:bg-slate-900 transition-all cursor-pointer text-left flex justify-between gap-4"
                    >
                      <div className="min-w-0 flex-grow">
                        <h4 className="text-[11px] font-extrabold text-slate-200 truncate">{note.title}</h4>
                        <p className="text-[9px] text-slate-400 leading-normal line-clamp-2 mt-1 whitespace-pre-wrap">{note.content}</p>
                        <span className="text-[8px] font-mono text-slate-600 font-bold block mt-2 text-right">{note.updatedAt}</span>
                      </div>

                      {/* Small S-Pen Thumbnail indicators */}
                      {note.sPenDrawing && (
                        <div className="w-12 h-14 bg-black border border-slate-850 rounded-lg shrink-0 overflow-hidden flex items-center justify-center relative">
                          <img src={note.sPenDrawing} alt="Draft" className="w-[85%] h-[85%] object-contain" />
                          <span className="absolute bottom-0 right-0 text-[7px] bg-indigo-900 text-indigo-200 font-black tracking-tighter px-0.8 rounded-tl font-sans">SPEN</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Float + Note button */}
            <button
              id="btn-create-note-floating"
              onClick={handleCreateNote}
              className="w-12 h-12 rounded-2xl bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-950/20 hover:bg-amber-400 flex items-center justify-center absolute bottom-4 right-4 cursor-pointer select-none"
              title="Ajouter une note"
            >
              <Plus className="w-6 h-6 stroke-[3]" />
            </button>
          </div>
        ) : (
          /* NOTE EDITOR SCREEN (HTML Canvas drawing embedded) */
          <div className="h-full flex flex-col justify-between p-4 bg-slate-950 text-left">
            <div className="flex-grow overflow-y-auto space-y-3.5 pb-20 scrollbar-none">
              
              {/* Toolbar */}
              <div className="flex items-center justify-between gap-2 border-b border-slate-900 pb-2">
                <button
                  id="btn-notes-back"
                  onClick={() => setActiveNoteId(null)}
                  className="p-1 px-2 hover:bg-slate-900 text-slate-400 hover:text-white rounded-lg flex items-center gap-1 font-bold text-[10px]"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Liste
                </button>

                <div className="flex gap-2">
                  <button
                    id="btn-notes-save"
                    onClick={handleSaveNote}
                    className="p-1 text-emerald-400 hover:text-emerald-300 hover:bg-slate-900 rounded-lg text-[10px] font-extrabold flex items-center gap-1 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" /> Enregistrer
                  </button>
                  <button
                    id="btn-notes-delete"
                    onClick={(e) => handleDeleteNote(activeNoteId, e)}
                    className="p-1 text-rose-500 hover:text-rose-400 hover:bg-slate-900 rounded-lg transition-colors cursor-pointer"
                    title="Supprimer la note définitivement"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Title input */}
              <input
                id="notes-editor-title"
                type="text"
                value={editorTitle}
                onChange={(e) => {
                  setEditorTitle(e.target.value);
                  handleSaveNote();
                }}
                className="w-full bg-transparent border-none text-[12.5px] font-black text-slate-100 focus:outline-none placeholder-slate-700"
                placeholder="Titre de la note"
              />

              {/* Content text area */}
              <textarea
                id="notes-editor-content"
                value={editorContent}
                onChange={(e) => {
                  setEditorContent(e.target.value);
                  handleSaveNote();
                }}
                rows={4}
                className="w-full bg-transparent border-none text-[11px] leading-relaxed text-slate-300 focus:outline-none placeholder-slate-800 resize-none"
                placeholder="Rédigez vos notes ici (Texte brut)..."
              />

              {/* S-Pen Graphic Canvas Sketchpad */}
              <div className="border border-indigo-900/30 bg-slate-900/20 rounded-2xl p-2.5 relative">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
                    <PenTool className="w-3 h-3 text-indigo-400" />
                    Dessin Stylet S Pen
                  </span>

                  <div className="flex items-center gap-2">
                    {/* Size slider */}
                    <input
                      id="notes-s-pen-size"
                      type="range"
                      min="1"
                      max="10"
                      value={drawSize}
                      onChange={(e) => setDrawSize(parseInt(e.target.value))}
                      className="w-12 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                    />

                    {/* Colors inline */}
                    <div className="flex gap-1 shrink-0">
                      {['#f43f5e', '#10b981', '#ffffff', '#3b82f6'].map((col) => (
                        <button
                          key={col}
                          onClick={() => setDrawColor(col)}
                          className={`w-3.5 h-3.5 rounded-full border ${drawColor === col ? 'border-amber-400 scale-110' : 'border-transparent'}`}
                          style={{ backgroundColor: col }}
                        />
                      ))}
                    </div>

                    <button
                      id="btn-clear-drawing-canvas"
                      onClick={handleClearCanvas}
                      className="p-1 hover:bg-slate-800 text-slate-500 hover:text-white rounded transition-colors"
                      title="Effacer le dessin"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Drawn Output HTML5 Canvas pad */}
                <canvas
                  id="notes-spen-drawpad"
                  ref={canvasRef}
                  width={310}
                  height={150}
                  onMouseDown={startDraw}
                  onMouseMove={draw}
                  onMouseUp={stopDraw}
                  onMouseLeave={stopDraw}
                  onTouchStart={startDraw}
                  onTouchMove={draw}
                  onTouchEnd={stopDraw}
                  className="w-full h-[150px] bg-slate-950 border border-slate-850 rounded-xl cursor-crosshair relative z-10 touch-action-none"
                  style={{ touchAction: 'none' }}
                />

                <div className="absolute inset-0 top-10 flex items-center justify-center text-[10px] text-slate-700 pointer-events-none select-none italic font-medium z-0">
                  {!sPenActive ? 'Dessinable avec souris. Sortir le S Pen au stylet !' : 'Stylet S Pen capturé.'}
                </div>
              </div>
            </div>

            {/* Bottom info banner */}
            <div className="text-[8.5px] text-slate-500 border-t border-slate-900 pt-2 flex items-start gap-1 justify-center bg-slate-950 shrink-0">
              <HelpCircle className="w-3.5 h-3.5 mt-0.5 text-slate-700" />
              <span>Vos gribouillis One UI se synchronisent automatiquement.</span>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
