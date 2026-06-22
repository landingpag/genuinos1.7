"use client";

import {
  BadgeCheck,
  CalendarCheck,
  Check,
  CheckCircle2,
  Clock,
  LockKeyhole,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Star,
  UserRound
} from "lucide-react";
import { useMemo, useState } from "react";
import { AgendaStore, createWhatsAppUrl, formatDate, formatMoney, todayIso } from "@/lib/store";
import { Appointment } from "@/lib/types";

type BookingStep = 1 | 2 | 3 | 4 | 5;

const serviceImages: Record<string, string> = {
  "srv-corte": "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=700&q=80",
  "srv-corte-barba": "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=700&q=80",
  "srv-barba": "https://images.unsplash.com/photo-1622296089863-eb7fc530daa8?auto=format&fit=crop&w=700&q=80",
  "srv-diseno": "https://images.unsplash.com/photo-1605497788044-5a32c7078486?auto=format&fit=crop&w=700&q=80"
};

const barberMeta: Record<string, { specialty: string; rating: string; experience: string; image: string }> = {
  "Ramón": {
    specialty: "Especialista en fades",
    rating: "124",
    experience: "12 citas esta semana",
    image: "https://images.unsplash.com/photo-1629467057571-42d22d8f0cbd?auto=format&fit=crop&w=700&q=80"
  },
  "José": {
    specialty: "Barba y diseño",
    rating: "98",
    experience: "8 citas esta semana",
    image: "https://images.unsplash.com/photo-1622287162716-f311baa1a2b8?auto=format&fit=crop&w=700&q=80"
  },
  "Miguel": {
    specialty: "Clásico y ejecutivo",
    rating: "76",
    experience: "6 citas esta semana",
    image: "https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=700&q=80"
  }
};

const preferredServices = ["srv-corte", "srv-corte-barba", "srv-barba", "srv-diseno"];
const preferredBarbers = ["Ramón", "José", "Miguel"];
const visibleTimes = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"];

