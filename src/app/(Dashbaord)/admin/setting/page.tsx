"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export default function ComingSoonPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <div className="text-center space-y-8 max-w-2xl mx-auto">
        <h1 className="text-4xl md:text-6xl font-bold text-primary">
          Coming Soon!
        </h1>
        
        <div className="relative w-64 h-64 mx-auto">
          <Image
            src="/coming-soon.svg"
            alt="Coming Soon Illustration"
            fill
            className="object-contain"
            priority
          />
        </div>

        <p className="text-xl text-muted-foreground">
          We're working hard to bring you an amazing settings experience. Stay tuned!
        </p>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            In the meantime, you can return to the dashboard or explore other sections.
          </p>
          
          <Button
            onClick={() => router.back()}
            variant="outline"
            className="min-w-[200px]"
          >
            Go Back
          </Button>
        </div>
      </div>
    </div>
  );
}
