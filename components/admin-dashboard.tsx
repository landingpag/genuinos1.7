"use client";

import {
  BadgeDollarSign,
  BarChart3,
  Bell,
  CalendarDays,
  CalendarPlus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  CreditCard,
  Download,
  HelpCircle,
  Home,
  Menu,
  Maximize2,
  MessageCircle,
  Minus,
  MoreHorizontal,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  Save,
  Scissors,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  Trash2,
  UserPlus,
  UsersRound,
  WalletCards,
  X
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { FormEvent, ReactNode, useEffect, useState } from "react";
import { AgendaStore, createGoogleCalendarUrl, createWhatsAppUrl, formatDate, formatMoney, todayIso } from "@/lib/store";
import { AppointmentStatus, PaymentMethod } from "@/lib/types";
import { Badge, Button, Field, Input, Select, Stat, Textarea } from "@/components/ui";

const statuses: AppointmentStatus[] = ["pendiente", "confirmada", "atendida", "cancelada"];
const payments: PaymentMethod[] = ["Efectivo", "Tarjeta", "Transferencia", "Mixto"];
const laborDayOptions = [
  { value: 0, label: "Dom" },
  { value: 1, label: "Lun" },
  { value: 2, label: "Mar" },
  { value: 3, label: "Mié" },
  { value: 4, label: "Jue" },
  { value: 5, label: "Vie" },
  { value: 6, label: "Sáb" }
];
type CalendarSlot = { barberId: string; time: string };
type CalendarMode = "day" | "week";

export function AdminDashboard({ store, initialTab = "agenda" }: { store: AgendaStore; initialTab?: string }) {
  const [tab, setTab] = useState(initialTab);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const todaysAppointments = store.appointments.filter((appointment) => appointment.date === todayIso());
  const todaySales = store.sales.filter((sale) => sale.createdAt.slice(0, 10) === todayIso());
  const weeklySales = store.sales.filter((sale) => isDateInWeek(sale.createdAt.slice(0, 10), todayIso()));
  const totalToday = todaySales.reduce((sum, sale) => sum + sale.total, 0);
  const totalWeek = weeklySales.reduce((sum, sale) => sum + sale.total, 0);
  const attended = todaysAppointments.filter((appointment) => appointment.status === "atendida").length;
  const iosCards = store.clients.filter((client) => client.iosWalletInstalled).length;
  const googleCards = store.clients.filter((client) => client.googleWalletInstalled).length;
  const lowStock = store.products.filter((product) => product.stock <= product.minStock).length;
  const totalStock = store.products.reduce((sum, product) => sum + product.stock, 0);
  const operationStats = getOperationStats(tab, {
    todaysAppointments: todaysAppointments.length,
    attended,
    totalToday,
    totalWeek,
    totalClients: store.clients.length,
    iosCards,
    googleCards,
    totalStock,
    lowStock
  });

  useEffect(() => {
    if (!store.notice) return;
    const timer = window.setTimeout(() => store.clearNotice(), 1800);
    return () => window.clearTimeout(timer);
  }, [store]);

  function changeTab(nextTab: string) {
    setTab(nextTab);
    if (typeof window !== "undefined") {
      const targetPath = nextTab === "reportes" ? "/admin/reportes" : "/admin";
      if (window.location.pathname !== targetPath) {
        window.history.pushState(null, "", targetPath);
      }
    }
  }

  return (
    <section className={`min-h-screen text-ink ${tab === "inicio" ? "bg-[#f7f7f5]" : "bg-[#f3f7f6]"}`}>
      {store.error ? (
        <div className="border-b border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
          {store.error}
        </div>
      ) : null}
      {store.notice ? (
        <div className="fixed right-4 top-4 z-[60] rounded-md border border-green-200 bg-white px-4 py-3 text-sm font-semibold text-green-800 shadow-premium">
          {store.notice.message}
        </div>
      ) : null}
      <header className="sticky top-0 z-40 flex min-h-16 items-center justify-between gap-4 bg-[#0f2f33] px-4 text-white shadow-sm">
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={() => changeTab("inicio")}
            className={`grid size-10 place-items-center rounded-md transition ${
              tab === "inicio" ? "bg-white text-[#0f2f33]" : "bg-white/8 text-white hover:bg-white/12"
            }`}
            title="Inicio"
            aria-label="Abrir dashboard de inicio"
          >
            <Home size={21} />
          </button>
          <nav className="hidden items-center gap-1 lg:flex">
            {([
              ["agenda", CalendarDays, "Agenda"],
              ["pos", BadgeDollarSign, "Ventas"],
              ["clientes", WalletCards, "Clientes"],
              ["servicios", Scissors, "Productos"],
              ["reportes", BarChart3, "Reportes"],
              ["barberos", UsersRound, "Administración"]
            ] as [string, LucideIcon, string][]).map(([id, Icon, label]) => (
              <button
                key={id}
                onClick={() => changeTab(id)}
                className={`inline-flex min-h-10 items-center gap-2 rounded-md px-3 text-sm font-semibold transition ${
                  tab === id ? "bg-white/12 text-white" : "text-white/70 hover:bg-white/8 hover:text-white"
                }`}
              >
                <Icon size={17} />
                {label}
                {id !== "agenda" ? <ChevronDown size={15} className="opacity-70" /> : null}
              </button>
            ))}
          </nav>
          <select
            className="min-h-10 rounded-md border border-white/15 bg-[#143f43] px-3 text-sm font-semibold text-white lg:hidden"
            value={tab}
            onChange={(event) => changeTab(event.target.value)}
            aria-label="Sección"
          >
            <option value="inicio">Inicio</option>
            <option value="agenda">Agenda</option>
            <option value="pos">Ventas</option>
            <option value="clientes">Clientes</option>
            <option value="servicios">Productos</option>
            <option value="reportes">Reportes</option>
            <option value="barberos">Administración</option>
          </select>
        </div>
        <div className="flex items-center gap-3">
          {tab !== "agenda" ? (
            <button
              className="grid size-10 place-items-center rounded-md bg-white/8 text-white/80 hover:bg-white/12"
              title="Buscar"
              onClick={() => setSearchOpen(true)}
            >
              <Search size={21} />
            </button>
          ) : null}
          {tab !== "agenda" ? (
            <button
              className="grid size-10 place-items-center rounded-md text-white/80 hover:bg-white/8"
              title="Configuración"
              onClick={() => setSettingsOpen(true)}
            >
              <Settings size={21} />
            </button>
          ) : null}
          <div className="grid size-10 place-items-center rounded-full bg-white font-semibold text-[#17232b]">GM</div>
        </div>
      </header>

      {tab === "inicio" ? (
        <HomeDashboard store={store} onTabChange={changeTab} />
      ) : tab === "agenda" ? (
        <AppointmentsModule store={store} onTabChange={changeTab} />
      ) : tab === "barberos" || tab === "reportes" || tab === "pos" ? (
        <div className="mx-auto max-w-7xl p-4 sm:p-6">
          <main className={tab === "pos" ? "" : "rounded-lg bg-smoke p-4 text-ink shadow-sm sm:p-5"}>
            {tab === "barberos" ? <AdministrationModule store={store} /> : null}
            {tab === "reportes" ? <ReportesPage store={store} /> : null}
            {tab === "pos" ? <PosModule store={store} /> : null}
          </main>
        </div>
      ) : (
        <div className="mx-auto max-w-7xl p-4 sm:p-6">
          <div className="grid gap-6 rounded-lg bg-coal p-5 text-white shadow-premium lg:grid-cols-[260px_1fr]">
            <aside className="space-y-5">
              <div>
                <p className="text-sm font-semibold uppercase text-gold">Panel administrativo</p>
                <h2 className="mt-2 text-2xl font-semibold">{operationStats.title}</h2>
              </div>
              <div className="grid gap-3">
                {operationStats.stats.map((item) => (
                  <Stat key={item.label} tone="dark" label={item.label} value={item.value} />
                ))}
              </div>
              <Button variant="secondary" onClick={store.resetDemoData}>
                <RotateCcw size={17} />
                Reiniciar demo
              </Button>
            </aside>
            <main className="min-w-0 rounded-lg bg-smoke p-4 text-ink sm:p-5">
              {tab === "servicios" ? <ProductsModule store={store} /> : null}
              {tab === "pos" ? <PosModule store={store} /> : null}
              {tab === "clientes" ? <ClientsModule store={store} /> : null}
            </main>
          </div>
        </div>
      )}
      {searchOpen ? <GlobalSearchModal store={store} onClose={() => setSearchOpen(false)} /> : null}
      {settingsOpen ? <AgendaSettingsModal store={store} onClose={() => setSettingsOpen(false)} /> : null}
    </section>
  );
}

function HomeDashboard({ store, onTabChange }: { store: AgendaStore; onTabChange: (tab: string) => void }) {
  const today = todayIso();
  const todaysAppointments = store.appointments
    .filter((appointment) => appointment.date === today)
    .sort((a, b) => a.time.localeCompare(b.time));
  const todayBlocks = store.blocks
    .filter((block) => block.date === today)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  const todayTickets = (store.tickets ?? []).filter((ticket) => ticket.createdAt.slice(0, 10) === today);
  const todaySales = store.sales.filter((sale) => sale.createdAt.slice(0, 10) === today);
  const totalToday = todayTickets.reduce((sum, ticket) => sum + ticket.total, 0) || todaySales.reduce((sum, sale) => sum + sale.total, 0);
  const confirmed = todaysAppointments.filter((appointment) => appointment.status === "confirmada").length;
  const pending = todaysAppointments.filter((appointment) => appointment.status === "pendiente").length;
  const activeBarbers = store.barbers.filter((barber) => barber.active);
  const capacity = Math.max(activeBarbers.length * 8, 1);
  const occupancy = Math.min(Math.round((todaysAppointments.length / capacity) * 100), 100);
  const topAppointments = todaysAppointments.slice(0, 3);
  const primaryBarber = activeBarbers[0]?.name ?? "Ramón";
  const displayDate = formatLongDate(today);

  const quickActions = [
    { label: "Nueva cita", icon: <CalendarPlus size={24} />, tab: "agenda", primary: true },
    { label: "Punto de venta", icon: <Printer size={24} />, tab: "pos" },
    { label: "Clientes", icon: <UsersRound size={24} />, tab: "clientes" },
    { label: "Tarjeta de lealtad", icon: <WalletCards size={24} />, tab: "clientes" },
    { label: "Enviar WhatsApp", icon: <MessageCircle size={24} />, tab: "clientes" },
    { label: "Más acciones", icon: <MoreHorizontal size={24} />, tab: "barberos" }
  ];

  return (
    <div className="mx-auto min-h-[calc(100vh-64px)] max-w-[1560px]">
      <main className="min-w-0">
        <div className="hidden min-h-16 items-center justify-end gap-4 border-b border-black/5 bg-white px-6 lg:flex">
          <div className="flex min-h-10 w-full max-w-sm items-center gap-2 rounded-md border border-black/10 bg-[#f8faf9] px-3 text-sm text-steel/60">
            <Search size={17} />
            Buscar clientes, citas...
          </div>
          <Bell size={22} className="text-steel/70" />
          <CalendarDays size={22} className="text-steel/70" />
          <div className="grid size-10 place-items-center rounded-full bg-[#0f2f33] font-semibold text-white">GM</div>
          <div>
            <p className="font-semibold">{primaryBarber}</p>
            <p className="text-xs text-steel/60">Administrador</p>
          </div>
        </div>

        <div className="px-4 pb-24 pt-4 sm:px-6 lg:px-8 lg:pb-8 lg:pt-8">
          <section className="relative overflow-hidden rounded-b-[28px] bg-[#062d2f] bg-[url('https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=1400&q=80')] bg-cover bg-center px-5 pb-24 pt-6 text-white shadow-premium lg:hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-black/78 via-black/46 to-black/10" />
            <div className="relative flex items-center justify-between">
              <Menu size={30} />
              <div className="text-center leading-tight tracking-[0.24em]">
                <p className="text-lg font-semibold">GENUINOS</p>
                <p className="text-xs tracking-[0.32em]">MID</p>
              </div>
              <button type="button" className="grid size-12 place-items-center rounded-full bg-white font-bold text-[#0f2f33]">GM</button>
            </div>
            <div className="relative mt-12">
              <p className="text-lg text-white/82">{displayDate}</p>
              <h1 className="mt-3 text-4xl font-bold leading-tight">Buen día, bienvenido!</h1>
              <p className="mt-4 text-xl text-white/86">Así va tu día en Genuinos MID</p>
            </div>
          </section>

          <div className="hidden lg:block">
            <p className="text-3xl font-bold">Buen día, bienvenido!</p>
            <p className="mt-2 text-lg text-steel/70">{displayDate}</p>
          </div>

          <div className="-mt-16 grid grid-cols-2 gap-3 pb-2 sm:grid-cols-4 lg:mt-7">
            <HomeMetricCard icon={<CalendarDays size={25} />} label="Citas hoy" value={String(todaysAppointments.length)} detail={`${confirmed} confirmadas`} accent="teal" mini="spark" />
            <HomeMetricCard icon={<CircleDollarSign size={25} />} label="Ventas hoy" value={formatMoney(totalToday)} detail="+18% vs ayer" accent="green" mini="spark" />
            <HomeMetricCard icon={<UserPlus size={25} />} label="Pendientes" value={String(pending)} detail="Por confirmar" accent="amber" mini="dots" />
            <HomeMetricCard icon={<BarChart3 size={25} />} label="Ocupación" value={`${occupancy}%`} detail={occupancy >= 75 ? "Muy bien" : "En progreso"} accent="blue" progress={occupancy} />
          </div>

          <div className="mt-4 grid gap-5 xl:grid-cols-[minmax(0,1fr)_410px]">
            <div className="grid gap-5">
              <section className="rounded-lg bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-xl font-bold">Próximas citas</h2>
                  <button type="button" className="inline-flex items-center gap-2 text-sm font-semibold text-[#0f766e]" onClick={() => onTabChange("agenda")}>
                    Ver agenda <ChevronRight size={17} />
                  </button>
                </div>
                <div className="mt-4 divide-y divide-black/5">
                  {topAppointments.map((appointment) => (
                    <HomeAppointmentRow key={appointment.id} store={store} appointment={appointment} />
                  ))}
                  {todayBlocks.slice(0, Math.max(0, 3 - topAppointments.length)).map((block) => (
                    <div key={block.id} className="grid grid-cols-[90px_1fr_auto] items-center gap-3 py-3 sm:grid-cols-[120px_1fr_120px_auto]">
                      <div className="rounded-l-md border-l-4 border-zinc-300 bg-zinc-50 px-3 py-3 text-center">
                        <p className="text-xl font-bold">{block.startTime}</p>
                        <p className="text-sm text-steel/70">Hoy</p>
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold">Bloqueo</p>
                        <p className="text-sm text-steel/70">{block.startTime} - {block.endTime}</p>
                      </div>
                      <Badge className="hidden bg-zinc-100 text-zinc-700 sm:inline-flex">Bloqueado</Badge>
                      <MoreHorizontal size={20} className="text-steel/50" />
                    </div>
                  ))}
                  {!topAppointments.length && !todayBlocks.length ? <p className="py-6 text-sm text-steel/60">No hay citas para hoy.</p> : null}
                </div>
              </section>

              <section className="rounded-lg bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-xl font-bold">Desempeño del equipo</h2>
                  <button type="button" className="inline-flex items-center gap-2 text-sm font-semibold text-[#0f766e]" onClick={() => onTabChange("barberos")}>
                    Ver equipo <ChevronRight size={17} />
                  </button>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 pb-2 sm:grid-cols-4">
                  {activeBarbers.slice(0, 3).map((barber) => {
                    const count = todaysAppointments.filter((appointment) => appointment.barberId === barber.id).length;
                    const load = Math.min(Math.round((count / 8) * 100), 100);
                    return <BarberPerformanceCard key={barber.id} name={barber.name} count={count} load={load} selected={barber.id === activeBarbers[0]?.id} />;
                  })}
                  <button type="button" onClick={() => onTabChange("barberos")} className="grid min-h-[150px] place-items-center rounded-lg border border-dashed border-black/20 bg-white p-4 text-center font-bold shadow-sm">
                    <span className="grid size-16 place-items-center rounded-full border border-dashed border-black/25 text-3xl font-light">+</span>
                    Agregar barbero
                  </button>
                </div>
              </section>
            </div>

            <aside className="grid gap-5">
              <section className="rounded-lg bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold">Acciones rápidas</h2>
                  <Settings size={18} className="text-steel/60" />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {quickActions.map((action) => (
                    <button
                      key={action.label}
                      type="button"
                      onClick={() => onTabChange(action.tab)}
                      className={`grid min-h-24 place-items-center rounded-lg p-3 text-center text-sm font-bold shadow-sm transition hover:-translate-y-0.5 ${
                        action.primary ? "bg-[#075c59] text-white" : "bg-[#f7f8f8] text-ink"
                      }`}
                    >
                      <span className={action.primary ? "text-white" : "text-[#0f766e]"}>{action.icon}</span>
                      {action.label}
                    </button>
                  ))}
                </div>
              </section>

              <section className="rounded-lg bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-bold">Agenda de hoy</h2>
                  <button type="button" className="rounded-md bg-[#f7f8f8] px-3 py-2 text-sm font-semibold">Hoy</button>
                </div>
                <div className="mt-4 grid gap-3">
                  {[...todaysAppointments.slice(0, 2), ...todayBlocks.slice(0, 1)].map((item) => {
                    if ("startTime" in item) {
                      return (
                        <div key={item.id} className="grid grid-cols-[52px_1fr] gap-3 text-sm">
                          <span className="text-steel/70">{item.startTime}</span>
                          <div className="rounded-md bg-zinc-100 px-3 py-3">
                            <p className="font-semibold">Bloqueo</p>
                            <p>{item.startTime} - {item.endTime}</p>
                          </div>
                        </div>
                      );
                    }
                    const client = store.getClient(item.clientId);
                    const service = store.getService(item.serviceId);
                    return (
                      <div key={item.id} className="grid grid-cols-[52px_1fr] gap-3 text-sm">
                        <span className="text-steel/70">{item.time}</span>
                        <div className={`rounded-md border-l-4 px-3 py-3 ${item.status === "confirmada" ? "border-[#0f766e] bg-emerald-50" : "border-amber-500 bg-amber-50"}`}>
                          <div className="flex justify-between gap-2">
                            <p className="font-semibold">{client?.name}</p>
                            <Badge className={item.status === "confirmada" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}>{capitalize(item.status)}</Badge>
                          </div>
                          <p>{service?.name} · {service?.duration} min</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <button type="button" onClick={() => onTabChange("agenda")} className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-[#075c59] px-4 text-sm font-bold text-white">
                  <CalendarDays size={18} /> Abrir agenda completa
                </button>
              </section>

              <section className="rounded-lg bg-white p-4 shadow-sm">
                <h2 className="font-bold">Resumen del día</h2>
                <div className="mt-4 grid grid-cols-4 gap-2 text-center text-sm">
                  <MiniDayStat icon={<CalendarDays size={18} />} value={String(todaysAppointments.length)} label="Citas" />
                  <MiniDayStat icon={<ShieldCheck size={18} />} value={String(confirmed)} label="Confirmadas" />
                  <MiniDayStat icon={<Clock3 size={18} />} value={String(pending)} label="Pendientes" />
                  <MiniDayStat icon={<CircleDollarSign size={18} />} value={formatMoney(totalToday)} label="Ventas" />
                </div>
              </section>
            </aside>
          </div>

          <nav className="fixed inset-x-4 bottom-4 z-30 grid grid-cols-[1fr_1fr_72px_1fr_1fr] items-center rounded-[28px] bg-white px-4 py-3 shadow-premium lg:hidden">
            <MobileHomeNav active icon={<Home size={24} />} label="Inicio" onClick={() => onTabChange("inicio")} />
            <MobileHomeNav icon={<CalendarDays size={24} />} label="Agenda" onClick={() => onTabChange("agenda")} />
            <button type="button" onClick={() => onTabChange("agenda")} className="mx-auto -mt-10 grid size-16 place-items-center rounded-full bg-[#075c59] text-4xl font-light text-white shadow-premium">+</button>
            <MobileHomeNav icon={<UsersRound size={24} />} label="Clientes" onClick={() => onTabChange("clientes")} />
            <MobileHomeNav icon={<BarChart3 size={24} />} label="Reportes" onClick={() => onTabChange("reportes")} />
          </nav>
        </div>
      </main>
    </div>
  );
}

function HomeMetricCard({
  icon,
  label,
  value,
  detail,
  accent,
  progress,
  mini
}: {
  icon: ReactNode;
  label: string;
  value: string;
  detail: string;
  accent: "teal" | "green" | "amber" | "blue";
  progress?: number;
  mini?: "spark" | "dots";
}) {
  const colors = {
    teal: "bg-[#075c59] text-white",
    green: "bg-white text-ink",
    amber: "bg-white text-ink",
    blue: "bg-white text-ink"
  };
  const iconColors = {
    teal: "text-white",
    green: "text-[#0f766e]",
    amber: "text-amber-500",
    blue: "text-blue-600"
  };
  return (
    <article className={`min-h-[150px] min-w-0 rounded-[22px] p-5 shadow-sm lg:rounded-lg ${colors[accent]}`}>
      <div className={iconColors[accent]}>{icon}</div>
      <p className="mt-5 text-3xl font-bold">{value}</p>
      <p className="mt-1 font-semibold">{label}</p>
      <p className={`mt-2 text-sm ${accent === "teal" ? "text-white/78" : accent === "amber" ? "text-amber-700" : "text-[#0f766e]"}`}>{detail}</p>
      {progress !== undefined ? (
        <div className="mt-4 h-2 rounded-full bg-zinc-200">
          <div className="h-2 rounded-full bg-[#0f766e]" style={{ width: `${progress}%` }} />
        </div>
      ) : null}
      {mini === "spark" ? <div className="mt-4 h-6 rounded-[50%] border-b-2 border-[#0f766e]/45" /> : null}
      {mini === "dots" ? <div className="mt-4 flex gap-2">{[0, 1, 2, 3].map((dot) => <span key={dot} className={`size-2 rounded-full ${dot === 0 ? "bg-amber-500" : "bg-amber-100"}`} />)}</div> : null}
    </article>
  );
}

function HomeAppointmentRow({ store, appointment }: { store: AgendaStore; appointment: AgendaStore["appointments"][number] }) {
  const client = store.getClient(appointment.clientId);
  const service = store.getService(appointment.serviceId);
  const barber = store.getBarber(appointment.barberId);
  const confirmed = appointment.status === "confirmada";
  return (
    <div className="grid grid-cols-[90px_1fr_auto] items-center gap-3 py-3 sm:grid-cols-[120px_72px_minmax(0,1fr)_140px_90px_28px]">
      <div className={`rounded-l-md border-l-4 px-3 py-3 text-center ${confirmed ? "border-[#0f766e] bg-cyan-50" : "border-amber-500 bg-amber-50"}`}>
        <p className="text-xl font-bold">{appointment.time}</p>
        <p className="text-sm text-steel/70">Hoy</p>
      </div>
      <div className="hidden size-14 place-items-center rounded-full bg-zinc-100 sm:grid">
        <span className="font-bold text-[#0f766e]">{client?.name.slice(0, 1) ?? "C"}</span>
      </div>
      <div className="min-w-0">
        <p className="truncate font-bold">{client?.name}</p>
        <p className="truncate text-sm text-steel/70">{service?.name} · {service?.duration} min</p>
      </div>
      <Badge className={`hidden justify-center sm:inline-flex ${confirmed ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
        {capitalize(appointment.status)}
      </Badge>
      <div className="hidden items-center gap-2 sm:flex">
        <span className="font-semibold">{barber?.name}</span>
        <span className="grid size-8 place-items-center rounded-full bg-zinc-100 text-sm font-bold">{barber?.name.slice(0, 1)}</span>
      </div>
      <MoreHorizontal size={20} className="text-steel/50" />
    </div>
  );
}

function BarberPerformanceCard({ name, count, load, selected }: { name: string; count: number; load: number; selected?: boolean }) {
  return (
    <article className={`min-h-[150px] min-w-0 rounded-lg bg-white p-4 shadow-sm ${selected ? "border border-[#0f766e]" : "border border-black/5"}`}>
      <div className="flex items-center gap-3">
        <div className="grid size-14 place-items-center rounded-full bg-[#e8efed] font-bold text-[#0f766e]">{name.slice(0, 1)}</div>
        <div>
          <p className="font-bold">{name}</p>
          <p className="text-sm text-steel/70">{count} citas</p>
        </div>
      </div>
      <div className="mt-5 flex items-center gap-3">
        <div className="h-2 flex-1 rounded-full bg-zinc-200">
          <div className="h-2 rounded-full bg-[#0f766e]" style={{ width: `${load}%` }} />
        </div>
        <span className="font-semibold">{load}%</span>
      </div>
    </article>
  );
}

function MiniDayStat({ icon, value, label }: { icon: ReactNode; value: string; label: string }) {
  return (
    <div className="min-w-0">
      <div className="mx-auto grid size-8 place-items-center rounded-full bg-emerald-50 text-[#0f766e]">{icon}</div>
      <p className="mt-2 truncate font-bold">{value}</p>
      <p className="truncate text-xs text-steel/70">{label}</p>
    </div>
  );
}

function MobileHomeNav({ icon, label, onClick, active = false }: { icon: ReactNode; label: string; onClick: () => void; active?: boolean }) {
  return (
    <button type="button" onClick={onClick} className={`grid place-items-center gap-1 text-xs font-semibold ${active ? "text-[#075c59]" : "text-steel/70"}`}>
      {icon}
      {label}
      {active ? <span className="h-0.5 w-8 rounded-full bg-[#075c59]" /> : null}
    </button>
  );
}

function GlobalSearchModal({ store, onClose }: { store: AgendaStore; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const clientResults = normalizedQuery
    ? store.clients.filter((client) =>
        `${client.name} ${client.whatsapp}`.toLowerCase().includes(normalizedQuery)
      )
    : store.clients.slice(0, 6);
  const appointmentResults = normalizedQuery
    ? store.appointments.filter((appointment) => {
        const client = store.getClient(appointment.clientId);
        const service = store.getService(appointment.serviceId);
        const barber = store.getBarber(appointment.barberId);
        return `${client?.name ?? ""} ${client?.whatsapp ?? ""} ${service?.name ?? ""} ${barber?.name ?? ""} ${appointment.date} ${appointment.time} ${appointment.status}`.toLowerCase().includes(normalizedQuery);
      })
    : store.appointments.slice(0, 8);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/45 px-4 py-6">
      <div className="mx-auto flex max-h-[calc(100vh-48px)] w-full max-w-4xl flex-col overflow-hidden rounded-lg bg-white shadow-premium">
        <div className="flex items-start justify-between gap-4 border-b border-black/10 p-5">
          <div>
            <p className="text-sm font-semibold uppercase text-[#0f766e]">Búsqueda global</p>
            <h2 className="mt-1 text-2xl font-bold text-ink">Clientes y citas</h2>
          </div>
          <button type="button" className="grid size-10 place-items-center rounded-md hover:bg-black/5" onClick={onClose}>
            <X size={22} />
          </button>
        </div>
        <div className="border-b border-black/10 p-5">
          <Field label="Buscar">
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Nombre, WhatsApp, servicio, barbero, fecha o estado"
              autoFocus
            />
          </Field>
        </div>
        <div className="grid gap-5 overflow-y-auto p-5 lg:grid-cols-2">
          <section>
            <h3 className="font-semibold text-ink">Clientes</h3>
            <div className="mt-3 grid gap-2">
              {clientResults.map((client) => (
                <div key={client.id} className="rounded-md border border-black/10 p-3 text-sm">
                  <p className="font-semibold">{client.name}</p>
                  <p className="text-steel/60">{client.whatsapp}</p>
                  <p className="mt-1 text-xs text-steel/50">Visitas: {client.loyaltyVisits}</p>
                </div>
              ))}
              {!clientResults.length ? <p className="text-sm text-steel/60">No encontré clientes.</p> : null}
            </div>
          </section>
          <section>
            <h3 className="font-semibold text-ink">Citas</h3>
            <div className="mt-3 grid gap-2">
              {appointmentResults.map((appointment) => {
                const client = store.getClient(appointment.clientId);
                const service = store.getService(appointment.serviceId);
                const barber = store.getBarber(appointment.barberId);
                return (
                  <div key={appointment.id} className="rounded-md border border-black/10 p-3 text-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">{client?.name}</p>
                        <p className="text-steel/60">{formatDate(appointment.date)} · {appointment.time}</p>
                        <p className="text-steel/60">{service?.name} · {barber?.name}</p>
                      </div>
                      <Badge className="bg-[#dff3ef] text-[#0f766e]">{capitalize(appointment.status)}</Badge>
                    </div>
                  </div>
                );
              })}
              {!appointmentResults.length ? <p className="text-sm text-steel/60">No encontré citas.</p> : null}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function AgendaSettingsModal({ store, onClose }: { store: AgendaStore; onClose: () => void }) {
  const [branchName, setBranchName] = useState(store.settings.branchName);
  const [websiteTitle, setWebsiteTitle] = useState(store.settings.websiteTitle ?? "");
  const [websiteDescription, setWebsiteDescription] = useState(store.settings.websiteDescription ?? "");
  const [brandPersonality, setBrandPersonality] = useState(store.settings.brandPersonality ?? "");
  const [simultaneousReservations, setSimultaneousReservations] = useState(Boolean(store.settings.simultaneousReservations));
  const [overlappingReservations, setOverlappingReservations] = useState(Boolean(store.settings.overlappingReservations));
  const [resourceOverload, setResourceOverload] = useState(Boolean(store.settings.resourceOverload));
  const [barberId, setBarberId] = useState(store.barbers[0]?.id ?? "");
  const selectedBarber = store.getBarber(barberId);
  const [startTime, setStartTime] = useState(selectedBarber?.startTime ?? "10:00");
  const [endTime, setEndTime] = useState(selectedBarber?.endTime ?? "20:00");

  function changeBarber(nextBarberId: string) {
    const nextBarber = store.getBarber(nextBarberId);
    setBarberId(nextBarberId);
    setStartTime(nextBarber?.startTime ?? "10:00");
    setEndTime(nextBarber?.endTime ?? "20:00");
  }

  function save(event: FormEvent) {
    event.preventDefault();
    store.updateSettings({
      branchName: branchName.trim() || "Genuinos MID",
      websiteTitle,
      websiteDescription,
      brandPersonality,
      simultaneousReservations,
      overlappingReservations,
      resourceOverload
    });
    if (barberId) {
      store.updateBarber(barberId, { startTime, endTime });
    }
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/45 px-4 py-6">
      <form onSubmit={save} className="mx-auto flex max-h-[calc(100vh-48px)] w-full max-w-2xl flex-col overflow-hidden rounded-lg bg-white shadow-premium">
        <div className="flex items-start justify-between gap-4 border-b border-black/10 p-5">
          <div>
            <p className="text-sm font-semibold uppercase text-[#0f766e]">Configuración</p>
            <h2 className="mt-1 text-2xl font-bold text-ink">Sitio web, reservas y horarios</h2>
          </div>
          <button type="button" className="grid size-10 place-items-center rounded-md hover:bg-black/5" onClick={onClose}>
            <X size={22} />
          </button>
        </div>
        <div className="grid gap-4 overflow-y-auto p-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Nombre de sucursal">
              <Input value={branchName} onChange={(event) => setBranchName(event.target.value)} />
            </Field>
          </div>
          <Field label="Titulo sitio web">
            <Input value={websiteTitle} onChange={(event) => setWebsiteTitle(event.target.value)} />
          </Field>
          <Field label="Personalidad">
            <Input value={brandPersonality} onChange={(event) => setBrandPersonality(event.target.value)} placeholder="premium, cercana, elegante" />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Descripcion sitio web">
              <Textarea value={websiteDescription} onChange={(event) => setWebsiteDescription(event.target.value)} />
            </Field>
          </div>
          <label className="flex items-center gap-3 rounded-md border border-black/10 bg-white p-3 text-sm font-semibold text-steel">
            <input type="checkbox" checked={simultaneousReservations} onChange={(event) => setSimultaneousReservations(event.target.checked)} />
            Reservas simultaneas
          </label>
          <label className="flex items-center gap-3 rounded-md border border-black/10 bg-white p-3 text-sm font-semibold text-steel">
            <input type="checkbox" checked={overlappingReservations} onChange={(event) => setOverlappingReservations(event.target.checked)} />
            Reservas sobrepuestas
          </label>
          <label className="flex items-center gap-3 rounded-md border border-black/10 bg-white p-3 text-sm font-semibold text-steel">
            <input type="checkbox" checked={resourceOverload} onChange={(event) => setResourceOverload(event.target.checked)} />
            Sobrecarga de recurso
          </label>
          <div />
          <Field label="Profesional">
            <Select value={barberId} onChange={(event) => changeBarber(event.target.value)}>
              {store.barbers.map((barber) => (
                <option key={barber.id} value={barber.id}>{barber.name}</option>
              ))}
            </Select>
          </Field>
          <div />
          <Field label="Hora de entrada">
            <Input type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} />
          </Field>
          <Field label="Hora de salida">
            <Input type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} />
          </Field>
        </div>
        <div className="flex flex-wrap justify-end gap-3 border-t border-black/10 p-5">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit">
            <Save size={18} />
            Guardar
          </Button>
        </div>
      </form>
    </div>
  );
}

function AppointmentsModule({ store, onTabChange }: { store: AgendaStore; onTabChange: (tab: string) => void }) {
  const [date, setDate] = useState(todayIso());
  const [status, setStatus] = useState<AppointmentStatus | "todas">("todas");
  const [barberFilter, setBarberFilter] = useState("equipo");
  const [calendarMode, setCalendarMode] = useState<CalendarMode>("day");
  const [selectedSlot, setSelectedSlot] = useState<CalendarSlot | null>(null);
  const [selectedSlotDate, setSelectedSlotDate] = useState(date);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string | null>(null);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [calendarZoom, setCalendarZoom] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [newMenuOpen, setNewMenuOpen] = useState(false);
  const [lastRefreshAt, setLastRefreshAt] = useState(new Date());
  const [refreshTick, setRefreshTick] = useState(0);
  const selectedBarber = barberFilter !== "equipo" ? store.getBarber(barberFilter) : null;
  const appointments = store.appointments
    .filter((appointment) => appointment.date === date)
    .filter((appointment) => status === "todas" || appointment.status === status)
    .filter((appointment) => barberFilter === "equipo" || appointment.barberId === barberFilter)
    .sort((a, b) => a.time.localeCompare(b.time));
  const weekAppointments = store.appointments
    .filter((appointment) => isDateInWeek(appointment.date, date))
    .filter((appointment) => status === "todas" || appointment.status === status)
    .filter((appointment) => selectedBarber ? appointment.barberId === selectedBarber.id : appointment.barberId === barberFilter)
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));

  function selectSlot(slot: CalendarSlot, slotDate = date) {
    setSelectedSlot(slot);
    setSelectedSlotDate(slotDate);
  }

  function openBarberWeek(barberId: string) {
    setBarberFilter(barberId);
    setCalendarMode("week");
  }

  useEffect(() => {
    const interval = window.setInterval(() => setRefreshTick((value) => value + 1), 30000);
    return () => window.clearInterval(interval);
  }, []);

  function refreshAgenda() {
    store.refreshFromStorage();
    setLastRefreshAt(new Date());
    setRefreshTick((value) => value + 1);
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
      return;
    }
    void document.documentElement.requestFullscreen();
  }

  async function shareBookingPage() {
    const url = `${window.location.origin}/reservar`;
    const title = "Reserva tu cita en Genuinos MID";
    if (navigator.share) {
      await navigator.share({ title, url });
      return;
    }
    await navigator.clipboard.writeText(url);
    window.alert("Link de reservas copiado.");
  }

  return (
    <div
      className="grid h-[calc(100vh-64px)] min-h-0 transition-[grid-template-columns] duration-200"
      style={{ gridTemplateColumns: filtersOpen ? "330px minmax(0, 1fr)" : "minmax(0, 1fr)" }}
    >
      {filtersOpen ? (
        <aside className="overflow-y-auto border-r border-black/10 bg-white p-5 opacity-100 shadow-sm transition-all duration-200">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div className="flex gap-3">
              <button
                type="button"
                className="grid size-12 place-items-center rounded-md border border-black/10 bg-[#f3f5f6] text-[#0f766e]"
                onClick={() => setCalendarMode("day")}
                title="Vista diaria"
              >
                <CalendarDays size={22} />
              </button>
              <button
                type="button"
                className="grid size-12 place-items-center rounded-md border border-black/10 bg-white text-[#0f766e]"
                onClick={() => setQuickSearchOpen(true)}
                title="Buscar horario"
              >
                <Clock3 size={23} />
              </button>
            </div>
            <button
              type="button"
              className="grid size-10 place-items-center rounded-md border border-black/10 bg-white text-steel shadow-sm hover:bg-black/5"
              onClick={() => setFiltersOpen(false)}
              title="Cerrar filtros"
            >
              <ChevronLeft size={21} />
            </button>
          </div>
          <div className="space-y-5">
            <Field label="Sucursal">
              <Select value={store.settings.branchName} onChange={() => null}>
                <option>{store.settings.branchName}</option>
              </Select>
            </Field>
            <Field label="Profesional">
              <Select value={barberFilter} onChange={(event) => setBarberFilter(event.target.value)}>
                <option value="equipo">Todos</option>
                {store.barbers.map((barber) => (
                  <option key={barber.id} value={barber.id}>{barber.name}</option>
                ))}
              </Select>
            </Field>
            <Field label="Estado">
              <Select value={status} onChange={(event) => setStatus(event.target.value as AppointmentStatus | "todas")}>
                <option value="todas">Todas las citas</option>
                {statuses.map((item) => (
                  <option key={item} value={item}>{capitalize(item)}</option>
                ))}
              </Select>
            </Field>
            <button
              type="button"
              className="flex min-h-12 w-full items-center gap-3 rounded-md border border-black/10 bg-[#f2f4f5] px-4 text-left font-semibold text-steel hover:bg-[#eceff1]"
              onClick={() => setQuickSearchOpen(true)}
            >
              <Search size={20} />
              Búsqueda rápida de hora
            </button>
            <MiniMonthPicker date={date} onChange={setDate} />
          </div>
        </aside>
      ) : null}

      <main className="flex min-h-0 min-w-0 flex-col overflow-hidden bg-[#f7f8f9]">
        <div className="shrink-0 border-b border-black/10 bg-white px-4 py-4 lg:hidden">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase text-[#0f766e]">Agenda de hoy</p>
              <h1 className="mt-1 text-2xl font-bold leading-tight text-[#26343d]">{formatMobileDate(date)}</h1>
            </div>
            <button
              className="grid size-12 place-items-center rounded-full bg-[#0f766e] text-white shadow-sm"
              onClick={() => selectSlot({ barberId: selectedBarber?.id ?? store.barbers[0]?.id ?? "", time: getDefaultAppointmentTime() })}
              title="Nueva cita"
            >
              <Plus size={26} />
            </button>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <button className="grid size-11 place-items-center rounded-md border border-black/10 bg-white" onClick={() => setDate(shiftDate(date, -1))}>
              <ChevronLeft size={23} />
            </button>
            <button className="min-h-11 flex-1 rounded-md bg-[#0f2f33] px-4 text-sm font-bold text-white" onClick={() => setDate(todayIso())}>
              Hoy
            </button>
            <button className="grid size-11 place-items-center rounded-md border border-black/10 bg-white" onClick={() => setDate(shiftDate(date, 1))}>
              <ChevronRight size={23} />
            </button>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Select value={barberFilter} onChange={(event) => setBarberFilter(event.target.value)} className="min-h-12 rounded-lg">
              <option value="equipo">Todo el equipo</option>
              {store.barbers.map((barber) => (
                <option key={barber.id} value={barber.id}>{barber.name}</option>
              ))}
            </Select>
            <Select value={status} onChange={(event) => setStatus(event.target.value as AppointmentStatus | "todas")} className="min-h-12 rounded-lg">
              <option value="todas">Todas</option>
              {statuses.map((item) => (
                <option key={item} value={item}>{capitalize(item)}</option>
              ))}
            </Select>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <button
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#0f766e] px-3 text-sm font-bold text-white"
              onClick={() => selectSlot({ barberId: selectedBarber?.id ?? store.barbers[0]?.id ?? "", time: getDefaultAppointmentTime() })}
            >
              <CalendarPlus size={18} />
              Cita
            </button>
            <button
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-black/10 bg-white px-3 text-sm font-bold text-steel"
              onClick={() => setQuickSearchOpen(true)}
            >
              <Clock3 size={18} />
              Hora
            </button>
            <button
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-black/10 bg-white px-3 text-sm font-bold text-steel"
              onClick={() => onTabChange("pos")}
            >
              <BadgeDollarSign size={18} />
              POS
            </button>
          </div>
        </div>

        <div className="hidden shrink-0 border-b border-black/10 bg-[#f7f8f9] px-3 py-3 lg:block lg:px-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            {!filtersOpen ? (
              <button
                type="button"
                className="inline-flex min-h-11 items-center gap-2 rounded-md border border-black/15 bg-white px-4 font-semibold text-steel shadow-sm hover:bg-black/5"
                onClick={() => setFiltersOpen(true)}
              >
                <ChevronRight size={20} />
                Filtros
              </button>
            ) : null}
            <button
              className="min-h-11 rounded-md border border-black/15 bg-white px-5 text-base font-semibold text-steel shadow-sm"
              onClick={() => setDate(todayIso())}
            >
              Hoy
            </button>
            <div className="flex items-center gap-1">
              <button className="grid size-10 place-items-center rounded-md hover:bg-black/5" onClick={() => setDate(shiftDate(date, calendarMode === "week" ? -7 : -1))}>
                <ChevronLeft size={24} />
              </button>
              <button className="grid size-10 place-items-center rounded-md hover:bg-black/5" onClick={() => setDate(shiftDate(date, calendarMode === "week" ? 7 : 1))}>
                <ChevronRight size={24} />
              </button>
            </div>
            <div>
              <h1 className="max-w-[420px] text-2xl font-bold leading-tight text-[#26343d]">
                {calendarMode === "week" && selectedBarber ? `${selectedBarber.name} · ${formatWeekRange(date)}` : formatLongDate(date)}
              </h1>
              <p className="mt-1 flex items-center gap-1 text-sm font-semibold text-steel/60">
                <Home size={15} />
                {calendarMode === "week" && selectedBarber ? "Vista semanal del profesional" : store.settings.branchName}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <HelpCircle size={24} className="text-steel/70" />
            <p className="hidden text-sm italic text-steel/60 sm:block">Actualizado<br />{formatRefreshAge(lastRefreshAt, refreshTick)}</p>
            <div className="hidden h-12 w-px bg-black/15 sm:block" />
            <ToolbarIcon icon={<RefreshCw size={21} />} label="Actualizar" onClick={refreshAgenda} />
            <ToolbarIcon icon={<Share2 size={21} />} label="Compartir reserva online" onClick={shareBookingPage} />
            <div className="flex min-h-12 items-center overflow-hidden rounded-md bg-white shadow-sm">
              <button
                type="button"
                className="grid size-12 place-items-center text-[#0f766e] hover:bg-[#e6f4f1] disabled:text-steel/30"
                onClick={() => setCalendarZoom((value) => Math.max(0.6, Number((value - 0.1).toFixed(1))))}
                disabled={calendarZoom <= 0.6}
                title="Alejar"
              >
                <Minus size={19} />
              </button>
              <span className="min-w-14 text-center text-sm font-bold text-steel">{Math.round(calendarZoom * 100)}%</span>
              <button
                type="button"
                className="grid size-12 place-items-center text-[#0f766e] hover:bg-[#e6f4f1] disabled:text-steel/30"
                onClick={() => setCalendarZoom((value) => Math.min(1.4, Number((value + 0.1).toFixed(1))))}
                disabled={calendarZoom >= 1.4}
                title="Acercar"
              >
                <Plus size={19} />
              </button>
            </div>
            <ToolbarIcon icon={<Maximize2 size={21} />} label="Expandir" onClick={toggleFullscreen} />
            <ToolbarIcon icon={<Printer size={21} />} label="Imprimir" onClick={() => window.print()} />
            {calendarMode === "week" ? (
              <button
                className="min-h-12 rounded-md border border-black/15 bg-white px-4 font-semibold text-steel shadow-sm hover:bg-black/5"
                onClick={() => {
                  setCalendarMode("day");
                  setBarberFilter("equipo");
                }}
              >
                Vista diaria
              </button>
            ) : null}
            <button
              className="inline-flex min-h-11 items-center gap-2 rounded-md border border-black/15 bg-white px-4 font-semibold text-steel shadow-sm hover:bg-black/5"
              onClick={() => setBlockModalOpen(true)}
            >
              <Clock3 size={18} />
              Bloquear
            </button>
            <div className="relative">
              <button
                className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[#0f766e] px-5 text-base font-bold text-white shadow-sm hover:bg-[#0d5f59]"
                onClick={() => setNewMenuOpen((value) => !value)}
              >
                Nuevo
                <ChevronDown size={20} />
              </button>
              {newMenuOpen ? (
                <div className="absolute right-0 top-[calc(100%+8px)] z-30 w-52 overflow-hidden rounded-md border border-black/10 bg-white text-sm font-semibold text-steel shadow-premium">
                  <button
                    type="button"
                    className="flex min-h-11 w-full items-center gap-2 px-4 text-left hover:bg-black/5"
                    onClick={() => {
                      selectSlot({ barberId: selectedBarber?.id ?? store.barbers[0]?.id ?? "", time: "10:00" });
                      setNewMenuOpen(false);
                    }}
                  >
                    <CalendarPlus size={17} />
                    Cita
                  </button>
                  <button
                    type="button"
                    className="flex min-h-11 w-full items-center gap-2 px-4 text-left hover:bg-black/5"
                    onClick={() => {
                      setBlockModalOpen(true);
                      setNewMenuOpen(false);
                    }}
                  >
                    <Clock3 size={17} />
                    Bloqueo
                  </button>
                  <button
                    type="button"
                    className="flex min-h-11 w-full items-center gap-2 px-4 text-left hover:bg-black/5"
                    onClick={() => {
                      onTabChange("pos");
                      setNewMenuOpen(false);
                    }}
                  >
                    <BadgeDollarSign size={17} />
                    Venta rápida
                  </button>
                </div>
              ) : null}
            </div>
          </div>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-hidden px-3 py-3 lg:px-5">
          <div className="lg:hidden">
            <MobileAgendaDay
              store={store}
              appointments={appointments}
              date={date}
              onOpenAppointment={setSelectedAppointmentId}
              onNewAppointment={(time, barberId) => selectSlot({ barberId, time })}
            />
          </div>
          <div className="hidden h-full lg:block">
          {calendarMode === "week" && selectedBarber ? (
            <CalendarWeekGrid
              store={store}
              appointments={weekAppointments}
              barberId={selectedBarber.id}
              anchorDate={date}
              zoom={calendarZoom}
              onSlotSelect={selectSlot}
              onAppointmentSelect={setSelectedAppointmentId}
              onBlockSelect={setSelectedBlockId}
            />
          ) : (
            <CalendarDayGrid
              store={store}
              appointments={appointments}
              date={date}
              barberFilter={barberFilter}
              zoom={calendarZoom}
              onSlotSelect={(slot) => selectSlot(slot)}
              onAppointmentSelect={setSelectedAppointmentId}
              onBlockSelect={setSelectedBlockId}
              onBarberWeekSelect={openBarberWeek}
            />
          )}
          </div>
        </div>
      </main>

      {selectedSlot ? (
        <CalendarCreateModal
          store={store}
          date={selectedSlotDate}
          slot={selectedSlot}
          onClose={() => setSelectedSlot(null)}
        />
      ) : null}
      {selectedAppointmentId ? (
        <AppointmentDetailModal
          store={store}
          appointmentId={selectedAppointmentId}
          onClose={() => setSelectedAppointmentId(null)}
        />
      ) : null}
      {selectedBlockId ? (
        <BlockDetailModal
          store={store}
          blockId={selectedBlockId}
          onClose={() => setSelectedBlockId(null)}
        />
      ) : null}
      {quickSearchOpen ? (
        <QuickSlotSearchModal
          store={store}
          initialDate={date}
          initialBarberId={barberFilter}
          onClose={() => setQuickSearchOpen(false)}
          onPick={(slot, slotDate) => {
            setDate(slotDate);
            selectSlot(slot, slotDate);
            setQuickSearchOpen(false);
          }}
        />
      ) : null}
      {blockModalOpen ? (
        <BlockTimeModal
          store={store}
          date={date}
          initialBarberId={selectedBarber?.id ?? store.barbers[0]?.id ?? ""}
          onClose={() => setBlockModalOpen(false)}
        />
      ) : null}
    </div>
  );
}

function MobileAgendaDay({
  store,
  appointments,
  date,
  onOpenAppointment,
  onNewAppointment
}: {
  store: AgendaStore;
  appointments: AgendaStore["appointments"];
  date: string;
  onOpenAppointment: (appointmentId: string) => void;
  onNewAppointment: (time: string, barberId: string) => void;
}) {
  const activeBarbers = store.barbers.filter((barber) => barber.active);
  const visibleAppointments = appointments.filter((appointment) => appointment.status !== "cancelada");
  const nextSlots = activeBarbers.flatMap((barber) =>
    store.availableSlots(date, barber.id, store.services[0]?.id ?? "")
      .slice(0, 2)
      .map((time) => ({ time, barber }))
  ).slice(0, 4);

  return (
    <div className="grid gap-4 pb-28">
      <section className="grid grid-cols-3 gap-2">
        <MobileAgendaStat label="Citas" value={String(visibleAppointments.length)} />
        <MobileAgendaStat label="Pendientes" value={String(visibleAppointments.filter((item) => item.status === "pendiente").length)} />
        <MobileAgendaStat label="Cobradas" value={String(visibleAppointments.filter((item) => item.sentToPos).length)} />
      </section>

      <section className="rounded-lg bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Próximos espacios</h2>
          <Badge className="bg-[#e6f4f1] text-[#0f766e]">{activeBarbers.length} activos</Badge>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {nextSlots.map((slot) => (
            <button
              key={`${slot.barber.id}-${slot.time}`}
              type="button"
              className="rounded-lg border border-black/10 bg-[#f7f8f9] p-3 text-left shadow-sm"
              onClick={() => onNewAppointment(slot.time, slot.barber.id)}
            >
              <p className="text-xl font-bold text-ink">{slot.time}</p>
              <p className="mt-1 truncate text-sm font-semibold text-steel/70">{slot.barber.name}</p>
            </button>
          ))}
          {!nextSlots.length ? (
            <p className="col-span-2 rounded-lg bg-[#f7f8f9] p-4 text-sm font-semibold text-steel/60">No hay espacios sugeridos para hoy.</p>
          ) : null}
        </div>
      </section>

      <section className="grid gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Citas del día</h2>
          <span className="text-sm font-semibold text-steel/60">{formatMobileDate(date)}</span>
        </div>
        {appointments.map((appointment) => (
          <MobileAppointmentCard
            key={appointment.id}
            store={store}
            appointmentId={appointment.id}
            onOpen={() => onOpenAppointment(appointment.id)}
          />
        ))}
        {!appointments.length ? (
          <div className="rounded-lg bg-white p-6 text-center shadow-sm">
            <p className="text-lg font-bold text-ink">Día libre</p>
            <p className="mt-1 text-sm text-steel/60">Agrega una cita con el botón verde.</p>
          </div>
        ) : null}
      </section>
    </div>
  );
}

function MobileAgendaStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white p-3 text-center shadow-sm">
      <p className="text-2xl font-bold text-ink">{value}</p>
      <p className="mt-1 text-xs font-bold uppercase text-steel/55">{label}</p>
    </div>
  );
}

function MobileAppointmentCard({
  store,
  appointmentId,
  onOpen
}: {
  store: AgendaStore;
  appointmentId: string;
  onOpen: () => void;
}) {
  const appointment = store.appointments.find((item) => item.id === appointmentId);
  if (!appointment) return null;
  const client = store.getClient(appointment.clientId);
  const service = store.getService(appointment.serviceId);
  const barber = store.getBarber(appointment.barberId);
  if (!client || !service || !barber) return null;
  const paid = Boolean(appointment.sentToPos);
  const appointmentIdValue = appointment.id;
  const clientId = client.id;
  const serviceId = service.id;
  const barberId = barber.id;
  const statusClass = {
    pendiente: "bg-amber-100 text-amber-800",
    confirmada: "bg-sky-100 text-sky-800",
    atendida: "bg-emerald-100 text-emerald-800",
    cancelada: "bg-red-100 text-red-800"
  }[appointment.status];

  function confirmPayment() {
    if (paid) return;
    store.createSale({
      appointmentId: appointmentIdValue,
      clientId,
      serviceId,
      barberId,
      paymentMethod: "Efectivo"
    });
  }

  return (
    <article className="rounded-lg bg-white p-4 shadow-sm">
      <button type="button" className="w-full text-left" onClick={onOpen}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-3xl font-bold leading-none text-ink">{appointment.time}</p>
            <p className="mt-2 text-lg font-bold text-ink">{client.name}</p>
          </div>
          <Badge className={statusClass}>{capitalize(appointment.status)}</Badge>
        </div>
        <div className="mt-3 grid gap-1 text-sm font-semibold text-steel/70">
          <span>{service.name} · {formatMoney(service.price)}</span>
          <span>{barber.name}</span>
        </div>
      </button>
      <div className="mt-4 grid grid-cols-3 gap-2">
        <a
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-green-600 px-3 text-sm font-bold text-white"
          href={createWhatsAppUrl({
            name: client.name,
            whatsapp: client.whatsapp,
            date: appointment.date,
            time: appointment.time,
            barber: barber.name
          })}
          target="_blank"
        >
          <MessageCircle size={18} />
        </a>
        <button
          type="button"
          disabled={paid || appointment.status === "cancelada"}
          onClick={confirmPayment}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#0f766e] px-3 text-sm font-bold text-white disabled:bg-zinc-200 disabled:text-zinc-500"
        >
          <CreditCard size={18} />
          {paid ? "Cobrado" : "Cobrar"}
        </button>
        <button
          type="button"
          onClick={onOpen}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-black/10 bg-white px-3 text-sm font-bold text-steel"
        >
          Abrir
        </button>
      </div>
    </article>
  );
}

function CalendarDayGrid({
  store,
  appointments,
  date,
  barberFilter,
  zoom,
  onSlotSelect,
  onAppointmentSelect,
  onBlockSelect,
  onBarberWeekSelect
}: {
  store: AgendaStore;
  appointments: AgendaStore["appointments"];
  date: string;
  barberFilter: string;
  zoom: number;
  onSlotSelect: (slot: CalendarSlot) => void;
  onAppointmentSelect: (appointmentId: string) => void;
  onBlockSelect: (blockId: string) => void;
  onBarberWeekSelect: (barberId: string) => void;
}) {
  const visibleBarbers = store.barbers.filter((barber) => barberFilter === "equipo" || barber.id === barberFilter);
  const hourStart = 9;
  const hourEnd = 21;
  const hourHeight = Math.round(56 * zoom);
  const timeColumnWidth = Math.max(68, Math.round(76 * zoom));
  const barberColumnWidth = Math.max(250, Math.round(300 * zoom));
  const totalMinutes = (hourEnd - hourStart) * 60;
  const hours = Array.from({ length: hourEnd - hourStart + 1 }, (_, index) => hourStart + index);
  const slots = Array.from({ length: (hourEnd - hourStart) * 2 }, (_, index) => hourStart * 60 + index * 30);
  const totalWidth = timeColumnWidth + Math.max(visibleBarbers.length, 1) * barberColumnWidth;

  return (
    <div className="h-full min-h-[420px] overflow-hidden rounded-md border border-black/10 bg-white shadow-sm">
      <div className="h-full overflow-auto premium-scroll">
        <div
          style={{
            minWidth: `${totalWidth}px`,
            width: `max(100%, ${totalWidth}px)`
          }}
        >
          <div
            className="sticky top-0 z-30 grid border-b border-black/10 bg-[#f7f8f9]"
            style={{ gridTemplateColumns: `${timeColumnWidth}px repeat(${Math.max(visibleBarbers.length, 1)}, minmax(${barberColumnWidth}px, 1fr))` }}
          >
            <div className="sticky left-0 z-40 grid place-items-center border-r border-black/10 bg-white px-3 py-3 text-[#0f766e]">
              <Clock3 size={21} />
            </div>
            {visibleBarbers.map((barber) => (
              <div key={barber.id} className="grid place-items-center border-r border-black/10 px-4 py-4 text-center last:border-r-0">
                <button
                  type="button"
                  className="grid size-11 place-items-center rounded-full bg-[#9aa1a6] text-base font-bold text-white transition hover:bg-[#0f766e] hover:shadow-md"
                  onClick={() => onBarberWeekSelect(barber.id)}
                  title={`Ver semana de ${barber.name}`}
                >
                  {barber.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase()}
                </button>
                <p className="mt-2 font-bold text-ink">{barber.name}</p>
              </div>
            ))}
          </div>
          <div
            className="grid"
            style={{
              gridTemplateColumns: `${timeColumnWidth}px repeat(${Math.max(visibleBarbers.length, 1)}, minmax(${barberColumnWidth}px, 1fr))`,
              height: `${totalMinutes / 60 * hourHeight}px`
            }}
          >
            <div className="sticky left-0 z-20 relative border-r border-black/10 bg-white">
              {hours.slice(0, -1).map((hour) => (
                <div
                  key={hour}
                  className="absolute left-0 right-0 border-t border-black/10 bg-white px-3 pt-2 text-xs font-semibold text-steel/60"
                  style={{ top: `${(hour - hourStart) * hourHeight}px` }}
                >
                  {String(hour).padStart(2, "0")}:00
                </div>
              ))}
            </div>
            {visibleBarbers.map((barber) => {
              const barberAppointments = appointments.filter((appointment) => appointment.barberId === barber.id);
              const unavailable = [
                { start: hourStart * 60, end: toMinutes(barber.startTime), label: `Profesional no disponible\n${barber.startTime}` },
                { start: toMinutes(barber.endTime), end: hourEnd * 60, label: `Profesional no disponible\n${barber.endTime}` }
              ].filter((item) => item.end > item.start);
              const manualBlocks = store.blocks
                .filter((block) => block.date === date && block.barberId === barber.id)
                .map((block) => ({
                  id: block.id,
                  start: toMinutes(block.startTime),
                  end: toMinutes(block.endTime),
                  label: block.reason
                }));

              return (
                <div key={barber.id} className="relative border-r border-black/10 bg-white last:border-r-0">
                  {slots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      className="absolute left-0 right-0 z-[1] border-t border-transparent hover:bg-[#0f766e]/5"
                      style={{
                        top: `${((slot - hourStart * 60) / 60) * hourHeight}px`,
                        height: `${hourHeight / 2}px`
                      }}
                      onClick={() => onSlotSelect({ barberId: barber.id, time: fromMinutes(slot) })}
                      title={`Agendar ${barber.name} ${fromMinutes(slot)}`}
                    />
                  ))}
                  {hours.slice(0, -1).map((hour) => (
                    <div
                      key={hour}
                      className="absolute left-0 right-0 z-0 border-t border-black/10"
                      style={{ top: `${(hour - hourStart) * hourHeight}px` }}
                    />
                  ))}
                  {unavailable.map((block) => (
                    <div
                      key={`${barber.id}-${block.start}`}
                      className="absolute left-2 right-2 z-[2] overflow-hidden rounded-md bg-[#e4e4e4] px-3 py-2 text-xs font-semibold leading-5 text-steel/75"
                      style={{
                        top: `${((block.start - hourStart * 60) / 60) * hourHeight + 1}px`,
                        height: `${((block.end - block.start) / 60) * hourHeight - 3}px`
                      }}
                    >
                      Profesional no disponible<br />
                      {fromMinutes(block.start)} - {fromMinutes(block.end)}
                    </div>
                  ))}
                  {manualBlocks.map((block) => (
                    <button
                      key={block.id}
                      type="button"
                      className="absolute left-2 right-2 z-20 overflow-hidden rounded-md bg-[#cbd4d8] px-3 py-2 text-left text-xs font-semibold leading-5 text-steel/80 ring-1 ring-black/10 transition hover:bg-[#b9c6cc] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#0f766e]"
                      style={{
                        top: `${((block.start - hourStart * 60) / 60) * hourHeight + 1}px`,
                        height: `${Math.max(((block.end - block.start) / 60) * hourHeight - 3, 32)}px`
                      }}
                      onClick={(event) => {
                        event.stopPropagation();
                        onBlockSelect(block.id);
                      }}
                      title={`Abrir bloqueo ${block.label} ${fromMinutes(block.start)} - ${fromMinutes(block.end)}`}
                    >
                      {block.label}<br />
                      {fromMinutes(block.start)} - {fromMinutes(block.end)}
                    </button>
                  ))}
                  {barberAppointments.map((appointment) => (
                    <CalendarAppointmentCard
                      key={appointment.id}
                      store={store}
                      appointmentId={appointment.id}
                      hourStart={hourStart}
                      hourHeight={hourHeight}
                      onOpen={onAppointmentSelect}
                    />
                  ))}
                </div>
              );
            })}
            {!visibleBarbers.length ? (
              <div className="grid place-items-center text-sm text-steel/60">
                No hay barberos para mostrar.
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function CalendarAppointmentCard({
  store,
  appointmentId,
  hourStart,
  hourHeight,
  onOpen
}: {
  store: AgendaStore;
  appointmentId: string;
  hourStart: number;
  hourHeight: number;
  onOpen: (appointmentId: string) => void;
}) {
  const appointment = store.appointments.find((item) => item.id === appointmentId);
  if (!appointment) return null;
  const client = store.getClient(appointment.clientId);
  const service = store.getService(appointment.serviceId);
  const barber = store.getBarber(appointment.barberId);
  if (!client || !service || !barber) return null;

  const top = ((toMinutes(appointment.time) - hourStart * 60) / 60) * hourHeight;
  const height = Math.max((service.duration / 60) * hourHeight - 8, 50);
  const statusClass = {
    pendiente: "border-amber-300 bg-amber-100 text-amber-950",
    confirmada: "border-sky-300 bg-sky-200 text-[#17313f]",
    atendida: "border-emerald-300 bg-emerald-100 text-emerald-950",
    cancelada: "border-red-300 bg-red-100 text-red-950"
  }[appointment.status];

  return (
    <div
      className={`absolute left-2 right-2 z-10 cursor-pointer overflow-hidden rounded-md border-l-4 px-3 py-2 shadow-sm transition hover:shadow-md ${statusClass}`}
      style={{ top: `${Math.max(top + 4, 4)}px`, height: `${height}px` }}
      onClick={() => onOpen(appointment.id)}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold leading-5">{appointment.time} · {client.name}</p>
          <p className="truncate text-xs font-medium leading-5 opacity-75">{service.name} · {service.duration} min</p>
        </div>
        <Badge className="shrink-0 bg-white/75 text-[10px] text-steel">{capitalize(appointment.status)}</Badge>
      </div>
      {appointment.notes ? <p className="mt-1 truncate text-xs opacity-70">{appointment.notes}</p> : null}
    </div>
  );
}

function CalendarWeekGrid({
  store,
  appointments,
  barberId,
  anchorDate,
  zoom,
  onSlotSelect,
  onAppointmentSelect,
  onBlockSelect
}: {
  store: AgendaStore;
  appointments: AgendaStore["appointments"];
  barberId: string;
  anchorDate: string;
  zoom: number;
  onSlotSelect: (slot: CalendarSlot, date: string) => void;
  onAppointmentSelect: (appointmentId: string) => void;
  onBlockSelect: (blockId: string) => void;
}) {
  const barber = store.getBarber(barberId);
  const weekDays = getWeekDays(anchorDate);
  const hourStart = 9;
  const hourEnd = 21;
  const hourHeight = Math.round(56 * zoom);
  const timeColumnWidth = Math.max(68, Math.round(76 * zoom));
  const dayColumnWidth = Math.max(128, Math.round(148 * zoom));
  const totalMinutes = (hourEnd - hourStart) * 60;
  const hours = Array.from({ length: hourEnd - hourStart + 1 }, (_, index) => hourStart + index);
  const slots = Array.from({ length: (hourEnd - hourStart) * 2 }, (_, index) => hourStart * 60 + index * 30);

  if (!barber) {
    return (
      <div className="rounded-md border border-black/10 bg-white p-8 text-center text-sm text-steel/60">
        Selecciona un profesional para ver su semana.
      </div>
    );
  }

  return (
    <div className="h-full min-h-[420px] overflow-hidden rounded-md border border-black/10 bg-white shadow-sm">
      <div className="h-full overflow-auto premium-scroll">
        <div style={{ minWidth: `${timeColumnWidth + 7 * dayColumnWidth}px`, width: `max(100%, ${timeColumnWidth + 7 * dayColumnWidth}px)` }}>
          <div
            className="sticky top-0 z-30 grid border-b border-black/10 bg-[#f7f8f9]"
            style={{ gridTemplateColumns: `${timeColumnWidth}px repeat(7, minmax(${dayColumnWidth}px, 1fr))` }}
          >
            <div className="sticky left-0 z-40 grid place-items-center border-r border-black/10 bg-white px-3 py-3 text-[#0f766e]">
              <Clock3 size={21} />
            </div>
            {weekDays.map((day) => {
              const active = day.date === anchorDate;
              return (
                <div key={day.date} className="border-r border-black/10 px-3 py-3 text-center last:border-r-0">
                  <p className="text-xs font-bold uppercase text-steel/55">{day.weekday}</p>
                  <p className={`mx-auto mt-1 grid size-9 place-items-center rounded-full text-base font-bold ${active ? "bg-[#0f766e] text-white" : "text-ink"}`}>
                    {day.day}
                  </p>
                </div>
              );
            })}
          </div>
          <div
            className="grid"
            style={{
              gridTemplateColumns: `${timeColumnWidth}px repeat(7, minmax(${dayColumnWidth}px, 1fr))`,
              height: `${totalMinutes / 60 * hourHeight}px`
            }}
          >
            <div className="sticky left-0 z-20 relative border-r border-black/10 bg-white">
              {hours.slice(0, -1).map((hour) => (
                <div
                  key={hour}
                  className="absolute left-0 right-0 border-t border-black/10 bg-white px-3 pt-2 text-xs font-semibold text-steel/60"
                  style={{ top: `${(hour - hourStart) * hourHeight}px` }}
                >
                  {String(hour).padStart(2, "0")}:00
                </div>
              ))}
            </div>
            {weekDays.map((day) => {
              const dayAppointments = appointments.filter((appointment) => appointment.date === day.date);
              const unavailable = [
                { start: hourStart * 60, end: toMinutes(barber.startTime) },
                { start: toMinutes(barber.endTime), end: hourEnd * 60 }
              ].filter((item) => item.end > item.start);
              const manualBlocks = store.blocks
                .filter((block) => block.date === day.date && block.barberId === barber.id)
                .map((block) => ({
                  id: block.id,
                  start: toMinutes(block.startTime),
                  end: toMinutes(block.endTime),
                  label: block.reason
                }));

              return (
                <div key={day.date} className="relative border-r border-black/10 bg-white last:border-r-0">
                  {slots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      className="absolute left-0 right-0 z-[1] border-t border-transparent hover:bg-[#0f766e]/5"
                      style={{
                        top: `${((slot - hourStart * 60) / 60) * hourHeight}px`,
                        height: `${hourHeight / 2}px`
                      }}
                      onClick={() => onSlotSelect({ barberId, time: fromMinutes(slot) }, day.date)}
                      title={`Agendar ${barber.name} ${day.date} ${fromMinutes(slot)}`}
                    />
                  ))}
                  {hours.slice(0, -1).map((hour) => (
                    <div
                      key={hour}
                      className="absolute left-0 right-0 z-0 border-t border-black/10"
                      style={{ top: `${(hour - hourStart) * hourHeight}px` }}
                    />
                  ))}
                  {unavailable.map((block) => (
                    <div
                      key={`${day.date}-${block.start}`}
                      className="absolute left-2 right-2 z-[2] overflow-hidden rounded-md bg-[#e4e4e4] px-2 py-2 text-xs font-semibold leading-4 text-steel/70"
                      style={{
                        top: `${((block.start - hourStart * 60) / 60) * hourHeight + 1}px`,
                        height: `${((block.end - block.start) / 60) * hourHeight - 3}px`
                      }}
                    >
                      No disponible<br />
                      {fromMinutes(block.start)} - {fromMinutes(block.end)}
                    </div>
                  ))}
                  {manualBlocks.map((block) => (
                    <button
                      key={block.id}
                      type="button"
                      className="absolute left-2 right-2 z-20 overflow-hidden rounded-md bg-[#cbd4d8] px-2 py-2 text-left text-xs font-semibold leading-4 text-steel/80 ring-1 ring-black/10 transition hover:bg-[#b9c6cc] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#0f766e]"
                      style={{
                        top: `${((block.start - hourStart * 60) / 60) * hourHeight + 1}px`,
                        height: `${Math.max(((block.end - block.start) / 60) * hourHeight - 3, 32)}px`
                      }}
                      onClick={(event) => {
                        event.stopPropagation();
                        onBlockSelect(block.id);
                      }}
                      title={`Abrir bloqueo ${block.label} ${fromMinutes(block.start)} - ${fromMinutes(block.end)}`}
                    >
                      {block.label}<br />
                      {fromMinutes(block.start)} - {fromMinutes(block.end)}
                    </button>
                  ))}
                  {dayAppointments.map((appointment) => (
                    <CalendarAppointmentCard
                      key={appointment.id}
                      store={store}
                      appointmentId={appointment.id}
                      hourStart={hourStart}
                      hourHeight={hourHeight}
                      onOpen={onAppointmentSelect}
                    />
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function CalendarCreateModal({
  store,
  date,
  slot,
  onClose
}: {
  store: AgendaStore;
  date: string;
  slot: CalendarSlot;
  onClose: () => void;
}) {
  const activeServices = store.services.filter((service) => service.active);
  const [serviceId, setServiceId] = useState(activeServices[0]?.id ?? "");
  const [barberId, setBarberId] = useState(slot.barberId);
  const [time, setTime] = useState(slot.time);
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<AppointmentStatus>("confirmada");

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!serviceId || !barberId || !time || !name || !whatsapp) return;
    store.createAppointment({ serviceId, barberId, date, time, name, whatsapp, notes, status });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/45 px-4 py-6">
      <form onSubmit={submit} className="mx-auto flex max-h-[calc(100vh-48px)] w-full max-w-2xl flex-col overflow-hidden rounded-lg bg-white shadow-premium">
        <div className="flex items-start justify-between gap-4 border-b border-black/10 p-5">
          <div>
            <p className="text-sm font-semibold uppercase text-[#0f766e]">Nueva cita</p>
            <h2 className="mt-1 text-2xl font-bold text-ink">{formatLongDate(date)}</h2>
            <p className="text-sm text-steel/60">{time} · Genuinos MID</p>
          </div>
          <button type="button" className="grid size-10 place-items-center rounded-md hover:bg-black/5" onClick={onClose}>
            <X size={22} />
          </button>
        </div>
        <div className="grid gap-4 overflow-y-auto p-5 sm:grid-cols-2">
          <Field label="Cliente">
            <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Nombre del cliente" autoFocus />
          </Field>
          <Field label="Teléfono / WhatsApp">
            <Input value={whatsapp} onChange={(event) => setWhatsapp(event.target.value)} placeholder="9991234567" />
          </Field>
          <Field label="Servicio">
            <Select value={serviceId} onChange={(event) => setServiceId(event.target.value)}>
              {activeServices.map((service) => (
                <option key={service.id} value={service.id}>{service.name} · {service.duration} min</option>
              ))}
            </Select>
          </Field>
          <Field label="Profesional">
            <Select value={barberId} onChange={(event) => setBarberId(event.target.value)}>
              {store.barbers.map((barber) => (
                <option key={barber.id} value={barber.id}>{barber.name}</option>
              ))}
            </Select>
          </Field>
          <Field label="Hora">
            <Input type="time" value={time} onChange={(event) => setTime(event.target.value)} />
          </Field>
          <Field label="Estado">
            <Select value={status} onChange={(event) => setStatus(event.target.value as AppointmentStatus)}>
              {statuses.map((item) => (
                <option key={item} value={item}>{capitalize(item)}</option>
              ))}
            </Select>
          </Field>
          <div className="sm:col-span-2">
            <Field label="Notas">
              <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Detalles del corte, retrasos o preferencias" />
            </Field>
          </div>
        </div>
        <div className="flex flex-wrap justify-end gap-3 border-t border-black/10 p-5">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit">
            <CalendarPlus size={18} />
            Agendar cita
          </Button>
        </div>
      </form>
    </div>
  );
}

function AppointmentDetailModal({
  store,
  appointmentId,
  onClose
}: {
  store: AgendaStore;
  appointmentId: string;
  onClose: () => void;
}) {
  const appointment = store.appointments.find((item) => item.id === appointmentId);
  const client = appointment ? store.getClient(appointment.clientId) : null;
  const initialService = appointment ? store.getService(appointment.serviceId) : null;
  const initialBarber = appointment ? store.getBarber(appointment.barberId) : null;
  const [clientName, setClientName] = useState(client?.name ?? "");
  const [whatsapp, setWhatsapp] = useState(client?.whatsapp ?? "");
  const [serviceId, setServiceId] = useState(appointment?.serviceId ?? "");
  const [barberId, setBarberId] = useState(appointment?.barberId ?? "");
  const [date, setDate] = useState(appointment?.date ?? todayIso());
  const [time, setTime] = useState(appointment?.time ?? "10:00");
  const [notes, setNotes] = useState(appointment?.notes ?? "");
  const [status, setStatus] = useState<AppointmentStatus>(appointment?.status ?? "pendiente");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Efectivo");

  if (!appointment || !client || !initialService || !initialBarber) return null;

  const service = store.getService(serviceId) ?? initialService;
  const barber = store.getBarber(barberId) ?? initialBarber;
  const paid = Boolean(appointment.sentToPos);
  const clientId = client.id;
  const appointmentIdValue = appointment.id;

  function save() {
    store.updateClient(clientId, {
      name: clientName,
      whatsapp: whatsapp.replace(/\D/g, "")
    });
    store.editAppointment(appointmentIdValue, {
      serviceId,
      barberId,
      date,
      time,
      notes,
      status
    });
    onClose();
  }

  function confirmPayment() {
    store.updateClient(clientId, {
      name: clientName,
      whatsapp: whatsapp.replace(/\D/g, "")
    });
    store.editAppointment(appointmentIdValue, {
      serviceId,
      barberId,
      date,
      time,
      notes,
      status: "atendida"
    });
    if (!paid) {
      store.createSale({
        appointmentId: appointmentIdValue,
        clientId,
        serviceId,
        barberId,
        paymentMethod
      });
    }
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/45 px-4 py-6">
      <div className="mx-auto flex max-h-[calc(100vh-48px)] w-full max-w-3xl flex-col overflow-hidden rounded-lg bg-white shadow-premium">
        <div className="shrink-0 flex items-start justify-between gap-4 border-b border-black/10 p-5">
          <div>
            <p className="text-sm font-semibold uppercase text-[#0f766e]">Información de la cita</p>
            <h2 className="mt-1 text-2xl font-bold text-ink">{client.name}</h2>
            <p className="text-sm text-steel/60">
              {formatLongDate(appointment.date)} · {appointment.time} · {barber.name}
            </p>
          </div>
          <button type="button" className="grid size-10 place-items-center rounded-md hover:bg-black/5" onClick={onClose}>
            <X size={22} />
          </button>
        </div>

        <div className="grid gap-5 overflow-y-auto p-5 lg:grid-cols-[1fr_260px]">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Cliente">
              <Input value={clientName} onChange={(event) => setClientName(event.target.value)} />
            </Field>
            <Field label="WhatsApp">
              <Input value={whatsapp} onChange={(event) => setWhatsapp(event.target.value)} />
            </Field>
            <Field label="Servicio">
              <Select value={serviceId} onChange={(event) => setServiceId(event.target.value)}>
                {store.services.map((item) => (
                  <option key={item.id} value={item.id}>{item.name} · {formatMoney(item.price)}</option>
                ))}
              </Select>
            </Field>
            <Field label="Profesional">
              <Select value={barberId} onChange={(event) => setBarberId(event.target.value)}>
                {store.barbers.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </Select>
            </Field>
            <Field label="Fecha">
              <Input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
            </Field>
            <Field label="Hora">
              <Input type="time" value={time} onChange={(event) => setTime(event.target.value)} />
            </Field>
            <Field label="Estado">
              <Select value={status} onChange={(event) => setStatus(event.target.value as AppointmentStatus)}>
                {statuses.map((item) => (
                  <option key={item} value={item}>{capitalize(item)}</option>
                ))}
              </Select>
            </Field>
            <Field label="Método de pago">
              <Select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value as PaymentMethod)}>
                {payments.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </Select>
            </Field>
            <div className="sm:col-span-2">
              <Field label="Notas">
                <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} />
              </Field>
            </div>
          </div>

          <aside className="rounded-lg border border-black/10 bg-[#f7f8f9] p-4 lg:sticky lg:top-0 lg:self-start">
            <p className="text-sm font-semibold uppercase text-steel/60">Resumen</p>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-steel/60">Servicio</span>
                <strong className="text-right">{service.name}</strong>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-steel/60">Duración</span>
                <strong>{service.duration} min</strong>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-steel/60">Total</span>
                <strong>{formatMoney(service.price)}</strong>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-steel/60">Pago</span>
                <Badge className={paid ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}>
                  {paid ? "Confirmado" : "Pendiente"}
                </Badge>
              </div>
            </div>
          </aside>
        </div>

        <div className="shrink-0 border-t border-black/10 bg-white p-4">
          <div className="grid gap-3 lg:grid-cols-[1fr_auto] lg:items-center">
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              <a
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-green-600 px-4 text-sm font-semibold text-white hover:bg-green-500"
                href={createWhatsAppUrl({
                  name: clientName,
                  whatsapp,
                  date,
                  time,
                  barber: barber.name
                })}
                target="_blank"
              >
                <MessageCircle size={18} />
                WhatsApp
              </a>
              <a
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-500"
                href={createGoogleCalendarUrl({
                  clientName,
                  phone: whatsapp,
                  serviceName: service.name,
                  barberName: barber.name,
                  date,
                  time,
                  duration: service.duration,
                  notes
                })}
                target="_blank"
              >
                <CalendarPlus size={18} />
                Google Calendar
              </a>
              <Button type="button" onClick={confirmPayment} disabled={paid} className="min-h-11">
                <CreditCard size={18} />
                {paid ? "Pago confirmado" : "Confirmar pago"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={!paid}
                onClick={() => {
                  store.deleteAppointmentSale(appointmentIdValue);
                  onClose();
                }}
                className="min-h-11"
              >
                Quitar cobro
              </Button>
              <Button type="button" variant="danger" onClick={() => { store.cancelAppointment(appointmentIdValue); onClose(); }} className="min-h-11">
                Cancelar cita
              </Button>
              <Button
                type="button"
                variant="danger"
                onClick={() => {
                  if (window.confirm("¿Borrar esta cita y cualquier cobro ligado?")) {
                    store.deleteAppointment(appointmentIdValue);
                    onClose();
                  }
                }}
                className="min-h-11"
              >
                <Trash2 size={18} />
                Borrar cita
              </Button>
            </div>
            <div className="flex flex-wrap justify-end gap-3">
              <Button type="button" variant="ghost" onClick={onClose}>Cerrar</Button>
              <Button type="button" onClick={save}>
                <Save size={18} />
                Guardar cambios
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function QuickSlotSearchModal({
  store,
  initialDate,
  initialBarberId,
  onClose,
  onPick
}: {
  store: AgendaStore;
  initialDate: string;
  initialBarberId: string;
  onClose: () => void;
  onPick: (slot: CalendarSlot, date: string) => void;
}) {
  const activeServices = store.services.filter((service) => service.active);
  const [serviceId, setServiceId] = useState(activeServices[0]?.id ?? "");
  const [date, setDate] = useState(initialDate);
  const [barberId, setBarberId] = useState(initialBarberId);
  const selectedService = store.getService(serviceId);
  const compatibleBarbers = store.barbers.filter((barber) => {
    const matchesBarber = barberId === "equipo" || barber.id === barberId;
    return barber.active && matchesBarber && barber.serviceIds.includes(serviceId);
  });
  const results = compatibleBarbers.map((barber) => ({
    barber,
    slots: store.availableSlots(date, barber.id, serviceId)
  }));
  const totalSlots = results.reduce((sum, item) => sum + item.slots.length, 0);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/45 px-4 py-6">
      <div className="mx-auto flex max-h-[calc(100vh-48px)] w-full max-w-3xl flex-col overflow-hidden rounded-lg bg-white shadow-premium">
        <div className="flex items-start justify-between gap-4 border-b border-black/10 p-5">
          <div>
            <p className="text-sm font-semibold uppercase text-[#0f766e]">Búsqueda rápida</p>
            <h2 className="mt-1 text-2xl font-bold text-ink">Horarios disponibles</h2>
            <p className="text-sm text-steel/60">
              {selectedService ? `${selectedService.name} · ${selectedService.duration} min` : "Selecciona un servicio"}
            </p>
          </div>
          <button type="button" className="grid size-10 place-items-center rounded-md hover:bg-black/5" onClick={onClose}>
            <X size={22} />
          </button>
        </div>

        <div className="grid gap-4 border-b border-black/10 bg-[#f7f8f9] p-5 sm:grid-cols-3">
          <Field label="Servicio">
            <Select value={serviceId} onChange={(event) => setServiceId(event.target.value)}>
              {activeServices.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name} · {service.duration} min
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Profesional">
            <Select value={barberId} onChange={(event) => setBarberId(event.target.value)}>
              <option value="equipo">Todos</option>
              {store.barbers.map((barber) => (
                <option key={barber.id} value={barber.id}>{barber.name}</option>
              ))}
            </Select>
          </Field>
          <Field label="Fecha">
            <Input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </Field>
        </div>

        <div className="overflow-y-auto p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-steel">
              {formatLongDate(date)}
            </p>
            <Badge className={totalSlots ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}>
              {totalSlots ? `${totalSlots} horarios libres` : "Sin horarios libres"}
            </Badge>
          </div>

          <div className="grid gap-4">
            {results.map(({ barber, slots }) => (
              <div key={barber.id} className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-ink">{barber.name}</h3>
                    <p className="text-sm text-steel/60">{barber.startTime} - {barber.endTime}</p>
                  </div>
                  <Badge className={slots.length ? "bg-sky-100 text-sky-800" : "bg-zinc-100 text-zinc-600"}>
                    {slots.length ? `${slots.length} libres` : "Sin espacio"}
                  </Badge>
                </div>
                {slots.length ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {slots.map((slot) => (
                      <button
                        key={`${barber.id}-${slot}`}
                        type="button"
                        className="min-h-10 rounded-md border border-[#0f766e]/25 bg-[#0f766e]/8 px-3 text-sm font-semibold text-[#0f766e] hover:bg-[#0f766e] hover:text-white"
                        onClick={() => onPick({ barberId: barber.id, time: slot }, date)}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-steel/60">No hay horarios disponibles para este servicio en esta fecha.</p>
                )}
              </div>
            ))}
            {!results.length ? (
              <div className="rounded-lg border border-dashed border-black/15 bg-[#f7f8f9] p-6 text-center text-sm text-steel/60">
                Ningún profesional activo ofrece este servicio con los filtros actuales.
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function BlockTimeModal({
  store,
  date,
  initialBarberId,
  onClose
}: {
  store: AgendaStore;
  date: string;
  initialBarberId: string;
  onClose: () => void;
}) {
  const [barberId, setBarberId] = useState(initialBarberId);
  const [blockDate, setBlockDate] = useState(date);
  const [startTime, setStartTime] = useState("13:00");
  const [endTime, setEndTime] = useState("14:00");
  const [reason, setReason] = useState("Bloqueo manual");
  const dayBlocks = store.blocks
    .filter((block) => block.date === blockDate)
    .sort((a, b) => `${a.startTime}-${a.endTime}`.localeCompare(`${b.startTime}-${b.endTime}`));

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!barberId || !blockDate || !startTime || !endTime || startTime >= endTime) return;
    store.addBlock({
      barberId,
      date: blockDate,
      startTime,
      endTime,
      reason: reason.trim() || "Bloqueo manual"
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/45 px-4 py-6">
      <form onSubmit={submit} className="mx-auto flex max-h-[calc(100vh-48px)] w-full max-w-3xl flex-col overflow-hidden rounded-lg bg-white shadow-premium">
        <div className="flex items-start justify-between gap-4 border-b border-black/10 p-5">
          <div>
            <p className="text-sm font-semibold uppercase text-[#0f766e]">Bloqueo manual</p>
            <h2 className="mt-1 text-2xl font-bold text-ink">Cerrar un horario</h2>
            <p className="text-sm text-steel/60">Bloquea comidas, permisos, mantenimiento o ausencias.</p>
          </div>
          <button type="button" className="grid size-10 place-items-center rounded-md hover:bg-black/5" onClick={onClose}>
            <X size={22} />
          </button>
        </div>

        <div className="grid gap-5 overflow-y-auto p-5 lg:grid-cols-[1fr_300px]">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Profesional">
              <Select value={barberId} onChange={(event) => setBarberId(event.target.value)}>
                {store.barbers.map((barber) => (
                  <option key={barber.id} value={barber.id}>{barber.name}</option>
                ))}
              </Select>
            </Field>
            <Field label="Fecha">
              <Input type="date" value={blockDate} onChange={(event) => setBlockDate(event.target.value)} />
            </Field>
            <Field label="Inicio">
              <Input type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} />
            </Field>
            <Field label="Fin">
              <Input type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Motivo">
                <Input value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Comida, permiso, evento privado" />
              </Field>
            </div>
          </div>

          <aside className="rounded-lg border border-black/10 bg-[#f7f8f9] p-4">
            <h3 className="font-semibold text-ink">Bloqueos del día</h3>
            <div className="mt-4 grid gap-2">
              {dayBlocks.map((block) => (
                <div key={block.id} className="rounded-md bg-white p-3 text-sm shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{store.getBarber(block.barberId)?.name}</p>
                      <p className="text-steel/60">{block.startTime} - {block.endTime}</p>
                      <p className="mt-1 text-steel/70">{block.reason}</p>
                    </div>
                    <button
                      type="button"
                      className="grid size-8 shrink-0 place-items-center rounded-md text-red-600 hover:bg-red-50"
                      onClick={() => store.deleteBlock(block.id)}
                      title="Eliminar bloqueo"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
              {!dayBlocks.length ? (
                <p className="rounded-md border border-dashed border-black/15 p-4 text-sm text-steel/60">
                  No hay bloqueos para esta fecha.
                </p>
              ) : null}
            </div>
          </aside>
        </div>

        <div className="flex flex-wrap justify-end gap-3 border-t border-black/10 p-5">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit">
            <Clock3 size={18} />
            Guardar bloqueo
          </Button>
        </div>
      </form>
    </div>
  );
}

function BlockDetailModal({ store, blockId, onClose }: { store: AgendaStore; blockId: string; onClose: () => void }) {
  const block = store.blocks.find((item) => item.id === blockId);
  const [barberId, setBarberId] = useState(block?.barberId ?? store.barbers[0]?.id ?? "");
  const [blockDate, setBlockDate] = useState(block?.date ?? todayIso());
  const [startTime, setStartTime] = useState(block?.startTime ?? "13:00");
  const [endTime, setEndTime] = useState(block?.endTime ?? "14:00");
  const [reason, setReason] = useState(block?.reason ?? "Bloqueo manual");

  if (!block) return null;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!barberId || !blockDate || !startTime || !endTime || startTime >= endTime) return;
    store.editBlock(blockId, {
      barberId,
      date: blockDate,
      startTime,
      endTime,
      reason: reason.trim() || "Bloqueo manual"
    });
    onClose();
  }

  function removeBlock() {
    store.deleteBlock(blockId);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/45 px-4 py-6">
      <form onSubmit={submit} className="mx-auto flex max-h-[calc(100vh-48px)] w-full max-w-2xl flex-col overflow-hidden rounded-lg bg-white shadow-premium">
        <div className="flex items-start justify-between gap-4 border-b border-black/10 p-5">
          <div>
            <p className="text-sm font-semibold uppercase text-[#0f766e]">Información de bloqueo</p>
            <h2 className="mt-1 text-2xl font-bold text-ink">{store.getBarber(block.barberId)?.name}</h2>
            <p className="text-sm text-steel/60">{formatDate(block.date)} · {block.startTime} - {block.endTime}</p>
          </div>
          <button type="button" className="grid size-10 place-items-center rounded-md hover:bg-black/5" onClick={onClose}>
            <X size={22} />
          </button>
        </div>

        <div className="grid gap-4 overflow-y-auto p-5 sm:grid-cols-2">
          <Field label="Profesional">
            <Select value={barberId} onChange={(event) => setBarberId(event.target.value)}>
              {store.barbers.map((barber) => (
                <option key={barber.id} value={barber.id}>{barber.name}</option>
              ))}
            </Select>
          </Field>
          <Field label="Fecha">
            <Input type="date" value={blockDate} onChange={(event) => setBlockDate(event.target.value)} />
          </Field>
          <Field label="Inicio">
            <Input type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} />
          </Field>
          <Field label="Fin">
            <Input type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Motivo">
              <Input value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Comida, permiso, evento privado" />
            </Field>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/10 p-5">
          <Button type="button" variant="danger" onClick={removeBlock}>
            <Trash2 size={17} />
            Eliminar bloqueo
          </Button>
          <div className="flex flex-wrap justify-end gap-3">
            <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
            <Button type="submit">
              <Save size={17} />
              Guardar cambios
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}

function MiniMonthPicker({ date, onChange }: { date: string; onChange: (date: string) => void }) {
  const selected = new Date(`${date}T12:00:00`);
  const year = selected.getFullYear();
  const month = selected.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = Array.from({ length: 42 }, (_, index) => {
    const day = index - startOffset + 1;
    return day >= 1 && day <= daysInMonth ? day : null;
  });

  return (
    <div className="border-t border-black/10 pt-5">
      <div className="mb-4 flex items-center justify-between">
        <button type="button" className="grid size-8 place-items-center rounded-md hover:bg-black/5" onClick={() => onChange(shiftMonth(date, -1))}>
          <ChevronLeft size={20} />
        </button>
        <div className="flex items-center gap-8 text-lg font-bold text-[#26343d]">
          <span>{monthName(month)}</span>
          <span>{year}</span>
        </div>
        <button type="button" className="grid size-8 place-items-center rounded-md hover:bg-black/5" onClick={() => onChange(shiftMonth(date, 1))}>
          <ChevronRight size={20} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-y-2 text-center text-sm">
        {["Lun", "Mar", "Mie", "Jue", "Vie", "Sab", "Dom"].map((day) => (
          <span key={day} className="font-bold text-steel/65">{day}</span>
        ))}
        {cells.map((day, index) => {
          const value = day ? toDateValue(year, month, day) : "";
          const active = value === date;
          return (
            <button
              key={`${day}-${index}`}
              type="button"
              disabled={!day}
              onClick={() => day && onChange(value)}
              className={`mx-auto grid size-8 place-items-center rounded-full text-sm font-semibold ${
                active ? "bg-[#26343d] text-white" : "text-steel/70 hover:bg-black/5 disabled:text-steel/20"
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ToolbarIcon({ icon, label, onClick }: { icon: ReactNode; label: string; onClick?: () => void }) {
  return (
    <button
      type="button"
      className="grid size-12 place-items-center rounded-md bg-white text-[#0f766e] shadow-sm hover:bg-[#e6f4f1]"
      title={label}
      onClick={onClick}
    >
      {icon}
    </button>
  );
}

function ManualAppointment({ store, date }: { store: AgendaStore; date: string }) {
  const activeServices = store.services.filter((service) => service.active);
  const [serviceId, setServiceId] = useState(activeServices[0]?.id ?? "");
  const [barberId, setBarberId] = useState(store.barbers[0]?.id ?? "");
  const [time, setTime] = useState("10:00");
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!serviceId || !barberId || !name || !whatsapp) return;
    store.createAppointment({ serviceId, barberId, date, time, name, whatsapp, status: "confirmada" });
    setName("");
    setWhatsapp("");
  }

  return (
    <form onSubmit={submit} className="grid gap-3 rounded-lg bg-white p-4 shadow-sm xl:grid-cols-[1fr_1fr_1fr_1fr_1fr_auto]">
      <Field label="Cliente">
        <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Nombre" />
      </Field>
      <Field label="WhatsApp">
        <Input value={whatsapp} onChange={(event) => setWhatsapp(event.target.value)} placeholder="9991234567" />
      </Field>
      <Field label="Servicio">
        <Select value={serviceId} onChange={(event) => setServiceId(event.target.value)}>
          {activeServices.map((service) => (
            <option key={service.id} value={service.id}>{service.name}</option>
          ))}
        </Select>
      </Field>
      <Field label="Barbero">
        <Select value={barberId} onChange={(event) => setBarberId(event.target.value)}>
          {store.barbers.map((barber) => (
            <option key={barber.id} value={barber.id}>{barber.name}</option>
          ))}
        </Select>
      </Field>
      <Field label="Hora">
        <Input type="time" value={time} onChange={(event) => setTime(event.target.value)} />
      </Field>
      <div className="flex items-end">
        <Button type="submit" className="w-full">
          <CalendarPlus size={17} />
          Agendar
        </Button>
      </div>
    </form>
  );
}

function AppointmentRow({ store, appointmentId }: { store: AgendaStore; appointmentId: string }) {
  const appointment = store.appointments.find((item) => item.id === appointmentId);
  if (!appointment) return null;
  const client = store.getClient(appointment.clientId);
  const service = store.getService(appointment.serviceId);
  const barber = store.getBarber(appointment.barberId);
  if (!client || !service || !barber) return null;

  return (
    <div className="grid grid-cols-[88px_1.2fr_1fr_1fr_155px_290px] items-center gap-3 rounded-lg bg-white p-3 shadow-sm">
      <div>
        <p className="text-lg font-semibold">{appointment.time}</p>
        <p className="text-xs text-steel/60">{formatDate(appointment.date)}</p>
      </div>
      <div>
        <p className="font-semibold">{client.name}</p>
        <p className="text-xs text-steel/60">{client.whatsapp}</p>
      </div>
      <div>
        <p className="font-medium">{service.name}</p>
        <p className="text-xs text-steel/60">
          {formatMoney(service.price)}
          {appointment.notes ? ` · ${appointment.notes}` : ""}
        </p>
      </div>
      <p className="font-medium">{barber.name}</p>
      <Select
        value={appointment.status}
        onChange={(event) => store.updateAppointmentStatus(appointment.id, event.target.value as AppointmentStatus)}
      >
        {statuses.map((item) => (
          <option key={item} value={item}>{capitalize(item)}</option>
        ))}
      </Select>
      <div className="flex gap-2">
        <a
          className="inline-flex min-h-10 items-center justify-center rounded-md bg-blue-600 px-3 text-sm font-semibold text-white hover:bg-blue-500"
          href={createGoogleCalendarUrl({
            clientName: client.name,
            phone: client.whatsapp,
            serviceName: service.name,
            barberName: barber.name,
            date: appointment.date,
            time: appointment.time,
            duration: service.duration,
            notes: appointment.notes
          })}
          target="_blank"
          title="Agendar en Google Calendar"
        >
          <CalendarPlus size={17} />
        </a>
        <a
          className="inline-flex min-h-10 items-center justify-center rounded-md bg-green-600 px-3 text-sm font-semibold text-white hover:bg-green-500"
          href={createWhatsAppUrl({
            name: client.name,
            whatsapp: client.whatsapp,
            date: appointment.date,
            time: appointment.time,
            barber: barber.name
          })}
          target="_blank"
        >
          <MessageCircle size={17} />
        </a>
        <Button
          type="button"
          disabled={appointment.status === "cancelada"}
          onClick={() => store.cancelAppointment(appointment.id)}
          variant="danger"
          className="px-3"
        >
          Cancelar
        </Button>
        <Button
          type="button"
          onClick={() => {
            if (window.confirm("¿Borrar esta cita y cualquier cobro ligado?")) {
              store.deleteAppointment(appointment.id);
            }
          }}
          variant="danger"
          className="px-3"
          title="Borrar cita"
        >
          <Trash2 size={16} />
        </Button>
      </div>
    </div>
  );
}

function AdministrationModule({ store }: { store: AgendaStore }) {
  return (
    <div className="space-y-6">
      <Header icon={<UsersRound />} title="Administración" subtitle="Servicios, plantillas, comisiones, barberos y sucursales." />
      <AdminAccordion title="Sucursales">
        <BranchSettingsModule store={store} />
      </AdminAccordion>
      <AdminAccordion title="Servicios">
        <ServicesModule store={store} />
      </AdminAccordion>
      <AdminAccordion title="Registro de barbero">
        <BarbersModule store={store} />
      </AdminAccordion>
      <AdminAccordion title="Plantillas WhatsApp">
        <WhatsAppTemplatesModule store={store} />
      </AdminAccordion>
    </div>
  );
}

function AdminAccordion({ title, children, defaultOpen = false }: { title: string; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="overflow-hidden rounded-lg bg-white shadow-sm">
      <button
        type="button"
        className="flex min-h-14 w-full items-center justify-between gap-4 border-b border-black/10 px-4 text-left font-semibold text-ink hover:bg-black/5"
        onClick={() => setOpen((value) => !value)}
      >
        {title}
        <ChevronDown size={20} className={`text-[#0f766e] transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open ? <div className="p-4">{children}</div> : null}
    </section>
  );
}

function BarberCompensationSummary({ store }: { store: AgendaStore }) {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {store.barbers.map((barber) => (
        <div key={barber.id} className="rounded-lg border border-black/10 bg-[#f3f7f6] p-4">
          <p className="font-semibold">{barber.name}</p>
          <p className="mt-2 text-sm text-steel/70">
            Comisión: {barber.commissionType === "fixed" ? `${formatMoney(barber.commissionFixedAmount ?? 0)} por servicio` : `${barber.commissionRate ?? 0}%`}
          </p>
          <p className="text-sm text-steel/70">Sueldo {barber.salaryPeriod === "monthly" ? "mensual" : "semanal"}: {formatMoney(barber.baseSalary ?? 0)}</p>
        </div>
      ))}
    </div>
  );
}

function BranchSettingsModule({ store }: { store: AgendaStore }) {
  const [branchName, setBranchName] = useState(store.settings.branchName);

  function save() {
    store.updateSettings({ branchName });
  }

  return (
    <div className="rounded-lg bg-white p-4 shadow-sm">
      <h3 className="font-semibold">Sucursales</h3>
      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
        <Field label="Sucursal principal">
          <Input value={branchName} onChange={(event) => setBranchName(event.target.value)} />
        </Field>
        <div className="flex items-end">
          <Button type="button" onClick={save}><Save size={17} />Guardar</Button>
        </div>
      </div>
    </div>
  );
}

function WhatsAppTemplatesModule({ store }: { store: AgendaStore }) {
  const [name, setName] = useState("Seguimiento");
  const [message, setMessage] = useState("Hola {cliente}, te escribimos de Genuinos MID.");

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!name || !message) return;
    store.addWhatsAppTemplate({ name, message });
    setName("");
    setMessage("");
  }

  return (
    <div className="rounded-lg bg-white p-4 shadow-sm">
      <h3 className="font-semibold">Plantillas WhatsApp</h3>
      <form onSubmit={submit} className="mt-4 grid gap-3">
        <Field label="Nombre">
          <Input value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field label="Mensaje">
          <Textarea value={message} onChange={(event) => setMessage(event.target.value)} />
        </Field>
        <Button type="submit"><Plus size={17} />Agregar plantilla</Button>
      </form>
      <div className="mt-4 grid gap-2">
        {store.whatsappTemplates.map((template) => (
          <div key={template.id} className="rounded-md border border-black/10 p-3 text-sm">
            <p className="font-semibold">{template.name}</p>
            <p className="mt-1 text-steel/70">{template.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function BarbersModule({ store }: { store: AgendaStore }) {
  const [name, setName] = useState("");
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("20:00");
  const [commissionType, setCommissionType] = useState<"percentage" | "fixed">("percentage");
  const [commissionRate, setCommissionRate] = useState("40");
  const [commissionFixedAmount, setCommissionFixedAmount] = useState("0");
  const [salaryPeriod, setSalaryPeriod] = useState<"weekly" | "monthly">("weekly");
  const [baseSalary, setBaseSalary] = useState("1100");
  const [workDays, setWorkDays] = useState<number[]>([1, 2, 3, 4, 5, 6]);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!name) return;
    store.addBarber({
      name,
      photo: "",
      serviceIds: store.services.map((service) => service.id),
      workDays,
      startTime,
      endTime,
      breaks: [],
      commissionType,
      commissionRate: Number(commissionRate),
      commissionFixedAmount: Number(commissionFixedAmount),
      salaryPeriod,
      baseSalary: Number(baseSalary),
      active: true
    });
    setName("");
  }

  return (
    <div className="space-y-5">
      <Header icon={<UsersRound />} title="Registro de barberos" subtitle="Comisiones + sueldo, horarios, servicios y estado por profesional." />
      <form onSubmit={submit} className="rounded-lg bg-white p-4 shadow-sm">
        <div className="grid gap-3 lg:grid-cols-[1fr_120px_120px_150px_130px_130px_130px_auto]">
          <Field label="Nombre">
            <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Nuevo barbero" />
          </Field>
          <Field label="Entrada">
            <Input type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} />
          </Field>
          <Field label="Salida">
            <Input type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} />
          </Field>
          <Field label="Tipo comisión">
            <Select value={commissionType} onChange={(event) => setCommissionType(event.target.value as "percentage" | "fixed")}>
              <option value="percentage">Porcentaje</option>
              <option value="fixed">Fija</option>
            </Select>
          </Field>
          <Field label={commissionType === "fixed" ? "Fija por servicio" : "Comisión %"}>
            <Input
              type="number"
              min="0"
              max={commissionType === "percentage" ? "100" : undefined}
              value={commissionType === "fixed" ? commissionFixedAmount : commissionRate}
              onChange={(event) => {
                if (commissionType === "fixed") setCommissionFixedAmount(event.target.value);
                else setCommissionRate(event.target.value);
              }}
            />
          </Field>
          <Field label="Pago">
            <Select value={salaryPeriod} onChange={(event) => setSalaryPeriod(event.target.value as "weekly" | "monthly")}>
              <option value="weekly">Semanal</option>
              <option value="monthly">Mensual</option>
            </Select>
          </Field>
          <Field label={salaryPeriod === "weekly" ? "Sueldo semanal" : "Sueldo mensual"}>
            <Input type="number" min="0" value={baseSalary} onChange={(event) => setBaseSalary(event.target.value)} />
          </Field>
          <div className="flex items-end">
            <Button type="submit" className="w-full"><Plus size={17} />Agregar</Button>
          </div>
        </div>
        <div className="mt-4">
          <WorkDaysPicker value={workDays} onChange={setWorkDays} />
        </div>
      </form>
      <div className="grid gap-3 lg:grid-cols-3">
        {store.barbers.map((barber) => (
          <BarberCard key={barber.id} store={store} barberId={barber.id} />
        ))}
      </div>
    </div>
  );
}

function BarberCard({ store, barberId }: { store: AgendaStore; barberId: string }) {
  const barber = store.getBarber(barberId);
  const [name, setName] = useState(barber?.name ?? "");
  const [startTime, setStartTime] = useState(barber?.startTime ?? "10:00");
  const [endTime, setEndTime] = useState(barber?.endTime ?? "20:00");
  const [breakStart, setBreakStart] = useState(barber?.breaks?.[0]?.start ?? "");
  const [breakEnd, setBreakEnd] = useState(barber?.breaks?.[0]?.end ?? "");
  const [commissionType, setCommissionType] = useState<"percentage" | "fixed">(barber?.commissionType ?? "percentage");
  const [commissionRate, setCommissionRate] = useState(String(barber?.commissionRate ?? 40));
  const [commissionFixedAmount, setCommissionFixedAmount] = useState(String(barber?.commissionFixedAmount ?? 0));
  const [salaryPeriod, setSalaryPeriod] = useState<"weekly" | "monthly">(barber?.salaryPeriod ?? "weekly");
  const [baseSalary, setBaseSalary] = useState(String(barber?.baseSalary ?? 0));
  const [workDays, setWorkDays] = useState<number[]>(barber?.workDays ?? [1, 2, 3, 4, 5, 6]);
  if (!barber) return null;

  function save() {
    store.updateBarber(barberId, {
      name,
      startTime,
      endTime,
      workDays,
      breaks: breakStart && breakEnd ? [{ start: breakStart, end: breakEnd }] : [],
      commissionType,
      commissionRate: Number(commissionRate),
      commissionFixedAmount: Number(commissionFixedAmount),
      salaryPeriod,
      baseSalary: Number(baseSalary)
    });
  }

  return (
    <div className="rounded-lg bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <Badge className={barber.active ? "bg-green-100 text-green-800" : "bg-zinc-200 text-zinc-700"}>
          {barber.active ? "Activo" : "Inactivo"}
        </Badge>
      </div>
      <div className="mt-4 grid gap-3">
        <Field label="Nombre">
          <Input value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Entrada">
            <Input type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} />
          </Field>
          <Field label="Salida">
            <Input type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Inicio descanso">
            <Input type="time" value={breakStart} onChange={(event) => setBreakStart(event.target.value)} />
          </Field>
          <Field label="Fin descanso">
            <Input type="time" value={breakEnd} onChange={(event) => setBreakEnd(event.target.value)} />
          </Field>
        </div>
        <Field label="Tipo comisión">
          <Select value={commissionType} onChange={(event) => setCommissionType(event.target.value as "percentage" | "fixed")}>
            <option value="percentage">Porcentaje</option>
            <option value="fixed">Fija por servicio</option>
          </Select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={commissionType === "fixed" ? "Fija por servicio" : "Comisión %"}>
            <Input
              type="number"
              min="0"
              max={commissionType === "percentage" ? "100" : undefined}
              value={commissionType === "fixed" ? commissionFixedAmount : commissionRate}
              onChange={(event) => {
                if (commissionType === "fixed") setCommissionFixedAmount(event.target.value);
                else setCommissionRate(event.target.value);
              }}
            />
          </Field>
          <Field label="Pago">
            <Select value={salaryPeriod} onChange={(event) => setSalaryPeriod(event.target.value as "weekly" | "monthly")}>
              <option value="weekly">Semanal</option>
              <option value="monthly">Mensual</option>
            </Select>
          </Field>
        </div>
        <Field label={salaryPeriod === "weekly" ? "Sueldo semanal" : "Sueldo mensual"}>
            <Input type="number" min="0" value={baseSalary} onChange={(event) => setBaseSalary(event.target.value)} />
        </Field>
        <WorkDaysPicker value={workDays} onChange={setWorkDays} />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {barber.serviceIds.map((serviceId) => (
          <Badge key={serviceId} className="bg-gold-soft text-ink">{store.getService(serviceId)?.name}</Badge>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button type="button" onClick={save} className="px-3">
          <Save size={16} />
          Guardar
        </Button>
        <Button type="button" variant="ghost" onClick={() => store.toggleBarber(barberId)} className="px-3">
          Estado
        </Button>
        <Button type="button" variant="danger" onClick={() => store.deleteBarber(barberId)} className="px-3">
          <Trash2 size={16} />
        </Button>
      </div>
    </div>
  );
}

function WorkDaysPicker({
  value,
  onChange
}: {
  value: number[];
  onChange: (days: number[]) => void;
}) {
  function toggle(day: number) {
    const selected = value.includes(day);
    const next = selected ? value.filter((item) => item !== day) : [...value, day];
    onChange(next.sort((a, b) => a - b));
  }

  return (
    <div className="grid gap-2">
      <p className="text-sm font-medium text-steel">Días laborales</p>
      <div className="grid grid-cols-7 gap-2">
        {laborDayOptions.map((day) => {
          const selected = value.includes(day.value);
          return (
            <button
              key={day.value}
              type="button"
              aria-pressed={selected}
              onClick={() => toggle(day.value)}
              className={`grid min-h-12 place-items-center rounded-md border text-xs font-bold transition ${
                selected
                  ? "border-[#0f766e] bg-[#0f766e] text-white"
                  : "border-black/10 bg-white text-steel hover:bg-black/5"
              }`}
            >
              {day.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ServicesModule({ store }: { store: AgendaStore }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("300");
  const [duration, setDuration] = useState("45");

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!name) return;
    store.addService({ name, price: Number(price), duration: Number(duration), active: true });
    setName("");
  }

  return (
    <div className="space-y-5">
      <Header icon={<Scissors />} title="Servicios" subtitle="Catálogo activo para reservas, agenda y cobro." />
      <form onSubmit={submit} className="grid gap-3 rounded-lg bg-white p-4 shadow-sm sm:grid-cols-[1fr_140px_140px_auto]">
        <Field label="Nombre">
          <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Servicio nuevo" />
        </Field>
        <Field label="Precio">
          <Input type="number" value={price} onChange={(event) => setPrice(event.target.value)} />
        </Field>
        <Field label="Duración">
          <Input type="number" value={duration} onChange={(event) => setDuration(event.target.value)} />
        </Field>
        <div className="flex items-end">
          <Button type="submit" className="w-full"><Plus size={17} />Agregar</Button>
        </div>
      </form>
      <div className="grid gap-3 md:grid-cols-2">
        {store.services.map((service) => (
          <ServiceCard key={service.id} store={store} serviceId={service.id} />
        ))}
      </div>
    </div>
  );
}

function ProductsModule({ store }: { store: AgendaStore }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("150");
  const [cost, setCost] = useState("80");
  const [stock, setStock] = useState("10");
  const [minStock, setMinStock] = useState("3");
  const totalProducts = store.products.reduce((sum, product) => sum + product.stock, 0);
  const inventoryValue = store.products.reduce((sum, product) => sum + (product.cost ?? 0) * product.stock, 0);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!name) return;
    store.addProduct({
      name,
      price: Number(price),
      cost: Number(cost),
      stock: Number(stock),
      minStock: Number(minStock),
      active: true
    });
    setName("");
  }

  return (
    <div className="space-y-5">
      <Header icon={<Scissors />} title="Productos" subtitle="Inventario manual, existencias y venta de productos." />
      <div className="grid gap-3 md:grid-cols-3">
        <Stat label="Total productos" value={String(totalProducts)} />
        <Stat label="SKUs activos" value={String(store.products.filter((product) => product.active).length)} />
        <Stat label="Valor inventario" value={formatMoney(inventoryValue)} />
      </div>

      <div className="grid gap-4">
        <form onSubmit={submit} className="rounded-lg bg-white p-4 shadow-sm">
          <h3 className="font-semibold">Agregar producto</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Field label="Producto">
              <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Nombre del producto" />
            </Field>
            <Field label="Precio">
              <Input type="number" min="0" value={price} onChange={(event) => setPrice(event.target.value)} />
            </Field>
            <Field label="Costo">
              <Input type="number" min="0" value={cost} onChange={(event) => setCost(event.target.value)} />
            </Field>
            <Field label="Cantidad">
              <Input type="number" min="0" value={stock} onChange={(event) => setStock(event.target.value)} />
            </Field>
            <Field label="Alerta minima">
              <Input type="number" min="0" value={minStock} onChange={(event) => setMinStock(event.target.value)} />
            </Field>
            <div className="flex items-end lg:col-span-5">
              <Button type="submit"><Plus size={17} />Agregar producto</Button>
            </div>
          </div>
        </form>
      </div>

      <div className="overflow-hidden rounded-lg bg-white shadow-sm">
        <div className="overflow-x-auto premium-scroll">
          <div className="min-w-[620px]">
            <div className="grid grid-cols-[1fr_110px_110px_110px_110px_110px_110px] gap-3 border-b border-black/10 bg-[#f7f8f9] px-4 py-3 text-xs font-bold uppercase text-steel/60">
              <span>Producto</span>
              <span>Precio</span>
              <span>Costo</span>
              <span>Utilidad</span>
              <span>Cantidad</span>
              <span>Minimo</span>
              <span>Estado</span>
            </div>
            {store.products.map((product) => (
              <div key={product.id} className="grid grid-cols-[1fr_110px_110px_110px_110px_110px_110px] gap-3 border-b border-black/5 px-4 py-3 text-sm last:border-b-0">
                <span className="font-semibold">{product.name}</span>
                <span>{formatMoney(product.price)}</span>
                <span>{formatMoney(product.cost ?? 0)}</span>
                <span className="font-semibold text-green-700">{formatMoney(product.price - (product.cost ?? 0))}</span>
                <span>{product.stock}</span>
                <span>{product.minStock}</span>
                <Badge className={product.stock <= product.minStock ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}>
                  {product.stock <= product.minStock ? "Bajo" : "OK"}
                </Badge>
              </div>
            ))}
            {!store.products.length ? (
              <p className="px-4 py-6 text-sm text-steel/60">Inventario en cero. Agrega productos para comenzar.</p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function ServiceCard({ store, serviceId }: { store: AgendaStore; serviceId: string }) {
  const service = store.getService(serviceId);
  const [name, setName] = useState(service?.name ?? "");
  const [price, setPrice] = useState(String(service?.price ?? 0));
  const [duration, setDuration] = useState(String(service?.duration ?? 45));
  if (!service) return null;

  function save() {
    store.updateService(serviceId, {
      name,
      price: Number(price),
      duration: Number(duration)
    });
  }

  return (
    <div className="rounded-lg bg-white p-4 shadow-sm">
      <div className="grid gap-3 sm:grid-cols-[1fr_120px_120px]">
        <Field label="Servicio">
          <Input value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field label="Precio">
          <Input type="number" value={price} onChange={(event) => setPrice(event.target.value)} />
        </Field>
        <Field label="Minutos">
          <Input type="number" value={duration} onChange={(event) => setDuration(event.target.value)} />
        </Field>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-steel/60">{formatMoney(Number(price || 0))} · {duration} min</p>
        <div className="flex gap-2">
          <Button type="button" onClick={save} className="px-3">
            <Save size={16} />
            Guardar
          </Button>
          <Button type="button" variant="ghost" onClick={() => store.toggleService(serviceId)}>
            {service.active ? "Activo" : "Inactivo"}
          </Button>
          <Button type="button" variant="danger" onClick={() => store.deleteService(serviceId)} className="px-3">
            <Trash2 size={16} />
          </Button>
        </div>
      </div>
    </div>
  );
}

function PosModule({ store }: { store: AgendaStore }) {
  type PosPerson = {
    id: string;
    name: string;
    clientId?: string;
    appointmentId?: string;
    serviceId: string;
    barberId: string;
    price: number;
  };
  type PosProduct = { productId: string; quantity: number; price: number };

  const ticketAppointments = store.appointments
    .filter((appointment) => appointment.status !== "cancelada" && !appointment.sentToPos)
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  const services = store.services.filter((service) => service.active);
  const products = store.products.filter((product) => product.active);
  const defaultService = services[0];
  const defaultBarber = store.barbers[0];
  const [mobileStep, setMobileStep] = useState<"cliente" | "servicios" | "productos" | "cobro" | "confirmacion">("cliente");
  const [clientId, setClientId] = useState(store.clients[0]?.id ?? "");
  const selectedClient = store.getClient(clientId);
  const [quickClientName, setQuickClientName] = useState(selectedClient?.name ?? "Cliente mostrador");
  const [quickClientPhone, setQuickClientPhone] = useState(selectedClient?.whatsapp ?? "");
  const [people, setPeople] = useState<PosPerson[]>([
    {
      id: createUiId("per"),
      name: selectedClient?.name ?? "Persona 1",
      clientId: selectedClient?.id,
      serviceId: defaultService?.id ?? "",
      barberId: defaultBarber?.id ?? "",
      price: defaultService?.price ?? 0
    }
  ]);
  const [ticketProducts, setTicketProducts] = useState<PosProduct[]>([]);
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [productQuantity, setProductQuantity] = useState("1");
  const [discount, setDiscount] = useState("0");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Efectivo");
  const [receivedCash, setReceivedCash] = useState("0");
  const [cardAmount, setCardAmount] = useState("0");
  const [transferAmount, setTransferAmount] = useState("0");
  const [note, setNote] = useState("");
  const [lastTicket, setLastTicket] = useState<ReturnType<AgendaStore["createTicketSale"]> | null>(null);
  const todaySales = store.sales.filter((sale) => sale.createdAt.slice(0, 10) === todayIso());
  const todayTickets = (store.tickets ?? []).filter((ticket) => ticket.createdAt.slice(0, 10) === todayIso());
  const todayTotal = todayTickets.reduce((sum, ticket) => sum + ticket.total, 0) || todaySales.reduce((sum, sale) => sum + sale.total, 0);
  const subtotalServices = people.reduce((sum, person) => sum + person.price, 0);
  const ticketProductTotal = ticketProducts.reduce((sum, item) => {
    const product = store.getProduct(item.productId);
    return sum + (product?.price ?? item.price) * item.quantity;
  }, 0);
  const discountValue = Math.min(toCurrencyNumber(discount), subtotalServices + ticketProductTotal);
  const ticketTotal = Math.max(subtotalServices + ticketProductTotal - discountValue, 0);
  const paid = paymentMethod === "Mixto"
    ? toCurrencyNumber(receivedCash) + toCurrencyNumber(cardAmount) + toCurrencyNumber(transferAmount)
    : paymentMethod === "Efectivo"
      ? toCurrencyNumber(receivedCash)
      : ticketTotal;
  const change = Math.max(paid - ticketTotal, 0);
  const currentClientName = selectedClient?.name ?? (quickClientName.trim() || "Cliente mostrador");
  const currentClientPhone = selectedClient?.whatsapp ?? quickClientPhone;
  const recentTickets = (store.tickets ?? []).slice(0, 5);

  function startNewTicket() {
    setMobileStep("cliente");
    const client = store.clients[0];
    setClientId(client?.id ?? "");
    setQuickClientName(client?.name ?? "Cliente mostrador");
    setQuickClientPhone(client?.whatsapp ?? "");
    setPeople([{
      id: createUiId("per"),
      name: client?.name ?? "Persona 1",
      clientId: client?.id,
      serviceId: defaultService?.id ?? "",
      barberId: defaultBarber?.id ?? "",
      price: defaultService?.price ?? 0
    }]);
    setTicketProducts([]);
    setDiscount("0");
    setPaymentMethod("Efectivo");
    setReceivedCash("0");
    setCardAmount("0");
    setTransferAmount("0");
    setNote("");
  }

  function selectClient(nextClientId: string) {
    const client = store.getClient(nextClientId);
    setClientId(nextClientId);
    if (client) {
      setQuickClientName(client.name);
      setQuickClientPhone(client.whatsapp);
      setPeople((current) => current.map((person, index) => index === 0 ? { ...person, name: client.name, clientId: client.id } : person));
    }
  }

  function addPerson(appointmentId?: string) {
    const appointment = appointmentId ? store.appointments.find((item) => item.id === appointmentId) : null;
    const client = appointment ? store.getClient(appointment.clientId) : selectedClient;
    const service = appointment ? store.getService(appointment.serviceId) : defaultService;
    setPeople((current) => [
      ...current,
      {
        id: createUiId("per"),
        name: appointment ? client?.name ?? `Persona ${current.length + 1}` : `Persona ${current.length + 1}`,
        clientId: appointment?.clientId ?? selectedClient?.id,
        appointmentId: appointment?.id,
        serviceId: appointment?.serviceId ?? service?.id ?? "",
        barberId: appointment?.barberId ?? defaultBarber?.id ?? "",
        price: service?.price ?? 0
      }
    ]);
    if (appointment?.clientId) setClientId(appointment.clientId);
    setMobileStep("servicios");
  }

  function updatePerson(personId: string, patch: Partial<PosPerson>) {
    setPeople((current) => current.map((person) => {
      if (person.id !== personId) return person;
      const next = { ...person, ...patch };
      if (patch.serviceId) next.price = store.getService(patch.serviceId)?.price ?? next.price;
      return next;
    }));
  }

  function removePerson(personId: string) {
    setPeople((current) => current.length > 1 ? current.filter((person) => person.id !== personId) : current);
  }

  function addTicketProduct() {
    const product = store.getProduct(productId);
    const quantity = Math.max(Number(productQuantity), 1);
    if (!product || quantity < 1) return;
    setTicketProducts((current) => {
      const existing = current.find((item) => item.productId === product.id);
      if (existing) {
        return current.map((item) => item.productId === product.id ? { ...item, quantity: item.quantity + quantity } : item);
      }
      return [...current, { productId: product.id, quantity, price: product.price }];
    });
    setProductQuantity("1");
    setMobileStep("productos");
  }

  function removeTicketProduct(productIdToRemove: string) {
    setTicketProducts((current) => current.filter((item) => item.productId !== productIdToRemove));
  }

  function confirmTicket(event: FormEvent) {
    event.preventDefault();
    if (!people.length || !people.every((person) => person.serviceId && person.barberId)) return;
    const paymentsToSave = paymentMethod === "Mixto"
      ? [
        { method: "Efectivo" as PaymentMethod, amount: toCurrencyNumber(receivedCash) },
        { method: "Tarjeta" as PaymentMethod, amount: toCurrencyNumber(cardAmount) },
        { method: "Transferencia" as PaymentMethod, amount: toCurrencyNumber(transferAmount) }
      ].filter((payment) => payment.amount > 0)
      : [{ method: paymentMethod, amount: paymentMethod === "Efectivo" ? toCurrencyNumber(receivedCash) : ticketTotal }];

    const savedTicket = store.createTicketSale({
      clientId: selectedClient?.id,
      clientName: currentClientName,
      clientPhone: currentClientPhone,
      serviceItems: people.map((person) => ({
        personName: person.name,
        clientId: person.clientId ?? selectedClient?.id,
        appointmentId: person.appointmentId,
        serviceId: person.serviceId,
        barberId: person.barberId,
        price: person.price
      })),
      productItems: ticketProducts,
      discount: discountValue,
      payments: paymentsToSave,
      received: paid
    });
    startNewTicket();
    setLastTicket(savedTicket);
    setMobileStep("confirmacion");
  }

  function renderMobileStep(step: typeof mobileStep, content: ReactNode) {
    return <div className={mobileStep === step ? "block" : "hidden xl:block"}>{content}</div>;
  }

  return (
    <div className="space-y-4 rounded-lg bg-[#0b111c] p-4 text-slate-100 shadow-premium sm:p-5 [&_input]:!border-white/10 [&_input]:!bg-[#0f1623] [&_input]:!text-slate-100 [&_label]:!text-slate-300 [&_select]:!border-white/10 [&_select]:!bg-[#0f1623] [&_select]:!text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <p className="text-sm font-semibold uppercase text-emerald-300">Punto de venta</p>
          <h2 className="mt-1 text-2xl font-semibold">Tickets y cobro</h2>
          <p className="text-sm text-slate-400">Tickets con varias personas, productos, inventario y cobro.</p>
        </div>
        <div className="rounded-md border border-white/10 bg-[#111827] px-3 py-2 text-sm text-slate-300">
          {todayIso()}
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-4">
        <PosMetric icon={<BadgeDollarSign size={20} />} label="Ventas del día" value={formatMoney(todayTotal)} />
        <PosMetric icon={<CreditCard size={20} />} label="Tickets cerrados" value={String(todayTickets.length)} />
        <PosMetric icon={<CircleDollarSign size={20} />} label="Ticket promedio" value={formatMoney(todayTickets.length ? todayTotal / todayTickets.length : 0)} />
        <PosMetric icon={<Scissors size={20} />} label="Productos vendidos" value={String(todaySales.filter((sale) => sale.productId).reduce((sum, sale) => sum + (sale.quantity ?? 1), 0))} />
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1 xl:hidden">
        {(["cliente", "servicios", "productos", "cobro", "confirmacion"] as const).map((step) => (
          <button key={step} type="button" className={`min-h-10 shrink-0 rounded-md px-4 text-sm font-semibold ${mobileStep === step ? "bg-emerald-500 text-[#071016]" : "border border-white/10 bg-[#111827] text-slate-300"}`} onClick={() => setMobileStep(step)}>
            {capitalize(step)}
          </button>
        ))}
      </div>
      <form onSubmit={confirmTicket} className="grid gap-4 xl:grid-cols-[300px_minmax(0,1fr)_330px]">
        {renderMobileStep("cliente", (
          <aside className="rounded-lg border border-white/10 bg-[#111827] p-4 shadow-sm">
            <button type="button" onClick={startNewTicket} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-emerald-500 px-4 text-base font-bold text-[#071016] transition hover:bg-emerald-400"><Plus size={19} />Crear ticket nuevo</button>
            <div className="mt-5">
              <h3 className="font-semibold text-white">Tickets abiertos</h3>
              <div className="mt-3 grid gap-2">
                {recentTickets.map((ticket) => (
                  <div key={ticket.id} className="rounded-md border border-emerald-400/30 bg-emerald-500/10 p-3 text-sm">
                    <div className="flex justify-between gap-3"><span className="font-semibold">{ticket.clientName}</span><strong>{formatMoney(ticket.total)}</strong></div>
                    <p className="mt-1 text-slate-400">{ticket.serviceItems.length} personas · {ticket.productItems.length} productos</p>
                  </div>
                ))}
                {!recentTickets.length ? <p className="text-sm text-slate-400">Sin tickets recientes.</p> : null}
              </div>
            </div>
            <div className="mt-5">
              <h3 className="font-semibold text-white">Citas listas para cobrar</h3>
              <div className="mt-3 grid gap-2">
                {ticketAppointments.slice(0, 6).map((appointment) => {
                  const client = store.getClient(appointment.clientId);
                  const service = store.getService(appointment.serviceId);
                  const barber = store.getBarber(appointment.barberId);
                  return (
                    <button type="button" key={appointment.id} className="rounded-md border border-white/10 bg-[#0f1623] p-3 text-left text-sm transition hover:border-emerald-400/50" onClick={() => addPerson(appointment.id)}>
                      <div className="flex justify-between gap-3"><span className="font-semibold">{appointment.time} · {client?.name}</span><strong>{formatMoney(service?.price ?? 0)}</strong></div>
                      <p className="mt-1 text-slate-400">{service?.name} · {barber?.name}</p>
                    </button>
                  );
                })}
                {!ticketAppointments.length ? <p className="text-sm text-slate-400">No hay citas pendientes.</p> : null}
              </div>
            </div>
          </aside>
        ))}
        <main className="min-w-0 rounded-lg border border-white/10 bg-[#111827] p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div><h3 className="text-xl font-semibold text-white">Ticket actual</h3><p className="text-sm text-slate-400">Un solo ticket con varias personas y productos.</p></div>
            <button type="button" onClick={() => addPerson()} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-emerald-400/50 px-3 text-sm font-semibold text-emerald-200 hover:bg-emerald-400/10"><Plus size={17} />Agregar persona</button>
          </div>
          {renderMobileStep("cliente", (
            <section className="mt-5 rounded-lg border border-white/10 bg-[#0f1623] p-4">
              <h4 className="font-semibold text-white">Cliente principal</h4>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <Field label="Cliente registrado"><Select value={clientId} onChange={(event) => selectClient(event.target.value)}><option value="">Crear cliente rápido</option>{store.clients.map((client) => <option key={client.id} value={client.id}>{client.name} · {client.loyaltyVisits} visitas</option>)}</Select></Field>
                <Field label="Nombre rápido"><Input value={quickClientName} onChange={(event) => setQuickClientName(event.target.value)} /></Field>
                <Field label="WhatsApp rápido"><Input value={quickClientPhone} onChange={(event) => setQuickClientPhone(event.target.value)} /></Field>
                <Field label="Nota del ticket"><Input value={note} onChange={(event) => setNote(event.target.value)} placeholder="Opcional" /></Field>
              </div>
            </section>
          ))}
          {renderMobileStep("servicios", (
            <section className="mt-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><h4 className="font-semibold text-white">Personas y servicios</h4><button type="button" className="inline-flex min-h-10 items-center gap-2 rounded-md border border-emerald-400/40 px-3 text-sm font-semibold text-emerald-200 hover:bg-emerald-400/10" onClick={() => addPerson()}><Plus size={17} />Agregar servicio</button></div>
              <div className="grid gap-3">
                {people.map((person, index) => (
                  <div key={person.id} className="grid gap-3 rounded-lg border border-white/10 bg-[#151c29] p-3 lg:grid-cols-[1fr_1fr_1fr_100px_auto] lg:items-end">
                    <Field label={`Persona ${index + 1}`}><Input value={person.name} onChange={(event) => updatePerson(person.id, { name: event.target.value })} /></Field>
                    <Field label="Servicio"><Select value={person.serviceId} onChange={(event) => updatePerson(person.id, { serviceId: event.target.value })}>{services.map((service) => <option key={service.id} value={service.id}>{service.name} · {formatMoney(service.price)}</option>)}</Select></Field>
                    <Field label="Barbero"><Select value={person.barberId} onChange={(event) => updatePerson(person.id, { barberId: event.target.value })}>{store.barbers.map((barber) => <option key={barber.id} value={barber.id}>{barber.name}</option>)}</Select></Field>
                    <Field label="Precio"><Input type="number" min="0" value={String(person.price)} onChange={(event) => updatePerson(person.id, { price: toCurrencyNumber(event.target.value) })} /></Field>
                    <button type="button" className="grid size-10 place-items-center rounded-md text-red-300 hover:bg-red-400/10" onClick={() => removePerson(person.id)} title="Quitar persona"><Trash2 size={17} /></button>
                  </div>
                ))}
              </div>
            </section>
          ))}
          {renderMobileStep("productos", (
            <section className="mt-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><h4 className="font-semibold text-white">Productos</h4><button type="button" className="inline-flex min-h-10 items-center gap-2 rounded-md border border-emerald-400/40 px-3 text-sm font-semibold text-emerald-200 hover:bg-emerald-400/10" onClick={addTicketProduct}><Plus size={17} />Agregar producto</button></div>
              <div className="grid gap-3 rounded-lg border border-white/10 bg-[#0f1623] p-3 sm:grid-cols-[1fr_110px_auto] sm:items-end">
                <Field label="Producto"><Select value={productId} onChange={(event) => setProductId(event.target.value)}>{products.map((product) => <option key={product.id} value={product.id}>{product.name} · {product.stock} disp.</option>)}</Select></Field>
                <Field label="Cantidad"><Input type="number" min="1" value={productQuantity} onChange={(event) => setProductQuantity(event.target.value)} /></Field>
                <button type="button" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-emerald-500 px-4 text-sm font-bold text-[#071016] hover:bg-emerald-400" onClick={addTicketProduct}><Plus size={17} />Agregar</button>
              </div>
              <div className="mt-3 grid gap-2">
                {ticketProducts.map((item) => {
                  const product = store.getProduct(item.productId);
                  return <div key={item.productId} className="flex items-center justify-between gap-3 rounded-md border border-white/10 bg-[#151c29] p-3 text-sm"><span className="font-medium">{product?.name} x {item.quantity}</span><div className="flex items-center gap-3"><strong>{formatMoney((product?.price ?? item.price) * item.quantity)}</strong><button type="button" className="grid size-8 place-items-center rounded-md text-red-300 hover:bg-red-400/10" onClick={() => removeTicketProduct(item.productId)}><Trash2 size={16} /></button></div></div>;
                })}
                {!ticketProducts.length ? <p className="text-sm text-slate-400">Sin productos en este ticket.</p> : null}
              </div>
            </section>
          ))}
        </main>
        {renderMobileStep("cobro", (
          <aside className="rounded-lg border border-white/10 bg-[#111827] p-4 shadow-sm">
            <h3 className="text-xl font-semibold text-white">Resumen de cobro</h3>
            <div className="mt-4 grid gap-3 rounded-lg border border-white/10 bg-[#0f1623] p-4 text-sm text-slate-300">
              <div className="flex justify-between gap-3"><span>Subtotal servicios</span><strong>{formatMoney(subtotalServices)}</strong></div>
              <div className="flex justify-between gap-3"><span>Subtotal productos</span><strong>{formatMoney(ticketProductTotal)}</strong></div>
              <div className="flex justify-between gap-3"><span>Descuento</span><strong>{formatMoney(discountValue)}</strong></div>
              <div className="flex justify-between gap-3 border-t border-white/10 pt-3 text-lg"><span>Total</span><strong className="text-emerald-300">{formatMoney(ticketTotal)}</strong></div>
              <div className="flex justify-between gap-3"><span>Pagado</span><strong>{formatMoney(paid)}</strong></div>
              <div className="flex justify-between gap-3"><span>Cambio</span><strong className={change > 0 ? "text-emerald-300" : ""}>{formatMoney(change)}</strong></div>
            </div>
            <div className="mt-4 grid gap-3">
              <Field label="Aplicar descuento"><Input type="number" min="0" value={discount} onChange={(event) => setDiscount(event.target.value)} /></Field>
              <Field label="Método de pago"><Select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value as PaymentMethod)}>{payments.map((payment) => <option key={payment} value={payment}>{payment}</option>)}</Select></Field>
              {paymentMethod === "Efectivo" || paymentMethod === "Mixto" ? <Field label={paymentMethod === "Mixto" ? "Efectivo recibido" : "Recibido"}><Input type="number" min="0" value={receivedCash} onChange={(event) => setReceivedCash(event.target.value)} /></Field> : null}
              {paymentMethod === "Mixto" ? <div className="grid gap-3 sm:grid-cols-2"><Field label="Tarjeta"><Input type="number" min="0" value={cardAmount} onChange={(event) => setCardAmount(event.target.value)} /></Field><Field label="Transferencia"><Input type="number" min="0" value={transferAmount} onChange={(event) => setTransferAmount(event.target.value)} /></Field></div> : null}
              <button type="button" className="inline-flex min-h-10 items-center justify-center rounded-md border border-white/10 px-4 text-sm font-semibold text-slate-200 hover:bg-white/5" onClick={() => setPaymentMethod("Mixto")}>Dividir pago</button>
              <button type="submit" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-emerald-500 px-4 text-sm font-bold text-[#071016] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50" disabled={ticketTotal <= 0 || paid < ticketTotal}><CreditCard size={18} />Confirmar cobro</button>
              <div className="rounded-lg border border-white/10 bg-[#0f1623] p-3 text-xs leading-6 text-slate-400"><p>Al confirmar se registra el ticket, se actualiza historial, se suman visitas, se descuenta inventario y se marcan citas cobradas.</p></div>
            </div>
          </aside>
        ))}
        {renderMobileStep("confirmacion", (
          <section className="rounded-lg border border-white/10 bg-[#111827] p-4 shadow-sm xl:hidden">
            <h3 className="text-xl font-semibold text-white">Confirmación</h3>
            {lastTicket ? (
              <>
                <p className="mt-2 text-sm text-slate-400">Ticket cobrado correctamente.</p>
                <div className="mt-4 rounded-lg border border-emerald-400/30 bg-emerald-500/10 p-3 text-sm">
                  <div className="flex justify-between gap-3"><span>{lastTicket.clientName}</span><strong>{formatMoney(lastTicket.total)}</strong></div>
                  <p className="mt-1 text-slate-400">{lastTicket.serviceItems.length} servicios · {lastTicket.productItems.length} productos</p>
                </div>
                <a
                  className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-green-600 px-4 text-sm font-bold text-white hover:bg-green-500"
                  href={createReceiptWhatsAppUrl(lastTicket)}
                  target="_blank"
                >
                  <MessageCircle size={18} />
                  Enviar recibo
                </a>
              </>
            ) : (
              <>
                <p className="mt-2 text-sm text-slate-400">El ticket se registrará como venta única con servicios y productos internos.</p>
                <button type="submit" className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-emerald-500 px-4 text-sm font-bold text-[#071016] disabled:opacity-50" disabled={ticketTotal <= 0 || paid < ticketTotal}><CreditCard size={18} />Confirmar cobro</button>
              </>
            )}
          </section>
        ))}
      </form>
    </div>
  );
}

type ReportPreset = "hoy" | "semana" | "quincena" | "mes" | "rango";
type ReportSection = "resumen" | "ventas" | "comisiones" | "citas";

function ReportesPage({ store }: { store: AgendaStore }) {
  const [section, setSection] = useState<ReportSection>("resumen");
  const [preset, setPreset] = useState<ReportPreset>("mes");
  const [startDate, setStartDate] = useState(todayIso());
  const [endDate, setEndDate] = useState(todayIso());
  const range = getReportRange(preset, startDate, endDate);
  const sales = getSalesInRange(store, range.start, range.end);
  const appointments = getAppointmentsInRange(store, range.start, range.end);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Header icon={<BarChart3 />} title="Reportes" subtitle="Resumen general de tu negocio" />
        <ReportFilters
          preset={preset}
          startDate={startDate}
          endDate={endDate}
          onPresetChange={setPreset}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 premium-scroll">
        {([
          ["resumen", "Resumen"],
          ["ventas", "Ventas"],
          ["comisiones", "Comisiones"],
          ["citas", "Citas"]
        ] as [ReportSection, string][]).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`min-h-10 shrink-0 rounded-md px-4 text-sm font-semibold transition ${
              section === id ? "bg-ink text-gold-soft" : "bg-white text-steel shadow-sm hover:bg-black/5"
            }`}
            onClick={() => setSection(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <ReportSummaryCards store={store} sales={sales} appointments={appointments} />

      {section === "resumen" ? (
        <div className="grid min-w-0 gap-4 xl:grid-cols-[1fr_1fr]">
          <div className="xl:col-span-2">
            <SmartInsights store={store} sales={sales} appointments={appointments} rangeStart={range.start} rangeEnd={range.end} />
          </div>
          <SalesReport store={store} sales={sales} compact />
          <AppointmentsReport store={store} appointments={appointments} compact />
          <div className="xl:col-span-2">
            <CommissionsReport store={store} sales={sales} startDate={range.start} endDate={range.end} compact />
          </div>
        </div>
      ) : null}
      {section === "ventas" ? <SalesReport store={store} sales={sales} /> : null}
      {section === "comisiones" ? <CommissionsReport store={store} sales={sales} startDate={range.start} endDate={range.end} /> : null}
      {section === "citas" ? <AppointmentsReport store={store} appointments={appointments} /> : null}
    </div>
  );
}

function ReportFilters({
  preset,
  startDate,
  endDate,
  onPresetChange,
  onStartDateChange,
  onEndDateChange
}: {
  preset: ReportPreset;
  startDate: string;
  endDate: string;
  onPresetChange: (preset: ReportPreset) => void;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
}) {
  return (
    <div className="grid w-full gap-3 rounded-lg bg-white p-3 shadow-sm lg:w-auto">
      <div className="flex gap-2 overflow-x-auto premium-scroll">
        {([
          ["hoy", "Hoy"],
          ["semana", "Semana"],
          ["quincena", "Quincena"],
          ["mes", "Mes"],
          ["rango", "Personalizado"]
        ] as [ReportPreset, string][]).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`min-h-9 shrink-0 rounded-md px-3 text-sm font-semibold ${
              preset === id ? "bg-ink text-gold-soft" : "bg-[#f3f7f6] text-steel hover:bg-black/5"
            }`}
            onClick={() => onPresetChange(id)}
          >
            {label}
          </button>
        ))}
      </div>
      {preset === "rango" ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Desde">
            <Input type="date" value={startDate} onChange={(event) => onStartDateChange(event.target.value)} />
          </Field>
          <Field label="Hasta">
            <Input type="date" value={endDate} onChange={(event) => onEndDateChange(event.target.value)} />
          </Field>
        </div>
      ) : null}
    </div>
  );
}

function ReportSummaryCards({ store, sales, appointments }: { store: AgendaStore; sales: AgendaStore["sales"]; appointments: AgendaStore["appointments"] }) {
  const ticketIds = new Set(sales.map((sale) => sale.ticketId).filter(Boolean));
  const ticketRows = (store.tickets ?? []).filter((ticket) => ticketIds.has(ticket.id));
  const total = ticketRows.length ? ticketRows.reduce((sum, ticket) => sum + ticket.total, 0) : sales.reduce((sum, sale) => sum + sale.total, 0);
  const tickets = ticketRows.length || sales.length;
  const average = tickets ? total / tickets : 0;
  const cash = sales.filter((sale) => sale.paymentMethod === "Efectivo").reduce((sum, sale) => sum + sale.total, 0);
  const card = sales.filter((sale) => sale.paymentMethod === "Tarjeta").reduce((sum, sale) => sum + sale.total, 0);
  const productsSold = sales.filter((sale) => sale.productId).reduce((sum, sale) => sum + (sale.quantity ?? 1), 0);
  const servicesSold = sales.filter((sale) => sale.serviceId).length;
  const attended = appointments.filter((appointment) => appointment.status === "atendida").length;

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <ReportCard icon={<CircleDollarSign />} label="Venta total" value={formatMoney(total)} />
      <ReportCard icon={<BadgeDollarSign />} label="Tickets realizados" value={String(tickets)} />
      <ReportCard icon={<CreditCard />} label="Ticket promedio" value={formatMoney(average)} />
      <ReportCard icon={<CalendarDays />} label="Citas atendidas" value={String(attended)} />
      <ReportCard icon={<CircleDollarSign />} label="Efectivo" value={formatMoney(cash)} />
      <ReportCard icon={<CreditCard />} label="Tarjeta" value={formatMoney(card)} />
      <ReportCard icon={<Scissors />} label="Productos vendidos" value={String(productsSold)} />
      <ReportCard icon={<UsersRound />} label="Servicios vendidos" value={String(servicesSold)} />
    </div>
  );
}

function ReportCard({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="grid size-11 shrink-0 place-items-center rounded-full bg-[#e6f4f1] text-[#0f766e]">{icon}</div>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase text-steel/55">{label}</p>
          <p className="mt-1 truncate text-xl font-bold text-ink">{value}</p>
        </div>
      </div>
    </div>
  );
}

function SmartInsights({
  store,
  sales,
  appointments,
  rangeStart,
  rangeEnd
}: {
  store: AgendaStore;
  sales: AgendaStore["sales"];
  appointments: AgendaStore["appointments"];
  rangeStart: string;
  rangeEnd: string;
}) {
  const barberSales = countMoney(sales.map((sale) => ({
    id: sale.barberId,
    amount: sale.total,
    label: store.getBarber(sale.barberId)?.name ?? "Sin barbero"
  })));
  const topBarber = barberSales[0];
  const topHour = countTop(appointments.map((appointment) => appointment.time))[0];
  const serviceSales = countMoney(sales
    .filter((sale) => sale.serviceId)
    .map((sale) => ({
      id: sale.serviceId as string,
      amount: sale.total,
      label: store.getService(sale.serviceId as string)?.name ?? "Servicio"
    })));
  const topService = serviceSales[0];
  const lostClients = getInactiveClients(store, 30);
  const monthProjection = getMonthlyProjection(sales, rangeStart, rangeEnd);
  const productProfit = getProductProfit(store, sales);

  return (
    <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
      <InsightCard title="Barbero más productivo" value={topBarber?.label ?? "Sin datos"} detail={topBarber ? formatMoney(topBarber.amount) : "Aún sin ventas"} />
      <InsightCard title="Hora más vendida" value={topHour?.label ?? "Sin datos"} detail={topHour ? `${topHour.count} citas` : "Agenda vacía"} />
      <InsightCard title="Servicio más rentable" value={topService?.label ?? "Sin datos"} detail={topService ? formatMoney(topService.amount) : "Sin servicios"} />
      <InsightCard title="Clientes perdidos" value={String(lostClients.length)} detail="Sin visita en 30 días" />
      <InsightCard title="Proyección mensual" value={formatMoney(monthProjection)} detail={`Utilidad productos ${formatMoney(productProfit)}`} />
    </section>
  );
}

function InsightCard({ title, value, detail }: { title: string; value: string; detail: string }) {
  return (
    <div className="rounded-lg bg-white p-4 shadow-sm">
      <p className="text-xs font-bold uppercase text-[#0f766e]">{title}</p>
      <p className="mt-2 truncate text-xl font-bold text-ink">{value}</p>
      <p className="mt-1 text-sm text-steel/60">{detail}</p>
    </div>
  );
}

function SalesReport({ store, sales, compact = false }: { store: AgendaStore; sales: AgendaStore["sales"]; compact?: boolean }) {
  const ticketIds = new Set(sales.map((sale) => sale.ticketId).filter(Boolean));
  const ticketRows = (store.tickets ?? []).filter((ticket) => ticketIds.has(ticket.id));
  const total = ticketRows.length ? ticketRows.reduce((sum, ticket) => sum + ticket.total, 0) : sales.reduce((sum, sale) => sum + sale.total, 0);
  const tickets = ticketRows.length || sales.length;
  const average = tickets ? total / tickets : 0;
  const cash = sales.filter((sale) => sale.paymentMethod === "Efectivo").reduce((sum, sale) => sum + sale.total, 0);
  const card = sales.filter((sale) => sale.paymentMethod === "Tarjeta").reduce((sum, sale) => sum + sale.total, 0);

  return (
    <section className="w-full min-w-0 max-w-[calc(100vw-4rem)] overflow-hidden rounded-lg bg-white shadow-sm sm:max-w-full">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 p-4">
        <div>
          <h3 className="font-semibold text-ink">Reporte de ventas</h3>
          <p className="text-sm text-steel/60">{formatMoney(total)} · {tickets} tickets · promedio {formatMoney(average)}</p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <Badge className="bg-green-100 text-green-800">Efectivo {formatMoney(cash)}</Badge>
          <Badge className="bg-blue-100 text-blue-800">Tarjeta {formatMoney(card)}</Badge>
        </div>
      </div>
      <ReportTable minWidth="920px">
        <div className="grid grid-cols-[100px_80px_1fr_1fr_1fr_1fr_120px_110px] gap-3 border-b border-black/10 bg-[#f7f8f9] px-4 py-3 text-xs font-bold uppercase text-steel/60">
          <span>Fecha</span>
          <span>Hora</span>
          <span>Cliente</span>
          <span>Barbero</span>
          <span>Servicios</span>
          <span>Productos</span>
          <span>Método</span>
          <span>Total</span>
        </div>
        {sales.slice(0, compact ? 6 : undefined).map((sale) => {
          const appointment = sale.appointmentId ? store.appointments.find((item) => item.id === sale.appointmentId) : null;
          const client = sale.clientId ? store.getClient(sale.clientId) : appointment ? store.getClient(appointment.clientId) : null;
          const service = sale.serviceId ? store.getService(sale.serviceId) : null;
          const product = sale.productId ? store.getProduct(sale.productId) : null;
          return (
            <div key={sale.id} className="grid grid-cols-[100px_80px_1fr_1fr_1fr_1fr_120px_110px] gap-3 border-b border-black/5 px-4 py-3 text-sm last:border-b-0">
              <span>{sale.createdAt.slice(0, 10)}</span>
              <span>{sale.createdAt.slice(11, 16)}</span>
              <span className="font-medium">{client?.name ?? "Venta rápida"}</span>
              <span>{store.getBarber(sale.barberId)?.name ?? "-"}</span>
              <span>{service?.name ?? "-"}</span>
              <span>{product ? `${product.name} x ${sale.quantity ?? 1}` : "-"}</span>
              <span>{sale.paymentMethod}</span>
              <strong>{formatMoney(sale.total)}</strong>
            </div>
          );
        })}
        {!sales.length ? <EmptyTableMessage text="No hay ventas en este periodo." /> : null}
      </ReportTable>
    </section>
  );
}

function CommissionsReport({ store, sales, startDate, endDate, compact = false }: { store: AgendaStore; sales: AgendaStore["sales"]; startDate: string; endDate: string; compact?: boolean }) {
  const rows = store.barbers.map((barber) => {
    const barberSales = sales.filter((sale) => sale.barberId === barber.id);
    const serviceSales = barberSales.filter((sale) => sale.serviceId);
    const generated = barberSales.reduce((sum, sale) => sum + sale.total, 0);
    const commissionBase = serviceSales.reduce((sum, sale) => sum + sale.total, 0);
    const services = serviceSales.length;
    const commissionRate = barber.commissionRate ?? 0;
    const commission = barber.commissionType === "fixed"
      ? services * (barber.commissionFixedAmount ?? 0)
      : commissionBase * (commissionRate / 100);
    const salary = getProratedSalary(barber.baseSalary ?? 0, barber.salaryPeriod ?? "weekly", startDate, endDate);
    return { barber, services, generated, commission, salary, payout: salary + commission };
  });

  function exportCsv() {
    const lines = [
      ["barbero", "servicios realizados", "venta generada", "comision", "sueldo fijo", "total a pagar"],
      ...rows.map((row) => [row.barber.name, String(row.services), String(row.generated), String(row.commission), String(row.salary), String(row.payout)])
    ];
    downloadCsv("reporte-comisiones.csv", lines);
  }

  return (
    <section className="w-full min-w-0 max-w-[calc(100vw-4rem)] overflow-hidden rounded-lg bg-white shadow-sm sm:max-w-full">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 p-4">
        <div>
          <h3 className="font-semibold text-ink">Reporte de comisiones</h3>
          <p className="text-sm text-steel/60">Comisiones calculadas según configuración existente.</p>
        </div>
        <Button type="button" onClick={exportCsv} className="px-3">
          <Download size={16} />
          Exportar CSV
        </Button>
      </div>
      <ReportTable minWidth="820px">
        <div className="grid grid-cols-[1.2fr_130px_130px_130px_130px_140px] gap-3 border-b border-black/10 bg-[#f7f8f9] px-4 py-3 text-xs font-bold uppercase text-steel/60">
          <span>Barbero</span>
          <span>Servicios</span>
          <span>Venta generada</span>
          <span>Comisión</span>
          <span>Sueldo fijo</span>
          <span>Total a pagar</span>
        </div>
        {rows.slice(0, compact ? 4 : undefined).map((row) => (
          <div key={row.barber.id} className="grid grid-cols-[1.2fr_130px_130px_130px_130px_140px] gap-3 border-b border-black/5 px-4 py-3 text-sm last:border-b-0">
            <span className="font-semibold">{row.barber.name}</span>
            <span>{row.services}</span>
            <span>{formatMoney(row.generated)}</span>
            <span className="text-green-700">{formatMoney(row.commission)}</span>
            <span>{formatMoney(row.salary)}</span>
            <strong>{formatMoney(row.payout)}</strong>
          </div>
        ))}
      </ReportTable>
    </section>
  );
}

function AppointmentsReport({ store, appointments, compact = false }: { store: AgendaStore; appointments: AgendaStore["appointments"]; compact?: boolean }) {
  const total = appointments.length;
  const attended = appointments.filter((appointment) => appointment.status === "atendida").length;
  const cancelled = appointments.filter((appointment) => appointment.status === "cancelada").length;
  const pending = appointments.filter((appointment) => appointment.status === "pendiente" || appointment.status === "confirmada").length;
  const attendanceRate = total ? attended / total : 0;
  const cancelRate = total ? cancelled / total : 0;
  const topHours = countTop(appointments.map((appointment) => appointment.time));
  const topServices = countTop(appointments.map((appointment) => store.getService(appointment.serviceId)?.name ?? "Servicio"));

  return (
    <section className="w-full min-w-0 max-w-[calc(100vw-4rem)] overflow-hidden rounded-lg bg-white shadow-sm sm:max-w-full">
      <div className="border-b border-black/10 p-4">
        <h3 className="font-semibold text-ink">Reporte de citas</h3>
        <p className="text-sm text-steel/60">Asistencia {formatPercent(attendanceRate)} · cancelación {formatPercent(cancelRate)}</p>
      </div>
      <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Citas agendadas" value={String(total)} />
        <Stat label="Atendidas" value={String(attended)} />
        <Stat label="Canceladas" value={String(cancelled)} />
        <Stat label="Pendientes" value={String(pending)} />
      </div>
      <div className="grid gap-4 px-4 pb-4 lg:grid-cols-2">
        <TopList title="Horarios más reservados" rows={topHours} />
        <TopList title="Servicios más reservados" rows={topServices} />
      </div>
      <ReportTable minWidth="760px">
        <div className="grid grid-cols-[100px_80px_1fr_1fr_1fr_110px] gap-3 border-b border-black/10 bg-[#f7f8f9] px-4 py-3 text-xs font-bold uppercase text-steel/60">
          <span>Fecha</span>
          <span>Hora</span>
          <span>Cliente</span>
          <span>Barbero</span>
          <span>Servicio</span>
          <span>Estado</span>
        </div>
        {appointments.slice(0, compact ? 6 : undefined).map((appointment) => (
          <div key={appointment.id} className="grid grid-cols-[100px_80px_1fr_1fr_1fr_110px] gap-3 border-b border-black/5 px-4 py-3 text-sm last:border-b-0">
            <span>{appointment.date}</span>
            <span>{appointment.time}</span>
            <span className="font-medium">{store.getClient(appointment.clientId)?.name}</span>
            <span>{store.getBarber(appointment.barberId)?.name}</span>
            <span>{store.getService(appointment.serviceId)?.name}</span>
            <Badge className={appointment.status === "cancelada" ? "bg-red-100 text-red-800" : appointment.status === "atendida" ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}>
              {capitalize(appointment.status)}
            </Badge>
          </div>
        ))}
        {!appointments.length ? <EmptyTableMessage text="No hay citas en este periodo." /> : null}
      </ReportTable>
    </section>
  );
}

function ReportTable({ children, minWidth }: { children: ReactNode; minWidth: string }) {
  return (
    <div className="w-full max-w-full overflow-x-auto premium-scroll">
      <div style={{ minWidth }}>{children}</div>
    </div>
  );
}

function EmptyTableMessage({ text }: { text: string }) {
  return <p className="px-4 py-6 text-sm text-steel/60">{text}</p>;
}

function TopList({ title, rows }: { title: string; rows: { label: string; count: number }[] }) {
  return (
    <div className="rounded-lg border border-black/10 bg-[#f7f8f9] p-4">
      <h4 className="font-semibold">{title}</h4>
      <div className="mt-3 grid gap-2 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-3 rounded-md bg-white px-3 py-2">
            <span>{row.label}</span>
            <strong>{row.count}</strong>
          </div>
        ))}
        {!rows.length ? <p className="text-steel/60">Sin datos suficientes.</p> : null}
      </div>
    </div>
  );
}

function ClientsModule({ store }: { store: AgendaStore }) {
  const defaultTemplate = store.whatsappTemplates[0];
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const clients = store.clients.filter((client) => {
    if (!normalizedQuery) return true;
    return [client.name, client.whatsapp, client.id].some((value) => value.toLowerCase().includes(normalizedQuery));
  });
  const inactiveClients = getInactiveClients(store, 30);
  const vipClients = store.clients.filter((client) => getClientSpend(store, client.id) >= 3000 || client.loyaltyVisits >= 10);
  return (
    <div className="space-y-5">
      <Header icon={<WalletCards />} title="CRM de clientes" subtitle="Frecuencia, gasto acumulado, clientes VIP e inactivos." />
      <div className="grid gap-3 md:grid-cols-4">
        <Stat label="Base de clientes" value={String(store.clients.length)} />
        <Stat label="Inactivos 30 días" value={String(inactiveClients.length)} />
        <Stat label="Clientes VIP" value={String(vipClients.length)} />
        <Stat label="Wallet" value={`${store.clients.filter((client) => client.iosWalletInstalled || client.googleWalletInstalled).length}/${store.clients.length}`} />
      </div>
      <div className="rounded-lg bg-white p-4 shadow-sm">
        <Field label="Buscar cliente">
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nombre, WhatsApp o ID" />
        </Field>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {clients.map((client) => {
          const progress = Math.min(client.loyaltyVisits, 10);
          const spend = getClientSpend(store, client.id);
          const visits = getClientVisitCount(store, client.id);
          const lastVisit = getClientLastVisit(store, client.id);
          const inactive = isClientInactive(store, client.id, 30);
          const vip = spend >= 3000 || client.loyaltyVisits >= 10;
          return (
            <div key={client.id} className="rounded-lg bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{client.name}</p>
                  <p className="text-sm text-steel/60">{client.whatsapp}</p>
                </div>
                <div className="flex flex-wrap justify-end gap-2">
                  {vip ? <Badge className="bg-gold-soft text-ink">VIP</Badge> : null}
                  {inactive ? <Badge className="bg-red-100 text-red-800">Inactivo</Badge> : null}
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <MiniCrmStat label="Visitas" value={String(visits)} />
                <MiniCrmStat label="Gasto" value={formatMoney(spend)} />
                <MiniCrmStat label="Última" value={lastVisit ? formatDate(lastVisit) : "-"} />
              </div>
              <div className="mt-4">
                <div className="flex justify-between text-sm">
                  <span>Progreso de lealtad</span>
                  <strong>{progress}/10</strong>
                </div>
                <div className="mt-2 h-2 rounded-full bg-zinc-200">
                  <div className="h-2 rounded-full bg-gold" style={{ width: `${progress * 10}%` }} />
                </div>
                <p className="mt-2 text-sm text-steel/60">Cada 10 cortes: beneficio o descuento.</p>
              </div>
              <div className="mt-4 grid gap-2">
                <div className="flex flex-wrap gap-2">
                  <Badge className={client.iosWalletInstalled ? "bg-green-100 text-green-800" : "bg-zinc-100 text-zinc-600"}>
                    iOS Wallet {client.iosWalletInstalled ? "instalada" : "pendiente"}
                  </Badge>
                  <Badge className={client.googleWalletInstalled ? "bg-green-100 text-green-800" : "bg-zinc-100 text-zinc-600"}>
                    Google Wallet {client.googleWalletInstalled ? "instalada" : "pendiente"}
                  </Badge>
                </div>
                <a
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-green-600 px-3 text-sm font-semibold text-white hover:bg-green-500"
                  href={createTemplateWhatsAppUrl(client.whatsapp, defaultTemplate?.message ?? "Hola {cliente}, te escribimos de Genuinos MID.", client.name)}
                  target="_blank"
                >
                  <MessageCircle size={16} />
                  Mandar plantilla
                </a>
                {inactive ? (
                  <a
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-[#0f766e] px-3 text-sm font-semibold text-white hover:bg-[#0d5f59]"
                    href={createTemplateWhatsAppUrl(client.whatsapp, "Hola {cliente}, te extrañamos en Genuinos MID. ¿Te aparto una cita esta semana?", client.name)}
                    target="_blank"
                  >
                    <MessageCircle size={16} />
                    Reactivar
                  </a>
                ) : null}
              </div>
            </div>
          );
        })}
        {!clients.length ? (
          <p className="rounded-lg border border-dashed border-black/15 bg-white p-5 text-sm text-steel/60">
            No encontramos clientes con esa búsqueda.
          </p>
        ) : null}
      </div>
    </div>
  );
}

function MiniCrmStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-[#f7f8f9] p-2">
      <p className="truncate text-sm font-bold text-ink">{value}</p>
      <p className="mt-1 text-[10px] font-bold uppercase text-steel/55">{label}</p>
    </div>
  );
}

function Header({ icon, title, subtitle }: { icon: React.ReactNode; title: string; subtitle: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="grid size-11 place-items-center rounded-md bg-ink text-gold">{icon}</div>
        <div>
          <h2 className="text-2xl font-semibold">{title}</h2>
          <p className="text-sm text-steel/60">{subtitle}</p>
        </div>
      </div>
      <Badge className="bg-ink text-gold-soft">
        <Clock3 size={14} className="mr-1" />
        {todayIso()}
      </Badge>
    </div>
  );
}

function PosMetric({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-[#111827] p-4">
      <div className="flex items-center gap-3">
        <div className="grid size-10 place-items-center rounded-md bg-emerald-500/15 text-emerald-300">
          {icon}
        </div>
        <div>
          <p className="text-xs font-semibold uppercase text-slate-500">{label}</p>
          <p className="mt-1 text-xl font-bold text-white">{value}</p>
        </div>
      </div>
    </div>
  );
}

function getOperationStats(tab: string, input: {
  todaysAppointments: number;
  attended: number;
  totalToday: number;
  totalWeek: number;
  totalClients: number;
  iosCards: number;
  googleCards: number;
  totalStock: number;
  lowStock: number;
}) {
  if (tab === "pos") {
    return {
      title: "Operación de venta",
      stats: [
        { label: "Total vendido diario", value: formatMoney(input.totalToday) },
        { label: "Total vendido semanal", value: formatMoney(input.totalWeek) },
        { label: "Transacciones hoy", value: String(input.todaysAppointments) }
      ]
    };
  }
  if (tab === "clientes") {
    return {
      title: "Base de clientes",
      stats: [
        { label: "Total de clientes", value: String(input.totalClients) },
        { label: "Tarjetas instaladas iOS", value: String(input.iosCards) },
        { label: "Instaladas Google Wallet", value: String(input.googleCards) }
      ]
    };
  }
  if (tab === "servicios") {
    return {
      title: "Inventario",
      stats: [
        { label: "Productos totales", value: String(input.totalStock) },
        { label: "Productos bajos", value: String(input.lowStock) },
        { label: "SKUs activos", value: String(input.totalStock ? input.totalStock : 0) }
      ]
    };
  }
  return {
    title: "Operación diaria",
    stats: [
      { label: "Citas para hoy", value: String(input.todaysAppointments) },
      { label: "Clientes atendidos", value: String(input.attended) },
      { label: "Total vendido diario", value: formatMoney(input.totalToday) }
    ]
  };
}

function getReportRange(preset: ReportPreset, customStart: string, customEnd: string) {
  const today = todayIso();
  if (preset === "rango") {
    return customStart <= customEnd ? { start: customStart, end: customEnd } : { start: customEnd, end: customStart };
  }
  if (preset === "hoy") {
    return { start: today, end: today };
  }
  if (preset === "semana") {
    const days = getWeekDays(today);
    return { start: days[0].date, end: days[6].date };
  }
  if (preset === "quincena") {
    return { start: shiftDate(today, -14), end: today };
  }
  const current = new Date(`${today}T12:00:00`);
  const start = toDateValue(current.getFullYear(), current.getMonth(), 1);
  const endDate = new Date(current.getFullYear(), current.getMonth() + 1, 0);
  const end = toDateValue(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
  return { start, end };
}

function getSalesInRange(store: AgendaStore, start: string, end: string) {
  return store.sales
    .filter((sale) => {
      const date = sale.createdAt.slice(0, 10);
      return date >= start && date <= end;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function getAppointmentsInRange(store: AgendaStore, start: string, end: string) {
  return store.appointments
    .filter((appointment) => appointment.date >= start && appointment.date <= end)
    .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));
}

function countTop(values: string[]) {
  const counts = values.reduce<Record<string, number>>((acc, value) => {
    acc[value] = (acc[value] ?? 0) + 1;
    return acc;
  }, {});
  return Object.entries(counts)
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
}

function formatPercent(value: number) {
  return `${Math.round(value * 100)}%`;
}

function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows
    .map((row) => row.map((cell) => `"${cell.replaceAll("\"", "\"\"")}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function formatLongDate(value: string) {
  return new Intl.DateTimeFormat("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(new Date(`${value}T12:00:00`));
}

function formatMobileDate(value: string) {
  return new Intl.DateTimeFormat("es-MX", {
    weekday: "short",
    day: "numeric",
    month: "short"
  }).format(new Date(`${value}T12:00:00`));
}

function getDefaultAppointmentTime() {
  const now = new Date();
  const rounded = new Date(now);
  rounded.setMinutes(now.getMinutes() < 30 ? 30 : 60, 0, 0);
  const hours = Math.min(Math.max(rounded.getHours(), 10), 19);
  const minutes = rounded.getHours() >= 19 ? 0 : rounded.getMinutes();
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function shiftDate(value: string, amount: number) {
  const date = new Date(`${value}T12:00:00`);
  date.setDate(date.getDate() + amount);
  return date.toISOString().slice(0, 10);
}

function shiftMonth(value: string, amount: number) {
  const date = new Date(`${value}T12:00:00`);
  date.setMonth(date.getMonth() + amount);
  return date.toISOString().slice(0, 10);
}

function getWeekDays(value: string) {
  const date = new Date(`${value}T12:00:00`);
  const monday = new Date(date);
  monday.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + index);
    return {
      date: day.toISOString().slice(0, 10),
      weekday: new Intl.DateTimeFormat("es-MX", { weekday: "short" }).format(day),
      day: day.getDate()
    };
  });
}

function isDateInWeek(value: string, anchorDate: string) {
  return getWeekDays(anchorDate).some((day) => day.date === value);
}

function formatWeekRange(value: string) {
  const days = getWeekDays(value);
  const first = new Date(`${days[0].date}T12:00:00`);
  const last = new Date(`${days[6].date}T12:00:00`);
  const firstText = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short" }).format(first);
  const lastText = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short", year: "numeric" }).format(last);
  return `${firstText} - ${lastText}`;
}

function formatRefreshAge(value: Date, _tick: number) {
  const seconds = Math.max(0, Math.floor((Date.now() - value.getTime()) / 1000));
  if (seconds < 10) return "ahora";
  if (seconds < 60) return `hace ${seconds} seg`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  return `hace ${hours} h`;
}

function getInclusiveDayCount(start: string, end: string) {
  const startDate = new Date(`${start}T12:00:00`);
  const endDate = new Date(`${end}T12:00:00`);
  const diff = Math.abs(endDate.getTime() - startDate.getTime());
  return Math.floor(diff / (24 * 60 * 60 * 1000)) + 1;
}

function getProratedSalary(salary: number, period: "weekly" | "monthly", start: string, end: string) {
  if (!salary) return 0;
  if (period === "weekly") {
    return salary * (getInclusiveDayCount(start, end) / 7);
  }
  return getProratedMonthlySalary(salary, start, end);
}

function getProratedMonthlySalary(monthlySalary: number, start: string, end: string) {
  const startDate = new Date(`${start}T12:00:00`);
  const endDate = new Date(`${end}T12:00:00`);
  const from = startDate <= endDate ? startDate : endDate;
  const to = startDate <= endDate ? endDate : startDate;
  let total = 0;
  let cursor = new Date(from.getFullYear(), from.getMonth(), 1, 12);

  while (cursor <= to) {
    const monthStart = new Date(cursor.getFullYear(), cursor.getMonth(), 1, 12);
    const monthEnd = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0, 12);
    const segmentStart = from > monthStart ? from : monthStart;
    const segmentEnd = to < monthEnd ? to : monthEnd;
    const daysInMonth = monthEnd.getDate();
    const workedDays = getInclusiveDayCount(toIsoDate(segmentStart), toIsoDate(segmentEnd));
    total += monthlySalary * (workedDays / daysInMonth);
    cursor = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1, 12);
  }

  return total;
}

function toIsoDate(value: Date) {
  return value.toISOString().slice(0, 10);
}

function countMoney(rows: { id: string; label: string; amount: number }[]) {
  const totals = rows.reduce<Record<string, { label: string; amount: number }>>((acc, row) => {
    acc[row.id] = acc[row.id] ?? { label: row.label, amount: 0 };
    acc[row.id].amount += row.amount;
    return acc;
  }, {});
  return Object.values(totals).sort((a, b) => b.amount - a.amount);
}

function getProductProfit(store: AgendaStore, sales: AgendaStore["sales"]) {
  return sales
    .filter((sale) => sale.productId)
    .reduce((sum, sale) => {
      const product = sale.productId ? store.getProduct(sale.productId) : null;
      const estimatedCost = sale.costTotal ?? ((product?.cost ?? 0) * (sale.quantity ?? 1));
      return sum + Math.max(sale.total - estimatedCost, 0);
    }, 0);
}

function getMonthlyProjection(sales: AgendaStore["sales"], rangeStart: string, rangeEnd: string) {
  const total = sales.reduce((sum, sale) => sum + sale.total, 0);
  const days = Math.max(getInclusiveDayCount(rangeStart, rangeEnd), 1);
  const today = new Date(`${todayIso()}T12:00:00`);
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  return (total / days) * daysInMonth;
}

function getClientSpend(store: AgendaStore, clientId: string) {
  return store.sales
    .filter((sale) => sale.clientId === clientId)
    .reduce((sum, sale) => sum + sale.total, 0);
}

function getClientVisitCount(store: AgendaStore, clientId: string) {
  return store.appointments.filter((appointment) => appointment.clientId === clientId && appointment.status === "atendida").length;
}

function getClientLastVisit(store: AgendaStore, clientId: string) {
  return store.appointments
    .filter((appointment) => appointment.clientId === clientId && appointment.status === "atendida")
    .sort((a, b) => b.date.localeCompare(a.date))[0]?.date;
}

function isClientInactive(store: AgendaStore, clientId: string, days: number) {
  const lastVisit = getClientLastVisit(store, clientId);
  if (!lastVisit) return true;
  const lastDate = new Date(`${lastVisit}T12:00:00`);
  const today = new Date(`${todayIso()}T12:00:00`);
  return today.getTime() - lastDate.getTime() > days * 24 * 60 * 60 * 1000;
}

function getInactiveClients(store: AgendaStore, days: number) {
  return store.clients.filter((client) => isClientInactive(store, client.id, days));
}

function toCurrencyNumber(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(parsed, 0) : 0;
}

function createUiId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function createReceiptWhatsAppUrl(ticket: NonNullable<ReturnType<AgendaStore["createTicketSale"]>>) {
  const lines = [
    `Hola ${ticket.clientName}, gracias por tu visita a Genuinos MID.`,
    "",
    "Recibo:",
    ...ticket.serviceItems.map((item) => `Servicio: ${item.personName} - ${formatMoney(item.price)}`),
    ...ticket.productItems.map((item) => `Producto x${item.quantity} - ${formatMoney(item.price * item.quantity)}`),
    ticket.discount ? `Descuento: ${formatMoney(ticket.discount)}` : "",
    `Total: ${formatMoney(ticket.total)}`,
    `Pagado: ${formatMoney(ticket.paid)}`
  ].filter(Boolean);
  return `https://wa.me/52${(ticket.clientPhone ?? "").replace(/\D/g, "")}?text=${encodeURIComponent(lines.join("\n"))}`;
}

function createTemplateWhatsAppUrl(whatsapp: string, template: string, clientName: string) {
  const message = template.replaceAll("{cliente}", clientName);
  return `https://wa.me/52${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

function monthName(month: number) {
  return new Intl.DateTimeFormat("es-MX", { month: "long" }).format(new Date(2026, month, 1));
}

function toDateValue(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function toMinutes(value: string) {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

function fromMinutes(value: number) {
  const hours = String(Math.floor(value / 60)).padStart(2, "0");
  const minutes = String(value % 60).padStart(2, "0");
  return `${hours}:${minutes}`;
}