export function BookingPanel({ store }: { store: AgendaStore }) {
  const services = preferredServices
    .map((id) => store.services.find((service) => service.id === id && service.active))
    .filter(Boolean) as AgendaStore["services"];
  const [step, setStep] = useState<BookingStep>(1);
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "");
  const selectedService = store.getService(serviceId);
  const barbers = preferredBarbers
    .map((name) => store.barbers.find((barber) => barber.active && barber.name === name && barber.serviceIds.includes(serviceId)))
    .filter(Boolean) as AgendaStore["barbers"];
  const [barberId, setBarberId] = useState(barbers[0]?.id ?? "");
  const selectedBarber = store.getBarber(barberId);
  const dates = useMemo(() => buildDateOptions(7), []);
  const [date, setDate] = useState(todayIso());
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirmedAppointment, setConfirmedAppointment] = useState<Appointment | null>(null);

  const slots = useMemo(() => store.availableSlots(date, barberId, serviceId), [store, date, barberId, serviceId]);
  const whatsappUrl = confirmedAppointment && selectedBarber
    ? createWhatsAppUrl({ name, whatsapp, date, time, barber: selectedBarber.name })
    : "";

  function chooseService(nextServiceId: string) {
    setServiceId(nextServiceId);
    setTime("");
    setError("");
    const nextBarber = preferredBarbers
      .map((barberName) => store.barbers.find((barber) => barber.active && barber.name === barberName && barber.serviceIds.includes(nextServiceId)))
      .find(Boolean);
    setBarberId(nextBarber?.id ?? "");
    setStep((current) => Math.max(current, 2) as BookingStep);
  }

  function chooseBarber(nextBarberId: string) {
    setBarberId(nextBarberId);
    setTime("");
    setError("");
    setStep((current) => Math.max(current, 3) as BookingStep);
  }

  function validateStep(currentStep: BookingStep) {
    if (currentStep >= 1 && !serviceId) return "Selecciona un servicio para continuar.";
    if (currentStep >= 2 && !barberId) return "Selecciona quién te atenderá.";
    if (currentStep >= 3 && (!date || !time)) return "Selecciona fecha y horario disponible.";
    if (currentStep >= 4 && !name.trim()) return "Escribe tu nombre completo.";
    if (currentStep >= 4 && whatsapp.replace(/\D/g, "").length < 10) return "Escribe un WhatsApp válido.";
    return "";
  }

  async function confirmBooking() {
    const message = validateStep(5);
    if (message || !selectedService || !selectedBarber) {
      setError(message || "Revisa los datos de tu reserva.");
      return;
    }
    setLoading(true);
    setError("");
    await new Promise((resolve) => setTimeout(resolve, 450));
    const appointment = store.createAppointment({
      name,
      whatsapp,
      serviceId,
      barberId,
      date,
      time,
      notes: [notes.trim(), email.trim() ? `Correo: ${email.trim()}` : ""].filter(Boolean).join("\n")
    });
    setConfirmedAppointment(appointment);
    setLoading(false);
  }

  return (
    <section className="min-h-screen bg-[#050606] text-white">
      <div className="mx-auto max-w-6xl">
        <header className="relative overflow-hidden bg-[#061312] bg-[url('https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=1400&q=80')] bg-cover bg-center px-5 pb-16 pt-8 sm:rounded-b-[34px] sm:px-8 lg:px-10">
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/78 to-black/20" />
          <div className="relative max-w-xl">
            <div className="tracking-[0.28em] text-gold-soft">
              <p className="text-2xl font-semibold">GENUINOS</p>
              <p className="ml-16 text-sm tracking-[0.34em]">MID</p>
            </div>
            <h1 className="mt-8 text-4xl font-bold leading-tight sm:text-5xl">Reserva tu cita</h1>
            <p className="mt-3 text-lg text-white/78">Rápido, fácil y sin esperas</p>
            <div className="mt-8 grid max-w-md grid-cols-3 gap-3 text-center text-xs font-semibold text-white/82">
              <HeroTrust icon={<CalendarCheck size={22} />} label="Agenda más rápido" />
              <HeroTrust icon={<BadgeCheck size={22} />} label="Profesionales verificados" />
              <HeroTrust icon={<ShieldCheck size={22} />} label="Datos seguros" />
            </div>
          </div>
        </header>

        <main className="-mt-8 rounded-t-[28px] bg-[#f7f6f2] px-4 pb-8 pt-5 text-[#101312] shadow-premium sm:mx-5 sm:rounded-[28px] sm:px-6 lg:px-8">
          {confirmedAppointment ? (
            <ConfirmationState
              serviceName={selectedService?.name ?? "Servicio"}
              barberName={selectedBarber?.name ?? "Barbero"}
              date={date}
              time={time}
              total={selectedService?.price ?? 0}
              whatsappUrl={whatsappUrl}
              onNew={() => {
                setConfirmedAppointment(null);
                setStep(1);
                setTime("");
                setName("");
                setWhatsapp("");
                setEmail("");
                setNotes("");
              }}
            />
          ) : (
            <div className="grid gap-4">
              <ProgressHeader step={step} />

              <StepCard step={1} title="Servicio" subtitle="Selecciona el servicio que deseas" active={step === 1} done={step > 1}>
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                  {services.map((service) => (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => chooseService(service.id)}
                      className={`relative overflow-hidden rounded-xl border bg-white p-2 text-left shadow-sm transition ${
                        serviceId === service.id ? "border-[#075c59] ring-2 ring-[#075c59]/20" : "border-black/10 hover:border-[#075c59]/45"
                      }`}
                    >
                      <img src={serviceImages[service.id] ?? serviceImages["srv-corte"]} alt="" className="h-24 w-full rounded-lg object-cover sm:h-32" />
                      {serviceId === service.id ? <CheckCircle2 className="absolute right-3 top-3 rounded-full bg-[#075c59] text-white" size={24} /> : null}
                      <p className="mt-3 font-bold">{displayServiceName(service.name)}</p>
                      <p className="mt-1 text-xl font-bold">{formatMoney(service.price)}</p>
                      <p className="mt-2 text-sm text-steel/70">{service.duration} min</p>
                    </button>
                  ))}
                </div>
              </StepCard>

              <StepCard step={2} title="Barbero" subtitle="Elige quién te atenderá" active={step === 2} done={step > 2}>
                <div className="grid gap-3 sm:grid-cols-3">
                  {barbers.map((barber) => {
                    const meta = barberMeta[barber.name] ?? barberMeta["Ramón"];
                    return (
                      <button
                        key={barber.id}
                        type="button"
                        onClick={() => chooseBarber(barber.id)}
                        className={`relative overflow-hidden rounded-xl border bg-white p-2 text-left shadow-sm transition ${
                          barberId === barber.id ? "border-[#075c59] ring-2 ring-[#075c59]/20" : "border-black/10 hover:border-[#075c59]/45"
                        }`}
                      >
                        <img src={meta.image} alt="" className="h-32 w-full rounded-lg object-cover" />
                        {barberId === barber.id ? <CheckCircle2 className="absolute right-3 top-3 rounded-full bg-[#075c59] text-white" size={24} /> : null}
                        <p className="mt-3 text-lg font-bold">{barber.name}</p>
                        <p className="text-sm text-steel/70">{meta.specialty}</p>
                        <div className="mt-2 flex items-center gap-1 text-gold">
                          {Array.from({ length: 5 }).map((_, index) => <Star key={index} size={14} fill="currentColor" />)}
                          <span className="ml-1 text-xs font-semibold text-steel/60">({meta.rating})</span>
                        </div>
                        <p className="mt-2 text-sm text-steel/60">{meta.experience}</p>
                      </button>
                    );
                  })}
                </div>
              </StepCard>

              <StepCard step={3} title="Fecha y horario" subtitle="Elige el día y la hora que más te convenga" active={step === 3} done={step > 3}>
                <div className="flex gap-2 overflow-x-auto pb-2 premium-scroll">
                  {dates.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                        onClick={() => {
                          setDate(option.value);
                          setTime("");
                          setError("");
                          setStep((current) => Math.max(current, 3) as BookingStep);
                        }}
                      className={`min-h-20 min-w-16 rounded-xl border px-3 text-center font-semibold transition ${
                        date === option.value ? "border-[#075c59] bg-[#075c59] text-white" : "border-black/10 bg-white text-ink hover:border-[#075c59]/45"
                      }`}
                    >
                      <span className="block text-xs">{option.weekday}</span>
                      <span className="block text-2xl">{option.day}</span>
                      <span className="block text-xs">{option.month}</span>
                    </button>
                  ))}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {visibleTimes.map((slot) => {
                    const available = slots.includes(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={!available}
                        onClick={() => {
                          setTime(slot);
                          setError("");
                          setStep((current) => Math.max(current, 4) as BookingStep);
                        }}
                        className={`min-h-12 rounded-lg border text-base font-bold transition ${
                          time === slot
                            ? "border-[#075c59] bg-[#075c59] text-white"
                            : available
                              ? "border-black/10 bg-white text-ink hover:border-[#075c59]/45"
                              : "cursor-not-allowed border-black/5 bg-zinc-100 text-zinc-300"
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-4 inline-flex items-center gap-2 text-sm text-steel/60"><Clock size={16} /> Tiempo estimado: {selectedService?.duration ?? 0} min</p>
              </StepCard>

              <StepCard step={4} title="Tus datos" subtitle="Completa tus datos para confirmar" active={step === 4} done={step > 4}>
                <div className="grid gap-3 sm:grid-cols-2">
                  <BookingField label="Nombre completo">
                    <input value={name} onChange={(event) => { setName(event.target.value); setStep((current) => Math.max(current, 4) as BookingStep); }} className="min-h-12 w-full rounded-lg border border-black/10 bg-white px-4 text-base" placeholder="Tu nombre" />
                  </BookingField>
                  <BookingField label="WhatsApp">
                    <input value={whatsapp} onChange={(event) => { setWhatsapp(event.target.value); setStep((current) => Math.max(current, 5) as BookingStep); }} className="min-h-12 w-full rounded-lg border border-black/10 bg-white px-4 text-base" placeholder="Ej. 999 123 4567" inputMode="tel" />
                  </BookingField>
                  <BookingField label="Correo opcional">
                    <input value={email} onChange={(event) => setEmail(event.target.value)} className="min-h-12 w-full rounded-lg border border-black/10 bg-white px-4 text-base" placeholder="correo@ejemplo.com" type="email" />
                  </BookingField>
                  <div className="sm:col-span-2">
                    <button
                      type="button"
                      onClick={() => {
                        setError("Registro con Google listo para conectar cuando actives OAuth.");
                        setStep((current) => Math.max(current, 4) as BookingStep);
                      }}
                      className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-lg border border-black/10 bg-white px-4 text-base font-bold text-ink shadow-sm"
                    >
                      <span className="grid size-7 place-items-center rounded-full bg-[#f2f4f7] font-bold text-[#4285f4]">G</span>
                      Registrarme con Google
                    </button>
                  </div>
                  <div className="sm:col-span-2">
                    <BookingField label="Notas opcionales">
                      <textarea value={notes} onChange={(event) => setNotes(event.target.value)} className="min-h-24 w-full rounded-lg border border-black/10 bg-white px-4 py-3 text-base" placeholder="Ej. corte bajo, barba, llegaré 5 minutos antes" />
                    </BookingField>
                  </div>
                </div>
              </StepCard>

              <StepCard step={5} title="Confirmación" subtitle="Revisa tu cita antes de confirmar" active={step === 5} done={false}>
                <BookingSummary service={selectedService} barberName={selectedBarber?.name ?? ""} date={date} time={time} />
              </StepCard>

              {error ? <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p> : null}

              <div className="sticky bottom-0 z-20 -mx-4 border-t border-black/10 bg-[#f7f6f2]/95 px-4 py-4 backdrop-blur sm:static sm:mx-0 sm:border-t-0 sm:bg-transparent sm:px-0">
                <button type="button" onClick={confirmBooking} disabled={loading} className="inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-xl bg-[#075c59] px-5 text-lg font-bold text-white shadow-premium disabled:opacity-60">
                  {loading ? "Confirmando..." : "Confirmar reserva"}
                </button>
                <p className="mt-3 flex items-center justify-center gap-2 text-xs text-steel/55"><LockKeyhole size={14} /> Tu información está protegida y no será compartida.</p>
              </div>
            </div>
          )}

          <section className="mt-6 rounded-2xl bg-[#071312] p-5 text-white">
            <h2 className="text-xl font-bold">¿Por qué reservar con nosotros?</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-4">
              <Benefit icon={<Clock size={21} />} title="Sin esperas" />
              <Benefit icon={<UserRound size={21} />} title="Profesionales" />
              <Benefit icon={<ShieldCheck size={21} />} title="100% seguro" />
              <Benefit icon={<Sparkles size={21} />} title="Experiencia premium" />
            </div>
          </section>
        </main>
      </div>
    </section>
  );
}

function HeroTrust({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="grid place-items-center gap-2">
      <div className="text-gold-soft">{icon}</div>
      <span>{label}</span>
    </div>
  );
}

function ProgressHeader({ step }: { step: BookingStep }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-bold text-[#075c59]">Paso {step}/5</p>
        <p className="text-sm font-semibold text-steel/55">Reserva en menos de 1 minuto</p>
      </div>
      <div className="mt-3 h-2 rounded-full bg-zinc-200">
        <div className="h-2 rounded-full bg-[#075c59] transition-all" style={{ width: `${(step / 5) * 100}%` }} />
      </div>
    </div>
  );
}

function StepCard({ step, title, subtitle, active, done, children }: { step: number; title: string; subtitle: string; active: boolean; done: boolean; children: React.ReactNode }) {
  return (
    <section className={`rounded-2xl border bg-white p-4 shadow-sm ${active ? "border-[#075c59]/35" : "border-black/5"}`}>
      <div className="mb-4 flex items-start gap-3">
        <div className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold text-white ${done ? "bg-emerald-600" : "bg-[#075c59]"}`}>
          {done ? <Check size={18} /> : step}
        </div>
        <div>
          <h2 className="text-xl font-bold">{title}</h2>
          <p className="text-sm text-steel/60">{subtitle}</p>
        </div>
      </div>
      <div>{children}</div>
    </section>
  );
}

function BookingField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-2 text-sm font-semibold text-steel/75">
      {label}
      {children}
    </label>
  );
}

