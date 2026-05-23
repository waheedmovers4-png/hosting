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
  PlusCircle,
  Trash2,
  Users,
  MapPin,
  Activity,
  Truck,
  ClipboardList,
  Package,
  FileText,
  Send,
  Download
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHeader, TableRow, TableHead } from "@/components/ui/table";
import { useAuth, useFirestore, useCollection, useUser, useDoc } from "@/firebase";
import { collection, addDoc, serverTimestamp, query, deleteDoc, doc, limit } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function CityManagementPage() {
  const db = useFirestore();
  const auth = useAuth();
  const { user } = useUser();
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

  const [cityName, setCityName] = React.useState("");
  const [cityCode, setCityCode] = React.useState("");
  const [isAdding, setIsAdding] = React.useState(false);

  const citiesQuery = React.useMemo(() => query(collection(db, "cities"), limit(100)), [db]);
  const { data: cities, loading: loadingCities } = useCollection(citiesQuery);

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

  const handleAddCity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !db) return;
    if (!cityName || !cityCode) {
      toast({ title: "Validation Error", description: "City Name and Code are required.", variant: "destructive" });
      return;
    }
    
    setIsAdding(true);
    const cityData = {
      name: cityName.toUpperCase().trim(),
      code: cityCode.toUpperCase().trim(),
      addedAt: serverTimestamp(),
    };

    const citiesRef = collection(db, "cities");
    addDoc(citiesRef, cityData)
      .then(() => {
        logAction("Add City", `Added City: ${cityName}`);
        setCityName("");
        setCityCode("");
        toast({ title: "Success", description: "City added to database." });
        setIsAdding(false);
      })
      .catch(async (error) => {
        const err = new FirestorePermissionError({ path: citiesRef.path, operation: 'create', requestResourceData: cityData });
        errorEmitter.emit('permission-error', err);
        setIsAdding(false);
      });
  };

  const handleDeleteCity = (cityId: string, name: string) => {
    if (!db) return;
    const docRef = doc(db, "cities", cityId);
    deleteDoc(docRef)
      .then(() => {
        logAction("Delete City", `Deleted City: ${name}`);
        toast({ title: "Deleted", description: "City removed from database." });
      })
      .catch(async (error) => {
        const err = new FirestorePermissionError({ path: docRef.path, operation: 'delete' });
        errorEmitter.emit('permission-error', err);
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
                    <SidebarMenuButton asChild className="text-white hover:bg-white/10">
                      <Link href="/booking" onClick={() => logAction("New Booking")}>
                        <Plus className="w-5 h-5" />
                        <span>New Booking</span>
                      </Link>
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
                      <SidebarMenuButton isActive className="bg-white text-[#3b5998] rounded-md shadow-sm">
                        <MapPin className="w-5 h-5" />
                        <span>City Management</span>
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
          <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-white px-6 shadow-sm">
            <SidebarTrigger className="text-[#3b5998]" />
            <h1 className="text-sm font-bold text-[#3b5998] uppercase tracking-widest">City Management</h1>
          </header>
          <main className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4">
              <Card className="border-none shadow-sm overflow-hidden">
                <CardHeader className="bg-[#3b5998] text-white py-3 px-4">
                  <CardTitle className="text-sm font-bold flex items-center gap-2 uppercase tracking-wider"><PlusCircle className="w-4 h-4" /> Add New City</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <form onSubmit={handleAddCity} className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">City Name</label>
                      <Input placeholder="E.G. KARACHI" value={cityName} onChange={(e) => setCityName(e.target.value)} className="h-10 text-xs font-semibold uppercase tracking-wide" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">City Code</label>
                      <Input placeholder="E.G. KHI" value={cityCode} onChange={(e) => setCityCode(e.target.value)} className="h-10 text-xs font-semibold uppercase tracking-wide" />
                    </div>
                    <Button type="submit" disabled={isAdding} className="w-full bg-[#a3d133] text-[#3b5998] font-bold h-10 text-xs uppercase tracking-widest shadow-sm hover:opacity-90">
                      {isAdding ? "Saving..." : "Add Permanent City"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
            <div className="lg:col-span-8">
              <Card className="border-none shadow-sm overflow-hidden">
                <CardHeader className="bg-white border-b flex flex-row items-center justify-between py-4 px-6">
                  <CardTitle className="text-sm font-bold text-[#3b5998] uppercase tracking-wider">Database Cities</CardTitle>
                  <span className="text-[10px] font-bold text-[#3b5998] bg-[#3b5998]/10 px-3 py-1 rounded-full border border-[#3b5998]/20 tracking-widest">
                    TOTAL: {cities?.length || 0}
                  </span>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50/50 hover:bg-gray-50/50">
                        <TableHead className="text-[10px] font-bold uppercase py-4 tracking-widest">No.</TableHead>
                        <TableHead className="text-[10px] font-bold uppercase tracking-widest">City Name</TableHead>
                        <TableHead className="text-[10px] font-bold uppercase tracking-widest">Code</TableHead>
                        <TableHead className="text-[10px] font-bold uppercase text-right tracking-widest">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {loadingCities && (!cities || cities.length === 0) ? (
                        <TableRow><TableCell colSpan={4} className="text-center py-12 text-xs italic text-muted-foreground">Checking Database...</TableCell></TableRow>
                      ) : cities && cities.length > 0 ? (
                        cities.map((city: any, i: number) => (
                          <TableRow key={city.id} className="hover:bg-gray-50 transition-colors">
                            <TableCell className="text-[10px] font-bold text-muted-foreground py-4">{i + 1}</TableCell>
                            <TableCell className="py-4 text-xs font-bold uppercase text-[#3b5998] tracking-wide">{city.name}</TableCell>
                            <TableCell className="py-4 text-[10px] font-bold text-gray-500 uppercase">{city.code}</TableCell>
                            <TableCell className="py-4 text-right">
                              <Button variant="ghost" size="icon" onClick={() => handleDeleteCity(city.id, city.name)} className="h-8 w-8 text-red-400 hover:text-red-600 hover:bg-red-50">
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow><TableCell colSpan={4} className="text-center py-12 text-xs italic text-muted-foreground">No records found in database.</TableCell></TableRow>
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
