import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { LEGAL_TERMS } from "@/lib/mockData";

interface LegalTermHighlighterProps {
  text: string;
}

const LegalTermHighlighter = ({ text }: LegalTermHighlighterProps) => {
  // Build a regex matching all legal terms (case-insensitive)
  const termKeys = Object.keys(LEGAL_TERMS);
  if (termKeys.length === 0) return <>{text}</>;

  const pattern = new RegExp(`(${termKeys.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join("|")})`, "gi");
  const parts = text.split(pattern);

  return (
    <TooltipProvider delayDuration={200}>
      {parts.map((part, i) => {
        const match = termKeys.find(t => t.toLowerCase() === part.toLowerCase());
        if (match) {
          return (
            <Tooltip key={i}>
              <TooltipTrigger asChild>
                <span className="border-b border-dashed border-primary/60 text-primary cursor-help font-semibold">
                  {part}
                </span>
              </TooltipTrigger>
              <TooltipContent
                side="top"
                className="max-w-xs bg-accent text-accent-foreground text-xs font-medium px-3 py-2 rounded-lg shadow-lg"
              >
                {LEGAL_TERMS[match]}
              </TooltipContent>
            </Tooltip>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </TooltipProvider>
  );
};

export default LegalTermHighlighter;