function BookingSummary({ service, barberName, date, time }: { service?: AgendaStore["services"][number]; barberName: string; date: string; time: string }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_220px]">
      <div className="rounded-xl border border-black/10 bg-white p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-bold">Resumen de tu cita</h3>
          <span className="text-sm font-bold text-[#075c59]">Editar</span>
        </div>
        <div className="mt-4 grid gap-3 text-sm">
          <SummaryRow label="Servicio" value={service?.name ?? "Selecciona servicio"} price={service ? formatMoney(service.price) : ""} />
          <SummaryRow label="Barbero" value={barberName || "Selecciona barbero"} />
          <SummaryRow label="Fecha" value={formatDate(date)} />
          <SummaryRow label="Hora" value={time || "Selecciona hora"} />
        </div>
        <div className="mt-4 flex justify-between border-t border-black/10 pt-4 text-xl font-bold">
          <span>Total</span>
          <span>{formatMoney(service?.price ?? 0)}</span>
        </div>
      </div>
      <div className="grid min-h-48 place-items-center rounded-2xl bg-[#075c59] p-5 text-center text-white">
        <CheckCircle2 size={42} />
        <div>
          <p className="text-2xl font-bold">Confirmar reserva</p>
          <p className="mt-2 text-2xl font-bold">{formatMoney(service?.price ?? 0)}</p>
        </div>
        <p className="text-sm text-white/75">Te enviaremos un recordatorio por WhatsApp</p>
      </div>
    </div>
  );
}

