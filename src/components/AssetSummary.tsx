import { Briefcase, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { MOCK_ASSET } from "@/lib/mockData";

const AssetSummary = () => {
  return (
    <div className="lg:sticky lg:top-24">
      <Card className="border-border bg-surface shadow-lg">
        <CardContent className="p-6 space-y-5">
          <div className="flex items-center gap-2 mb-1">
            <Briefcase className="h-5 w-5 text-primary" />
            <h2 className="text-sm font-extrabold text-accent uppercase tracking-wider">
              Claimed Asset
            </h2>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Asset</p>
              <p className="text-sm font-bold text-foreground">
                {MOCK_ASSET.bankName} — {MOCK_ASSET.assetType}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Amount</p>
              <p className="text-2xl font-extrabold text-accent">{MOCK_ASSET.amount}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Status</p>
              <div className="flex items-center gap-2 mt-1">
                <Clock className="h-4 w-4 text-primary animate-pulse" />
                <span className="text-sm font-semibold text-primary">
                  {MOCK_ASSET.statusLabel}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AssetSummary;
