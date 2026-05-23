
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
  Users, 
  Plus,
  LogOut,
  Activity,
  Map,
  PlusCircle,
  FileText,
  Inbox,
  ArrowDownLeft,
  Send,
  CreditCard,
  Eye,
  Trash2,
  Building2,
  Globe
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHeader, TableRow, TableHead } from "@/components/ui/table";
import { useAuth, useFirestore, useCollection, useUser } from "@/firebase";
import { collection, addDoc, serverTimestamp, query, orderBy, deleteDoc, doc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { toast } from "@/hooks/use-toast";

export default function CityManagementPage() {
  const db = useFirestore();
  const auth = useAuth();
  const { user } = useUser();
  const router = useRouter();
  
  const [cityName, setCityName] = React.useState("");
  const [cityCode, setCityCode] = React.useState("");
  const [isAdding, setIsAdding] = React.useState(false);

  const citiesQuery = React.useMemo(() => {
    return query(collection(db, "cities"), orderBy("name", "asc"));
  }, [db]);

  const { data: cities, loading: loadingCities } = useCollection(citiesQuery);

  const logAction = async (actionName: string, detailText?: string) => {
    if (!user) return;
    addDoc(collection(db, "userActivity"), {
      userId: user.uid,
      userName: user.email || user.uid,
      action: detailText ? "ACTION" : "NAVIGATED",
      details: detailText || `Clicked: ${actionName}`,
      device: `${navigator.platform} (${/Android|iPhone|iPad/i.test(navigator.userAgent) ? 'Mobile' : 'Desktop'})`,
      ip: "Detecting...",
      timestamp: serverTimestamp(),
    });
  };

  const handleAddCity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityName || !cityCode) {
      toast({ title: "Error", description: "Please fill all fields", variant: "destructive" });
      return;
    }
    
    setIsAdding(true);
    try {
      addDoc(collection(db, "cities"), {
        name: cityName.toUpperCase(),
        code: cityCode.toUpperCase(),
        addedAt: serverTimestamp(),
      });
      
      logAction("Add City", `Added new city: ${cityName}`);
      setCityName("");
      setCityCode("");
      toast({ title: "Success", description: "City added successfully" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to add city", variant: "destructive" });
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteCity = (cityId: string, name: string) => {
    deleteDoc(doc(db, "cities", cityId));
    logAction("Delete City", `Deleted city: ${name}`);
    toast({ title: "Deleted", description: "City has been removed" });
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
                alt="Logo" 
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
                    <SidebarMenuButton asChild className="text-white hover:bg-white/10">
                      <Link href="/booking" onClick={() => logAction("New Booking")}>
                        <Plus className="w-5 h-5" />
                        <span>New Booking</span>
                      </Link>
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
                      <CreditCard className="w-5 h-5" />
                      <span>Account Management</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive className="bg-white text-[#3b5998] hover:bg-white/90 rounded-l-full rounded-r-none ml-2">
                      <Link href="/city">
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
              <h1 className="text-sm font-bold text-[#3b5998] uppercase tracking-widest">City Management</h1>
            </div>
          </header>
          
          <main className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4">
              <Card className="border-none shadow-sm overflow-hidden">
                <CardHeader className="bg-[#3b5998] text-white py-3 px-4">
                  <CardTitle className="text-sm font-bold flex items-center gap-2 uppercase tracking-wider">
                    <PlusCircle className="w-4 h-4" /> Add New City
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <form onSubmit={handleAddCity} className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">City Name</label>
                      <div className="relative">
                        <Building2 className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input 
                          placeholder="e.g. KARACHI" 
                          value={cityName} 
                          onChange={(e) => setCityName(e.target.value)} 
                          className="pl-9 h-10 text-xs font-semibold uppercase"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">City Code</label>
                      <div className="relative">
                        <Globe className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input 
                          placeholder="e.g. KHI" 
                          value={cityCode} 
                          onChange={(e) => setCityCode(e.target.value)} 
                          className="pl-9 h-10 text-xs font-semibold uppercase"
                        />
                      </div>
                    </div>
                    <Button 
                      type="submit" 
                      disabled={isAdding} 
                      className="w-full bg-[#a3d133] hover:bg-[#8eb72a] text-[#3b5998] font-bold h-10 text-xs uppercase"
                    >
                      {isAdding ? "Adding..." : "Add City"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-8">
              <Card className="border-none shadow-sm overflow-hidden">
                <CardHeader className="bg-gray-50 border-b flex flex-row items-center justify-between">
                  <CardTitle className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                    <Map className="w-4 h-4 text-[#3b5998]" /> Registered Cities
                  </CardTitle>
                  <span className="text-[10px] font-bold text-[#3b5998] bg-[#3b5998]/10 px-2 py-1 rounded-full">
                    TOTAL: {cities?.length || 0}
                  </span>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50/50">
                        <TableHead className="text-[10px] font-bold uppercase w-12 text-center">No.</TableHead>
                        <TableHead className="text-[10px] font-bold uppercase">City Name</TableHead>
                        <TableHead className="text-[10px] font-bold uppercase">Code</TableHead>
                        <TableHead className="text-[10px] font-bold uppercase">Added On</TableHead>
                        <TableHead className="text-[10px] font-bold uppercase text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {loadingCities ? (
                        <TableRow><TableCell colSpan={5} className="text-center py-8 text-xs italic">Loading cities...</TableCell></TableRow>
                      ) : cities?.length === 0 ? (
                        <TableRow><TableCell colSpan={5} className="text-center py-8 text-xs italic">No cities registered yet.</TableCell></TableRow>
                      ) : (
                        cities?.map((city: any, index: number) => (
                          <TableRow key={city.id} className="hover:bg-gray-50 transition-colors">
                            <TableCell className="text-center text-[10px] font-bold text-muted-foreground">{index + 1}</TableCell>
                            <TableCell className="py-3">
                              <span className="text-xs font-bold text-gray-800 uppercase">{city.name}</span>
                            </TableCell>
                            <TableCell className="py-3">
                              <span className="text-[10px] font-bold text-[#3b5998] bg-[#3b5998]/5 px-2 py-0.5 rounded border border-[#3b5998]/10 uppercase">
                                {city.code}
                              </span>
                            </TableCell>
                            <TableCell className="py-3 text-[10px] text-muted-foreground">
                              {city.addedAt?.toDate().toLocaleDateString()}
                            </TableCell>
                            <TableCell className="py-3 text-right">
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => handleDeleteCity(city.id, city.name)}
                                className="h-8 w-8 text-red-400 hover:text-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
