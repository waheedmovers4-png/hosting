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
  Eye,
  Trash2,
  ShieldCheck,
  Save,
  ArrowLeft,
  EyeOff,
  Users as UsersIcon,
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth, useFirestore, useCollection, useUser, useDoc } from "@/firebase";
import { collection, addDoc, serverTimestamp, query, deleteDoc, doc, updateDoc, limit } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function UserManagementPage() {
  const db = useFirestore();
  const auth = useAuth();
  const { user: currentUser } = useUser();
  const router = useRouter();
  
  // Fetch current user profile to check role
  const userProfileRef = React.useMemo(() => (currentUser ? doc(db, "systemUsers", currentUser.uid) : null), [db, currentUser]);
  const { data: userProfile } = useDoc(userProfileRef);
  const isAdmin = userProfile?.role === "ADMIN";

  const userNameHeader = React.useMemo(() => {
    if (userProfile?.name) return userProfile.name.toUpperCase();
    if (!currentUser?.email) return "USER";
    return currentUser.email.split('@')[0].toUpperCase();
  }, [currentUser, userProfile]);

  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [role, setRole] = React.useState("STAFF");
  const [branch, setBranch] = React.useState("");
  const [isAdding, setIsAdding] = React.useState(false);

  const [isEditing, setIsEditing] = React.useState(false);
  const [selectedUser, setSelectedUser] = React.useState<any>(null);
  const [showPassword, setShowPassword] = React.useState<Record<string, boolean>>({});

  const systemUsersQuery = React.useMemo(() => query(collection(db, "systemUsers"), limit(100)), [db]);
  const citiesQuery = React.useMemo(() => query(collection(db, "cities"), limit(100)), [db]);

  const { data: systemUsers, loading: loadingUsers } = useCollection(systemUsersQuery);
  const { data: cities } = useCollection(citiesQuery);

  React.useEffect(() => {
    if (cities && cities.length > 0 && !branch) {
      setBranch(cities[0].name);
    }
  }, [cities, branch]);

  const logAction = React.useCallback((actionName: string, detailText?: string) => {
    if (!currentUser || !db) return;
    addDoc(collection(db, "userActivity"), {
      userId: currentUser.uid,
      userName: currentUser.email || currentUser.uid,
      action: detailText ? "ACTION" : "NAVIGATED",
      details: detailText || `Clicked: ${actionName}`,
      timestamp: serverTimestamp(),
    }).catch(() => {});
  }, [currentUser, db]);

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !db) return;
    if (!name || !email || !branch || !password) {
      toast({ title: "Validation Error", description: "All fields are required.", variant: "destructive" });
      return;
    }
    
    setIsAdding(true);
    const usersRef = collection(db, "systemUsers");
    const userData = {
        name: name.toUpperCase().trim(),
        email: email.toLowerCase().trim(),
        password,
        role,
        branch,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    };

    addDoc(usersRef, userData)
      .then(() => {
        logAction("Add User", `Registered User: ${name}`);
        setName("");
        setEmail("");
        setPassword("");
        toast({ title: "Success", description: "User registered in database." });
        setIsAdding(false);
      })
      .catch(async (error) => {
        const permissionError = new FirestorePermissionError({
          path: usersRef.path,
          operation: 'create',
          requestResourceData: userData,
        });
        errorEmitter.emit('permission-error', permissionError);
        setIsAdding(false);
      });
  };

  const handleEditClick = (u: any) => {
    setSelectedUser(u);
    setIsEditing(true);
  };

  const handleUpdateUser = () => {
    if (!selectedUser || !db) return;
    const userRef = doc(db, "systemUsers", selectedUser.id);
    const updateData = {
        name: selectedUser.name.toUpperCase().trim(),
        role: selectedUser.role,
        branch: selectedUser.branch,
        password: selectedUser.password,
        updatedAt: serverTimestamp(),
    };

    updateDoc(userRef, updateData)
      .then(() => {
        logAction("Update User", `Updated Profile: ${selectedUser.name}`);
        toast({ title: "Updated", description: "Profile updated successfully." });
        setIsEditing(false);
        setSelectedUser(null);
      })
      .catch(async (error) => {
        const permissionError = new FirestorePermissionError({
          path: userRef.path,
          operation: 'update',
          requestResourceData: updateData,
        });
        errorEmitter.emit('permission-error', permissionError);
      });
  };

  const handleDeleteUser = (userId: string, userName: string) => {
    if (!db) return;
    const userRef = doc(db, "systemUsers", userId);
    deleteDoc(userRef)
      .then(() => {
        logAction("Delete User", `Deleted User: ${userName}`);
        toast({ title: "Deleted", description: "User removed from database." });
        setIsEditing(false);
        setSelectedUser(null);
      })
      .catch(async (error) => {
        const permissionError = new FirestorePermissionError({
          path: userRef.path,
          operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
      });
  };

  const togglePasswordVisibility = (id: string) => {
    setShowPassword(prev => ({ ...prev, [id]: !prev[id] }));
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
                      <SidebarMenuButton isActive className="bg-white text-[#3b5998] rounded-md shadow-sm">
                        <UsersIcon className="w-5 h-5" />
                        <span>User Management</span>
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
            <h1 className="text-sm font-bold text-[#3b5998] uppercase tracking-widest">
              User Management System
            </h1>
          </header>
          
          <main className="p-6">
            {isEditing && selectedUser ? (
              <div className="max-w-2xl mx-auto space-y-6">
                <Button variant="ghost" onClick={() => setIsEditing(false)} className="text-[#3b5998] font-bold text-xs uppercase tracking-widest hover:bg-gray-100">
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                <Card className="border-none shadow-md overflow-hidden">
                  <CardHeader className="bg-[#3b5998] text-white py-4 px-6">
                    <CardTitle className="text-lg font-bold uppercase tracking-widest">Edit Staff</CardTitle>
                  </CardHeader>
                  <CardContent className="p-8 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Full Name</label>
                        <Input value={selectedUser.name} onChange={(e) => setSelectedUser({...selectedUser, name: e.target.value})} className="h-11 text-xs font-semibold uppercase" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Role</label>
                        <Select value={selectedUser.role} onValueChange={(val) => setSelectedUser({...selectedUser, role: val})}>
                          <SelectTrigger className="h-11 text-xs font-semibold"><SelectValue /></SelectTrigger>
                          <SelectContent><SelectItem value="ADMIN">ADMIN</SelectItem><SelectItem value="STAFF">STAFF</SelectItem><SelectItem value="RIDER">RIDER</SelectItem></SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Branch</label>
                        <Select value={selectedUser.branch} onValueChange={(val) => setSelectedUser({...selectedUser, branch: val})}>
                          <SelectTrigger className="h-11 text-xs font-semibold"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {cities?.map((city: any) => (
                              <SelectItem key={city.id} value={city.name}>{city.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Password</label>
                        <Input type="text" value={selectedUser.password || ""} onChange={(e) => setSelectedUser({...selectedUser, password: e.target.value})} className="h-11 text-xs font-semibold" />
                      </div>
                    </div>
                    <div className="flex gap-4 pt-6">
                      <Button onClick={handleUpdateUser} className="flex-1 bg-[#3b5998] text-white font-bold h-12 uppercase tracking-widest hover:bg-[#3b5998]/90"><Save className="w-4 h-4 mr-2" /> Update</Button>
                      <Button variant="destructive" onClick={() => handleDeleteUser(selectedUser.id, selectedUser.name)} className="flex-1 font-bold h-12 uppercase tracking-widest"><Trash2 className="w-4 h-4 mr-2" /> Delete</Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-4">
                  <Card className="border-none shadow-sm overflow-hidden">
                    <CardHeader className="bg-[#3b5998] text-white py-3 px-4">
                      <CardTitle className="text-sm font-bold flex items-center gap-2 uppercase tracking-widest"><PlusCircle className="w-4 h-4" /> Register New Staff</CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                      <form onSubmit={handleAddUser} className="space-y-4">
                        <div className="space-y-2"><label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Staff Name</label><Input placeholder="FULL NAME" value={name} onChange={(e) => setName(e.target.value)} className="h-10 text-xs font-semibold uppercase" /></div>
                        <div className="space-y-2"><label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Email</label><Input type="email" placeholder="EMAIL" value={email} onChange={(e) => setEmail(e.target.value)} className="h-10 text-xs font-semibold" /></div>
                        <div className="space-y-2"><label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Password</label><Input type="text" placeholder="PASSWORD" value={password} onChange={(e) => setPassword(e.target.value)} className="h-10 text-xs font-semibold" /></div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Role</label>
                            <Select value={role} onValueChange={setRole}>
                              <SelectTrigger className="h-10 text-xs font-semibold"><SelectValue /></SelectTrigger>
                              <SelectContent><SelectItem value="ADMIN">ADMIN</SelectItem><SelectItem value="STAFF">STAFF</SelectItem><SelectItem value="RIDER">RIDER</SelectItem></SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Branch</label>
                            <Select value={branch} onValueChange={setBranch}>
                              <SelectTrigger className="h-10 text-xs font-semibold"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                {cities?.map((city: any) => (
                                  <SelectItem key={city.id} value={city.name}>{city.name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <Button type="submit" disabled={isAdding} className="w-full bg-[#a3d133] text-[#3b5998] font-bold h-10 text-xs uppercase tracking-widest shadow-sm">
                          {isAdding ? "Registering..." : "Add Permanent User"}
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                </div>
                <div className="lg:col-span-8">
                  <Card className="border-none shadow-sm overflow-hidden">
                    <CardHeader className="bg-white border-b flex flex-row items-center justify-between py-4 px-6">
                      <CardTitle className="text-sm font-bold text-[#3b5998] uppercase tracking-widest">Registered Portal Staff</CardTitle>
                      <span className="text-[10px] font-bold text-[#3b5998] bg-[#3b5998]/10 px-3 py-1 rounded-full border border-[#3b5998]/20 tracking-widest">
                        TOTAL: {systemUsers?.length || 0}
                      </span>
                    </CardHeader>
                    <CardContent className="p-0">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-gray-50/50">
                            <TableHead className="text-[10px] font-bold uppercase py-4">Staff Member</TableHead>
                            <TableHead className="text-[10px] font-bold uppercase">Role</TableHead>
                            <TableHead className="text-[10px] font-bold uppercase">Branch</TableHead>
                            <TableHead className="text-[10px] font-bold uppercase text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {loadingUsers && (!systemUsers || systemUsers.length === 0) ? (
                            <TableRow><TableCell colSpan={4} className="text-center py-12 text-xs italic text-muted-foreground">Checking Database...</TableCell></TableRow>
                          ) : systemUsers && systemUsers.length > 0 ? (
                            systemUsers.map((u: any) => (
                              <TableRow key={u.id} className="hover:bg-gray-50">
                                <TableCell className="py-4">
                                  <div className="flex flex-col">
                                    <span className="text-xs font-bold uppercase text-[#3b5998]">{u.name}</span>
                                    <span className="text-[10px] text-muted-foreground lowercase">{u.email}</span>
                                  </div>
                                </TableCell>
                                <TableCell className="py-4">
                                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${u.role === 'ADMIN' ? 'bg-purple-50 text-purple-600 border-purple-100' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>
                                    {u.role}
                                  </span>
                                </TableCell>
                                <TableCell className="py-4 text-[10px] font-semibold text-gray-600 uppercase">
                                  {u.branch}
                                </TableCell>
                                <TableCell className="py-4 text-right">
                                  <div className="flex justify-end gap-1">
                                    <Button 
                                      variant="ghost" 
                                      size="icon" 
                                      onClick={() => togglePasswordVisibility(u.id)}
                                      className="h-8 w-8 text-gray-400 hover:text-[#3b5998]"
                                    >
                                      {showPassword[u.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </Button>
                                    <Button 
                                      variant="ghost" 
                                      size="icon" 
                                      onClick={() => handleEditClick(u)} 
                                      className="h-8 w-8 text-[#3b5998]"
                                    >
                                      <ShieldCheck className="w-4 h-4" />
                                    </Button>
                                  </div>
                                  {showPassword[u.id] && (
                                    <div className="text-[9px] font-mono text-blue-600 mt-1 uppercase font-bold">PW: {u.password}</div>
                                  )}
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
              </div>
            )}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
