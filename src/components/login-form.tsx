
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { ShieldCheck, Loader2 } from "lucide-react";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { useAuth, useFirestore } from "@/firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  email: z.string().email({
    message: "Please enter a valid email address.",
  }),
  password: z.string().min(8, {
    message: "Password must be at least 8 characters.",
  }),
});

export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(false);
  const [isRegistering, setIsRegistering] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const auth = useAuth();
  const db = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const syncUserToFirestore = (userId: string, email: string, password?: string) => {
    const userRef = doc(db, "systemUsers", userId);
    // Assign ADMIN role specifically to the requested email
    const role = email.toLowerCase() === "salmankhaskheli885@gmail.com" ? "ADMIN" : "STAFF";
    
    setDoc(userRef, {
      name: email.split('@')[0].toUpperCase(),
      email: email,
      role: role,
      branch: "KHI-CANTT",
      password: password || "********", 
      lastLogin: serverTimestamp(),
      updatedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    }, { merge: true }).catch(err => console.warn("Firestore sync error:", err));
  };

  const recordSession = (userId: string, email: string) => {
    const isMobile = typeof navigator !== 'undefined' && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    const deviceType = isMobile ? 'Mobile' : 'Desktop';
    const sessionId = `${userId}_${deviceType}`;
    
    setDoc(doc(db, "userSessions", sessionId), {
      userId,
      email,
      device: `${deviceType} (${typeof navigator !== 'undefined' ? navigator.platform : 'Unknown'})`,
      lastActive: serverTimestamp(),
      status: 'online',
    }, { merge: true }).catch(err => console.warn("Session record error:", err));
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    try {
      if (isRegistering) {
        const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
        syncUserToFirestore(userCredential.user.uid, values.email, values.password);
        recordSession(userCredential.user.uid, values.email);
        toast({
          title: "Account Created",
          description: "Welcome! Your account is now synced with the database.",
        });
      } else {
        const userCredential = await signInWithEmailAndPassword(auth, values.email, values.password);
        syncUserToFirestore(userCredential.user.uid, values.email, values.password);
        recordSession(userCredential.user.uid, values.email);
        toast({
          title: "Access Granted",
          description: "Welcome back to cargo portal.",
        });
      }
      router.push("/dashboard");
    } catch (error: any) {
      console.error("Auth Error:", error);
      let errorMessage = "An unexpected error occurred.";
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = "This email is already in use. Please sign in instead.";
        setIsRegistering(false); 
      } else if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password') {
        errorMessage = "Invalid email or password.";
      } else if (error.code === 'auth/user-not-found') {
        errorMessage = "No account found with this email.";
      }
      toast({
        variant: "destructive",
        title: "Authentication Failed",
        description: errorMessage,
      });
      setIsLoading(false);
    }
  }

  if (!mounted) return null;

  return (
    <Card className="w-full max-w-md login-card-shadow border-none animate-in-fade">
      <CardHeader className="space-y-1 text-center">
        <div className="flex justify-center mb-4">
          <div className="bg-primary/10 p-3 rounded-xl">
            <ShieldCheck className="w-8 h-8 text-primary" />
          </div>
        </div>
        <CardTitle className="text-2xl font-bold tracking-tight text-foreground">cargo portal</CardTitle>
        <CardDescription className="text-muted-foreground">
          {isRegistering ? "Create a new account" : "Sign in to your account"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">Email Address</FormLabel>
                  <FormControl>
                    <Input placeholder="name@company.com" {...field} className="bg-secondary/50 border-transparent focus:bg-background transition-all" />
                  </FormControl>
                  <FormMessage className="text-[11px]" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">Password</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" {...field} className="bg-secondary/50 border-transparent focus:bg-background transition-all" />
                  </FormControl>
                  <FormMessage className="text-[11px]" />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full h-11 bg-primary hover:bg-primary/90 font-semibold" disabled={isLoading}>
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : (isRegistering ? "Register Account" : "Secure Login")}
            </Button>
          </form>
        </Form>
        <div className="mt-8 pt-6 border-t text-center">
          <p className="text-sm text-muted-foreground">
            {isRegistering ? "Already have an account?" : "Don't have an account?"}{" "}
            <button onClick={() => setIsRegistering(!isRegistering)} className="text-accent font-semibold hover:underline">
              {isRegistering ? "Sign In" : "Sign Up"}
            </button>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
