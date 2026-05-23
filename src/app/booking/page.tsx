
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
  Plus,
  LogOut,
  Map,
  Package,
  Printer,
  Save,
  Activity,
  Send,
  ArrowDownLeft,
  FileText
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth, useFirestore, useUser, useCollection } from "@/firebase";
import { collection, addDoc, serverTimestamp, query, orderBy } from "firebase/firestore";
import { toast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function BookingPage() {
  const { user } = useUser();
  const db = useFirestore();
  const auth = useAuth();
  const router = useRouter();

  const [customerType, setCustomerType] = React.useState("walk-in");
  const [serviceType, setServiceType] = React.useState("STANDARD");
  const [paymentType, setPaymentType] = React.useState("CASH");
  
  const [senderName, setSenderName] = React.useState("");
  const [senderCnic, setSenderCnic] = React.useState("");
  const [senderPhone, setSenderPhone] = React.useState("");
  const [senderAddress, setSenderAddress] = React.useState("");
  const [originBranch, setOriginBranch] = React.useState("KHI-CANTT");

  const [destination, setDestination] = React.useState("");
  const [receiverName, setReceiverName] = React.useState("");
  const [receiverCnic, setReceiverCnic] = React.useState("");
  const [receiverPhone, setReceiverPhone] = React.useState("");
  const [receiverAddress, setReceiverAddress] = React.useState("");

  const [isSaving, setIsSaving] = React.useState(false);

  const citiesQuery = React.useMemo(() => query(collection(db, "cities"), orderBy("name", "asc")), [db]);
  const { data: cities } = useCollection(citiesQuery);

  const logAction = (actionName: string, detailText?: string) => {
    if (!user) return;
    addDoc(collection(db, "userActivity"), {
      userId: user.uid,
      userName: user.email || user.uid,
      action: detailText ? "ACTION" : "NAVIGATED",
      details: detailText || `Clicked: ${actionName}`,
      device: `${navigator.platform}`,
      timestamp: serverTimestamp(),
    });
  };

  const handleSave = () => {
    if (!user) return;
    if (!senderName || !receiverName || !destination) {
      toast({ title: "Error", description: "Fill required fields", variant: "destructive" });
      return;
    }

    setIsSaving(true);
    const bookingData = {
      senderName,
      senderPhone,
      senderAddress,
      senderCnic,
      receiverName,
      receiverPhone,
      receiverAddress,
      receiverCnic,
      originBranch,
      destination,
      serviceType,
      paymentType,
      customerType,
      status: "NEW BOOKED",
      totalAmount: 0,
      createdAt: serverTimestamp(),
      createdBy: user.uid,
    };

    const bookingsRef = collection(db, "bookings");
    addDoc(bookingsRef, bookingData)
      .then(() => {
        toast({ title: "Success", description: "Booking saved permanently." });
        logAction("Save", `Created Bilty for ${senderName}`);
        setSenderName("");
        setReceiverName("");
        setIsSaving(false);
      })
      .catch(async () => {
        const err = new FirestorePermissionError({ path: bookingsRef.path, operation: 'create', requestResourceData: bookingData });
        errorEmitter.emit('permission-error', err);
        setIsSaving(false);
      });
  };

  const handleSignOut = async () => {
    await signOut(auth);
    router.push("/");
  };

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-[#f0f2f5]">
        <Sidebar variant="sidebar" className="border-none bg-[#3b5998] text-white">
          <SidebarHeader className="p-6 flex flex-col items-center gap-4">
            <div className="relative w-24 h-24 rounded-lg overflow-hidden border-2 border-white/20">
              <Image src="https://picsum.photos/seed/monument/200/200" alt="Logo" fill className="object-cover" />
            </div>
            <span className="font-bold text-xl uppercase">KHICANTT USER</span>
          </SidebarHeader>
          <SidebarContent className="px-2">
            <SidebarGroup>
              <SidebarGroupLabel className="text-[#a3d133] font-bold text-sm mb-1 uppercase tracking-wider">Main</SidebarGroupLabel>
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
                    <SidebarMenuButton isActive className="bg-white text-[#3b5998] rounded-md">
                      <Plus className="w-5 h-5" />
                      <span>New Booking</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton className="text-white hover:bg-white/10">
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
                    <SidebarMenuButton className="text-white hover:bg-white/10">
                      <Inbox className="w-5 h-5" />
                      <span>Manifest</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton className="text-white hover:bg-white/10">
                      <ArrowDownLeft className="w-5 h-5" />
                      <span>De-Manifest</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton className="text-white hover:bg-white/10">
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
                      <Link href="/users" onClick={() => logAction("Users")}>
                        <Users className="w-5 h-5" />
                        <span>User Management</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild className="text-white hover:bg-white/10">
                      <Link href="/city" onClick={() => logAction("Cities")}>
                        <Map className="w-5 h-5" />
                        <span>City Management</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild className="text-white hover:bg-white/10">
                      <Link href="/activity" onClick={() => logAction("Activity")}>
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
                    <SidebarMenuButton className="text-white hover:bg-white/10">
                      <FileText className="w-5 h-5" />
                      <span>Report</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <div className="mt-auto p-4 border-t border-white/10">
            <button onClick={handleSignOut} className="flex w-full items-center gap-3 px-4 py-3 text-sm text-white/70 hover:text-white rounded-lg hover:bg-white/10">
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </Sidebar>
        
        <SidebarInset className="flex-1 overflow-auto">
          <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-white px-6 shadow-sm">
            <SidebarTrigger className="text-[#3b5998]" />
            <h1 className="text-sm font-bold text-[#3b5998] uppercase tracking-widest">Booking Entry</h1>
          </header>
          <main className="p-4 grid grid-cols-1 xl:grid-cols-12 gap-4">
            <div className="xl:col-span-3 space-y-4">
              <Card className="border-none shadow-sm">
                <CardHeader className="bg-[#3b5998] text-white py-2 px-4"><div className="flex items-center gap-2 text-sm font-bold">Customer</div></CardHeader>
                <CardContent className="p-4 space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase text-muted-foreground">Type</Label>
                    <RadioGroup value={customerType} onValueChange={setCustomerType} className="flex gap-4">
                      <div className="flex items-center space-x-2"><RadioGroupItem value="walk-in" id="walk-in" /><Label htmlFor="walk-in" className="text-xs">Walk-in</Label></div>
                      <div className="flex items-center space-x-2"><RadioGroupItem value="corporate" id="corporate" /><Label htmlFor="corporate" className="text-xs">Corporate</Label></div>
                    </RadioGroup>
                  </div>
                  <div className="space-y-3">
                    <Select value={serviceType} onValueChange={setServiceType}><SelectTrigger className="text-xs h-9"><SelectValue placeholder="Service Type" /></SelectTrigger><SelectContent><SelectItem value="URGENT">URGENT</SelectItem><SelectItem value="STANDARD">STANDARD</SelectItem></SelectContent></Select>
                    <Select value={paymentType} onValueChange={setPaymentType}><SelectTrigger className="text-xs h-9"><SelectValue placeholder="Payment" /></SelectTrigger><SelectContent><SelectItem value="CASH">CASH</SelectItem><SelectItem value="TO PAY">TO PAY</SelectItem></SelectContent></Select>
                  </div>
                </CardContent>
              </Card>
            </div>
            <div className="xl:col-span-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="border-none shadow-sm"><CardContent className="p-4 space-y-4">
                <h3 className="text-[#3b5998] font-bold text-sm border-b pb-2">Sender</h3>
                <div className="space-y-3">
                  <Select value={originBranch} onValueChange={setOriginBranch}><SelectTrigger className="text-xs h-9"><SelectValue placeholder="Origin" /></SelectTrigger><SelectContent><SelectItem value="KHI-CANTT">KHI-CANTT</SelectItem>{cities?.map((c: any) => (<SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>))}</SelectContent></Select>
                  <Input value={senderName} onChange={(e) => setSenderName(e.target.value)} placeholder="Sender Name" className="text-xs h-9" />
                  <Input value={senderCnic} onChange={(e) => setSenderCnic(e.target.value)} placeholder="CNIC" className="text-xs h-9" />
                  <Input value={senderPhone} onChange={(e) => setSenderPhone(e.target.value)} placeholder="Phone" className="text-xs h-9" />
                  <Textarea value={senderAddress} onChange={(e) => setSenderAddress(e.target.value)} placeholder="Address" className="text-xs min-h-[60px]" />
                </div>
              </CardContent></Card>
              <Card className="border-none shadow-sm"><CardContent className="p-4 space-y-4">
                <h3 className="text-[#3b5998] font-bold text-sm border-b pb-2">Receiver</h3>
                <div className="space-y-3">
                  <Select value={destination} onValueChange={setDestination}><SelectTrigger className="text-xs h-9"><SelectValue placeholder="Destination" /></SelectTrigger><SelectContent>{cities?.map((c: any) => (<SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>))}</SelectContent></Select>
                  <Input value={receiverName} onChange={(e) => setReceiverName(e.target.value)} placeholder="Receiver Name" className="text-xs h-9" />
                  <Input value={receiverCnic} onChange={(e) => setReceiverCnic(e.target.value)} placeholder="CNIC" className="text-xs h-9" />
                  <Input value={receiverPhone} onChange={(e) => setReceiverPhone(e.target.value)} placeholder="Phone" className="text-xs h-9" />
                  <Textarea value={receiverAddress} onChange={(e) => setReceiverAddress(e.target.value)} placeholder="Address" className="text-xs min-h-[60px]" />
                </div>
              </CardContent></Card>
            </div>
            <div className="xl:col-span-3">
              <Card className="border-none shadow-sm overflow-hidden h-full">
                <CardHeader className="bg-[#0ea5e9] text-white py-2 px-4 flex flex-row items-center gap-2"><Package className="w-4 h-4" /><span className="text-sm font-bold">Actions</span></CardHeader>
                <CardContent className="p-4 space-y-4">
                  <Button onClick={handleSave} disabled={isSaving} className="w-full h-11 bg-[#6366f1] text-white font-bold uppercase">{isSaving ? "Saving..." : <><Save className="w-4 h-4 mr-2" /> Save Permanent</>}</Button>
                  <Button variant="outline" className="w-full h-11 uppercase font-bold"><Printer className="w-4 h-4 mr-2" /> Print Preview</Button>
                </CardContent>
              </Card>
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
