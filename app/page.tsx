import Link from "next/link";
import { CalendarDays, LockKeyhole, Scissors } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen bg-ink text-white">
      <section className="mx-auto grid min-h-screen max-w-7xl content-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm text-gold-soft">
            <Scissors size={16} />
            Genuinos Mid Barbería
          </div>
          <div>
            <h1 className="text-4xl font-semibold leading-tight sm:text-6xl">AgendaPro para Genuinos Mid</h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-white/70">
              Reservas públicas, agenda diaria, catálogo de servicios, barberos y recordatorios por WhatsApp en una app responsive.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/reservar"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-gold px-5 text-sm font-semibold text-ink hover:bg-gold-soft"
            >
              <CalendarDays size={18} />
              Reservar cita
            </Link>
            <Link
              href="/admin"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-white/15 bg-white/10 px-5 text-sm font-semibold text-white hover:bg-white/15"
            >
              <LockKeyhole size={18} />
              Panel admin
            </Link>
          </div>
        </div>
        <div className="min-h-[460px] rounded-lg border border-white/10 bg-[url('https://images.unsplash.com/photo-1622287162716-f311baa1a2b8?auto=format&fit=crop&w=1400&q=80')] bg-cover bg-center shadow-premium" />
      </section>
    </main>
  );
}
