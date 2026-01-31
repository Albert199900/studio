import { Card } from "./ui/card";
import { Info } from "lucide-react";

export function AdBanner() {
  return (
    <Card className="flex items-center justify-center p-2 h-16 bg-muted text-muted-foreground border-dashed">
      <div className="flex items-center gap-2 text-sm">
        <Info className="h-4 w-4" />
        <span>AdMob Smart Banner Placeholder</span>
      </div>
    </Card>
  );
}