function SummaryRow({ label, value, price }: { label: string; value: string; price?: string }) {
  return (
    <div className="grid grid-cols-[90px_1fr_auto] items-center gap-3">
      <span className="text-steel/60">{label}</span>
      <strong>{value}</strong>
      {price ? <span className="font-bold">{price}</span> : null}
    </div>
  );
}

function ConfirmationState({
  serviceName,
  barberName,
  date,
  time,
  total,
  whatsappUrl,
  onNew
}: {
  serviceName: string;
  barberName: string;
  date: string;
  time: string;
  total: number;
  whatsappUrl: string;
  onNew: () => void;
}) {
  return (
    <section className="rounded-2xl bg-white p-6 text-center shadow-sm">
      <div className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-[#075c59]">
        <CheckCircle2 size={36} />
      </div>
      <h2 className="mt-5 text-3xl font-bold">Tu cita ha sido reservada</h2>
      <p className="mt-2 text-steel/65">Te esperamos en Genuinos MID.</p>
      <div className="mx-auto mt-6 max-w-md rounded-xl border border-black/10 bg-[#f7f6f2] p-4 text-left">
        <SummaryRow label="Servicio" value={serviceName} price={formatMoney(total)} />
        <SummaryRow label="Barbero" value={barberName} />
        <SummaryRow label="Fecha" value={formatDate(date)} />
        <SummaryRow label="Hora" value={time} />
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <a href={whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#075c59] px-5 font-bold text-white">
          <MessageCircle size={20} /> Enviar recordatorio por WhatsApp
        </a>
        <button type="button" onClick={onNew} className="min-h-12 rounded-lg border border-black/10 bg-white px-5 font-bold text-ink">
          Nueva reserva
        </button>
      </div>
    </section>
  );
}

function Benefit({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/8 p-4">
      <div className="text-gold-soft">{icon}</div>
      <p className="mt-3 font-bold">{title}</p>
    </div>
  );
}

function buildDateOptions(days: number) {
  return Array.from({ length: days }).map((_, index) => {
    const date = new Date();
    date.setDate(date.getDate() + index);
    const value = date.toISOString().slice(0, 10);
    const parts = new Intl.DateTimeFormat("es-MX", { weekday: "short", day: "2-digit", month: "short" }).formatToParts(date);
    return {
      value,
      weekday: index === 0 ? "Hoy" : capitalizeShort(parts.find((part) => part.type === "weekday")?.value ?? ""),
      day: parts.find((part) => part.type === "day")?.value ?? "",
      month: capitalizeShort(parts.find((part) => part.type === "month")?.value ?? "")
    };
  });
}

function displayServiceName(name: string) {
  return name.replace("barba", "Barba");
}

function capitalizeShort(value: string) {
  return value ? value.charAt(0).toUpperCase() + value.slice(1).replace(".", "") : value;
}
