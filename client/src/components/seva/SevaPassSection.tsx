import { QrCode, RefreshCw } from 'lucide-react';
import type { EntryPass } from '../../types';
import { DigitalPassCard } from '../DigitalPassCard';
import { SecondaryButton } from '../admin/Buttons';
import { EmptyState } from '../admin/FeedbackStates';
import { PageHeader } from '../admin/PageHeader';

interface SevaPassSectionProps {
  pass: EntryPass | null;
  onRefreshSession: () => void;
}

export function SevaPassSection({ pass, onRefreshSession }: SevaPassSectionProps) {
  return (
    <div className="space-y-5">
      <div className="no-print">
        <PageHeader
          title="My Seva Pass"
          subtitle="Show this QR pass at event entry gates, prasadam counters, and gift/kit desks."
          actions={
            <SecondaryButton
              onClick={onRefreshSession}
              icon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              Refresh Pass
            </SecondaryButton>
          }
        />
      </div>

      {pass ? (
        <DigitalPassCard pass={pass} />
      ) : (
        <EmptyState
          icon={<QrCode className="w-6 h-6 text-saffron-500" />}
          title="Seva Entry Pass Pending"
          description="Your personal SEVA QR Pass is generated when your volunteer account is approved."
          action={
            <SecondaryButton
              onClick={onRefreshSession}
              icon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              Check Again
            </SecondaryButton>
          }
        />
      )}
    </div>
  );
}
