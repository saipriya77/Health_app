import { Activity } from "lucide-react";

export function MiraLogo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className="relative">
        <div className="absolute inset-0 rounded-xl gradient-ai blur-md opacity-60 animate-mira-pulse" />
        <div className="relative h-9 w-9 rounded-xl gradient-ai grid place-items-center text-white">
          <Activity className="h-5 w-5" strokeWidth={2.5} />
        </div>
      </div>
      <div className="leading-none">
        <div className="font-display text-lg font-bold tracking-tight text-ink">MIRA</div>
        <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Clinical AI</div>
      </div>
    </div>
  );
}
