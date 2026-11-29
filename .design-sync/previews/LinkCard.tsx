import { LinkCard } from 'kipitidy';
import { ChevronRight, History } from 'lucide-react';

export const Default = () => (
  <LinkCard href="#" className="w-80">
    <History className="size-5 text-muted-foreground" />
    <span className="flex-1"><span className="block font-medium">History</span><span className="text-muted-foreground">Every past deploy</span></span>
    <ChevronRight className="size-4 text-muted-foreground" />
  </LinkCard>
);
