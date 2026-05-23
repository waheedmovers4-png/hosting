
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { ShieldCheck, ArrowRight, Loader2, UserPlus } from "lucide-react";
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

  // Prevent hydration mismatch
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const recordSession = async (userId: string, email: string) => {
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    const deviceType = isMobile ? 'Mobile' : 'Desktop';
    const sessionId = `${userId}_${deviceType}`;
    
    try {
      await setDoc(doc(db, "userSessions", sessionId), {
        userId,
        email,
        device: `${deviceType} (${navigator.platform})`,
        lastActive: serverTimestamp(),
        status: 'online',
      }, { merge: true });
    } catch (e) {
      console.error("Error recording session", e);
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    try {
      if (isRegistering) {
        const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
        await recordSession(userCredential.user.uid, values.email);
        toast({
          title: "Account Created",
          description: "Welcome to cargo portal! Your account has been successfully set up.",
        });
      } else {
        const userCredential = await signInWithEmailAndPassword(auth, values.email, values.password);
        await recordSession(userCredential.user.uid, values.email);
        toast({
          title: "Access Granted",
          description: "Welcome back to cargo portal.",
        });
      }
      router.push("/dashboard");
    } catch (error: any) {
      let errorMessage = error.message;
      
      if (error.code === 'auth/invalid-credential') {
        errorMessage = "Invalid email or password. If you don't have an account, please click 'Sign Up' below.";
      } else if (error.code === 'auth/email-already-in-use') {
        errorMessage = "This email is already in use. Please sign in instead.";
      }

      toast({
        variant: "destructive",
        title: isRegistering ? "Registration Failed" : "Authentication Failed",
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  }

  if (!mounted) return (
    <Card className="w-full max-w-md h-[400px] flex items-center justify-center border-none shadow-none">
      <Loader2 className="w-8 h-8 animate-spin text-primary opacity-20" />
    </Card>
  );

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
          {isRegistering 
            ? "Create a new account to access the logistics portal" 
            : "Enter your credentials to access the logistics portal"}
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
                    <Input 
                      placeholder="name@company.com" 
                      {...field} 
                      className="bg-secondary/50 border-transparent focus:bg-background transition-all"
                    />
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
                  <div className="flex items-center justify-between">
                    <FormLabel className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">Password</FormLabel>
                    {!isRegistering && (
                      <button type="button" className="text-xs text-accent hover:underline font-medium">Forgot Password?</button>
                    )}
                  </div>
                  <FormControl>
                    <Input 
                      type="password" 
                      placeholder="••••••••" 
                      {...field} 
                      className="bg-secondary/50 border-transparent focus:bg-background transition-all"
                    />
                  </FormControl>
                  <FormMessage className="text-[11px]" />
                </FormItem>
              )}
            />
            <Button 
              type="submit" 
              className="w-full h-11 bg-primary hover:bg-primary/90 transition-transform active:scale-[0.98] font-semibold"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <>
                  {isRegistering ? "Register Account" : "Secure Login"}
                  {isRegistering ? <UserPlus className="w-4 h-4 ml-2" /> : <ArrowRight className="w-4 h-4 ml-2" />}
                </>
              )}
            </Button>
          </form>
        </Form>
        <div className="mt-8 pt-6 border-t text-center">
          <p className="text-sm text-muted-foreground">
            {isRegistering ? "Already have an account?" : "Don't have an account?"}{" "}
            <button 
              onClick={() => {
                setIsRegistering(!isRegistering);
                form.reset();
              }}
              className="text-accent font-semibold hover:underline"
            >
              {isRegistering ? "Sign In" : "Sign Up"}
            </button>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
