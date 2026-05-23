
"use client";

import * as React from "react";
import { loginInsights, type LoginInsightsOutput } from "@/ai/flows/login-insights";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Ship, 
  Plane, 
  Truck, 
  Package, 
  Sparkles, 
  Clock, 
  MapPin,
  AlertCircle
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function DashboardContent() {
  const [insight, setInsight] = React.useState<LoginInsightsOutput | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    async function fetchInsights() {
      try {
        const result = await loginInsights({
          username: "Alex Logistics",
          recentActivity: "Processed 5 international shipments from Singapore to London.",
          upcomingTrips: "Air cargo flight VV-782 departing tonight for Berlin with priority vaccine shipment."
        });
        setInsight(result);
      } catch (error) {
        // Silent catch to prevent UI break
        setInsight({ summary: "Welcome back to your dashboard. All systems are operational." });
      } finally {
        setLoading(false);
      }
    }
    fetchInsights();
  }, []);

  const shipments = [
    { id: "VV-782", type: "Air", status: "In Transit", origin: "SIN", dest: "BER", time: "ETA 04:30 AM" },
    { id: "VV-901", type: "Sea", status: "Loading", origin: "SHA", dest: "LAX", time: "ETD 11:00 PM" },
    { id: "VV-445", type: "Road", status: "Delivered", origin: "BRU", dest: "AMS", time: "Today 10:45 AM" },
  ];

  const getIcon = (type: string) => {
    switch (type) {
      case "Air": return <Plane className="w-4 h-4" />;
      case "Sea": return <Ship className="w-4 h-4" />;
      case "Road": return <Truck className="w-4 h-4" />;
      default: return <Package className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6 animate-in-fade">
      {/* AI Insight Section */}
      <Card className="bg-[#3b5998] text-white border-none shadow-lg overflow-hidden relative">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Sparkles className="w-32 h-32 rotate-12" />
        </div>
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <div className="bg-white/20 p-2 rounded-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div className="space-y-2 flex-1">
              <h3 className="font-bold text-lg">Voyage Insight</h3>
              {loading ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full bg-white/20" />
                  <Skeleton className="h-4 w-3/4 bg-white/20" />
                </div>
              ) : (
                <p className="text-white/90 leading-relaxed font-medium">
                  {insight?.summary}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Shipments</CardTitle>
            <Package className="h-4 w-4 text-[#3b5998]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24</div>
            <p className="text-xs text-muted-foreground">+2 from last 24h</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Arrivals Today</CardTitle>
            <Clock className="h-4 w-4 text-[#a3d133]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">4 expected within 2h</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Alerts</CardTitle>
            <AlertCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">Delayed due to weather</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-none shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            Recent Cargo Operations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {shipments.map((shipment) => (
              <div key={shipment.id} className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-[#3b5998]/5 transition-colors group">
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-full bg-secondary text-[#3b5998] group-hover:bg-[#3b5998] group-hover:text-white transition-colors">
                    {getIcon(shipment.type)}
                  </div>
                  <div>
                    <div className="font-bold text-sm flex items-center gap-2">
                      {shipment.id}
                      <Badge variant={shipment.status === "In Transit" ? "default" : shipment.status === "Delivered" ? "secondary" : "outline"} className="text-[10px] h-4">
                        {shipment.status}
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
                      <MapPin className="w-3 h-3" />
                      {shipment.origin} &rarr; {shipment.dest}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-semibold">{shipment.time}</div>
                  <button className="text-[10px] text-[#3b5998] font-bold hover:underline">TRACKING DETAILS</button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
