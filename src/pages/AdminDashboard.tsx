import { Routes, Route } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/AdminSidebar";
import Overview from "./admin/Overview";
import InvestorManagement from "./admin/InvestorManagement";
import EMIUserManagement from "./admin/EMIUserManagement";
import History from "./admin/History";
import ProfitRecords from "./admin/ProfitRecords";
import Settings from "./admin/Settings";
import EmiUserRequest from "./admin/EmiUserRequest";
import InvestorRequests from "./admin/InvestorRequest";
import PlatformManagement from "./admin/PlatformManagement";

const AdminDashboard = () => {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AdminSidebar />
        <main className="flex-1 overflow-auto">
          <header className="h-14 flex items-center border-b border-border px-4 bg-card/50 backdrop-blur-sm sticky top-0 z-10">
            <SidebarTrigger className="mr-4" />
            <span className="text-sm font-medium text-muted-foreground">Admin Panel</span>
          </header>
          <div className="p-6">
            <Routes>
              <Route index element={<Overview />} />
              <Route path="platform" element={<PlatformManagement />} />
              <Route path="investors" element={<InvestorManagement />} />
              <Route path="emi-users" element={<EMIUserManagement />} />
              <Route path="history" element={<History />} />
              <Route path="profits" element={<ProfitRecords />} />
              <Route path="emi-requests" element={<EmiUserRequest />} />
              <Route path="investor-requests" element={<InvestorRequests />} />
              <Route path="settings" element={<Settings />} />
            </Routes>
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
};

export default AdminDashboard;
