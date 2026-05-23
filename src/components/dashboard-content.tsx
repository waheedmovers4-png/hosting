
"use client";

import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  RefreshCw, 
  Package, 
  Truck, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Users, 
  User,
  RotateCcw,
  Clock,
  MapPin,
  DollarSign,
  MessageSquare
} from "lucide-react";
import { useFirestore, useCollection } from "@/firebase";
import { collection, query, where } from "firebase/firestore";

interface StatusCardProps {
  count: string | number;
  label: string;
  colorClass: string;
  icon: React.ReactNode;
  isLarge?: boolean;
}

function StatusCard({ count, label, colorClass, icon, isLarge = false }: StatusCardProps) {
  return (
    <Card className={`border shadow-sm hover:shadow-md transition-shadow ${isLarge ? 'bg-[#d34817] text-white border-none' : 'bg-white'}`}>
      <CardContent className="p-3 flex items-center gap-3">
        <div className={`p-2 rounded-full ${isLarge ? 'bg-white/20' : colorClass}`}>
          {icon}
        </div>
        <div>
          <div className={`text-xl font-bold ${isLarge ? 'text-white' : 'text-blue-500'}`}>{count}</div>
          <div className={`text-[10px] font-medium uppercase tracking-tight ${isLarge ? 'text-white/90' : 'text-muted-foreground'}`}>{label}</div>
        </div>
      </CardContent>
    </Card>
  );
}

export function DashboardContent() {
  const db = useFirestore();
  
  // Real-time queries for stats
  const { data: bookings } = useCollection(collection(db, "bookings"));
  const { data: cities } = useCollection(collection(db, "cities"));
  const { data: staff } = useCollection(collection(db, "systemUsers"));
  const { data: delivered } = useCollection(query(collection(db, "bookings"), where("status", "==", "Delivered")));

  const statuses = [
    { count: bookings?.filter(b => b.status === "NEW BOOKED").length || 0, label: "New Booked", color: "bg-blue-100 text-blue-500", icon: <RefreshCw className="w-4 h-4" /> },
    { count: 0, label: "Pick up in progress", color: "bg-blue-100 text-blue-500", icon: <RefreshCw className="w-4 h-4" /> },
    { count: 0, label: "Picked up", color: "bg-green-100 text-green-500", icon: <RefreshCw className="w-4 h-4" /> },
    { count: 0, label: "Parcel Received at office", color: "bg-sky-100 text-sky-500", icon: <RefreshCw className="w-4 h-4" /> },
    
    { count: 0, label: "In Transit", color: "bg-teal-100 text-teal-500", icon: <RefreshCw className="w-4 h-4" /> },
    { count: 0, label: "Arrived at Destination", color: "bg-teal-100 text-teal-500", icon: <RefreshCw className="w-4 h-4" /> },
    { count: 0, label: "Out for Delivery", color: "bg-purple-100 text-purple-500", icon: <RefreshCw className="w-4 h-4" /> },
    { count: delivered?.length || 0, label: "Delivered", color: "bg-green-100 text-green-500", icon: <RefreshCw className="w-4 h-4" /> },
    
    { count: 0, label: "Refused By Consignee", color: "bg-red-100 text-red-500", icon: <RefreshCw className="w-4 h-4" /> },
    { count: 0, label: "Consignee Not Responding", color: "bg-rose-100 text-rose-800", icon: <RefreshCw className="w-4 h-4" /> },
    { count: 0, label: "Shipper Advice", color: "bg-amber-100 text-amber-700", icon: <RefreshCw className="w-4 h-4" /> },
    { count: 0, label: "Re-attempt", color: "bg-amber-100 text-amber-700", icon: <RefreshCw className="w-4 h-4" /> },
    
    { count: 0, label: "Return Received At Origin", color: "bg-purple-100 text-purple-700", icon: <RefreshCw className="w-4 h-4" /> },
    { count: 0, label: "Returned to origin city", color: "bg-purple-100 text-purple-700", icon: <RefreshCw className="w-4 h-4" /> },
    { count: 0, label: "Delivery Unsuccessful", color: "bg-purple-100 text-purple-700", icon: <RefreshCw className="w-4 h-4" /> },
    { count: 0, label: "Parcel Return to office", color: "bg-purple-100 text-purple-700", icon: <RefreshCw className="w-4 h-4" /> },
  ];

  const summaryStats = [
    { count: bookings?.length || 0, label: "Total Orders", color: "bg-red-100 text-red-500", icon: <Package className="w-4 h-4" /> },
    { count: cities?.length || 0, label: "Total Cities", color: "bg-green-100 text-green-500", icon: <MapPin className="w-4 h-4" /> },
    { count: staff?.length || 0, label: "Total Staff", color: "bg-orange-100 text-orange-500", icon: <Truck className="w-4 h-4" /> },
    { count: "Rs 0.00", label: "Total COD", color: "bg-orange-50 text-orange-400", icon: <DollarSign className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-4 animate-in-fade">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-700">Dashboard <span className="text-xs font-normal text-muted-foreground ml-1">Live from Firestore...</span></h2>
        </div>
        <Button variant="outline" className="bg-[#3b5998] text-white hover:bg-[#3b5998]/90 h-9 border-none">
          <MessageSquare className="w-4 h-4 mr-2" /> Activity Log
        </Button>
      </div>

      {/* Status Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-4">
        <div className="xl:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statuses.map((s, idx) => (
            <StatusCard key={idx} count={s.count} label={s.label} colorClass={s.color} icon={s.icon} />
          ))}
          <StatusCard count={0} label="Delayed Orders" colorClass="" icon={<RefreshCw className="w-4 h-4" />} isLarge />
        </div>
        
        <div className="flex flex-col gap-4">
          {summaryStats.map((s, idx) => (
            <StatusCard key={idx} count={s.count} label={s.label} colorClass={s.color} icon={s.icon} />
          ))}
        </div>
      </div>
    </div>
  );
}
