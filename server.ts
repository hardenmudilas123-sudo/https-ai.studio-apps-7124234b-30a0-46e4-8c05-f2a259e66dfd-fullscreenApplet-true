import express from "express";
import path from "path";
import dns from "dns";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded Gemini Client
let geminiClient: any = null;
function getGeminiClient() {
  if (!geminiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === "MY_GEMINI_API_KEY" || key.trim() === "") {
      return null;
    }
    geminiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return geminiClient;
}

// REST route for Galaxy AI Chat simulation
app.post("/api/galaxy-ai/chat", async (req, res) => {
  const { message, history } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Missing message body" });
  }

  const ai = getGeminiClient();

  if (!ai) {
    // Elegant fallback simulation if no API key is available
    const lowerMessage = message.toLowerCase();
    let reply = "";
    
    if (lowerMessage.includes("bonjour") || lowerMessage.includes("salut") || lowerMessage.includes("hello")) {
      reply = "Bonjour ! Je suis Galaxy AI, l'assistant intelligent de votre Samsung Galaxy S23 Ultra. Comment puis-je vous aider aujourd'hui ? Vous pouvez me poser des questions sur le S23 Ultra, écrire des notes, ou faire des recherches.";
    } else if (lowerMessage.includes("s23") || lowerMessage.includes("galaxy") || lowerMessage.includes("caractéristique")) {
      reply = "Le Galaxy S23 Ultra est doté d'un écran Dynamic AMOLED 2X de 6,8 pouces, d'un processeur Snapdragon 8 Gen 2, d'un appareil photo de 200 MP, et d'un stylet S Pen intégré dans le châssis !";
    } else if (lowerMessage.includes("s pen") || lowerMessage.includes("stylet") || lowerMessage.includes("dessin")) {
      reply = "Le stylet S Pen vous permet de prendre des notes manuscrites, de dessiner avec précision, de contrôler l'appareil photo à distance, ou de naviguer de manière intuitive dans One UI.";
    } else {
      reply = `Je suis Galaxy AI. [Émulation] Vous avez dit : "${message}". Connectez une clé GEMINI_API_KEY dans le menu Secrets pour me donner toute mon intelligence !`;
    }

    return res.json({ reply, isSimulation: true });
  }

  try {
    const contents: any[] = [];
    if (history && history.length > 0) {
      for (const h of history) {
        contents.push({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: h.text }]
        });
      }
    }
    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction: "Tu es Galaxy AI, l'intelligence artificielle avancée du Samsung Galaxy S23 Ultra. Tes réponses doivent être utiles, polies, concises, rédigées en français, et comporter quelques émojis modernes.",
        temperature: 0.7,
      }
    });

    return res.json({ reply: response.text || "Pardon, je n'ai pas pu générer de réponse.", isSimulation: false });
  } catch (err: any) {
    console.error("Galaxy AI Error:", err);
    return res.status(500).json({ error: err.message || err });
  }
});

