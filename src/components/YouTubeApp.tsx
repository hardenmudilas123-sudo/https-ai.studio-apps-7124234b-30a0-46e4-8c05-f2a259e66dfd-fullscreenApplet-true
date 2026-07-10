import React, { useState, useEffect } from 'react';
import { 
  Search, Play, Pause, ThumbsUp, MessageSquare, Share2, CornerDownRight, 
  Tv, Bell, User, Flame, Compass, Library, RefreshCw, Send, Check
} from 'lucide-react';
import { YouTubeVideo } from '../types';

interface YouTubeAppProps {
  embedMode?: boolean; // Set true if nested in ChromeTube hybrid app
}

export default function YouTubeApp({ embedMode = false }: YouTubeAppProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [activeVideo, setActiveVideo] = useState<YouTubeVideo | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [subscribedChannels, setSubscribedChannels] = useState<string[]>([]);
  const [commentInput, setCommentInput] = useState('');
  const [likedVideos, setLikedVideos] = useState<string[]>([]);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(33); // percent

  useEffect(() => {
    fetchVideos('');
  }, []);

  const fetchVideos = async (query: string) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/youtube/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ query })
      });
      if (res.ok) {
        const data = await res.json();
        setVideos(data.videos || []);
        if (data.videos && data.videos.length > 0 && !activeVideo) {
          setActiveVideo(data.videos[0]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchVideos(searchQuery);
  };

  const toggleLike = (id: string) => {
    if (likedVideos.includes(id)) {
      setLikedVideos(likedVideos.filter(item => item !== id));
    } else {
      setLikedVideos([...likedVideos, id]);
    }
  };

  const toggleSubscribe = (channel: string) => {
    if (subscribedChannels.includes(channel)) {
      setSubscribedChannels(subscribedChannels.filter(item => item !== channel));
    } else {
      setSubscribedChannels([...subscribedChannels, channel]);
    }
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim() || !activeVideo) return;

    const newComment = {
      author: 'Vous (S23 Ultra Owner)',
      text: commentInput.trim()
    };

    setActiveVideo(prev => {
      if (!prev) return null;
      return {
        ...prev,
        comments: [newComment, ...prev.comments]
      };
    });

    setCommentInput('');
  };

  // Video progress indicator simulation
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && activeVideo) {
      interval = setInterval(() => {
        setProgress(p => (p < 100 ? p + 1 : 0));
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [isPlaying, activeVideo]);

  return (
    <div className={`flex flex-col h-full bg-slate-950 text-slate-100 font-sans ${embedMode ? 'rounded-none' : ''}`}>
      
      {/* 1. YouTube Header with Logo & Search */}
      <div className="bg-slate-900 border-b border-slate-800 p-2.5 flex items-center justify-between shrink-0 select-none">
        <div className="flex items-center gap-1">
          <span className="text-red-500 text-xl font-black tracking-tighter flex items-center">
            <Tv className="w-5 h-5 text-red-500 mr-1 fill-current" />
            VTube
          </span>
          <span className="text-[9px] bg-red-600/15 text-red-400 font-bold px-1 py-0.2 rounded uppercase">S23</span>
        </div>

        {/* Search Input Bar */}
        <form onSubmit={handleSearch} className="flex-grow max-w-[170px] mx-1.5 flex items-center bg-slate-950 rounded-full border border-slate-800 focus-within:border-red-500 overflow-hidden pr-2">
          <input
            id="youtube-search-input"
            type="text"
            className="w-full bg-transparent border-none text-[10px] pl-2.5 py-1 text-slate-100 placeholder-slate-600 focus:outline-none"
            placeholder="Rechercher..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button id="btn-youtube-search" type="submit" className="text-slate-500 hover:text-white">
            <Search className="w-3.5 h-3.5" />
          </button>
        </form>

        <div className="flex items-center">
          <User className="w-4 h-4 text-slate-400" />
        </div>
      </div>

      {/* 2. MAIN ACTIVE VIDEO PLAYER VIEW (STICKY ON TOP) */}
      {activeVideo && (
        <div className="bg-black shrink-0 relative">
          <div className="w-full aspect-video bg-gradient-to-tr from-slate-950 via-red-950/20 to-slate-950 relative overflow-hidden flex items-center justify-center">
            
            {/* Visual Equalizer pulsing lines to represent a video playing */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
              <div className="flex gap-1.5 items-end h-16">
                {[20, 44, 12, 60, 36, 15, 52, 28, 48, 10].map((h, i) => (
                  <div
                    key={i}
                    className="w-1 bg-red-600 rounded-t"
                    style={{
                      height: `${h}%`,
                      animation: isPlaying ? `bounce 1.${i}s infinite alternate` : 'none',
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Simulated overlay video screen text */}
            <div className="text-center absolute z-10 p-4">
              <span className="text-[10px] uppercase font-bold text-red-500 tracking-widest block mb-1">Lecture en cours</span>
              <h4 className="text-[11px] font-bold text-slate-100 max-w-xs truncate">{activeVideo.title}</h4>
              <p className="text-[9px] text-slate-400 mt-1">{activeVideo.channel}</p>
            </div>

            {/* Play/Pause center overlay button */}
            <button
              id="btn-youtube-toggle-play"
              onClick={() => setIsPlaying(!isPlaying)}
              className="absolute inset-0 w-full h-full flex items-center justify-center bg-black/40 hover:bg-black/60 opacity-0 hover:opacity-100 transition-opacity z-20"
            >
              <div className="p-3 bg-red-600 rounded-full text-white shadow-lg">
                {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
              </div>
            </button>

            {/* Bottom Progress Bar */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-800 pointer-events-none z-30">
              <div className="h-full bg-red-600 transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
          </div>

          {/* Under Video Quick Controls and Information */}
          <div className="p-3 bg-slate-900/60 border-b border-slate-900 select-none">
            <h1 className="text-xs font-black text-slate-100 leading-snug line-clamp-2">{activeVideo.title}</h1>
            
            <p className="text-[9px] text-slate-500 mt-1">
              {activeVideo.views} &bull; {activeVideo.time}
            </p>

            {/* Actions Grid */}
            <div className="flex items-center justify-between mt-3 gap-2">
              {/* Like */}
              <button
                id="btn-youtube-like"
                onClick={() => toggleLike(activeVideo.id)}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-[10px] font-extrabold transition-colors cursor-pointer ${
                  likedVideos.includes(activeVideo.id) 
                    ? 'bg-red-600/30 text-red-400' 
                    : 'bg-slate-800 hover:bg-slate-700'
                }`}
              >
                <ThumbsUp className="w-3.5 h-3.5 fill-current" />
                <span>{likedVideos.includes(activeVideo.id) ? 'Aimé !' : 'J\'aime'}</span>
              </button>

              {/* Share */}
              <button
                id="btn-youtube-share"
                className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-full text-[10px] font-extrabold cursor-pointer"
                onClick={() => alert(`Partagé ! Lien simulé: https://youtu.be/${activeVideo.id}`)}
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Partager</span>
              </button>

              {/* Subs channel block */}
              <button
                id="btn-youtube-subscribe"
                onClick={() => toggleSubscribe(activeVideo.channel)}
                className={`py-1.5 px-3.5 rounded-full text-[10px] font-extrabold transition-all shrink-0 cursor-pointer ${
                  subscribedChannels.includes(activeVideo.channel)
                    ? 'bg-slate-800 text-slate-400 border border-slate-700'
                    : 'bg-red-600 hover:bg-red-500 text-white shadow shadow-red-950/45'
                }`}
              >
                {subscribedChannels.includes(activeVideo.channel) ? 'Abonné ✔️' : 'S\'abonner'}
              </button>
            </div>

            {/* Expanding description collapse */}
            <div className="mt-3 bg-slate-950/70 p-2.5 rounded-xl text-[9.5px] leading-relaxed text-slate-400 max-h-16 overflow-y-auto">
              <span className="font-bold text-slate-200 uppercase block tracking-wider mb-1">Description</span>
              {activeVideo.description || "Aucune description fournie par le créateur."}
            </div>
          </div>
        </div>
      )}

      {/* 3. DYNAMIC COMMENTS FEED & RELATED RECS SCROLL CONTAINER */}
      <div className="flex-grow overflow-y-auto p-3.5 bg-slate-950 space-y-4">
        
        {isLoading ? (
          <div className="h-28 flex flex-col items-center justify-center gap-2">
            <RefreshCw className="w-5 h-5 text-slate-500 animate-spin" />
            <p className="text-[10px] text-slate-500">Recherche de vidéos...</p>
          </div>
        ) : (
          <>
            {/* Active Video Comments section */}
            {activeVideo && (
              <div className="border border-slate-900 bg-slate-900/10 rounded-xl p-3">
                <h4 className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5 mb-2.5 border-b border-slate-900 pb-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-indigo-400" />
                  Commentaires ({activeVideo.comments.length})
                </h4>

                {/* Add Comment and form */}
                <form onSubmit={handleAddComment} className="flex gap-1.5 items-center mb-3">
                  <input
                    id="youtube-comment-input"
                    type="text"
                    className="flex-grow bg-slate-900 border border-slate-850 rounded-lg px-2.5 py-1 text-[10px] text-slate-100 placeholder-slate-600 focus:outline-none focus:border-red-500"
                    placeholder="Ajouter un commentaire public..."
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                  />
                  <button id="btn-add-comment-submit" type="submit" className="p-1 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-colors cursor-pointer shrink-0">
                    <Send className="w-3 h-3" />
                  </button>
                </form>

                {/* Comments List */}
                <div className="space-y-2.5">
                  {activeVideo.comments.map((comment, index) => (
                    <div key={index} className="text-[9.5px] border-b border-slate-900 pb-1.5 last:border-b-0 last:pb-0">
                      <span className="font-extrabold text-slate-300 block">{comment.author}</span>
                      <span className="text-slate-400 leading-snug">{comment.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Related/List Videos Column */}
            <div>
              <h3 className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest mb-3 flex items-center justify-between">
                <span>Vidéos recommandées</span>
                {activeVideo && <Flame className="w-3.5 h-3.5 text-amber-500" />}
              </h3>

              <div className="space-y-2.5">
                {videos.map((vid) => (
                  <div
                    key={vid.id}
                    onClick={() => {
                      setActiveVideo(vid);
                      setProgress(0);
                      setIsPlaying(true);
                    }}
                    className={`flex gap-3 bg-slate-900/30 hover:bg-slate-900 border border-slate-900 p-2 rounded-xl transition-colors cursor-pointer select-none items-center ${
                      activeVideo?.id === vid.id ? 'ring-1 ring-red-500/50 bg-red-950/5' : ''
                    }`}
                  >
                    {/* Simulated thumbnail */}
                    <div className="w-24 h-14 bg-slate-950 rounded-lg flex items-center justify-center relative shrink-0 border border-slate-800">
                      <span className="text-base text-red-500">📺</span>
                      <span className="absolute bottom-1 right-1 text-[8px] bg-black/80 text-slate-200 px-1 py-0.2 rounded font-mono font-bold">
                        {vid.duration}
                      </span>
                    </div>

                    <div className="flex-grow min-w-0 pr-1">
                      <h4 className="text-[10.5px] font-bold text-slate-200 leading-snug line-clamp-2 truncate">{vid.title}</h4>
                      <p className="text-[9px] text-slate-400 mt-1">{vid.channel}</p>
                      <span className="text-[8.5px] text-slate-500 tracking-tight">{vid.views} &bull; {vid.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

      </div>

      {/* Styled bottom tabs indicator */}
      <div className="bg-slate-900 border-t border-slate-800 p-2 text-center text-[9px] text-slate-500 font-bold tracking-widest uppercase flex justify-around select-none shrink-0">
        <span className="text-red-500 flex flex-col items-center gap-0.5 cursor-pointer">
          <Flame className="w-3.5 h-3.5" /> Accueil
        </span>
        <span className="hover:text-white flex flex-col items-center gap-0.5 cursor-pointer">
          <Compass className="w-3.5 h-3.5" /> Explorer
        </span>
        <span className="hover:text-white flex flex-col items-center gap-0.5 cursor-pointer">
          <Library className="w-3.5 h-3.5" /> Bibliothèque
        </span>
      </div>

    </div>
  );
}
