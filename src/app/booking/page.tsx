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
  Plus,
  LogOut,
  Package,
  Truck,
  MapPin,
  Maximize2,
  PlusCircle,
  ClipboardList,
  Users,
  Activity,
  FileText,
  Send,
  Download
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useAuth, useFirestore, useUser, useCollection, useDoc } from "@/firebase";
import { collection, addDoc, serverTimestamp, query, limit, doc } from "firebase/firestore";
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

  // Fetch current user profile to check role
  const userProfileRef = React.useMemo(() => (user ? doc(db, "systemUsers", user.uid) : null), [db, user]);
  const { data: userProfile } = useDoc(userProfileRef);
  const isAdmin = userProfile?.role === "ADMIN";

  const userName = React.useMemo(() => {
    if (userProfile?.name) return userProfile.name.toUpperCase();
    if (!user?.email) return "USER";
    return user.email.split('@')[0].toUpperCase();
  }, [user, userProfile]);

  // Form State
  const [customerType, setCustomerType] = React.useState("walk-in");
  const [serviceType, setServiceType] = React.useState("STANDARD");
  const [paymentMethod, setPaymentMethod] = React.useState("CASH");
  const [bookingStatus, setBookingStatus] = React.useState("received at branch");

  const [origin, setOrigin] = React.useState("Karachi");
  const [originBranch, setOriginBranch] = React.useState("Khi Cantt");
  const [senderName, setSenderName] = React.useState("");
  const [senderCnic, setSenderCnic] = React.useState("");
  const [senderPhone, setSenderPhone] = React.useState("");
  const [senderEmail, setSenderEmail] = React.useState("");
  const [senderAddress, setSenderAddress] = React.useState("");

  const [destination, setDestination] = React.useState("");
  const [receiverBranch, setReceiverBranch] = React.useState("General");
  const [receiverName, setReceiverName] = React.useState("");
  const [receiverPhone, setReceiverPhone] = React.useState("");
  const [receiverCnic, setReceiverCnic] = React.useState("");
  const [receiverEmail, setReceiverEmail] = React.useState("");
  const [receiverAddress, setReceiverAddress] = React.useState("");

  const [additionalCharges, setAdditionalCharges] = React.useState("0.00");
  const [pickupCharges, setPickupCharges] = React.useState("50.00");
  const [builtyExpense, setBuiltyExpense] = React.useState("100.00");

  const [productType, setProductType] = React.useState("General");
  const [itemDetail, setItemDetail] = React.useState("");
  const [specialInstruction, setSpecialInstruction] = React.useState("");
  const [itemValue, setItemValue] = React.useState("");
  const [length, setLength] = React.useState("0");
  const [width, setWidth] = React.useState("0");
  const [height, setHeight] = React.useState("0");
  const [weight, setWeight] = React.useState("0");
  const [pieces, setPieces] = React.useState("0");

  const [discount, setDiscount] = React.useState("0");
  const [saleTax, setSaleTax] = React.useState("0");

  const [isSaving, setIsSaving] = React.useState(false);

  const citiesQuery = React.useMemo(() => query(collection(db, "cities"), limit(100)), [db]);
  const { data: cities } = useCollection(citiesQuery);

  const logAction = React.useCallback((actionName: string, detailText?: string) => {
    if (!user || !db) return;
    addDoc(collection(db, "userActivity"), {
      userId: user.uid,
      userName: user.email || user.uid,
      action: detailText ? "ACTION" : "NAVIGATED",
      details: detailText || `Clicked: ${actionName}`,
      timestamp: serverTimestamp(),
    }).catch(() => {});
  }, [user, db]);

  const handleSave = (isPrint = false) => {
    if (!user || !db) {
      toast({ title: "Auth Error", description: "You must be logged in to save.", variant: "destructive" });
      return;
    }
    if (!senderName || !receiverName || !destination) {
      toast({ title: "Validation Required", description: "Please fill Name and Destination.", variant: "destructive" });
      return;
    }

    setIsSaving(true);
    const bookingData = {
      customerType,
      serviceType,
      paymentMethod,
      bookingStatus,
      origin,
      originBranch,
      senderName,
      senderPhone,
      senderEmail,
      senderAddress,
      senderCnic,
      destination,
      receiverBranch,
      receiverName,
      receiverPhone,
      receiverAddress,
      receiverCnic,
      receiverEmail,
      additionalCharges,
      pickupCharges,
      builtyExpense,
      productType,
      itemDetail,
      specialInstruction,
      itemValue,
      dimensions: { length, width, height },
      weight,
      pieces,
      discount,
      saleTax,
      totalAmount: 0, 
      status: "NEW BOOKED",
      createdAt: serverTimestamp(),
      createdBy: user.uid,
    };

    const bookingsRef = collection(db, "bookings");
    addDoc(bookingsRef, bookingData)
      .then(() => {
        toast({ title: "Success", description: isPrint ? "Booking saved and ready to print." : "Booking saved successfully." });
        logAction("Save Booking", `Created Booking for ${senderName}`);
        if (!isPrint) {
          router.push("/dashboard");
        }
        setIsSaving(false);
      })
      .catch(async (error) => {
        const err = new FirestorePermissionError({ 
          path: bookingsRef.path, 
          operation: 'create', 
          requestResourceData: bookingData 
        });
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
      <div className="flex h-screen w-full bg-[#f4f7f6]">
        <Sidebar variant="sidebar" className="border-none bg-[#3b5998] text-white">
          <SidebarHeader className="p-6 flex flex-col items-center gap-4">
            <div className="relative w-24 h-24 rounded-lg overflow-hidden border-2 border-white/20">
              <Image src="https://picsum.photos/seed/monument/200/200" alt="Logo" fill className="object-cover" />
            </div>
            <span className="font-bold text-lg tracking-wide uppercase text-white text-center break-all">{userName}</span>
          </SidebarHeader>
          <SidebarContent className="px-2">
            <SidebarGroup>
              <SidebarGroupLabel className="text-[#a3d133] font-bold text-sm mb-1 uppercase">Main</SidebarGroupLabel>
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
                    <SidebarMenuButton isActive className="bg-white text-[#3b5998] rounded-md shadow-sm">
                      <Plus className="w-5 h-5" />
                      <span>New Booking</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel className="text-[#a3d133] font-bold text-sm mb-1 uppercase">Operations</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton className="text-white hover:bg-white/10">
                      <Package className="w-5 h-5" />
                      <span>View All Bookings</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton className="text-white hover:bg-white/10">
                      <FileText className="w-5 h-5" />
                      <span>Assignment</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton className="text-white hover:bg-white/10">
                      <Send className="w-5 h-5" />
                      <span>Manifest</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton className="text-white hover:bg-white/10">
                      <Download className="w-5 h-5" />
                      <span>De-Manifest</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton className="text-white hover:bg-white/10">
                      <Truck className="w-5 h-5" />
                      <span>Dispatch</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            {isAdmin && (
              <SidebarGroup>
                <SidebarGroupLabel className="text-[#a3d133] font-bold text-sm mb-1 uppercase">Management</SidebarGroupLabel>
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
                          <MapPin className="w-5 h-5" />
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
            )}

            <SidebarGroup>
              <SidebarGroupLabel className="text-[#a3d133] font-bold text-sm mb-1 uppercase">Reports</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton className="text-white hover:bg-white/10">
                      <ClipboardList className="w-5 h-5" />
                      <span>Financial Reports</span>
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
          <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-white px-6 shadow-sm">
            <SidebarTrigger className="text-[#3b5998]" />
            <h1 className="text-xs font-bold text-[#3b5998] uppercase tracking-widest">New Booking Entry</h1>
          </header>

          <main className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-3 space-y-4">
              <Card className="border-none shadow-sm overflow-hidden rounded-md">
                <CardHeader className="bg-[#4a6170] text-white py-2 px-4 flex flex-row items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                    <Truck className="w-4 h-4" /> Customer
                  </div>
                  <Button variant="ghost" size="icon" className="h-6 w-6 text-white hover:bg-white/10"><Maximize2 className="w-3 h-3" /></Button>
                </CardHeader>
                <CardContent className="p-4 space-y-4">
                  <div className="space-y-1">
                    <Label className="text-[10px] text-muted-foreground uppercase font-bold">Customer Type</Label>
                    <RadioGroup value={customerType} onValueChange={setCustomerType} className="flex gap-4">
                      <div className="flex items-center space-x-2"><RadioGroupItem value="walk-in" id="walk-in" /><Label htmlFor="walk-in" className="text-xs">Walk-in</Label></div>
                      <div className="flex items-center space-x-2"><RadioGroupItem value="corporate" id="corporate" /><Label htmlFor="corporate" className="text-xs">Corporate</Label></div>
                    </RadioGroup>
                  </div>
                  <div className="space-y-3 pt-2">
                    <Select><SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Select Customer" /></SelectTrigger><SelectContent><SelectItem value="none">None</SelectItem></SelectContent></Select>
                    <Select value={serviceType} onValueChange={setServiceType}><SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Select Service Type" /></SelectTrigger><SelectContent><SelectItem value="STANDARD">STANDARD</SelectItem><SelectItem value="URGENT">URGENT</SelectItem></SelectContent></Select>
                    <Select value={paymentMethod} onValueChange={setPaymentMethod}><SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Cash" /></SelectTrigger><SelectContent><SelectItem value="CASH">Cash</SelectItem><SelectItem value="TO PAY">To Pay</SelectItem></SelectContent></Select>
                    <Select value={bookingStatus} onValueChange={setBookingStatus}><SelectTrigger className="h-9 text-xs"><SelectValue placeholder="received at branch" /></SelectTrigger><SelectContent><SelectItem value="received at branch">received at branch</SelectItem></SelectContent></Select>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-sm overflow-hidden rounded-md">
                <CardHeader className="bg-[#6b8e6b] text-white py-2 px-4">
                  <div className="text-xs font-bold uppercase tracking-wider">$ Charges</div>
                </CardHeader>
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <Label className="text-[10px] font-bold text-muted-foreground uppercase flex-1 leading-tight">Additional Charges</Label>
                    <Input value={additionalCharges} onChange={(e) => setAdditionalCharges(e.target.value)} className="w-24 h-8 text-right text-xs" />
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <Label className="text-[10px] font-bold text-muted-foreground uppercase flex-1 leading-tight">PICKUP CHARGES</Label>
                    <Input value={pickupCharges} onChange={(e) => setPickupCharges(e.target.value)} className="w-24 h-8 text-right text-xs" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-sm overflow-hidden rounded-md">
                <CardHeader className="bg-[#5a7a5a] text-white py-2 px-4">
                  <div className="text-xs font-bold uppercase tracking-wider">$ Expenses</div>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-4">
                    <Label className="text-[10px] font-bold text-muted-foreground uppercase flex-1 leading-tight">Builty Expense</Label>
                    <Input value={builtyExpense} onChange={(e) => setBuiltyExpense(e.target.value)} className="w-24 h-8 text-right text-xs" />
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <Card className="border-none shadow-sm rounded-md bg-white">
                <CardContent className="p-6 space-y-6">
                  <div className="space-y-4">
                    <h3 className="text-[#3b5998] font-bold text-xs uppercase tracking-widest border-b pb-2">Sender Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <Label className="text-[10px] font-bold uppercase text-muted-foreground">Origin</Label>
                        <Select value={origin} onValueChange={setOrigin}>
                          <SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Karachi" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Karachi">Karachi</SelectItem>
                            {cities?.map((c: any) => (<SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px] font-bold uppercase text-muted-foreground">Branch</Label>
                        <Select value={originBranch} onValueChange={setOriginBranch}>
                          <SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Khi Cantt" /></SelectTrigger>
                          <SelectContent><SelectItem value="Khi Cantt">Khi Cantt</SelectItem></SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1"><Label className="text-[10px] font-bold uppercase text-muted-foreground">CNIC *</Label><Input value={senderCnic} onChange={(e) => setSenderCnic(e.target.value)} placeholder="CNIC" className="h-9 text-xs" /></div>
                      <div className="space-y-1"><Label className="text-[10px] font-bold uppercase text-muted-foreground">Name</Label><Input value={senderName} onChange={(e) => setSenderName(e.target.value)} placeholder="Name" className="h-9 text-xs" /></div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1"><Label className="text-[10px] font-bold uppercase text-muted-foreground">Phone</Label><Input value={senderPhone} onChange={(e) => setSenderPhone(e.target.value)} placeholder="Phone" className="h-9 text-xs" /></div>
                      <div className="space-y-1"><Label className="text-[10px] font-bold uppercase text-muted-foreground">Email</Label><Input value={senderEmail} onChange={(e) => setSenderEmail(e.target.value)} placeholder="Email" className="h-9 text-xs" /></div>
                    </div>
                    <div className="space-y-1"><Label className="text-[10px] font-bold uppercase text-muted-foreground">Address</Label><Input value={senderAddress} onChange={(e) => setSenderAddress(e.target.value)} placeholder="Address" className="h-9 text-xs" /></div>
                  </div>

                  <div className="space-y-4 pt-4 border-t">
                    <h3 className="text-[#3b5998] font-bold text-xs uppercase tracking-widest border-b pb-2">Receiver Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <Label className="text-[10px] font-bold uppercase text-muted-foreground">Destination</Label>
                        <Select value={destination} onValueChange={setDestination}>
                          <SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Select Destination" /></SelectTrigger>
                          <SelectContent>
                            {cities?.map((c: any) => (<SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px] font-bold uppercase text-muted-foreground">Branch</Label>
                        <Select value={receiverBranch} onValueChange={setReceiverBranch}>
                          <SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Select Branch" /></SelectTrigger>
                          <SelectContent><SelectItem value="General">General</SelectItem></SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1"><Label className="text-[10px] font-bold uppercase text-muted-foreground">Name</Label><Input value={receiverName} onChange={(e) => setReceiverName(e.target.value)} placeholder="Name" className="h-9 text-xs" /></div>
                      <div className="space-y-1"><Label className="text-[10px] font-bold uppercase text-muted-foreground">Phone</Label><Input value={receiverPhone} onChange={(e) => setReceiverPhone(e.target.value)} placeholder="Phone" className="h-9 text-xs" /></div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1"><Label className="text-[10px] font-bold uppercase text-muted-foreground">CNIC</Label><Input value={receiverCnic} onChange={(e) => setReceiverCnic(e.target.value)} placeholder="CNIC" className="h-9 text-xs" /></div>
                      <div className="space-y-1"><Label className="text-[10px] font-bold uppercase text-muted-foreground">Email</Label><Input value={receiverEmail} onChange={(e) => setReceiverEmail(e.target.value)} placeholder="Email" className="h-9 text-xs" /></div>
                    </div>
                    <div className="space-y-1"><Label className="text-[10px] font-bold uppercase text-muted-foreground">Address</Label><Input value={receiverAddress} onChange={(e) => setReceiverAddress(e.target.value)} placeholder="Address" className="h-9 text-xs" /></div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-3 space-y-4">
              <Card className="border-none shadow-sm overflow-hidden rounded-md flex flex-col h-full">
                <CardHeader className="bg-[#4a90e2] text-white py-2 px-4 flex flex-row items-center gap-2">
                  <ClipboardList className="w-4 h-4" />
                  <div className="text-xs font-bold uppercase tracking-wider">Item Details</div>
                </CardHeader>
                <CardContent className="p-4 space-y-3 flex-1">
                  <Select value={productType} onValueChange={setProductType}><SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Product Type" /></SelectTrigger><SelectContent><SelectItem value="General">General Parcel</SelectItem></SelectContent></Select>
                  <Input value={itemDetail} onChange={(e) => setItemDetail(e.target.value)} placeholder="Item Detail" className="h-9 text-xs" />
                  <Input value={specialInstruction} onChange={(e) => setSpecialInstruction(e.target.value)} placeholder="Special Instruction" className="h-9 text-xs" />
                  <div className="space-y-1 pt-1">
                    <Label className="text-[9px] uppercase font-bold text-muted-foreground">Item Value</Label>
                    <Input value={itemValue} onChange={(e) => setItemValue(e.target.value)} placeholder="Value" className="h-9 text-xs" />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1"><Label className="text-[9px] uppercase font-bold text-muted-foreground">Length</Label><Input value={length} onChange={(e) => setLength(e.target.value)} className="h-8 text-xs" /></div>
                    <div className="space-y-1"><Label className="text-[9px] uppercase font-bold text-muted-foreground">Width</Label><Input value={width} onChange={(e) => setWidth(e.target.value)} className="h-8 text-xs" /></div>
                    <div className="space-y-1"><Label className="text-[9px] uppercase font-bold text-muted-foreground">Height</Label><Input value={height} onChange={(e) => setHeight(e.target.value)} className="h-8 text-xs" /></div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1"><Label className="text-[9px] uppercase font-bold text-muted-foreground">Weight</Label><Input value={weight} onChange={(e) => setWeight(e.target.value)} className="h-8 text-xs" /></div>
                    <div className="space-y-1"><Label className="text-[9px] uppercase font-bold text-muted-foreground">Pieces</Label><Input value={pieces} onChange={(e) => setPieces(e.target.value)} className="h-8 text-xs" /></div>
                  </div>

                  <div className="pt-2">
                    <div className="flex justify-between items-center text-[10px] font-bold uppercase text-muted-foreground border-b pb-1">
                      <span>Delivery Charges</span>
                      <span className="text-blue-600">0</span>
                    </div>
                    <Button className="w-full mt-3 h-8 bg-[#48bb78] hover:bg-[#38a169] text-white text-[10px] font-bold uppercase tracking-widest"><PlusCircle className="w-3 h-3 mr-1" /> Add Item</Button>
                  </div>

                  <div className="mt-4 overflow-hidden rounded border text-[10px] uppercase font-bold">
                    <div className="bg-[#1a202c] text-white p-2 grid grid-cols-2"><span>Item</span><span className="text-right">Amount</span></div>
                    <div className="bg-[#2d3748] text-white p-2 grid grid-cols-2 border-t border-[#4a5568]"><span>Delivery</span><span className="text-right">0</span></div>
                    <div className="bg-white p-2 grid grid-cols-2 border-t text-gray-700"><span>Discount</span><Input value={discount} onChange={(e) => setDiscount(e.target.value)} className="h-5 text-right p-1 text-[10px]" /></div>
                    <div className="bg-white p-2 grid grid-cols-2 border-t text-gray-700"><span>Sale Tax</span><Input value={saleTax} onChange={(e) => setSaleTax(e.target.value)} className="h-5 text-right p-1 text-[10px]" /></div>
                    <div className="bg-[#1a202c] text-white p-2 grid grid-cols-2 border-t font-bold text-xs uppercase"><span>Total</span><span className="text-right">0</span></div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button onClick={() => handleSave(false)} disabled={isSaving} className="flex-1 h-9 bg-[#667eea] hover:bg-[#5a67d8] text-white font-bold text-[10px] uppercase tracking-widest">
                      {isSaving ? "..." : "Save"}
                    </Button>
                    <Button onClick={() => handleSave(true)} disabled={isSaving} className="flex-1 h-9 bg-[#38b2ac] hover:bg-[#319795] text-white font-bold text-[10px] uppercase tracking-widest">
                      Print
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
