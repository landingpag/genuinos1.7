"use client";

import { AdminAuth } from "@/components/admin-auth";
import { AdminDashboard } from "@/components/admin-dashboard";
import { useAgendaStore } from "@/lib/store";

export default function AdminReportesPage() {
  const store = useAgendaStore();

  return (
    <AdminAuth description="Acceso privado para ver reportes de Genuinos Mid.">
      <AdminDashboard store={store} initialTab="reportes" />
    </AdminAuth>
  );
}
