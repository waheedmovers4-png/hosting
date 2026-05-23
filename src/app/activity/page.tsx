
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
  FileText, 
  Plus,
  LogOut,
  Bell,
  Map,
  CreditCard,
  Send,
  ArrowDownLeft,
  Activity,
  Search,
  Smartphone,
  Laptop,
  Clock,
  User
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHeader, TableRow, TableHead } from "@/components/ui/table";
import { useAuth, useFirestore, useCollection } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function ActivityPage() {
  const db = useFirestore();
  const auth = useAuth();
  const router = useRouter();

  const activityQuery = React.useMemo(() => {
    return query(collection(db, "userActivity"), orderBy("timestamp", "desc"), limit(50));
  }, [db]);

  const sessionsQuery = React.useMemo(() => {
    return query(collection(db, "userSessions"), orderBy("lastActive", "desc"));
  }, [db]);

  const { data: activities, loading: loadingActivities } = useCollection(activityQuery);
  const { data: sessions, loading: loadingSessions } = useCollection(sessionsQuery);

  const handleSignOut = async () => {
    await signOut(auth);
    router.push("/");
  };

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-[#f0f2f5]">
        {/* Sidebar */}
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
                    <Link href="/dashboard">
                      <SidebarMenuButton className="text-white hover:bg-white/10">
                        <LayoutDashboard className="w-5 h-5" />
                        <span>Dashboard</span>
                      </SidebarMenuButton>
                    </Link>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <Link href="/booking">
                      <SidebarMenuButton className="text-white hover:bg-white/10">
                        <Plus className="w-5 h-5" />
                        <span>New Booking</span>
                      </SidebarMenuButton>
                    </Link>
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
                    <SidebarMenuButton isActive className="bg-white text-[#3b5998] hover:bg-white/90 rounded-l-full rounded-r-none ml-2">
                      <Activity className="w-5 h-5" />
                      <span>User Activity</span>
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
              <h1 className="text-sm font-bold text-[#3b5998] uppercase tracking-widest">Real-time Activity & Devices</h1>
            </div>
          </header>
          
          <main className="p-6">
            <Tabs defaultValue="activity" className="space-y-6">
              <TabsList className="bg-white border">
                <TabsTrigger value="activity" className="data-[state=active]:bg-[#3b5998] data-[state=active]:text-white">
                  <Activity className="w-4 h-4 mr-2" /> Activity Feed
                </TabsTrigger>
                <TabsTrigger value="devices" className="data-[state=active]:bg-[#3b5998] data-[state=active]:text-white">
                  <Smartphone className="w-4 h-4 mr-2" /> Active Devices
                </TabsTrigger>
              </TabsList>

              <TabsContent value="activity">
                <Card className="border-none shadow-sm">
                  <CardHeader className="bg-gray-50 border-b">
                    <CardTitle className="text-sm font-bold text-gray-700 uppercase tracking-wider">Recent System Activity</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-50/50">
                          <TableHead className="text-[10px] font-bold uppercase">User</TableHead>
                          <TableHead className="text-[10px] font-bold uppercase">Action</TableHead>
                          <TableHead className="text-[10px] font-bold uppercase">Details</TableHead>
                          <TableHead className="text-[10px] font-bold uppercase">Time</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {loadingActivities ? (
                          <TableRow><TableCell colSpan={4} className="text-center py-8 text-xs italic">Loading activities...</TableCell></TableRow>
                        ) : activities?.length === 0 ? (
                          <TableRow><TableCell colSpan={4} className="text-center py-8 text-xs italic">No activity recorded yet.</TableCell></TableRow>
                        ) : (
                          activities?.map((act: any) => (
                            <TableRow key={act.id} className="hover:bg-gray-50 transition-colors">
                              <TableCell className="py-3">
                                <div className="flex items-center gap-2">
                                  <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                                    <User className="w-3 h-3 text-blue-600" />
                                  </div>
                                  <span className="text-xs font-semibold">{act.userName}</span>
                                </div>
                              </TableCell>
                              <TableCell className="py-3">
                                <span className="px-2 py-1 rounded bg-green-100 text-green-700 text-[10px] font-bold uppercase">{act.action}</span>
                              </TableCell>
                              <TableCell className="py-3 text-xs text-muted-foreground">{act.details}</TableCell>
                              <TableCell className="py-3 text-xs text-muted-foreground">
                                <div className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {act.timestamp?.toDate().toLocaleString() || "Just now"}
                                </div>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="devices">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {loadingSessions ? (
                    <p className="text-sm italic">Loading active devices...</p>
                  ) : sessions?.length === 0 ? (
                    <p className="text-sm italic">No active sessions found.</p>
                  ) : (
                    sessions?.map((session: any) => (
                      <Card key={session.id} className="border-none shadow-sm hover:shadow-md transition-shadow">
                        <CardContent className="p-4 flex items-start gap-4">
                          <div className={`p-3 rounded-xl ${session.device.includes('Mobile') ? 'bg-orange-100' : 'bg-blue-100'}`}>
                            {session.device.includes('Mobile') ? <Smartphone className="w-6 h-6 text-orange-600" /> : <Laptop className="w-6 h-6 text-blue-600" />}
                          </div>
                          <div className="space-y-1">
                            <p className="text-sm font-bold text-gray-800">{session.email}</p>
                            <p className="text-[10px] font-medium text-muted-foreground uppercase">{session.device}</p>
                            <div className="flex items-center gap-1.5 pt-2">
                              <div className={`w-2 h-2 rounded-full ${session.status === 'online' ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                              <span className="text-[10px] font-bold text-gray-500 uppercase">{session.status}</span>
                            </div>
                            <p className="text-[9px] text-muted-foreground pt-1 italic">Last Active: {session.lastActive?.toDate().toLocaleString()}</p>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
