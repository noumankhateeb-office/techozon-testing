//You're trying to use AuthProvider (which is a Client Component) in your RootLayout, but Next.js App Router layouts are server components by default.

//⚠️ You can't use hooks or client-only components like AuthProvider directly inside a layout.tsx without marking it as "use client", and layouts should remain server components for best performance.

"use client"

import { AuthProvider } from "@/lib/auth";
import { Toaster } from "@/components/ui/sonner";

export default function ClientProviders({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <Toaster />
      {children}
    </AuthProvider>
  );
}


