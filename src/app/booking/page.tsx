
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
  CheckCircle, 
  Users, 
  FileText, 
  Plus,
  LogOut,
  Bell,
  Map,
  User,
  Package,
  CreditCard,
  DollarSign,
  Truck,
  Printer,
  Save,
  Send,
  ArrowDownLeft,
  Activity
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
import { Table, TableBody, TableCell, TableHeader, TableRow, TableHead } from "@/components/ui/table";
import { useAuth, useFirestore, useUser } from "@/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { toast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";

export default function BookingPage() {
  const { user } = useUser();
  const db = useFirestore();
  const auth = useAuth();
  const router = useRouter();

  const logActivity = async (action: string, details: string) => {
    if (!user) return;
    try {
      await addDoc(collection(db, "userActivity"), {
        userId: user.uid,
        userName: user.email || user.uid,
        action,
        details,
        timestamp: serverTimestamp(),
      });
    } catch (e) {
      console.error("Error logging activity", e);
    }
  };

  const handleSave = async () => {
    // Simulate saving booking
    toast({
      title: "Booking Saved",
      description: "New booking has been successfully recorded.",
    });
    await logActivity("Created Bilty", `Created a new booking/bilty at branch KHI-CANTT`);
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
                data-ai-hint="monument landmark"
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
                    <Link href="/dashboard" className="w-full">
                      <SidebarMenuButton className="text-white hover:bg-white/10">
                        <LayoutDashboard className="w-5 h-5" />
                        <span>Dashboard</span>
                      </SidebarMenuButton>
                    </Link>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton isActive className="bg-white text-[#3b5998] hover:bg-white/90 rounded-l-full rounded-r-none ml-2">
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
                    <SidebarMenuButton className="text-white hover:bg-white/10">
                      <Users className="w-5 h-5" />
                      <span>User Management</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton className="text-white hover:bg-white/10">
                      <CreditCard className="w-5 h-5" />
                      <span>Account Management</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton className="text-white hover:bg-white/10">
                      <Map className="w-5 h-5" />
                      <span>City Management</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <Link href="/activity">
                      <SidebarMenuButton className="text-white hover:bg-white/10">
                        <Activity className="w-5 h-5" />
                        <span>User Activity</span>
                      </SidebarMenuButton>
                    </Link>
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
            <div className="flex items-center gap-4">
              <div className="h-8 w-8 rounded-full bg-[#3b5998] flex items-center justify-center text-white font-bold text-xs">KU</div>
            </div>
          </header>
          
          <main className="p-4 grid grid-cols-1 xl:grid-cols-12 gap-4">
            <div className="xl:col-span-4 space-y-4">
              <Card className="border-none shadow-sm overflow-hidden">
                <CardHeader className="bg-[#3b5998] text-white py-2 px-4 flex flex-row items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-bold">
                    <User className="w-4 h-4" />
                    Customer
                  </div>
                  <Button variant="ghost" size="sm" className="h-7 text-[10px] bg-black/20 hover:bg-black/30 text-white border-none">
                    <LayoutDashboard className="w-3 h-3 mr-1" /> Master
                  </Button>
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
                      <Select>
                        <SelectTrigger className="text-xs h-9"><SelectValue placeholder="Select Customer" /></SelectTrigger>
                        <SelectContent><SelectItem value="c1">Customer A</SelectItem></SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="bg-orange-100 p-2 rounded"><Truck className="w-4 h-4 text-orange-500" /></div>
                      <Select>
                        <SelectTrigger className="text-xs h-9"><SelectValue placeholder="Select Service Type" /></SelectTrigger>
                        <SelectContent><SelectItem value="overnight">Overnight</SelectItem></SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="bg-blue-100 p-2 rounded"><CreditCard className="w-4 h-4 text-blue-500" /></div>
                      <Select defaultValue="cash">
                        <SelectTrigger className="text-xs h-9"><SelectValue placeholder="Cash" /></SelectTrigger>
                        <SelectContent><SelectItem value="cash">Cash</SelectItem></SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="bg-orange-100 p-2 rounded"><CheckCircle className="w-4 h-4 text-orange-500" /></div>
                      <Input value="received at branch" readOnly className="text-xs h-9 bg-gray-50" />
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
                        <Checkbox id="add-charges" />
                        <Label htmlFor="add-charges" className="text-[10px] leading-tight">Additional Charges (not visible to customer) (flat)</Label>
                      </div>
                      <Input defaultValue="0.00" className="w-20 text-xs h-8 text-right" />
                    </div>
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

              <Card className="border-none shadow-sm overflow-hidden">
                <CardHeader className="bg-[#4a7a8a] text-white py-2 px-4">
                  <div className="flex items-center gap-2 text-sm font-bold">
                    <DollarSign className="w-4 h-4" />
                    Expenses (0)
                  </div>
                </CardHeader>
                <CardContent className="p-4 space-y-4">
                  <div className="space-y-3">
                    <Label className="text-[10px] font-bold text-muted-foreground uppercase">Apply Expense</Label>
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <Checkbox id="builty-expense" />
                        <Label htmlFor="builty-expense" className="text-[10px] leading-tight">Builty Expense (flat)</Label>
                      </div>
                      <Input defaultValue="100.00" className="w-20 text-xs h-8 text-right" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="xl:col-span-4">
              <Card className="border-none shadow-sm overflow-hidden h-full">
                <CardContent className="p-4 space-y-6">
                  <div className="space-y-4">
                    <h3 className="text-[#3b5998] font-bold text-sm border-b pb-2">Sender Details</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <Label className="text-[10px] font-semibold text-muted-foreground uppercase">Select Origin</Label>
                        <Select defaultValue="karachi">
                          <SelectTrigger className="text-xs h-9 bg-gray-50"><SelectValue placeholder="Karachi" /></SelectTrigger>
                          <SelectContent><SelectItem value="karachi">Karachi</SelectItem></SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px] font-semibold text-muted-foreground uppercase">Origin Branch</Label>
                        <Select defaultValue="khicantt">
                          <SelectTrigger className="text-xs h-9 bg-gray-50">
                            <div className="flex items-center gap-2">
                              <Bell className="w-3 h-3 text-red-500" />
                              <SelectValue placeholder="Khi Cantt" />
                            </div>
                          </SelectTrigger>
                          <SelectContent><SelectItem value="khicantt">Khi Cantt</SelectItem></SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="relative">
                        <Inbox className="absolute left-3 top-2.5 h-4 w-4 text-red-400" />
                        <Input placeholder="CNIC" className="pl-9 text-xs h-9" />
                      </div>
                      <div className="relative">
                        <User className="absolute left-3 top-2.5 h-4 w-4 text-red-400" />
                        <Input placeholder="Name" className="pl-9 text-xs h-9" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="relative">
                        <Bell className="absolute left-3 top-2.5 h-4 w-4 text-red-400" />
                        <Input placeholder="Phone" className="pl-9 text-xs h-9" />
                      </div>
                      <div className="relative">
                        <User className="absolute left-3 top-2.5 h-4 w-4 text-red-400" />
                        <Input placeholder="Email" className="pl-9 text-xs h-9" />
                      </div>
                    </div>
                    <div className="relative">
                      <Map className="absolute left-3 top-2.5 h-4 w-4 text-red-400" />
                      <Input placeholder="Address" className="pl-9 text-xs h-9" />
                    </div>
                  </div>

                  <div className="space-y-4 pt-4 border-t">
                    <h3 className="text-[#3b5998] font-bold text-sm border-b pb-2">Receiver Details</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <Label className="text-[10px] font-semibold text-muted-foreground uppercase">Select Destination</Label>
                        <Select>
                          <SelectTrigger className="text-xs h-9 bg-gray-50"><SelectValue placeholder="Select Customer" /></SelectTrigger>
                          <SelectContent><SelectItem value="lahore">Lahore</SelectItem></SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px] font-semibold text-muted-foreground uppercase">Receiver Branch</Label>
                        <Select>
                          <SelectTrigger className="text-xs h-9 bg-gray-50"><SelectValue placeholder="Select Branch" /></SelectTrigger>
                          <SelectContent><SelectItem value="lhr">LHR Branch</SelectItem></SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="relative">
                        <User className="absolute left-3 top-2.5 h-4 w-4 text-red-400" />
                        <Input placeholder="Name" className="pl-9 text-xs h-9" />
                      </div>
                      <div className="relative">
                        <Bell className="absolute left-3 top-2.5 h-4 w-4 text-red-400" />
                        <Input placeholder="Phone" className="pl-9 text-xs h-9" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="relative">
                        <CreditCard className="absolute left-3 top-2.5 h-4 w-4 text-red-400" />
                        <Input placeholder="CNIC" className="pl-9 text-xs h-9" />
                      </div>
                      <div className="relative">
                        <User className="absolute left-3 top-2.5 h-4 w-4 text-red-400" />
                        <Input placeholder="Email" className="pl-9 text-xs h-9" />
                      </div>
                    </div>
                    <div className="relative">
                      <Map className="absolute left-3 top-2.5 h-4 w-4 text-red-400" />
                      <Input placeholder="Address" className="pl-9 text-xs h-9" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="xl:col-span-4">
              <Card className="border-none shadow-sm overflow-hidden h-full">
                <CardHeader className="bg-[#3b5998] text-white py-2 px-4 flex flex-row items-center gap-2">
                  <Package className="w-4 h-4" />
                  <span className="text-sm font-bold">Item Details (0)</span>
                </CardHeader>
                <CardContent className="p-4 space-y-4">
                  <Select defaultValue="gernal">
                    <SelectTrigger className="text-xs h-9 bg-gray-50">
                      <SelectValue placeholder="Select Product Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gernal">GERNAL</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <div className="relative">
                    <Package className="absolute left-3 top-2.5 h-4 w-4 text-red-400" />
                    <Input placeholder="Item Detail" className="pl-9 text-xs h-9" />
                  </div>
                  <div className="relative">
                    <Bell className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    <Input placeholder="Special Instruction" className="pl-9 text-xs h-9" />
                  </div>
                  
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    <Input placeholder="Item Value" className="pl-9 text-xs h-9" />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <Label className="text-[9px] font-bold text-muted-foreground uppercase">Length (cm)</Label>
                      <Input defaultValue="0" className="text-xs h-8" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[9px] font-bold text-muted-foreground uppercase">Width (cm)</Label>
                      <Input defaultValue="0" className="text-xs h-8" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[9px] font-bold text-muted-foreground uppercase">Height (cm)</Label>
                      <Input defaultValue="0" className="text-xs h-8" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label className="text-[9px] font-bold text-muted-foreground uppercase">Weight (Kg)</Label>
                      <div className="relative">
                        <DollarSign className="absolute left-2 top-2 h-3 w-3 text-red-400" />
                        <Input defaultValue="0" className="pl-7 text-xs h-8" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[9px] font-bold text-muted-foreground uppercase">Pieces</Label>
                      <div className="relative">
                        <LayoutDashboard className="absolute left-2 top-2 h-3 w-3 text-red-400" />
                        <Input defaultValue="0" className="pl-7 text-xs h-8" />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[9px] font-bold text-muted-foreground uppercase">Delivery Charges</Label>
                    <Input defaultValue="0" className="text-xs h-8" />
                  </div>

                  <Button className="w-full h-8 bg-[#a3d133] hover:bg-[#a3d133]/90 text-white font-bold text-xs uppercase">
                    <Plus className="w-3 h-3 mr-2" /> Add Item
                  </Button>

                  <div className="border rounded-md overflow-hidden">
                    <Table>
                      <TableHeader className="bg-[#1e2a3b]">
                        <TableRow className="hover:bg-[#1e2a3b] border-none">
                          <TableHead className="text-[10px] h-8 text-white font-bold uppercase">Item</TableHead>
                          <TableHead className="text-[10px] h-8 text-white font-bold uppercase text-right">Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {[
                          { label: "Delivery Charges", val: "0" },
                          { label: "Special Charges", val: "0" },
                          { label: "Special Expense", val: "0" },
                          { label: "Discount", val: "0", input: true },
                          { label: "Sale Tax (0.00)", val: "0", input: true },
                        ].map((row, i) => (
                          <TableRow key={i} className="h-8 border-none bg-[#0a8a7a]/10 odd:bg-[#0a8a7a]/5">
                            <TableCell className="py-1 px-2 text-[10px] font-bold text-[#0a8a7a]">{row.label}</TableCell>
                            <TableCell className="py-1 px-2 text-right">
                              {row.input ? (
                                <Input defaultValue={row.val} className="h-6 w-16 text-[10px] ml-auto bg-white border-[#0a8a7a]/20" />
                              ) : (
                                <span className="text-[10px] font-bold">{row.val}</span>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                        <TableRow className="bg-black text-white h-8">
                          <TableCell className="py-1 px-2 text-[10px] font-bold uppercase tracking-wider">Total Amount</TableCell>
                          <TableCell className="py-1 px-2 text-right text-[10px] font-bold">0</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <Button onClick={handleSave} className="h-9 bg-[#6366f1] hover:bg-[#6366f1]/90 text-white font-bold text-xs">
                      <Save className="w-4 h-4 mr-2" /> Save
                    </Button>
                    <Button className="h-9 bg-[#0ea5e9] hover:bg-[#0ea5e9]/90 text-white font-bold text-xs">
                      <Printer className="w-4 h-4 mr-2" /> Save & Print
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
