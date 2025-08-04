// src/app/dashboard/layout.tsx
import ClientProviders from "@/components/ClientProviders";
import { Sidebar } from "@/components/sideNav";
import { AuthProvider } from "@/lib/auth";

export default function DashboardWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
   <AuthProvider>
      <ClientProviders>
        <div className="flex min-h-screen bg-background">
          <Sidebar />
          <main className="flex-1 px-4 sm:px-6 lg:px-8 lg:pl-80">
            <div className="py-6">
              {children}
            </div>
          </main>
        </div>
      </ClientProviders>
    </AuthProvider>
  );
}
