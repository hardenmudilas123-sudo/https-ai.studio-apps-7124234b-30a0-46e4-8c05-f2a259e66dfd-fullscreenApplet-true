import { 
  Contact, CallRecord, MessageThread, GalleryPhoto, 
  ClockAlarm, CalendarEvent, InstalledApk 
} from './types';

export const WALLPAPERS = [
  { id: 'lavender', name: 'Mystic Lavender', Class: 'bg-gradient-to-br from-violet-600 via-indigo-900 to-purple-950', preview: '⚡ Violet / Indigo' },
  { id: 'mystic', name: 'Phantom Black', Class: 'bg-gradient-to-br from-gray-800 via-slate-900 to-black', preview: '⚡ Noir One UI' },
  { id: 'cream', name: 'Cream Aurora', Class: 'bg-gradient-to-br from-amber-50 via-teal-100 to-blue-200 text-slate-800', preview: '⚡ Crème Polaire' },
  { id: 'botanical', name: 'Botanical Green', Class: 'bg-gradient-to-br from-emerald-950 via-teal-900 to-gray-950', preview: '⚡ Vert Émeraude' },
  { id: 'synthwave', name: 'Galaxy Cosmic Pulsar', Class: 'bg-gradient-to-br from-pink-600 via-purple-900 to-slate-950', preview: '⚡ Cosmic Neon' }
];

export const DEFAULT_CONTACTS: Contact[] = [
  { id: 'c1', name: 'Jean Dupont', phone: '+33 6 12 34 56 78', email: 'jean.dupont@gmail.com', avatarColor: 'bg-blue-500' },
  { id: 'c2', name: 'Élise Martin', phone: '+33 6 98 76 54 32', email: 'elise.martin@outlook.fr', avatarColor: 'bg-pink-500' },
  { id: 'c3', name: 'Thomas Bernard', phone: '+33 7 11 22 33 44', email: 'thomas@btechnologies.com', avatarColor: 'bg-emerald-500' },
  { id: 'c4', name: 'Amandine Petit', phone: '+33 6 55 66 77 88', email: 'amandine.petit@yahoo.fr', avatarColor: 'bg-purple-500' }
];

export const DEFAULT_CALLS: CallRecord[] = [
  { id: 'call-1', contactName: 'Élise Martin', phone: '+33 6 98 76 54 32', timestamp: 'Aujourd\'hui, 11:32', type: 'outgoing', duration: '5m 12s' },
  { id: 'call-2', contactName: 'Thomas Bernard', phone: '+33 7 11 22 33 44', timestamp: 'Hier, 18:15', type: 'incoming', duration: '12m 40s' },
  { id: 'call-3', contactName: '+33 6 44 91 22 18', phone: '+33 6 44 91 22 18', timestamp: 'Hier, 09:10', type: 'missed' },
  { id: 'call-4', contactName: 'Jean Dupont', phone: '+33 6 12 34 56 78', timestamp: '10 Juin, 14:02', type: 'incoming', duration: '2m 15s' }
];

export const DEFAULT_THREADS: MessageThread[] = [
  {
    id: 't-1',
    contactName: 'Élise Martin',
    phone: '+33 6 98 76 54 32',
    avatarColor: 'bg-pink-500',
    messages: [
      { id: 'm1', sender: 'contact', text: 'Coucou ! Tu as testé le nouvel appareil photo 200 MP du S23 Ultra ?', timestamp: '09:30' },
      { id: 'm2', sender: 'user', text: 'Oui ! Le zoom x100 est absolument incroyable. J\'ai photographié la lune hier soir 🌙', timestamp: '09:32' },
      { id: 'm3', sender: 'contact', text: 'Génial ! Envoie-moi un cliché quand tu peux pour voir la netteté.', timestamp: '09:33' }
    ]
  },
  {
    id: 't-2',
    contactName: 'Jean Dupont',
    phone: '+33 6 12 34 56 78',
    avatarColor: 'bg-blue-500',
    messages: [
      { id: 'm4', sender: 'contact', text: 'Tu as réussi à installer l\'application hybride Chrome + YouTube ?', timestamp: 'Hier' },
      { id: 'm5', sender: 'user', text: 'Oui, je l\'ai installée via le Package Installer de One UI, elle réunit les deux services !', timestamp: 'Hier' }
    ]
  }
];

export const DEFAULT_ALARMS: ClockAlarm[] = [
  { id: 'al-1', time: '07:00', label: 'Réveil Semaine', enabled: true, days: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven'] },
  { id: 'al-2', time: '09:30', label: 'Grasse Matinée', enabled: false, days: ['Sam', 'Dim'] }
];

export const DEFAULT_EVENTS: CalendarEvent[] = [
  { id: 'ev-1', title: 'Présentation de One UI & S23', date: '2026-06-13', time: '14:00 - 15:30', category: 'work' },
  { id: 'ev-2', title: 'Dîner entre amis', date: '2026-06-15', time: '20:00', category: 'personal' },
  { id: 'ev-3', title: 'Achat filtre ND Appareil photo', date: '2026-06-20', time: '08:00', category: 'reminders' }
];

export const DEFAULT_GALLERY: GalleryPhoto[] = [
  {
    id: 'p-1',
    title: 'Crateres de la Lune (Zoom 100x)',
    url: 'https://images.unsplash.com/photo-1522030299830-16b8d3d049fe?auto=format&fit=crop&q=80&w=400',
    timestamp: 'Hier, 22:45',
    zoomLevel: '100x',
    filter: 'Mode Nuit'
  },
  {
    id: 'p-2',
    title: 'Montagne Alpine en été (Zoom 1x)',
    url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=400',
    timestamp: '10 Juin, 14:20',
    zoomLevel: '1x',
    filter: 'Standard'
  },
  {
    id: 'p-3',
    title: 'Portrait Bokeh (Stylet S Pen)',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    timestamp: '08 Juin, 18:05',
    zoomLevel: '3x',
    filter: 'Portrait'
  },
  {
    id: 'p-4',
    title: 'Gros plan Oiseau (Zoom 10x)',
    url: 'https://images.unsplash.com/photo-1470111942709-0014d85289d5?auto=format&fit=crop&q=80&w=400',
    timestamp: '05 Juin, 10:11',
    zoomLevel: '10x',
    filter: 'Standard'
  }
];

export const DOWNLOADABLE_APKS: InstalledApk[] = [
  {
    id: 'apk-1',
    name: 'ChromeTube Hybrid',
    packageName: 'com.samsung.chrometube.hybrid',
    version: '1.2.0-beta',
    description: 'L\'application ultime mariant un navigateur Chrome complet et un lecteur YouTube pour naviguer ou regarder vos Shorts simultanément !',
    iconCode: '📺',
    status: 'not_installed'
  },
  {
    id: 'apk-2',
    name: 'Galaxy Retro Game',
    packageName: 'com.retro.game.galaxy',
    version: '1.0.4',
    description: 'Un mini-jeu d\'arcade de survie spatiale rétro développé avec toute la performance du Snapdragon 8 Gen 2 !',
    iconCode: '👾',
    status: 'not_installed'
  },
  {
    id: 'apk-3',
    name: 'Paint S-Pen Extreme',
    packageName: 'com.paint.spen.pro',
    version: '3.0.1',
    description: 'Un utilitaire de dessin vectoriel poussé tirant parti de tous les niveaux de pression du S-Pen de Samsung.',
    iconCode: '🎨',
    status: 'not_installed'
  }
];
