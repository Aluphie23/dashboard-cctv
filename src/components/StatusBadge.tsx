import { Activity } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { CameraStatus } from '@/lib/stream-check';

export function StatusBadge({ status, className }: { status: CameraStatus; className?: string }) {
  const online = status === 'online';
  return (
    <Badge
      variant={online ? 'default' : 'destructive'}
      className={cn(online && 'bg-green-500/15 text-green-600 dark:text-green-400 border border-green-500/30', className)}
    >
      <Activity className="w-3 h-3 mr-1" />
      {status.toUpperCase()}
    </Badge>
  );
}
