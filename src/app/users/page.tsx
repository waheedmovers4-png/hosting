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
  User,
  ShieldCheck,
  Building2,
  Mail,
  Lock,
  EyeOff
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHeader, TableRow, TableHead } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useAuth, useFirestore, useCollection, useUser } from "@/firebase";
import { collection, addDoc, serverTimestamp, query, orderBy, deleteDoc, doc, updateDoc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { toast } from "@/hooks/use-toast";

export default function UserManagementPage() {
  const db = useFirestore();
  const auth = useAuth();
  const { user: currentUser } = useUser();
  const router = useRouter();
  
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [role, setRole] = React.useState("STAFF");
  const [branch, setBranch] = React.useState("");
  const [isAdding, setIsAdding] = React.useState(false);

  // Edit State
  const [selectedUser, setSelectedUser] = React.useState<any>(null);
  const [showEditDialog, setShowEditDialog] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);

  // Query for system users
  const usersQuery = React.useMemo(() => {
    return query(collection(db, "systemUsers"), orderBy("createdAt", "desc"));
  }, [db]);

  // Query for cities to use as branches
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

  const logAction = async (actionName: string, detailText?: string) => {
    if (!currentUser) return;
    addDoc(collection(db, "userActivity"), {
      userId: currentUser.uid,
      userName: currentUser.email || currentUser.uid,
      action: detailText ? "ACTION" : "NAVIGATED",
      details: detailText || `Clicked: ${actionName}`,
      device: `${navigator.platform} (${/Android|iPhone|iPad/i.test(navigator.userAgent) ? 'Mobile' : 'Desktop'})`,
      ip: "Detecting...",
      timestamp: serverTimestamp(),
    });
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !branch || !password) {
      toast({ title: "Error", description: "Please fill all fields", variant: "destructive" });
      return;
    }
    
    setIsAdding(true);
    try {
      addDoc(collection(db, "systemUsers"), {
        name,
        email,
        password, // Storing for management view as requested
        role,
        branch,
        createdAt: serverTimestamp(),
      });
      
      logAction("Add User", `Created new user profile: ${name} (${email}) at branch ${branch}`);
      setName("");
      setEmail("");
      setPassword("");
      toast({ title: "Success", description: "User added successfully" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to add user", variant: "destructive" });
    } finally {
      setIsAdding(false);
    }
  };

  const handleEditClick = (u: any) => {
    setSelectedUser(u);
    setShowEditDialog(true);
    setShowPassword(false);
  };

  const handleUpdateUser = async () => {
    if (!selectedUser) return;
    try {
      const userRef = doc(db, "systemUsers", selectedUser.id);
      await updateDoc(userRef, {
        name: selectedUser.name,
        email: selectedUser.email,
        role: selectedUser.role,
        branch: selectedUser.branch,
        password: selectedUser.password
      });
      logAction("Update User", `Updated user: ${selectedUser.name}`);
      toast({ title: "Updated", description: "User profile updated successfully" });
      setShowEditDialog(false);
    } catch (error) {
      toast({ title: "Error", description: "Failed to update user", variant: "destructive" });
    }
  };

  const handleDeleteUser = (userId: string, userName: string) => {
    deleteDoc(doc(db, "systemUsers", userId));
    logAction("Delete User", `Deleted user: ${userName}`);
    toast({ title: "Deleted", description: "User has been removed" });
    setShowEditDialog(false);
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
                    <SidebarMenuButton onClick={() => logAction("Account Management")} className="text-white hover:bg-white/10">
                      <CreditCard className="w-5 h-5" />
                      <span>Account Management</span>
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
              <h1 className="text-sm font-bold text-[#3b5998] uppercase tracking-widest">User Management</h1>
            </div>
          </header>
          
          <main className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4">
              <Card className="border-none shadow-sm overflow-hidden">
                <CardHeader className="bg-[#3b5998] text-white py-3 px-4">
                  <CardTitle className="text-sm font-bold flex items-center gap-2 uppercase tracking-wider">
                    <PlusCircle className="w-4 h-4" /> Add New Staff
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <form onSubmit={handleAddUser} className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Full Name</label>
                      <div className="relative">
                        <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input 
                          placeholder="e.g. ALI KHAN" 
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
                          placeholder="e.g. ali@cargo.com" 
                          value={email} 
                          onChange={(e) => setEmail(e.target.value)} 
                          className="pl-9 h-10 text-xs font-semibold"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Initial Password</label>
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
                        <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Branch</label>
                        <Select value={branch} onValueChange={setBranch}>
                          <SelectTrigger className="h-10 text-xs font-semibold">
                            <SelectValue placeholder="Select Branch" />
                          </SelectTrigger>
                          <SelectContent>
                            {cities?.map((city: any) => (
                              <SelectItem key={city.id} value={city.name}>{city.name}</SelectItem>
                            ))}
                            {(!cities || cities.length === 0) && (
                              <SelectItem value="KHI-CANTT">KHI-CANTT</SelectItem>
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
                      {isAdding ? "Adding..." : "Register User"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-8">
              <Card className="border-none shadow-sm overflow-hidden">
                <CardHeader className="bg-gray-50 border-b flex flex-row items-center justify-between">
                  <CardTitle className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#3b5998]" /> Registered Portal Users
                  </CardTitle>
                  <span className="text-[10px] font-bold text-[#3b5998] bg-[#3b5998]/10 px-2 py-1 rounded-full">
                    ACTIVE: {systemUsers?.length || 0}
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
                        <TableRow><TableCell colSpan={5} className="text-center py-8 text-xs italic">Loading staff...</TableCell></TableRow>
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
                            <TableCell className="py-3 text-[10px] font-semibold text-gray-600">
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
                                title="View/Edit Profile"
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
          </main>
        </SidebarInset>
      </div>

      {/* Edit/View Profile Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-[#3b5998] uppercase">Staff Profile Details</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">Full Name</label>
                <Input 
                  value={selectedUser.name} 
                  onChange={(e) => setSelectedUser({...selectedUser, name: e.target.value})}
                  className="text-xs font-semibold"
                />
              </div>
              <div className="grid gap-2">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">Email Address</label>
                <Input 
                  value={selectedUser.email} 
                  onChange={(e) => setSelectedUser({...selectedUser, email: e.target.value})}
                  className="text-xs font-semibold"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase">Role</label>
                  <Select 
                    value={selectedUser.role} 
                    onValueChange={(val) => setSelectedUser({...selectedUser, role: val})}
                  >
                    <SelectTrigger className="text-xs font-semibold">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ADMIN">ADMIN</SelectItem>
                      <SelectItem value="STAFF">STAFF</SelectItem>
                      <SelectItem value="RIDER">RIDER</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase">Branch</label>
                  <Select 
                    value={selectedUser.branch} 
                    onValueChange={(val) => setSelectedUser({...selectedUser, branch: val})}
                  >
                    <SelectTrigger className="text-xs font-semibold">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {cities?.map((city: any) => (
                        <SelectItem key={city.id} value={city.name}>{city.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-2">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">Password</label>
                <div className="relative">
                  <Input 
                    type={showPassword ? "text" : "password"} 
                    value={selectedUser.password || "No Password Set"} 
                    onChange={(e) => setSelectedUser({...selectedUser, password: e.target.value})}
                    className="text-xs font-semibold pr-10"
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-muted-foreground hover:text-gray-700"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
          )}
          <DialogFooter className="flex flex-col gap-2 sm:flex-row justify-between w-full">
            <Button 
              variant="destructive" 
              className="text-[10px] font-bold uppercase h-9"
              onClick={() => handleDeleteUser(selectedUser.id, selectedUser.name)}
            >
              <Trash2 className="w-3 h-3 mr-1" /> Delete User
            </Button>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={() => setShowEditDialog(false)}
                className="text-[10px] font-bold uppercase h-9"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleUpdateUser}
                className="bg-[#3b5998] hover:bg-[#3b5998]/90 text-white text-[10px] font-bold uppercase h-9"
              >
                Update Profile
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SidebarProvider>
  );
}
