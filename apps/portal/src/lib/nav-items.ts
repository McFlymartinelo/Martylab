import {
  Blocks,
  Bot,
  History,
  House,
  Images,
  Lightbulb,
  Menu,
  Package,
  Server,
  Settings,
  SquareTerminal,
  Trophy,
  Tv,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { UserRole } from "@martylab/shared";
import type { UniverseTone } from "@/lib/universes";

export type NavGroupId = "quotidien" | "univers" | "serveur" | "gestion";

export interface NavGroup {
  id: NavGroupId;
  label: string;
  /** Le premier groupe se passe de titre dans la barre latérale. */
  hideLabel?: boolean;
}

export const navGroups: NavGroup[] = [
  { id: "quotidien", label: "Quotidien", hideLabel: true },
  { id: "univers", label: "Univers" },
  { id: "serveur", label: "Serveur" },
  { id: "gestion", label: "Gestion" },
];

export interface NavItem {
  id: string;
  label: string;
  to: string;
  icon: LucideIcon;
  tone: UniverseTone;
  group: NavGroupId;
  /** Texte utilisé par la recherche rapide. */
  description: string;
  /** Rôle minimal pour voir l'entrée. Le serveur reste seul juge des droits. */
  minRole?: UserRole;
}

export const navItems: NavItem[] = [
  {
    id: "dashboard",
    label: "Accueil",
    to: "/",
    icon: House,
    tone: "console",
    group: "quotidien",
    description: "Vue d'ensemble, tableau de bord et alertes.",
  },
  {
    id: "house",
    label: "Maison",
    to: "/house",
    icon: Lightbulb,
    tone: "home",
    group: "quotidien",
    description: "Lumières, température, humidité et CO₂ via Orion.",
  },
  {
    id: "assistant",
    label: "Assistant",
    to: "/assistant",
    icon: Bot,
    tone: "assistant",
    group: "quotidien",
    description:
      "Conversation avec l'assistant Martylab et accès aux outils des plugins.",
  },
  {
    id: "matchday",
    label: "Matchday",
    to: "/matchday",
    icon: Trophy,
    tone: "matchday",
    group: "univers",
    description: "Matchs du jour, classement, pronostics et messages du groupe.",
  },
  {
    id: "photos",
    label: "Photos",
    to: "/photos",
    icon: Images,
    tone: "photos",
    group: "univers",
    description:
      "Bibliothèques Immich personnelles et partagées, albums et statistiques.",
  },
  {
    id: "jellyfin",
    label: "Jellyfin",
    to: "/jellyfin",
    icon: Tv,
    tone: "jellyfin",
    group: "univers",
    description:
      "Bibliothèques, lecture en cours, films, séries et statut du serveur.",
  },
  {
    id: "system",
    label: "Système",
    to: "/system",
    icon: Server,
    tone: "server",
    group: "serveur",
    description: "Processeur, mémoire, disque, réseau et processus.",
  },
  {
    id: "services",
    label: "Services",
    to: "/services",
    icon: Package,
    tone: "server",
    group: "serveur",
    description: "Conteneurs Docker : démarrage, arrêt et logs.",
  },
  {
    id: "console",
    label: "Console",
    to: "/console",
    icon: SquareTerminal,
    tone: "console",
    group: "serveur",
    minRole: "admin",
    description:
      "Commandes typées avec audit et terminal conteneur réservé aux administrateurs.",
  },
  {
    id: "apps",
    label: "Applications",
    to: "/apps",
    icon: Blocks,
    tone: "neutral",
    group: "gestion",
    description: "Registre des plugins Martylab connectés à tes applications.",
  },
  {
    id: "users",
    label: "Utilisateurs",
    to: "/users",
    icon: Users,
    tone: "neutral",
    group: "gestion",
    minRole: "admin",
    description: "Gestion des comptes et des rôles (admin, utilisateur, invité).",
  },
  {
    id: "activity",
    label: "Journal",
    to: "/activity",
    icon: History,
    tone: "neutral",
    group: "gestion",
    description: "Historique des actions de l'assistant.",
  },
  {
    id: "settings",
    label: "Réglages",
    to: "/settings",
    icon: Settings,
    tone: "neutral",
    group: "gestion",
    description: "Paramètres : profil, sécurité, apparence, PWA et notifications.",
  },
];

export const navGroupLabels = Object.fromEntries(
  navGroups.map((group) => [group.id, group.label]),
) as Record<NavGroupId, string>;

export interface MobileTab {
  label: string;
  to: string;
  icon: LucideIcon;
  /** Pages pour lesquelles l'onglet reste actif. */
  paths: string[];
}

export const mobileTabs: MobileTab[] = [
  { label: "Accueil", to: "/", icon: House, paths: ["/"] },
  { label: "Maison", to: "/house", icon: Lightbulb, paths: ["/house"] },
  { label: "Assistant", to: "/assistant", icon: Bot, paths: ["/assistant"] },
  {
    label: "Serveur",
    to: "/system",
    icon: Server,
    paths: ["/system", "/services", "/console"],
  },
];

export const mobileMenuIcon = Menu;
