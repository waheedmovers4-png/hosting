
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
  Eye,
  Trash2,
  User,
  ShieldCheck,
  Mail,
  Lock,
  EyeOff,
  ArrowLeft,
  Save
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHeader, TableRow, TableHead } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth, useFirestore, useCollection, useUser } from "@/firebase";
import { collection, addDoc, serverTimestamp, query, orderBy, deleteDoc, doc, updateDoc } from "firebase/firestore";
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
  
  // Registration State
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [role, setRole] = React.useState("STAFF");
  const [branch, setBranch] = React.useState("");
  const [isAdding, setIsAdding] = React.useState(false);

  // Edit State
  const [isEditing, setIsEditing] = React.useState(false);
  const [selectedUser, setSelectedUser] = React.useState<any>(null);
  const [showPassword, setShowPassword] = React.useState(false);

  // Queries
  const usersQuery = React.useMemo(() => {
    return query(collection(db, "systemUsers"), orderBy("createdAt", "desc"));
  }, [db]);

  const citiesQuery = React.useMemo(() => {
    return query(collection(db, "cities"), orderBy("name", "asc"));
  }, [db]);

  const { data: systemUsers, loading: loadingUsers } = useCollection(usersQuery);
  const { data: cities } = useCollection(citiesQuery);

  // Set default branch when cities are loaded
  React.useEffect(() => {
    if (cities && cities.length > 0 && !branch) {
      setBranch(cities[0].name);
    }
  }, [cities, branch]);

  const logAction = (actionName: string, detailText?: string) => {
    if (!currentUser || !db) return;
    const activityRef = collection(db, "userActivity");
    const activityData = {
      userId: currentUser.uid,
      userName: currentUser.email || currentUser.uid,
      action: detailText ? "ACTION" : "NAVIGATED",
      details: detailText || `Clicked: ${actionName}`,
      device: `${navigator.platform} (${/Android|iPhone|iPad/i.test(navigator.userAgent) ? 'Mobile' : 'Desktop'})`,
      ip: "Detecting...",
      timestamp: serverTimestamp(),
    };
    addDoc(activityRef, activityData).catch(async () => {
       const permissionError = new FirestorePermissionError({
          path: activityRef.path,
          operation: 'create',
          requestResourceData: activityData,
        });
        errorEmitter.emit('permission-error', permissionError);
    });
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      toast({ title: "Error", description: "You must be logged in", variant: "destructive" });
      return;
    }
    if (!name || !email || !branch || !password) {
      toast({ title: "Error", description: "Please fill all fields", variant: "destructive" });
      return;
    }
    
    setIsAdding(true);
    const usersRef = collection(db, "systemUsers");
    const userData = {
        name,
        email,
        password,
        role,
        branch,
        createdAt: serverTimestamp(),
    };

    addDoc(usersRef, userData)
      .then(() => {
        logAction("Add User", `Created new user profile: ${name} (${email}) at branch ${branch}`);
        setName("");
        setEmail("");
        setPassword("");
        toast({ title: "Success", description: "User registered permanently in database." });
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
    setShowPassword(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateUser = () => {
    if (!selectedUser || !db) return;
    const userRef = doc(db, "systemUsers", selectedUser.id);
    const updateData = {
        name: selectedUser.name,
        role: selectedUser.role,
        branch: selectedUser.branch,
        password: selectedUser.password
    };

    updateDoc(userRef, updateData)
      .then(() => {
        logAction("Update User", `Updated user: ${selectedUser.name}`);
        toast({ title: "Updated", description: "User profile updated successfully" });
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
    if (confirm(`Are you sure you want to delete ${userName}?`)) {
      const userRef = doc(db, "systemUsers", userId);
      deleteDoc(userRef)
        .then(() => {
          logAction("Delete User", `Deleted user: ${userName}`);
          toast({ title: "Deleted", description: "User has been removed" });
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
    }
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
            <span className="font-bold text-xl tracking-wide uppercase text-white">PORTAL ADMIN</span>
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
              <SidebarGroupLabel className="text-[#a3d133] font-bold text-sm mb-1 uppercase tracking-wider">Management</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive className="bg-white text-[#3b5998] hover:bg-white/90 rounded-l-full rounded-r-none ml-2">
                      <Link href="/users">
                        <Users className="w-5 h-5" />
                        <span>User Management</span>
                      </Link>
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
              <h1 className="text-sm font-bold text-[#3b5998] uppercase tracking-widest">
                {isEditing ? "Edit Staff Profile" : "Staff Portal Management"}
              </h1>
            </div>
          </header>
          
          <main className="p-6">
            {isEditing && selectedUser ? (
              <div className="max-w-2xl mx-auto space-y-6">
                <Button 
                  variant="ghost" 
                  onClick={() => setIsEditing(false)} 
                  className="text-[#3b5998] font-bold text-xs uppercase hover:bg-[#3b5998]/10"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back to List
                </Button>

                <Card className="border-none shadow-sm overflow-hidden">
                  <CardHeader className="bg-[#3b5998] text-white py-4 px-6">
                    <CardTitle className="text-lg font-bold flex items-center gap-2 uppercase tracking-wider">
                      <User className="w-5 h-5" /> Profile Information: {selectedUser.email}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-8 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Full Name</label>
                        <div className="relative">
                          <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                          <Input 
                            value={selectedUser.name} 
                            onChange={(e) => setSelectedUser({...selectedUser, name: e.target.value})}
                            className="pl-9 h-11 text-xs font-semibold"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Email Address</label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                          <Input 
                            value={selectedUser.email} 
                            disabled
                            className="pl-9 h-11 text-xs font-semibold bg-gray-50"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Role</label>
                        <Select 
                          value={selectedUser.role} 
                          onValueChange={(val) => setSelectedUser({...selectedUser, role: val})}
                        >
                          <SelectTrigger className="h-11 text-xs font-semibold">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ADMIN">ADMIN</SelectItem>
                            <SelectItem value="STAFF">STAFF</SelectItem>
                            <SelectItem value="RIDER">RIDER</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Branch (Cities)</label>
                        <Select 
                          value={selectedUser.branch} 
                          onValueChange={(val) => setSelectedUser({...selectedUser, branch: val})}
                        >
                          <SelectTrigger className="h-11 text-xs font-semibold">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {cities?.map((city: any) => (
                              <SelectItem key={city.id} value={city.name}>{city.name}</SelectItem>
                            ))}
                            {(!cities || cities.length === 0) && (
                              <SelectItem value="MAIN BRANCH">MAIN BRANCH</SelectItem>
                            )}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Login Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input 
                          type={showPassword ? "text" : "password"}
                          value={selectedUser.password || ""} 
                          onChange={(e) => setSelectedUser({...selectedUser, password: e.target.value})}
                          className="pl-9 pr-12 h-11 text-xs font-semibold"
                        />
                        <button 
                          type="button" 
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-3.5 text-muted-foreground hover:text-gray-700"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t">
                      <Button 
                        onClick={handleUpdateUser}
                        className="flex-1 bg-[#3b5998] hover:bg-[#3b5998]/90 text-white font-bold h-12 uppercase"
                      >
                        <Save className="w-4 h-4 mr-2" /> Save Changes
                      </Button>
                      <Button 
                        variant="destructive"
                        onClick={() => handleDeleteUser(selectedUser.id, selectedUser.name)}
                        className="flex-1 font-bold h-12 uppercase"
                      >
                        <Trash2 className="w-4 h-4 mr-2" /> Delete Account
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-4">
                  <Card className="border-none shadow-sm overflow-hidden">
                    <CardHeader className="bg-[#3b5998] text-white py-3 px-4">
                      <CardTitle className="text-sm font-bold flex items-center gap-2 uppercase tracking-wider">
                        <PlusCircle className="w-4 h-4" /> Register New Staff
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                      <form onSubmit={handleAddUser} className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Full Name</label>
                          <div className="relative">
                            <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input 
                              placeholder="Staff Name" 
                              value={name} 
                              onChange={(e) => setName(e.target.value)} 
                              className="pl-9 h-10 text-xs font-semibold"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Email Address</label>
                          <div className="relative">
                            <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input 
                              type="email"
                              placeholder="staff@cargo.com" 
                              value={email} 
                              onChange={(e) => setEmail(e.target.value)} 
                              className="pl-9 h-10 text-xs font-semibold"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Login Password</label>
                          <div className="relative">
                            <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input 
                              type="text"
                              placeholder="Set Password" 
                              value={password} 
                              onChange={(e) => setPassword(e.target.value)} 
                              className="pl-9 h-10 text-xs font-semibold"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Role</label>
                            <Select value={role} onValueChange={setRole}>
                              <SelectTrigger className="h-10 text-xs font-semibold">
                                <SelectValue placeholder="Role" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="ADMIN">ADMIN</SelectItem>
                                <SelectItem value="STAFF">STAFF</SelectItem>
                                <SelectItem value="RIDER">RIDER</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Branch (Cities)</label>
                            <Select value={branch} onValueChange={setBranch}>
                              <SelectTrigger className="h-10 text-xs font-semibold">
                                <SelectValue placeholder="Select City" />
                              </SelectTrigger>
                              <SelectContent>
                                {cities?.map((city: any) => (
                                  <SelectItem key={city.id} value={city.name}>{city.name}</SelectItem>
                                ))}
                                {(!cities || cities.length === 0) && (
                                  <SelectItem value="MAIN BRANCH">MAIN BRANCH</SelectItem>
                                )}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <Button 
                          type="submit" 
                          disabled={isAdding} 
                          className="w-full bg-[#a3d133] hover:bg-[#8eb72a] text-[#3b5998] font-bold h-10 text-xs uppercase"
                        >
                          {isAdding ? "Adding..." : "Add Permanent User"}
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                </div>

                <div className="lg:col-span-8">
                  <Card className="border-none shadow-sm overflow-hidden">
                    <CardHeader className="bg-gray-50 border-b flex flex-row items-center justify-between">
                      <CardTitle className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-[#3b5998]" /> Registered Portal Staff
                      </CardTitle>
                      <span className="text-[10px] font-bold text-[#3b5998] bg-[#3b5998]/10 px-2 py-1 rounded-full">
                        TOTAL: {systemUsers?.length || 0}
                      </span>
                    </CardHeader>
                    <CardContent className="p-0">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-gray-50/50">
                            <TableHead className="text-[10px] font-bold uppercase">Staff Member</TableHead>
                            <TableHead className="text-[10px] font-bold uppercase">Role</TableHead>
                            <TableHead className="text-[10px] font-bold uppercase">Branch</TableHead>
                            <TableHead className="text-[10px] font-bold uppercase">Created On</TableHead>
                            <TableHead className="text-[10px] font-bold uppercase text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {loadingUsers ? (
                            <TableRow><TableCell colSpan={5} className="text-center py-8 text-xs italic">Loading database...</TableCell></TableRow>
                          ) : systemUsers?.length === 0 ? (
                            <TableRow><TableCell colSpan={5} className="text-center py-8 text-xs italic">No portal users yet.</TableCell></TableRow>
                          ) : (
                            systemUsers?.map((u: any) => (
                              <TableRow key={u.id} className="hover:bg-gray-50 transition-colors">
                                <TableCell className="py-3">
                                  <div className="flex flex-col">
                                    <span className="text-xs font-bold text-gray-800 uppercase">{u.name}</span>
                                    <span className="text-[10px] text-muted-foreground">{u.email}</span>
                                  </div>
                                </TableCell>
                                <TableCell className="py-3">
                                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                                    u.role === 'ADMIN' ? 'bg-red-50 text-red-600 border-red-100' : 
                                    u.role === 'RIDER' ? 'bg-orange-50 text-orange-600 border-orange-100' :
                                    'bg-blue-50 text-blue-600 border-blue-100'
                                  }`}>
                                    {u.role}
                                  </span>
                                </TableCell>
                                <TableCell className="py-3 text-[10px] font-semibold text-gray-600 uppercase">
                                  {u.branch}
                                </TableCell>
                                <TableCell className="py-3 text-[10px] text-muted-foreground">
                                  {u.createdAt?.toDate().toLocaleDateString()}
                                </TableCell>
                                <TableCell className="py-3 text-right">
                                  <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    onClick={() => handleEditClick(u)}
                                    className="h-8 w-8 text-[#3b5998] hover:bg-[#3b5998]/10"
                                  >
                                    <Eye className="w-4 h-4" />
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
              </div>
            )}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
