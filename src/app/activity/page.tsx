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
  Activity,
  Smartphone,
  Laptop,
  Users,
  MapPin,
  Truck,
  ClipboardList,
  Package,
  FileText,
  Send,
  Download
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHeader, TableRow, TableHead } from "@/components/ui/table";
import { useAuth, useFirestore, useCollection, useUser, useDoc } from "@/firebase";
import { collection, query, limit, addDoc, serverTimestamp, doc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function ActivityPage() {
  const db = useFirestore();
  const auth = useAuth();
  const { user } = useUser();
  const router = useRouter();

  // Fetch current user profile to check role
  const userProfileRef = React.useMemo(() => (user ? doc(db, "systemUsers", user.uid) : null), [db, user]);
  const { data: userProfile } = useDoc(userProfileRef);
  const isAdmin = userProfile?.role === "ADMIN";

  const [ipAddress, setIpAddress] = React.useState("Detecting...");

  const userNameHeader = React.useMemo(() => {
    if (userProfile?.name) return userProfile.name.toUpperCase();
    if (!user?.email) return "USER";
    return user.email.split('@')[0].toUpperCase();
  }, [user, userProfile]);

  React.useEffect(() => {
    fetch('https://api.ipify.org?format=json')
      .then(res => res.json())
      .then(data => setIpAddress(data.ip))
      .catch(() => setIpAddress("Unknown"));
  }, []);

  const activityQuery = React.useMemo(() => {
    return query(collection(db, "userActivity"), limit(50));
  }, [db]);

  const sessionsQuery = React.useMemo(() => {
    return query(collection(db, "userSessions"), limit(50));
  }, [db]);

  const { data: activities } = useCollection(activityQuery);
  const { data: sessions } = useCollection(sessionsQuery);

  const logAction = React.useCallback((actionName: string) => {
    if (!user) return;
    addDoc(collection(db, "userActivity"), {
      userId: user.uid,
      userName: user.email || user.uid,
      action: "NAVIGATED",
      details: `Clicked: ${actionName}`,
      device: `Desktop`,
      ip: ipAddress,
      timestamp: serverTimestamp(),
    }).catch(() => {});
  }, [user, ipAddress]);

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
            <span className="font-bold text-lg tracking-wide uppercase text-white text-center break-all">{userNameHeader}</span>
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
                      <SidebarMenuButton asChild className="text-white hover:bg-white/10">
                        <Link href="/city" onClick={() => logAction("Cities")}>
                          <MapPin className="w-5 h-5" />
                          <span>City Management</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                      <SidebarMenuButton isActive className="bg-white text-[#3b5998] rounded-md shadow-sm">
                        <Activity className="w-5 h-5" />
                        <span>User Activity</span>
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
            <h1 className="text-sm font-bold text-[#3b5998] uppercase tracking-widest">Activity & Sessions</h1>
          </header>
          
          <main className="p-6">
            <Tabs defaultValue="activity" className="space-y-6">
              <TabsList className="bg-white border">
                <TabsTrigger value="activity"><Activity className="w-4 h-4 mr-2" /> Live Feed</TabsTrigger>
                <TabsTrigger value="devices"><Smartphone className="w-4 h-4 mr-2" /> Connected</TabsTrigger>
              </TabsList>
              <TabsContent value="activity">
                <Card className="border-none shadow-sm overflow-hidden">
                  <Table>
                    <TableHeader><TableRow className="bg-gray-50/50"><TableHead className="text-[10px] uppercase">User</TableHead><TableHead className="text-[10px] uppercase">Action</TableHead><TableHead className="text-[10px] uppercase">Device</TableHead><TableHead className="text-[10px] uppercase">Time</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {activities?.map((act: any) => (
                        <TableRow key={act.id} className="hover:bg-gray-50">
                          <TableCell className="py-3 text-xs font-bold">{act.userName}</TableCell>
                          <TableCell className="py-3 text-xs">{act.details}</TableCell>
                          <TableCell className="py-3 text-[10px] text-muted-foreground uppercase">{act.device}</TableCell>
                          <TableCell className="py-3 text-[10px] text-muted-foreground">{act.timestamp?.toDate().toLocaleString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Card>
              </TabsContent>
              <TabsContent value="devices">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {sessions?.map((session: any) => (
                    <Card key={session.id} className="border-none shadow-sm">
                      <CardContent className="p-4 flex items-start gap-4">
                        <div className="p-3 rounded-xl bg-blue-100 text-blue-600"><Laptop className="w-6 h-6" /></div>
                        <div className="space-y-1">
                          <p className="text-sm font-bold">{session.email}</p>
                          <p className="text-[10px] uppercase text-muted-foreground">{session.device}</p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
