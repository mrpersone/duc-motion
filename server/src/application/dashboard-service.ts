import type { CreatorDashboard } from "../domain/models.js";
import type { DashboardReader } from "./ports.js";

/**
 * Cas d'usage de lecture : tableau de bord du créateur.
 * Aucune règle métier pour l'instant, mais la couche application reste le point
 * d'entrée pour de futures agrégations (périodes, revenus, etc.).
 */
export class DashboardService {
  constructor(private readonly dashboard: DashboardReader) {}

  getForCreator(creatorId: string): Promise<CreatorDashboard> {
    return this.dashboard.getForCreator(creatorId);
  }
}
