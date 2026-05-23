
import { LoginForm } from "@/components/login-form";
import { Toaster } from "@/components/ui/toaster";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function Home() {
  const bgImage = PlaceHolderImages.find(img => img.id === 'logistics-bg');

  return (
    <main className="relative min-h-screen flex items-center justify-center p-6 bg-[#f8f9fb]">
      {/* Subtle Background Pattern or Image Overlay */}
      <div className="absolute inset-0 z-0 overflow-hidden opacity-5 pointer-events-none">
        {bgImage && (
          <Image
            src={bgImage.imageUrl}
            alt="Background"
            fill
            className="object-cover grayscale"
            data-ai-hint={bgImage.imageHint}
          />
        )}
      </div>

      <div className="relative z-10 w-full flex flex-col items-center">
        <LoginForm />
        
        <footer className="mt-12 text-sm text-muted-foreground font-medium opacity-60">
          &copy; {new Date().getFullYear()} VoyageVault Logistics Solutions. All rights reserved.
        </footer>
      </div>
      
      <Toaster />
    </main>
  );
}
