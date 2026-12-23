import type { ReactNode } from "react";
import { InlineEmpty } from "@/components/cockpit/feedback";
import { useAuthQuery } from "@/features/auth/use-auth-query";

interface UniverseStatusProps {
  name: string;
  loading: boolean;
  /** `undefined` : Martylab n'a pas pu lire l'état du service. */
  status: { configured: boolean; online: boolean } | undefined;
  /** Conseils réservés à l'administrateur. */
  setupHint: string;
  accessHint: string;
}

/** Ce qui s'affiche quand un univers n'a pas de données à montrer. */
export function UniverseStatus({
  name,
  loading,
  status,
  setupHint,
  accessHint,
}: UniverseStatusProps): ReactNode {
  const isAdmin = useAuthQuery().data?.user?.role === "admin";

  if (loading) {
    return (
      <div className="space-y-3.5" role="status">
        <span className="sr-only">Chargement de {name}…</span>
        <div className="h-60 animate-pulse rounded-2xl bg-card" />
        <div className="h-40 animate-pulse rounded-2xl bg-card" />
      </div>
    );
  }

  if (!status) {
    return (
      <InlineEmpty
        title="Martylab ne répond pas"
        description={`L'état de ${name} n'a pas pu être lu. Nouvel essai automatique.`}
      />
    );
  }

  if (!status.configured) {
    return (
      <InlineEmpty
        title={`${name} n'est pas connecté`}
        description={isAdmin ? setupHint : "Demande à l'administrateur de le connecter."}
      />
    );
  }

  if (!status.online) {
    return (
      <InlineEmpty
        title={`${name} ne répond pas`}
        description="Le service est peut-être arrêté. Nouvel essai automatique."
      />
    );
  }

  return (
    <InlineEmpty
      title={`${name} : données inaccessibles`}
      description={
        isAdmin ? accessHint : "Le service répond, mais refuse la lecture. Préviens l'administrateur."
      }
    />
  );
}
