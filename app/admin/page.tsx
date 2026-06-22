"use client";

import { AdminAuth } from "@/components/admin-auth";
import { AdminDashboard } from "@/components/admin-dashboard";
import { useAgendaStore } from "@/lib/store";

export default function AdminPage() {
  const store = useAgendaStore();

  return (
    <AdminAuth description="Acceso privado para administrar citas, servicios y barberos de Genuinos Mid.">
      <AdminDashboard store={store} />
    </AdminAuth>
  );
}