// REST route for Chrome browser content simulator (Generates any web page with proper content!)
app.post("/api/chrome/browse", async (req, res) => {
  const { url } = req.body;
  if (!url) {
    return res.status(400).json({ error: "Missing URL path" });
  }

  const ai = getGeminiClient();

  if (!ai) {
    // Offline / Simulated proxy database
    let title = "Page Web - " + url;
    let icon = "🌐";
    let header = "Bienvenue sur le Web";
    let description = "Vous naviguez en mode simulateur local. Connectez votre clé Gemini pour explorer un web infini généré à la volée !";
    let sections = [
      { heading: "Mode Hors-ligne", text: "Le S23 Ultra simule les sites les plus populaires pour vous donner un aperçu fluide." }
    ];
    let suggestedLinks = [
      { anchorText: "Recherche Google", url: "https://www.google.fr" },
      { anchorText: "Encyclopédie Libre", url: "https://fr.wikipedia.org" },
      { anchorText: "Partage de code GitHub", url: "https://github.com" },
      { anchorText: "Samsung Newsroom", url: "https://news.samsung.com" }
    ];

    const lowUrl = url.toLowerCase();
    if (lowUrl.includes("google")) {
      title = "Google";
      icon = "🔍";
      header = "Recherche Google";
      description = "Recherchez n'importe quel sujet sur le web standard.";
      sections = [
        { heading: "Tendances actuelles", text: "1. Caractéristiques du S23 Ultra\n2. One UI 6 & Android 13/14\n3. Comment combiner Chrome et YouTube" }
      ];
      suggestedLinks = [
        { anchorText: "Wikipédia - Samsung Galaxy S23", url: "https://fr.wikipedia.org/wiki/Samsung_Galaxy_S23" },
        { anchorText: "Samsung Offre Spéciale", url: "https://www.samsung.com" }
      ];
    } else if (lowUrl.includes("wikipedia")) {
      title = "Wikipédia";
      icon = "📚";
      header = "Wikipédia, l'encyclopédie libre";
      description = "Le Samsung Galaxy S23 Ultra fait partie de la treizième génération de la gamme Galaxy S, annoncée en février 2023.";
      sections = [
        { heading: "Écran et Performance", text: "Équipé d'un écran incurvé Dynamic AMOLED 2X de 6,8 pouces avec protection Gorilla Glass Victus 2, il utilise un SoC haut de gamme Qualcomm Snapdragon 8 Gen 2 'pour Galaxy' cadencé à 3,36 GHz." },
        { heading: "Appareil photo de 200 Mégapixels", text: "Le S23 Ultra se distingue par son capteur ISOCELL HP2 de 200 MP, autorisant un zoom optique combiné jusqu'à 100× avec une stabilisation d'image optique de pointe." }
      ];
      suggestedLinks = [
        { anchorText: "Android (système d'exploitation)", url: "https://fr.wikipedia.org/wiki/Android" },
        { anchorText: "Samsung Elec", url: "https://www.samsung.com" }
      ];
    } else if (lowUrl.includes("samsung")) {
      title = "Samsung Electronics";
      icon = "📱";
      header = "Samsung Galaxy S23 Ultra & One UI";
      description = "Découvrez le summum de l'innovation mobile d'aujourd'hui, fusionnant performance ultime et éco-responsabilité.";
      sections = [
        { heading: "Conçu pour l'excellence", text: "Des matériaux recyclés incorporés dans le verre et les films plastiques, un design emblématique raffiné, et le retour du stylet S Pen iconique." },
        { heading: "One UI - Votre interface", text: "Configurez chaque aspect du bureau, personnalisez les thèmes et gérez l'intimité de vos communications avec la puce de sécurité exclusive Samsung Knox." }
      ];
    }

    return res.json({ title, icon, header, description, sections, suggestedLinks });
  }

  try {
    const prompt = `Génère en JSON la simulation textuelle du site web demandé pour l'URL suivante: "${url}".
    Tu dois renvoyer STRICTEMENT un objet JSON valide, sans balises markdown de bloc de code, contenant les clés suivantes:
    - "title": le titre du site (court, ex: "Google" ou "Wikipédia - S23")
    - "icon": un seul emoji représentant le site (ex: "🔍" ou "📚")
    - "header": l'en-tête principal affiché en haut de la page (ex: "Bienvenue sur GitHub")
    - "description": une courte introduction du site
    - "sections": un tableau d'objets avec {"heading": "Titre section", "text": "Contenu de la section"} (au moins 2 sections détaillant le contenu présumé de cette page)
    - "suggestedLinks": un tableau d'objets avec {"anchorText": "Titre du lien", "url": "URL logique"} (entre 2 et 4 liens vers d'autres pages)

    Adapte l'esprit du site à l'URL. Si l'URL fait référence à une recherche Google, liste des résultats de recherche pertinents ! Le langage doit être en français.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        temperature: 0.8
      }
    });

    const pageData = JSON.parse(response.text || "{}");
    return res.json(pageData);
  } catch (err: any) {
    console.error("Chrome Browse API Error:", err);
    // Return graceful fallback on error
    return res.json({
      title: "Navigation Web",
      icon: "🌐",
      header: "Une erreur est survenue",
      description: "Le rendu web a échoué mais le navigateur reste opérationnel.",
      sections: [{ heading: "Détail technique", text: err.message || JSON.stringify(err) }],
      suggestedLinks: [{ anchorText: "Retourner à l'accueil", url: "https://www.google.fr" }]
    });
  }
});

// REST route for YouTube search and details simulator
app.post("/api/youtube/search", async (req, res) => {
  const { query } = req.body;
  const searchQuery = query || "Samsung Galaxy S23 Ultra test";

  const ai = getGeminiClient();

  if (!ai) {
    // Return standard dummy simulated videos list
    const fallbackVideos = [
      {
        id: "yt-1",
        title: "Test Complet du Galaxy S23 Ultra après 1 an ! 📱 En vaut-il toujours la peine ?",
        channel: "Tech Reviewer FR",
        views: "185K vues",
        time: "Il y a 6 mois",
        duration: "14:20",
        likes: "12K",
        description: "Je vous partage mon avis à long terme sur l'autonomie, l'écran incurvé et le capteur photo de 200 mégapixels avec le S Pen en main.",
        comments: [
          { author: "Marc99", text: "Super test, l'autonomie est incroyable sur ce modèle !" },
          { author: "Sarah_L", text: "Le zoom 100x m'a sauvée pour filmer un concert hier." }
        ]
      },
      {
        id: "yt-2",
        title: "Comment fonctionne le zoom 100x du S23 Ultra ? (Explication lunaire) 🌙",
        channel: "Espace & Science",
        views: "420K vues",
        time: "Il y a 1 an",
        duration: "8:45",
        likes: "32K",
        description: "Découvrez la science physique et l'intelligence artificielle derrière la stabilisation d'image de Samsung pour les photos nocturnes.",
        comments: [
          { author: "AstronomeAmateur", text: "La photo de la Lune est tellement bluffante." },
          { author: "Julien_C", text: "C'est l'IA qui reconstruit l'image !" }
        ]
      },
      {
        id: "yt-3",
        title: "Top 10 Fonctionnalités secrètes du S Pen | Tutoriel One UI 6",
        channel: "S-Pen PowerUser",
        views: "89K vues",
        time: "Il y a 3 mois",
        duration: "10:15",
        likes: "5.4K",
        description: "Apprenez à utiliser les gestes aériens (Air Actions), l'écriture manuscrite instantanée et les raccourcis configurés.",
        comments: [
          { author: "Marie_B", text: "Je ne savais pas qu'on pouvait dessiner directement sur l'écran verrouillé !" }
        ]
      },
      {
        id: "yt-4",
        title: "Comment programmer l'application Chrome et YouTube en une seule app ?",
        channel: "Devenir Dev",
        views: "12K vues",
        time: "Il y a 2 semaines",
        duration: "18:10",
        likes: "950",
        description: "Tutoriel moderne en Kotlin / Android Studio avec incorporation de WebView et de YouTube Player API.",
        comments: [
          { author: "Alonzo", text: "Exactement ce que je cherchais pour mon application hybride, merci." }
        ]
      }
    ];

    // Filter if search query matches something roughly
    const filtered = fallbackVideos.filter(v => 
      v.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      v.description.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return res.json({ videos: filtered.length > 0 ? filtered : fallbackVideos });
  }

  try {
    const prompt = `Génère en JSON une liste de 4 vidéos YouTube fictives basées sur la recherche suivante : "${searchQuery}".
    Le résultat doit être un objet JSON valide contenant une clé "videos" qui est un tableau d'objets, chacun ayant :
    - "id": une chaîne unique (ex: "yt-v1")
    - "title": le titre accrocheur de la vidéo (en Français)
    - "channel": le nom de la chaîne youtube
    - "views": le nombre de vues (ex: "24K vues")
    - "time": la date de publication (ex: "Il y a 3 jours")
    - "duration": la durée de la vidéo (ex: "12:35")
    - "likes": nombre de likes (ex: "1.2K")
    - "description": une description textuelle complète de la vidéo
    - "comments": un tableau de 2-3 objets d'avis {"author": "nom", "text": "commentaire en lien avec la vidéo"}

    Sois extrêmement réaliste et reste dans le ton YouTube. Renvoie STRICTEMENT le format JSON, sans explications ni briques markdown de bloc de code.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        temperature: 0.9
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    return res.json(parsed);
  } catch (err: any) {
    console.error("YouTube Simulator Route Error:", err);
    return res.status(500).json({ error: err.message || err });
  }
});

// Configure Vite middleware in development or direct static serving in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`WhatsApp Bot Hub Server running on http://localhost:${PORT}`);
  });
}

startServer();
