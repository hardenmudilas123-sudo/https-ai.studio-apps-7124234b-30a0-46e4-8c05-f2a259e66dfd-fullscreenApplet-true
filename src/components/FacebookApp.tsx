import React, { useState } from 'react';
import { 
  ThumbsUp, MessageSquare, Share2, Search, PlusCircle, Globe, MoreHorizontal,
  Home, Users, Tv, Store, Bell, Menu, Image, Smile, Video, Send, Check, Network, HelpCircle
} from 'lucide-react';

interface FacebookAppProps {
  orangeSimStatus: {
    carrier: string;
    signal: string;
    dataRate: string;
    balance: string; // e.g. "4.5 GB"
    activeForfait: string;
  };
  onBuyForfait: (type: string) => void;
}

interface Post {
  id: string;
  author: string;
  avatar: string;
  time: string;
  content: string;
  image?: string;
  likes: number;
  comments: { author: string; text: string; time: string }[];
  shares: number;
  hasLiked: boolean;
  sponsorized?: boolean;
}

export default function FacebookApp({ orangeSimStatus, onBuyForfait }: FacebookAppProps) {
  const [posts, setPosts] = useState<Post[]>([
    {
      id: 'fb-post-1',
      author: 'Orange RDC',
      avatar: '🍊',
      time: 'Sponsorisé • Kinshasa',
      content: 'Chers abonnés, profitez d\'une connexion internet 4G/LTE ultra-rapide sur le meilleur réseau de la RDC ! Activez dès maintenant le forfait Maxi Net 2Go pour seulement 1$. Tapez *100# ou achetez directement depuis votre S23 Ultra pour surfer sans limites. 🇨🇩🌐 #OrangeRDC #LaVieChangeAvecOrange',
      image: 'https://images.unsplash.com/photo-1546054454-aa26e2b734c7?auto=format&fit=crop&q=80&w=600',
      likes: 1240,
      comments: [
        { author: 'Trésor Kabamba', text: 'Le réseau est super stable aujourd’hui à Gombe ! Merci Orange.', time: '12 min' },
        { author: 'Sarah Mwamba', text: 'On veut plus de forfaits nocturnes gratuits s\'il vous plaît !', time: '5 min' }
      ],
      shares: 112,
      hasLiked: false,
      sponsorized: true
    },
    {
      id: 'fb-post-2',
      author: 'Le Grand Journal de Kinshasa',
      avatar: '📰',
      time: 'Il y a 2 heures',
      content: 'URGENT : Grande ferveur ce soir à Kinshasa ! Des milliers d\'étudiants s\'initient au codage Python via la nouvelle application "Python Academy Pro" sur leur smartphone. La RDC en marche vers une révolution technologique sans précédent ! 🐍💻📱 #KinshasaTech #PythonRDC',
      image: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&q=80&w=600',
      likes: 852,
      comments: [
        { author: 'Patrick Mpoyi', text: 'Incroyable ! J\'ai pu lancer mon premier script Python sur le compilateur WASM de mon S23 !', time: '1h' },
        { author: 'Divine Kaji', text: 'Une initiative formidable pour la jeunesse congolaise.', time: '42 min' }
      ],
      shares: 98,
      hasLiked: false
    },
    {
      id: 'fb-post-3',
      author: 'Fally Ipupa Fans',
      avatar: '🎤',
      time: 'Il y a 5 heures',
      content: 'Aigle ! Le concert légendaire se prépare. Êtes-vous prêts à chanter en chœur sous les couleurs nationales ? Laissez vos plus beaux commentaires ! 🦅🇨🇩🔥',
      likes: 4200,
      comments: [
        { author: 'Glody Nzuzi', text: 'Toujours prêt ! Tokooos 3 !', time: '4h' }
      ],
      shares: 340,
      hasLiked: false
    }
  ]);

  const [newPostText, setNewPostText] = useState('');
  const [commentInputs, setCommentInputs] = useState<{ [postId: string]: string }>({});
  const [activeTab, setActiveTab] = useState<'home' | 'watch' | 'market' | 'sim'>('home');
  const [showCreatePost, setShowCreatePost] = useState(false);

  // Post dynamic creation
  const handleCreatePost = () => {
    if (!newPostText.trim()) return;
    const newPost: Post = {
      id: 'fb-user-post-' + Date.now(),
      author: 'Moi (Pythonist Congolais)',
      avatar: '👨‍💻',
      time: 'À l\'instant',
      content: newPostText,
      likes: 0,
      comments: [],
      shares: 0,
      hasLiked: false
    };
    setPosts([newPost, ...posts]);
    setNewPostText('');
    setShowCreatePost(false);
  };

  const handleLike = (postId: string) => {
    setPosts(posts.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          likes: p.hasLiked ? p.likes - 1 : p.likes + 1,
          hasLiked: !p.hasLiked
        };
      }
      return p;
    }));
  };

  const handleAddComment = (postId: string) => {
    const text = commentInputs[postId] || '';
    if (!text.trim()) return;

    setPosts(posts.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          comments: [...p.comments, { author: 'Moi', text, time: 'À l\'instant' }]
        };
      }
      return p;
    }));

    setCommentInputs({
      ...commentInputs,
      [postId]: ''
    });
  };

  return (
    <div className="h-full flex flex-col bg-slate-900 text-slate-150 font-sans overflow-hidden select-none">
      
      {/* 1. Header FB style with Orange SIM telemetry status */}
      <div className="bg-[#1877F2] px-4 py-2 flex items-center justify-between shadow-md shrink-0">
        <div className="flex flex-col text-left">
          <span className="text-xl font-black text-white tracking-tighter">facebook</span>
          <span className="text-[8.5px] font-bold text-orange-200 flex items-center gap-1 leading-none mt-0.5">
            <Network className="w-2.5 h-2.5 text-orange-300" />
            SIM : Orange RDC ({orangeSimStatus.dataRate}) &bull; Solde : {orangeSimStatus.balance}
          </span>
        </div>

        <div className="flex gap-2">
          {/* Quick info about Orange internet packages */}
          <button 
            id="fb-btn-sim-tab"
            onClick={() => setActiveTab('sim')}
            className={`px-2.5 py-1 text-[9px] font-bold rounded-full flex items-center gap-1 border transition-all ${activeTab === 'sim' ? 'bg-white text-blue-600 border-white' : 'bg-blue-700/50 text-white border-blue-500 hover:bg-blue-700'}`}
          >
            🍊 Acheter Forfait
          </button>
          
          <div className="p-1.5 bg-blue-700/50 hover:bg-blue-700 text-white rounded-full cursor-pointer">
            <Search className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>

      {/* 2. Top Feed Tabs Navigation */}
      <div className="flex border-b border-slate-800 bg-slate-900 select-none text-xs shrink-0">
        <button
          id="fb-tab-home"
          onClick={() => setActiveTab('home')}
          className={`flex-1 py-2.5 flex justify-center items-center relative ${activeTab === 'home' ? 'text-[#1877F2]' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <Home className="w-5 h-5" />
          {activeTab === 'home' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1877F2]"></div>}
        </button>
        <button
          id="fb-tab-watch"
          onClick={() => setActiveTab('watch')}
          className={`flex-1 py-2.5 flex justify-center items-center relative ${activeTab === 'watch' ? 'text-[#1877F2]' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <Tv className="w-5 h-5" />
          {activeTab === 'watch' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1877F2]"></div>}
        </button>
        <button
          id="fb-tab-market"
          onClick={() => setActiveTab('market')}
          className={`flex-1 py-2.5 flex justify-center items-center relative ${activeTab === 'market' ? 'text-[#1877F2]' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <Store className="w-5 h-5" />
          {activeTab === 'market' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1877F2]"></div>}
        </button>
        <button
          id="fb-tab-sim"
          onClick={() => setActiveTab('sim')}
          className={`flex-1 py-2.5 flex justify-center items-center relative ${activeTab === 'sim' ? 'text-[#1877F2]' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <Bell className="w-5 h-5" />
          {activeTab === 'sim' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1877F2]"></div>}
        </button>
      </div>

      {/* 3. Main interactive viewport */}
      <div className="flex-grow overflow-y-auto bg-slate-950 scrollbar-thin">
        
        {activeTab === 'home' && (
          <div className="space-y-2 pb-4 text-left">
            {/* Story bar */}
            <div className="bg-slate-900 p-3 flex gap-2.5 overflow-x-auto scrollbar-none select-none shrink-0 border-b border-slate-800">
              <div className="w-18 h-28 bg-slate-850 rounded-2xl relative overflow-hidden shrink-0 border border-slate-850">
                <div className="w-full h-18 bg-indigo-650 flex items-center justify-center text-xl">👨‍💻</div>
                <div className="absolute bottom-1 left-0 right-0 text-[9px] font-bold text-center text-white truncate px-1">Créer story</div>
                <div className="absolute bottom-7 left-1/2 -translate-x-1/2 w-6 h-6 bg-[#1877F2] rounded-full border-2 border-slate-900 flex items-center justify-center text-white font-black text-xs cursor-pointer">+</div>
              </div>
              
              <div className="w-18 h-28 bg-cover bg-center rounded-2xl relative overflow-hidden shrink-0 border border-slate-800" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1546054454-aa26e2b734c7?auto=format&fit=crop&q=80&w=200')` }}>
                <div className="absolute top-1 left-1 w-6 h-6 bg-orange-500 rounded-full border border-slate-900 flex items-center justify-center text-[10px]">🍊</div>
                <div className="absolute bottom-1.5 left-1 text-[9px] font-black text-white drop-shadow">Orange RDC</div>
              </div>

              <div className="w-18 h-28 bg-cover bg-center rounded-2xl relative overflow-hidden shrink-0 border border-slate-800" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&q=80&w=200')` }}>
                <div className="absolute top-1 left-1 w-6 h-6 bg-slate-900 rounded-full border border-slate-900 flex items-center justify-center text-[10px]">🐍</div>
                <div className="absolute bottom-1.5 left-1 text-[9px] font-black text-white drop-shadow">Python Pro</div>
              </div>
            </div>

            {/* Quick post creation input */}
            <div className="bg-slate-900 p-3 border-b border-slate-800 flex gap-2 items-center">
              <div className="w-9 h-9 rounded-full bg-indigo-950 flex items-center justify-center text-base shrink-0">
                👨‍💻
              </div>
              
              <button
                id="btn-trigger-post"
                onClick={() => setShowCreatePost(true)}
                className="flex-grow bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-full text-left text-xs text-slate-400 font-semibold cursor-pointer"
              >
                Qu'avez-vous en tête ? (Sim Orange RDC active)
              </button>
            </div>

            {/* Modal Post Creation Overlay inside Facebook App */}
            {showCreatePost && (
              <div className="p-3 bg-slate-900 border-b border-indigo-900/40 space-y-3.5">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Nouveau post sur Facebook</span>
                  <button 
                    id="btn-close-post-box"
                    onClick={() => setShowCreatePost(false)}
                    className="text-[10px] text-rose-450 hover:underline font-bold"
                  >
                    Annuler
                  </button>
                </div>
                
                <textarea
                  id="fb-post-textarea"
                  value={newPostText}
                  onChange={(e) => setNewPostText(e.target.value)}
                  placeholder="Exprimez-vous... Vous publiez sur Orange RDC Internet !"
                  className="w-full bg-slate-950 text-xs border border-slate-800 rounded-xl p-2.5 focus:outline-none placeholder-slate-600 font-medium"
                  rows={3}
                />

                <div className="flex justify-between items-center">
                  <div className="flex gap-2 text-slate-400 text-xs font-semibold">
                    <span className="flex items-center gap-1"><Image className="w-4 h-4 text-emerald-400" /> Photo</span>
                    <span className="flex items-center gap-1"><Smile className="w-4 h-4 text-amber-400" /> Humeur</span>
                  </div>

                  <button
                    id="btn-submit-fb-post"
                    onClick={handleCreatePost}
                    className="px-3 py-1 bg-[#1877F2] hover:bg-blue-600 text-white rounded-lg text-[10.5px] font-bold cursor-pointer"
                  >
                    Publier
                  </button>
                </div>
              </div>
            )}

            {/* Posts feed */}
            <div className="space-y-2">
              {posts.map((post) => (
                <div key={post.id} className="bg-slate-900 p-3 border-y border-slate-800 space-y-3">
                  {/* Header info */}
                  <div className="flex justify-between items-start">
                    <div className="flex gap-2.5">
                      <div className="w-9 h-9 rounded-full bg-slate-950 flex items-center justify-center border border-slate-800 text-lg">
                        {post.avatar}
                      </div>
                      <div className="text-left">
                        <div className="text-[11.5px] font-black text-white flex items-center gap-1.5">
                          {post.author}
                          {post.sponsorized && (
                            <span className="text-[7.5px] bg-orange-900/50 text-orange-400 px-1 py-0.2 rounded border border-orange-800/45 font-mono">PROMO ORANGE</span>
                          )}
                        </div>
                        <div className="text-[9px] text-slate-500 font-semibold flex items-center gap-1">
                          <span>{post.time}</span> &bull; <Globe className="w-2.5 h-2.5" />
                        </div>
                      </div>
                    </div>
                    <MoreHorizontal className="w-4 h-4 text-slate-500" />
                  </div>

                  {/* Body text content */}
                  <p className="text-[11px] text-slate-200 leading-relaxed font-medium whitespace-pre-wrap select-text selection:bg-[#1877F2]/30">
                    {post.content}
                  </p>

                  {/* Attached Image */}
                  {post.image && (
                    <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 select-none">
                      <img src={post.image} alt="FB Attached" className="w-full max-h-52 object-cover" referrerPolicy="no-referrer" />
                    </div>
                  )}

                  {/* Telemetry Like/Comment status bar counts */}
                  <div className="flex justify-between items-center text-[10px] text-slate-500 font-semibold border-b border-slate-850 pb-2">
                    <span className="flex items-center gap-1">
                      <span className="w-4 h-4 rounded-full bg-[#1877F2] text-white flex items-center justify-center text-[8px]">👍</span>
                      {post.likes} mentions J'aime
                    </span>
                    <span>{post.comments.length} commentaires &bull; {post.shares} partages</span>
                  </div>

                  {/* Footer buttons Liked/Commented */}
                  <div className="flex justify-between select-none text-[10.5px] font-black text-slate-400 px-1 pb-1">
                    <button
                      onClick={() => handleLike(post.id)}
                      className={`flex items-center gap-1.5 py-1 px-3 rounded-lg hover:bg-slate-850 active:scale-95 duration-100 ${post.hasLiked ? 'text-[#1877F2]' : ''}`}
                    >
                      <ThumbsUp className="w-4 h-4" />
                      J'aime
                    </button>
                    <button
                      onClick={() => {
                        const input = document.getElementById(`comment-input-${post.id}`);
                        if (input) input.focus();
                      }}
                      className="flex items-center gap-1.5 py-1 px-3 rounded-lg hover:bg-slate-850 active:scale-95 duration-100"
                    >
                      <MessageSquare className="w-4 h-4" />
                      Commenter
                    </button>
                    <button className="flex items-center gap-1.5 py-1 px-3 rounded-lg hover:bg-slate-850 active:scale-95 duration-100">
                      <Share2 className="w-4 h-4" />
                      Partager
                    </button>
                  </div>

                  {/* Dynamic Comments List */}
                  {post.comments.length > 0 && (
                    <div className="space-y-2 bg-slate-950 p-2.5 rounded-xl border border-slate-850 select-text selection:bg-[#1877F2]/30">
                      {post.comments.map((comment, ci) => (
                        <div key={ci} className="text-[10px] leading-relaxed text-left">
                          <span className="font-bold text-slate-300 mr-1.5">{comment.author} :</span>
                          <span className="text-slate-400 font-medium">{comment.text}</span>
                          <div className="text-[8px] text-slate-600 mt-0.5">{comment.time}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Comment Input block */}
                  <div className="flex gap-2 items-center select-none pt-1">
                    <div className="w-7 h-7 rounded-full bg-indigo-950 flex items-center justify-center text-xs text-white shrink-0">
                      👨‍💻
                    </div>
                    
                    <div className="flex-grow flex bg-slate-800 rounded-full px-3 py-1 items-center border border-slate-800">
                      <input
                        id={`comment-input-${post.id}`}
                        type="text"
                        value={commentInputs[post.id] || ''}
                        onChange={(e) => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                        placeholder="Votre réponse Congolaise..."
                        className="flex-grow bg-transparent text-[10px] text-white focus:outline-none font-medium placeholder-slate-500"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleAddComment(post.id);
                        }}
                      />
                      <button
                        onClick={() => handleAddComment(post.id)}
                        className="p-1 hover:text-[#1877F2] text-slate-400 transition-colors"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                </div>
              ))}
            </div>

          </div>
        )}

        {activeTab === 'watch' && (
          <div className="p-4 space-y-4 text-left">
            <h4 className="font-black text-sm text-white">Facebook Watch 📺</h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Vidéos populaires en République Démocratique du Congo actuellement. Regardez sans dépenser de forfait internet grâce au partenariat Free Basics Orange RDC !
            </p>
            
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden p-3 space-y-3">
              <div className="w-full h-40 bg-indigo-950 rounded-xl flex items-center justify-center relative select-none">
                <Video className="w-12 h-12 text-white animate-pulse" />
                <span className="absolute bottom-2 right-2 text-[9px] bg-black/80 px-1.5 py-0.5 rounded font-bold font-mono">LIVE 🇨🇩</span>
              </div>
              <div>
                <h5 className="font-black text-xs text-white">Conférence de Presse: Orange RDC déploie la 5G à Kinshasa</h5>
                <p className="text-[10px] text-slate-400 mt-1">1,2K spectateurs • En direct depuis Pullman Gombe</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'market' && (
          <div className="p-4 space-y-3 text-left">
            <div className="flex justify-between items-center">
              <h4 className="font-black text-sm text-white">Marketplace Kinshasa 🛍️</h4>
              <span className="text-[9.5px] text-[#1877F2] font-extrabold cursor-pointer">Catégories</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden p-2">
                <div className="w-full h-24 bg-slate-800 rounded-xl flex items-center justify-center text-xl">📱</div>
                <div className="text-[11px] font-black text-white mt-1.5">S23 Ultra Case</div>
                <div className="text-[10px] text-emerald-400 font-bold">15 $</div>
                <div className="text-[8px] text-slate-500">Kinshasa, Limete</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden p-2">
                <div className="w-full h-24 bg-slate-800 rounded-xl flex items-center justify-center text-xl">💻</div>
                <div className="text-[11px] font-black text-white mt-1.5">MacBook Air M1</div>
                <div className="text-[10px] text-emerald-400 font-bold">450 $</div>
                <div className="text-[8px] text-slate-500">Kinshasa, Gombe</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'sim' && (
          <div className="p-4 space-y-4 text-left">
            <div className="bg-gradient-to-tr from-orange-600 to-amber-500 rounded-2xl p-4 text-white space-y-2 relative overflow-hidden">
              <div className="absolute right-[-10px] top-[-10px] opacity-10 font-bold text-9xl">🍊</div>
              <h4 className="font-black text-sm uppercase tracking-wide">E-Shop SIM Orange RDC</h4>
              <p className="text-[10.5px] text-orange-100 font-medium leading-relaxed">
                Achetez et gérez vos forfaits internet instantanément sur le meilleur réseau de la RDC. Crédit rechargé en direct sur le S23 Ultra !
              </p>
              
              <div className="pt-2 border-t border-white/20 flex justify-between items-center">
                <div className="text-xs">
                  <div className="text-[9px] text-orange-200 font-extrabold uppercase leading-none">Forfait Actif</div>
                  <div className="font-black text-white text-[12px]">{orangeSimStatus.activeForfait}</div>
                </div>
                <div className="text-xs text-right">
                  <div className="text-[9px] text-orange-200 font-extrabold uppercase leading-none">Volume Data</div>
                  <div className="font-black text-white text-[12px]">{orangeSimStatus.balance}</div>
                </div>
              </div>
            </div>

            <h5 className="font-black text-xs text-white uppercase tracking-wider">Acheter des Forfaits Internet</h5>
            
            <div className="space-y-2">
              
              {/* Forfait 1 */}
              <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl flex justify-between items-center">
                <div className="text-left space-y-0.5">
                  <div className="font-extrabold text-xs text-white">Forfait Maxi Net 2 Go</div>
                  <div className="text-[9px] text-slate-400">Valable 24 heures • Réseau Orange 4G+</div>
                </div>
                
                <button
                  id="btn-buy-forfait-2go"
                  onClick={() => onBuyForfait('2Go')}
                  className="px-3 py-1.5 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-[10px] font-black cursor-pointer transition-colors shadow"
                >
                  1 $ USD
                </button>
              </div>

              {/* Forfait 2 */}
              <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl flex justify-between items-center">
                <div className="text-left space-y-0.5">
                  <div className="font-extrabold text-xs text-white">Forfait Giga Net 10 Go</div>
                  <div className="text-[9px] text-slate-400">Valable 7 jours • Réseau Orange Congolais</div>
                </div>
                
                <button
                  id="btn-buy-forfait-10go"
                  onClick={() => onBuyForfait('10Go')}
                  className="px-3 py-1.5 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-[10px] font-black cursor-pointer transition-colors shadow"
                >
                  5 $ USD
                </button>
              </div>

              {/* Forfait 3 */}
              <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl flex justify-between items-center">
                <div className="text-left space-y-0.5">
                  <div className="font-extrabold text-xs text-white">Forfait Pro Illimité 50 Go</div>
                  <div className="text-[9px] text-slate-400">Valable 30 jours • Parfait pour Python Pro</div>
                </div>
                
                <button
                  id="btn-buy-forfait-50go"
                  onClick={() => onBuyForfait('50Go')}
                  className="px-3 py-1.5 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-[10px] font-black cursor-pointer transition-colors shadow"
                >
                  20 $ USD
                </button>
              </div>

            </div>

            <div className="p-3 bg-indigo-950/20 border border-indigo-900/40 rounded-2xl flex gap-2.5 items-start">
              <HelpCircle className="w-5 h-5 text-indigo-400 shrink-0" />
              <p className="text-[10px] text-indigo-300 leading-relaxed">
                <b>Astuce Orange RDC :</b> Les forfaits achetés sont déduits en direct. Votre smartphone virtuel adaptera instantanément sa vitesse de surf simulée !
              </p>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
