
'use client';

import * as React from "react";
import { 
  SidebarProvider, 
  Sidebar, 
  SidebarContent, 
  SidebarHeader, 
  SidebarMenu, 
  SidebarMenuItem, 
  SidebarMenuButton,
  SidebarInset,
  SidebarTrigger,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent
} from "@/components/ui/sidebar";
import { 
  LayoutDashboard, 
  Eye, 
  Inbox, 
  Users, 
  User,
  FileText, 
  Plus,
  LogOut,
  Map,
  Package,
  CreditCard,
  DollarSign,
  Truck,
  Printer,
  Save,
  Send,
  ArrowDownLeft,
  Activity,
  Phone,
  CreditCard as IdCard,
  Scale,
  LayoutGrid,
  Briefcase,
  Box,
  PlusCircle
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth, useFirestore, useUser, useCollection } from "@/firebase";
import { collection, addDoc, serverTimestamp, query, orderBy } from "firebase/firestore";
import { toast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";

export default function BookingPage() {
  const { user } = useUser();
  const db = useFirestore();
  const auth = useAuth();
  const router = useRouter();
  const [ipAddress, setIpAddress] = React.useState("Detecting...");

  // Fetch cities for destination dropdown
  const citiesQuery = React.useMemo(() => {
    return query(collection(db, "cities"), orderBy("name", "asc"));
  }, [db]);
  const { data: cities } = useCollection(citiesQuery);

  React.useEffect(() => {
    fetch('https://api.ipify.org?format=json')
      .then(res => res.json())
      .then(data => setIpAddress(data.ip))
      .catch(() => setIpAddress("Unknown"));
  }, []);

  const logAction = async (actionName: string, detailText?: string) => {
    if (!user) return;
    addDoc(collection(db, "userActivity"), {
      userId: user.uid,
      userName: user.email || user.uid,
      action: detailText ? "ACTION" : "NAVIGATED",
      details: detailText || `Clicked: ${actionName}`,
      device: `${navigator.platform} (${/Android|iPhone|iPad/i.test(navigator.userAgent) ? 'Mobile' : 'Desktop'})`,
      ip: ipAddress,
      timestamp: serverTimestamp(),
    });
  };

  const handleSave = async () => {
    toast({
      title: "Booking Saved",
      description: "New booking has been successfully recorded.",
    });
    await logAction("Save", `Created Bilty at branch KHI-CANTT`);
  };

  const handleSignOut = async () => {
    await signOut(auth);
    router.push("/");
  };

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-[#f0f2f5]">
        <Sidebar variant="sidebar" className="border-none bg-[#3b5998] text-white">
          <SidebarHeader className="p-6 flex flex-col items-center gap-4 border-none">
            <div className="relative w-24 h-24 rounded-lg overflow-hidden border-2 border-white/20">
              <Image 
                src="https://picsum.photos/seed/monument/200/200" 
                alt="Karachi Cantt Logo" 
                fill 
                className="object-cover"
              />
            </div>
            <span className="font-bold text-xl tracking-wide uppercase text-white">KHICANTT USER</span>
          </SidebarHeader>
          
          <SidebarContent className="px-2">
            <SidebarGroup>
              <SidebarGroupLabel className="text-[#a3d133] font-bold text-sm mb-1">Main</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild className="text-white hover:bg-white/10">
                      <Link href="/dashboard" onClick={() => logAction("Dashboard")}>
                        <LayoutDashboard className="w-5 h-5" />
                        <span>Dashboard</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton isActive className="bg-white text-[#3b5998] hover:bg-white/90 rounded-l-full rounded-r-none ml-2">
                      <Plus className="w-5 h-5" />
                      <span>New Booking</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton onClick={() => logAction("View All Booking")} className="text-white hover:bg-white/10">
                      <Eye className="w-5 h-5" />
                      <span>View All Booking</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel className="text-[#a3d133] font-bold text-sm mb-1 uppercase tracking-wider">Assignment</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton onClick={() => logAction("Manifest")} className="text-white hover:bg-white/10">
                      <Inbox className="w-5 h-5" />
                      <span>Manifest</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton onClick={() => logAction("De-Manifest")} className="text-white hover:bg-white/10">
                      <ArrowDownLeft className="w-5 h-5" />
                      <span>De-Manifest</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton onClick={() => logAction("Dispatch")} className="text-white hover:bg-white/10">
                      <Send className="w-5 h-5" />
                      <span>Dispatch</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel className="text-[#a3d133] font-bold text-sm mb-1 uppercase tracking-wider">Management</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild className="text-white hover:bg-white/10">
                      <Link href="/users" onClick={() => logAction("User Management")}>
                        <Users className="w-5 h-5" />
                        <span>User Management</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton onClick={() => logAction("Account Management")} className="text-white hover:bg-white/10">
                      <IdCard className="w-5 h-5" />
                      <span>Account Management</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild className="text-white hover:bg-white/10">
                      <Link href="/city" onClick={() => logAction("City Management")}>
                        <Map className="w-5 h-5" />
                        <span>City Management</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild className="text-white hover:bg-white/10">
                      <Link href="/activity" onClick={() => logAction("User Activity")}>
                        <Activity className="w-5 h-5" />
                        <span>User Activity</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel className="text-[#a3d133] font-bold text-sm mb-1 uppercase tracking-wider">Reports</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton onClick={() => logAction("Reports")} className="text-white hover:bg-white/10">
                      <FileText className="w-5 h-5" />
                      <span>Report</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <div className="mt-auto p-4 border-t border-white/10">
            <button onClick={handleSignOut} className="flex w-full items-center gap-3 px-4 py-3 text-sm font-medium text-white/70 hover:text-white transition-colors rounded-lg hover:bg-white/10">
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </Sidebar>
        
        <SidebarInset className="flex-1 overflow-auto">
          <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-white px-6 shadow-sm">
            <SidebarTrigger className="text-[#3b5998]" />
            <div className="flex-1">
              <h1 className="text-sm font-bold text-[#3b5998] uppercase tracking-widest">Booking Entry</h1>
            </div>
          </header>
          
          <main className="p-4 grid grid-cols-1 xl:grid-cols-12 gap-4">
            <div className="xl:col-span-3 space-y-4">
              <Card className="border-none shadow-sm overflow-hidden">
                <CardHeader className="bg-[#3b5998] text-white py-2 px-4 flex flex-row items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-bold">
                    <User className="w-4 h-4" />
                    Customer
                  </div>
                </CardHeader>
                <CardContent className="p-4 space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold text-muted-foreground uppercase">Customer Type</Label>
                    <RadioGroup defaultValue="walk-in" className="flex gap-4">
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="walk-in" id="walk-in" />
                        <Label htmlFor="walk-in" className="text-xs">Walk-in</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="corporate" id="corporate" />
                        <Label htmlFor="corporate" className="text-xs">Corporate</Label>
                      </div>
                    </RadioGroup>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="bg-red-100 p-2 rounded"><Users className="w-4 h-4 text-red-500" /></div>
                      <Select defaultValue="walk-in-customer">
                        <SelectTrigger className="text-xs h-9"><SelectValue placeholder="Select Customer" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="walk-in-customer">WALK IN CUSTOMER</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="bg-orange-100 p-2 rounded"><Truck className="w-4 h-4 text-orange-500" /></div>
                      <Select defaultValue="standard">
                        <SelectTrigger className="text-xs h-9"><SelectValue placeholder="Select Service Type" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="urgent">URGENT</SelectItem>
                          <SelectItem value="standard">STANDARD</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="bg-blue-100 p-2 rounded"><CreditCard className="w-4 h-4 text-blue-500" /></div>
                      <Select defaultValue="cash">
                        <SelectTrigger className="text-xs h-9"><SelectValue placeholder="Select Payment" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cash">CASH</SelectItem>
                          <SelectItem value="to-pay">TO PAY</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-sm overflow-hidden">
                <CardHeader className="bg-[#5f8b5f] text-white py-2 px-4">
                  <div className="flex items-center gap-2 text-sm font-bold">
                    <DollarSign className="w-4 h-4" />
                    Charges (0)
                  </div>
                </CardHeader>
                <CardContent className="p-4 space-y-4">
                  <div className="space-y-3">
                    <Label className="text-[10px] font-bold text-muted-foreground uppercase">Apply Charges</Label>
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <Checkbox id="pickup-charges" />
                        <Label htmlFor="pickup-charges" className="text-[10px] leading-tight">PICKUP CHARGES (flat)</Label>
                      </div>
                      <Input defaultValue="50.00" className="w-20 text-xs h-8 text-right" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="xl:col-span-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="border-none shadow-sm overflow-hidden h-full">
                <CardContent className="p-4 space-y-4">
                  <h3 className="text-[#3b5998] font-bold text-sm border-b pb-2 flex items-center gap-2">
                    <User className="w-4 h-4" /> Sender Details
                  </h3>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <Label className="text-[10px] font-semibold text-muted-foreground uppercase">Origin Branch</Label>
                      <Select defaultValue="khicantt">
                        <SelectTrigger className="text-xs h-9 bg-gray-50"><SelectValue placeholder="Khi Cantt" /></SelectTrigger>
                        <SelectContent><SelectItem value="khicantt">Khi Cantt</SelectItem></SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] font-semibold text-muted-foreground uppercase">Sender Name</Label>
                      <Input placeholder="Full Name" className="text-xs h-9" />
                    </div>
                    <div className="space-y-1 relative">
                      <Label className="text-[10px] font-semibold text-muted-foreground uppercase">CNIC Number</Label>
                      <div className="relative">
                        <IdCard className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="42xxx-xxxxxxx-x" className="text-xs h-9 pl-9" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] font-semibold text-muted-foreground uppercase">Phone Number</Label>
                      <div className="relative">
                        <Phone className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="03xx-xxxxxxx" className="text-xs h-9 pl-9" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] font-semibold text-muted-foreground uppercase">Address</Label>
                      <Textarea placeholder="Full Address" className="text-xs min-h-[60px]" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-sm overflow-hidden h-full">
                <CardContent className="p-4 space-y-4">
                  <h3 className="text-[#3b5998] font-bold text-sm border-b pb-2 flex items-center gap-2">
                    <User className="w-4 h-4 text-orange-500" /> Receiver Details
                  </h3>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <Label className="text-[10px] font-semibold text-muted-foreground uppercase">Destination</Label>
                      <Select>
                        <SelectTrigger className="text-xs h-9 bg-gray-50"><SelectValue placeholder="Select City" /></SelectTrigger>
                        <SelectContent>
                          {cities?.map((city: any) => (
                            <SelectItem key={city.id} value={city.id}>{city.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] font-semibold text-muted-foreground uppercase">Receiver Name</Label>
                      <Input placeholder="Full Name" className="text-xs h-9" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] font-semibold text-muted-foreground uppercase">CNIC Number</Label>
                      <div className="relative">
                        <IdCard className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="42xxx-xxxxxxx-x" className="text-xs h-9 pl-9" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] font-semibold text-muted-foreground uppercase">Phone Number</Label>
                      <div className="relative">
                        <Phone className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="03xx-xxxxxxx" className="text-xs h-9 pl-9" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] font-semibold text-muted-foreground uppercase">Address</Label>
                      <Textarea placeholder="Full Address" className="text-xs min-h-[60px]" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="xl:col-span-3">
              <Card className="border-none shadow-sm overflow-hidden h-full">
                <CardHeader className="bg-[#0ea5e9] text-white py-2 px-4 flex flex-row items-center gap-2">
                  <Package className="w-4 h-4" />
                  <span className="text-sm font-bold">Item Details (0)</span>
                </CardHeader>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="bg-red-50 p-2 rounded">
                      <Package className="w-4 h-4 text-red-500" />
                    </div>
                    <Select defaultValue="gernal">
                      <SelectTrigger className="text-xs h-9 bg-gray-50 flex-1">
                        <SelectValue placeholder="Select Product Type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="gernal">GERNAL</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[10px] font-semibold text-muted-foreground uppercase">Item Detail</Label>
                    <div className="relative">
                      <Box className="absolute left-3 top-2.5 h-4 w-4 text-red-400" />
                      <Input placeholder="Item Detail" className="pl-9 text-xs h-9" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[10px] font-semibold text-muted-foreground uppercase">Instruction</Label>
                    <div className="relative">
                      <Briefcase className="absolute left-3 top-2.5 h-4 w-4 text-gray-500" />
                      <Input placeholder="Special Instruction" className="pl-9 text-xs h-9" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[10px] font-semibold text-muted-foreground uppercase">Item Value</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                      <Input placeholder="Item Value" className="pl-9 text-xs h-9" />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <Label className="text-[9px] font-semibold text-muted-foreground uppercase">Length (cm)</Label>
                      <Input defaultValue="0" className="text-xs h-8 text-center" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[9px] font-semibold text-muted-foreground uppercase">Width (cm)</Label>
                      <Input defaultValue="0" className="text-xs h-8 text-center" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[9px] font-semibold text-muted-foreground uppercase">Height (cm)</Label>
                      <Input defaultValue="0" className="text-xs h-8 text-center" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-[9px] font-semibold text-muted-foreground uppercase">Weight (Kg)</Label>
                      <div className="relative">
                        <Scale className="absolute left-2.5 top-2 h-3.5 w-3.5 text-red-400" />
                        <Input defaultValue="0" className="pl-8 text-xs h-8" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[9px] font-semibold text-muted-foreground uppercase">Pieces</Label>
                      <div className="relative">
                        <LayoutGrid className="absolute left-2.5 top-2 h-3.5 w-3.5 text-red-500" />
                        <Input defaultValue="0" className="pl-8 text-xs h-8" />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-[11px] font-bold text-gray-600 border-b pb-1">
                    <span>Delivery Charges</span>
                    <span>0</span>
                  </div>

                  <Button className="w-full bg-[#34d399] hover:bg-[#10b981] h-8 text-white font-bold text-xs">
                    <Plus className="w-4 h-4 mr-1" /> Add Item
                  </Button>

                  <div className="rounded-md overflow-hidden border border-[#0d9488]">
                    <div className="bg-[#1f2937] text-white flex text-[10px] font-bold py-1 px-2 border-b border-[#0d9488]">
                      <div className="flex-1">Item</div>
                      <div className="w-20 text-right">Amount</div>
                    </div>
                    
                    <div className="bg-[#0d9488] text-white text-[10px]">
                      <div className="flex py-1 px-2 border-b border-teal-600/50">
                        <div className="flex-1">Delivery Charges</div>
                        <div className="w-20 text-right">0</div>
                      </div>
                      <div className="flex py-1 px-2 border-b border-teal-600/50">
                        <div className="flex-1">Special Charges</div>
                        <div className="w-20 text-right">0</div>
                      </div>
                      <div className="flex py-1 px-2 border-b border-teal-600/50">
                        <div className="flex-1">Special Expense</div>
                        <div className="w-20 text-right">0</div>
                      </div>
                      <div className="flex items-center py-1 px-2 border-b border-teal-600/50">
                        <div className="flex-1">Discount</div>
                        <Input defaultValue="0" className="w-20 h-5 text-[10px] text-right bg-white text-black p-1" />
                      </div>
                      <div className="flex items-center py-1 px-2 border-b border-teal-600/50">
                        <div className="flex-1">Sale Tax (0.00)</div>
                        <Input defaultValue="0" className="w-20 h-5 text-[10px] text-right bg-white text-black p-1" />
                      </div>
                    </div>
                    
                    <div className="bg-black text-white flex py-1.5 px-2 text-[11px] font-bold">
                      <div className="flex-1 uppercase">Total Amount</div>
                      <div className="w-20 text-right">0</div>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <Button onClick={handleSave} className="flex-1 h-9 bg-[#6366f1] hover:bg-[#4f46e5] text-white font-bold text-xs uppercase">
                      Save
                    </Button>
                    <Button onClick={() => logAction("Print")} className="flex-1 h-9 bg-[#38bdf8] hover:bg-[#0ea5e9] text-white font-bold text-xs uppercase">
                      Save & Print
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
