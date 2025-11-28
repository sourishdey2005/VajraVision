import { Zap } from 'lucide-react';

export function VajraVisionLogo() {
  return (
    <div className="flex items-center gap-2 font-headline text-lg font-bold tracking-tight">
      <div className="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground">
        <Zap className="h-4 w-4" />
      </div>
      <span className="text-foreground">VajraVision</span>
    </div>
  );
}
