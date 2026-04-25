import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

interface PlanHeaderActionsProps {
  onAddCustomPlan: () => void;
  onSyncClerk?: () => Promise<void>;
  onRefreshPricing?: () => Promise<void>;
  isSyncing?: boolean;
  isRefreshingPricing?: boolean;
}

export function PlanHeaderActions({
  onAddCustomPlan,
  onSyncClerk,
  onRefreshPricing,
  isSyncing,
  isRefreshingPricing,
}: PlanHeaderActionsProps) {
  return (
    <div className="flex items-center gap-3 pt-4">
      {(onSyncClerk || isSyncing) && (
        <Button
          variant="secondary"
          size="sm"
          onClick={onSyncClerk}
          disabled={isSyncing}
        >
          {isSyncing ? 'Sincronizando...' : 'Sincronizar Clerk'}
        </Button>
      )}
      {(onRefreshPricing || isRefreshingPricing) && (
        <Button
          variant="secondary"
          size="sm"
          onClick={onRefreshPricing}
          disabled={isRefreshingPricing}
        >
          {isRefreshingPricing ? 'Atualizando...' : 'Atualizar preços'}
        </Button>
      )}
      <Button variant="secondary" size="sm" onClick={onAddCustomPlan}>
        <Plus className="h-4 w-4 mr-2" />
        Adicionar plano
      </Button>
    </div>
  );
}
