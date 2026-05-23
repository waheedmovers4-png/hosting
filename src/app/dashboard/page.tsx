'use client';

import * as React from "react";
import { DashboardContent } from "@/components/dashboard-content";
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
  Search,
  Users,
  MapPin,
  Activity,
  Truck,
  ClipboardList,
  Package,
  FileText,
  Send,
  Download,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { useAuth, useUser, useFirestore, useDoc } from "@/firebase";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { collection, addDoc, serverTimestamp, doc } from "firebase/firestore";

export default function DashboardPage() {
  const auth = useAuth();
  const { user } = useUser();
  const db = useFirestore();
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

  const logAction = React.useCallback((actionName: string) => {
    if (!user || !db) return;
    addDoc(collection(db, "userActivity"), {
      userId: user.uid,
      userName: user.email || user.uid,
      action: "NAVIGATED",
      details: `Clicked: ${actionName}`,
      device: `Desktop`,
      timestamp: serverTimestamp(),
    }).catch(() => {});
  }, [user, db]);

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
              <Image 
                src="https://picsum.photos/seed/monument/200/200" 
                alt="Logo" 
                fill 
                className="object-cover"
                data-ai-hint="company logo"
              />
            </div>
            <span className="font-bold text-lg tracking-wide uppercase text-white text-center break-all">{userName}</span>
          </SidebarHeader>
          
          <SidebarContent className="px-2">
            <SidebarGroup>
              <SidebarGroupLabel className="text-[#a3d133] font-bold text-sm mb-1 uppercase">Main</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton isActive className="bg-white text-[#3b5998] rounded-md shadow-sm">
                      <LayoutDashboard className="w-5 h-5" />
                      <span>Dashboard</span>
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
            <div className="flex-1 max-w-sm">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search Booking ID" className="pl-9 h-9 bg-[#f0f2f5] border-none" />
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-bold border border-green-100">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                LIVE SYSTEM
              </div>
            </div>
          </header>
          
          <main className="p-4 max-w-full">
            <DashboardContent />
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
