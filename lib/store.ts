"use client";

import { useEffect, useMemo, useState } from "react";
import { initialData } from "@/lib/seed";
import { supabase } from "@/lib/supabase";
import {
  AppSettings,
  AppData,
  Appointment,
  Barber,
  Client,
  PaymentMethod,
  Product,
  Sale,
  ScheduleBlock,
  Service,
  Ticket,
  TicketPayment,
  TicketProductItem,
  TicketServiceItem,
  WhatsAppTemplate
} from "@/lib/types";

const SLOT_STEP = 30;
const DEFAULT_SETTINGS: AppSettings = {
  branchName: "Genuinos MID",
  websiteTitle: "Genuinos Mid Agenda",
  websiteDescription: "Reservas profesionales para barbería.",
  brandPersonality: "premium, directa y cercana",
  simultaneousReservations: false,
  overlappingReservations: false,
  resourceOverload: false
};

const EMPTY_DATA: AppData = {
  ...initialData,
  clients: [],
  appointments: [],
  sales: [],
  tickets: [],
  products: []
};

export function useAgendaStore() {
  const [data, setData] = useState<AppData>(EMPTY_DATA);
  const [ready, setReady] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState<{ id: number; message: string } | null>(null);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getUser().then(async ({ data: authData, error: authError }) => {
      if (!mounted) return;
      if (authError) {
        console.error("No se pudo revisar la sesión de Supabase.", authError);
      }
      const nextUserId = authData.user?.id ?? null;
      setUserId(nextUserId);
      setData(nextUserId ? await loadSupabaseData(nextUserId) : normalizeData(EMPTY_DATA, { includeDefaultBarbers: true }));
      setReady(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const nextUserId = session?.user?.id ?? null;
      setUserId(nextUserId);
      setData(nextUserId ? await loadSupabaseData(nextUserId) : normalizeData(EMPTY_DATA, { includeDefaultBarbers: true }));
      setReady(true);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const api = useMemo(() => {
    const settings = data.settings ?? DEFAULT_SETTINGS;
    const findOrCreateClient = (name: string, whatsapp: string): Client => {
      const normalized = whatsapp.replace(/\D/g, "");
      const existing = data.clients.find((client) => client.whatsapp.replace(/\D/g, "") === normalized);
      if (existing) {
        return { ...existing, name: name.trim() || existing.name };
      }
      return {
        id: createId("cli"),
        name,
        whatsapp: normalized,
        loyaltyVisits: 0,
        createdAt: new Date().toISOString()
      };
    };

    return {
      data,
      setData,
      ready,
      userId,
      error,
      notice,
      clearNotice: () => setNotice(null),
      resetDemoData: () => {
        setData(normalizeData(EMPTY_DATA, { includeDefaultBarbers: true }));
        if (userId) persist(() => clearSupabaseData(userId), setError, setNotice);
      },
      refreshFromStorage: () => {
        if (userId) loadSupabaseData(userId).then(setData);
      },
      settings,
      services: data.services,
      products: data.products ?? [],
      whatsappTemplates: data.whatsappTemplates ?? [],
      barbers: data.barbers,
      clients: data.clients,
      appointments: data.appointments,
      sales: data.sales,
      tickets: data.tickets ?? [],
      blocks: data.blocks,
      getService: (id: string) => data.services.find((service) => service.id === id),
      getProduct: (id: string) => (data.products ?? []).find((product) => product.id === id),
      getBarber: (id: string) => data.barbers.find((barber) => barber.id === id),
      getClient: (id: string) => data.clients.find((client) => client.id === id),
      updateSettings: (patch: Partial<AppSettings>) => {
        setData((current) => ({
          ...current,
          settings: { ...(current.settings ?? DEFAULT_SETTINGS), ...patch }
        }));
        setNotice({ id: Date.now(), message: "✅ Información Actualizada" });
      },
      updateClient: (clientId: string, patch: Partial<Omit<Client, "id" | "createdAt">>) => {
        const currentClient = data.clients.find((client) => client.id === clientId);
        setData((current) => ({
          ...current,
          clients: current.clients.map((client) =>
            client.id === clientId ? { ...client, ...patch } : client
          )
        }));
        if (currentClient) {
          persist(() => upsertClientToSupabase({ ...currentClient, ...patch }, userId), setError, setNotice);
        }
      },
      availableSlots: (date: string, barberId: string, serviceId: string) =>
        getAvailableSlots(data, date, barberId, serviceId),
      createAppointment: (input: {
        name: string;
        whatsapp: string;
        serviceId: string;
        barberId: string;
        date: string;
        time: string;
        notes?: string;
        status?: Appointment["status"];
      }) => {
        const client = findOrCreateClient(input.name, input.whatsapp);
        const appointment: Appointment = {
          id: createId("apt"),
          clientId: client.id,
          serviceId: input.serviceId,
          barberId: input.barberId,
          date: input.date,
          time: input.time,
          notes: input.notes?.trim(),
          status: input.status ?? "pendiente",
          createdAt: new Date().toISOString()
        };

        setData((current) => ({
          ...current,
          clients: upsertClient(current.clients, client),
          appointments: [appointment, ...current.appointments]
        }));
        persist(async () => {
          await upsertClientToSupabase(client, userId);
          await upsertAppointmentToSupabase(appointment, userId);
        }, setError, setNotice);

        return appointment;
      },
      updateAppointmentStatus: (appointmentId: string, status: Appointment["status"]) => {
        if (status === "cancelada") {
          api.cancelAppointment(appointmentId);
          return;
        }
        setData((current) => ({
          ...current,
          appointments: current.appointments.map((appointment) =>
            appointment.id === appointmentId ? { ...appointment, status } : appointment
          )
        }));
        persist(() => updateSupabase("citas", appointmentId, userId, { estado: status }), setError, setNotice);
      },
      cancelAppointment: (appointmentId: string) => {
        setData((current) => ({
          ...current,
          sales: current.sales.filter((sale) => sale.appointmentId !== appointmentId),
          appointments: current.appointments.map((appointment) =>
            appointment.id === appointmentId ? { ...appointment, status: "cancelada", sentToPos: false } : appointment
          )
        }));
        persist(async () => {
          await deleteSalesForAppointmentFromSupabase(appointmentId, userId);
          await updateSupabase("citas", appointmentId, userId, { estado: "cancelada", enviada_pos: false });
        }, setError, setNotice);
      },
      deleteAppointmentSale: (appointmentId: string) => {
        setData((current) => ({
          ...current,
          sales: current.sales.filter((sale) => sale.appointmentId !== appointmentId),
          appointments: current.appointments.map((appointment) =>
            appointment.id === appointmentId ? { ...appointment, sentToPos: false } : appointment
          )
        }));
        persist(async () => {
          await deleteSalesForAppointmentFromSupabase(appointmentId, userId);
          await updateSupabase("citas", appointmentId, userId, { enviada_pos: false });
        }, setError, setNotice);
      },
      deleteAppointment: (appointmentId: string) => {
        setData((current) => ({
          ...current,
          sales: current.sales.filter((sale) => sale.appointmentId !== appointmentId),
          appointments: current.appointments.filter((appointment) => appointment.id !== appointmentId)
        }));
        persist(async () => {
          await deleteSalesForAppointmentFromSupabase(appointmentId, userId);
          await deleteAppointmentFromSupabase(appointmentId, userId);
        }, setError, setNotice);
      },
      editAppointment: (appointmentId: string, patch: Partial<Appointment>) => {
        const currentAppointment = data.appointments.find((appointment) => appointment.id === appointmentId);
        setData((current) => ({
          ...current,
          appointments: current.appointments.map((appointment) =>
            appointment.id === appointmentId ? { ...appointment, ...patch } : appointment
          )
        }));
        if (currentAppointment) {
          persist(() => upsertAppointmentToSupabase({ ...currentAppointment, ...patch }, userId), setError, setNotice);
        }
      },
      addService: (service: Omit<Service, "id">) => {
        const nextService = { ...service, id: createId("srv") };
        setData((current) => ({
          ...current,
          services: [nextService, ...current.services]
        }));
      },
      updateService: (serviceId: string, patch: Partial<Omit<Service, "id">>) => {
        const currentService = data.services.find((service) => service.id === serviceId);
        setData((current) => ({
          ...current,
          services: current.services.map((service) =>
            service.id === serviceId ? { ...service, ...patch } : service
          )
        }));
        if (currentService) {
        }
      },
      toggleService: (serviceId: string) => {
        const currentService = data.services.find((service) => service.id === serviceId);
        setData((current) => ({
          ...current,
          services: current.services.map((service) =>
            service.id === serviceId ? { ...service, active: !service.active } : service
          )
        }));
        if (currentService) {
        }
      },
      deleteService: (serviceId: string) => {
        setData((current) => ({
          ...current,
          services: current.services.filter((service) => service.id !== serviceId),
          barbers: current.barbers.map((barber) => ({
            ...barber,
            serviceIds: barber.serviceIds.filter((id) => id !== serviceId)
          }))
        }));
      },
      addProduct: (product: Omit<Product, "id">) => {
        const nextProduct = { ...product, id: createId("prd") };
        setData((current) => ({
          ...current,
          products: [nextProduct, ...(current.products ?? [])]
        }));
        persist(() => upsertProductToSupabase(nextProduct, userId), setError, setNotice);
      },
      updateProduct: (productId: string, patch: Partial<Omit<Product, "id">>) => {
        const currentProduct = (data.products ?? []).find((product) => product.id === productId);
        setData((current) => ({
          ...current,
          products: (current.products ?? []).map((product) =>
            product.id === productId ? { ...product, ...patch } : product
          )
        }));
        if (currentProduct) {
          persist(() => upsertProductToSupabase({ ...currentProduct, ...patch }, userId), setError, setNotice);
        }
      },
      deleteProduct: (productId: string) => {
        setData((current) => ({
          ...current,
          products: (current.products ?? []).filter((product) => product.id !== productId)
        }));
        persist(() => deleteProductFromSupabase(productId, userId), setError, setNotice);
      },
      addWhatsAppTemplate: (template: Omit<WhatsAppTemplate, "id">) => {
        const nextTemplate = { ...template, id: createId("tpl") };
        setData((current) => ({
          ...current,
          whatsappTemplates: [nextTemplate, ...(current.whatsappTemplates ?? [])]
        }));
      },
      updateWhatsAppTemplate: (templateId: string, patch: Partial<Omit<WhatsAppTemplate, "id">>) => {
        const currentTemplate = (data.whatsappTemplates ?? []).find((template) => template.id === templateId);
        setData((current) => ({
          ...current,
          whatsappTemplates: (current.whatsappTemplates ?? []).map((template) =>
            template.id === templateId ? { ...template, ...patch } : template
          )
        }));
        if (currentTemplate) {
        }
      },
      deleteWhatsAppTemplate: (templateId: string) => {
        setData((current) => ({
          ...current,
          whatsappTemplates: (current.whatsappTemplates ?? []).filter((template) => template.id !== templateId)
        }));
      },
      addBarber: (barber: Omit<Barber, "id">) => {
        const nextBarber = { ...barber, id: createId("bar") };
        setData((current) => ({
          ...current,
          barbers: [nextBarber, ...current.barbers]
        }));
        persist(() => upsertBarberToSupabase(nextBarber, userId), setError, setNotice);
      },
      updateBarber: (barberId: string, patch: Partial<Omit<Barber, "id">>) => {
        const currentBarber = data.barbers.find((barber) => barber.id === barberId);
        setData((current) => ({
          ...current,
          barbers: current.barbers.map((barber) =>
            barber.id === barberId ? { ...barber, ...patch } : barber
          )
        }));
        if (currentBarber) {
          persist(() => upsertBarberToSupabase({ ...currentBarber, ...patch }, userId), setError, setNotice);
        }
      },
      toggleBarber: (barberId: string) => {
        const currentBarber = data.barbers.find((barber) => barber.id === barberId);
        setData((current) => ({
          ...current,
          barbers: current.barbers.map((barber) =>
            barber.id === barberId ? { ...barber, active: !barber.active } : barber
          )
        }));
        if (currentBarber) {
          persist(() => upsertBarberToSupabase({ ...currentBarber, active: !currentBarber.active }, userId), setError, setNotice);
        }
      },
      deleteBarber: (barberId: string) => {
        setData((current) => ({
          ...current,
          barbers: current.barbers.filter((barber) => barber.id !== barberId)
        }));
        persist(() => deleteBarberFromSupabase(barberId, userId), setError, setNotice);
      },
      addBlock: (block: Omit<ScheduleBlock, "id">) => {
        const nextBlock = { ...block, id: createId("blk") };
        setData((current) => ({
          ...current,
          blocks: [nextBlock, ...current.blocks]
        }));
      },
      editBlock: (blockId: string, patch: Partial<Omit<ScheduleBlock, "id">>) => {
        const currentBlock = data.blocks.find((block) => block.id === blockId);
        setData((current) => ({
          ...current,
          blocks: current.blocks.map((block) =>
            block.id === blockId ? { ...block, ...patch } : block
          )
        }));
        if (currentBlock) {
        }
      },
      deleteBlock: (blockId: string) => {
        setData((current) => ({
          ...current,
          blocks: current.blocks.filter((block) => block.id !== blockId)
        }));
      },
      createSale: (input: {
        appointmentId?: string;
        serviceId?: string;
        productId?: string;
        barberId: string;
        clientId?: string;
        paymentMethod: PaymentMethod;
        quantity?: number;
      }) => {
        const service = data.services.find((item) => item.id === input.serviceId);
        const product = (data.products ?? []).find((item) => item.id === input.productId);
        const quantity = Math.max(input.quantity ?? 1, 1);
        const sale: Sale = {
          id: createId("sale"),
          appointmentId: input.appointmentId,
          serviceId: input.serviceId,
          productId: input.productId,
          barberId: input.barberId,
          clientId: input.clientId,
          paymentMethod: input.paymentMethod,
          total: service?.price ?? (product?.price ?? 0) * quantity,
          costTotal: product ? (product.cost ?? 0) * quantity : 0,
          quantity,
          createdAt: new Date().toISOString()
        };

        setData((current) => ({
          ...current,
          sales: [sale, ...current.sales],
          products: (current.products ?? []).map((item) =>
            item.id === input.productId ? { ...item, stock: Math.max(item.stock - quantity, 0) } : item
          ),
          appointments: current.appointments.map((appointment) =>
            appointment.id === input.appointmentId
              ? { ...appointment, status: "atendida", sentToPos: true }
              : appointment
          ),
          clients: current.clients.map((client) =>
            client.id === input.clientId
              ? { ...client, loyaltyVisits: client.loyaltyVisits + 1 }
              : client
          )
        }));
        persist(async () => {
          await upsertSaleToSupabase(sale, userId);
          if (product) {
            await upsertProductToSupabase({ ...product, stock: Math.max(product.stock - quantity, 0) }, userId);
          }
          if (input.appointmentId) {
            await updateSupabase("citas", input.appointmentId, userId, { estado: "atendida", enviada_pos: true });
          }
        }, setError, setNotice);
      },
      createTicketSale: (input: {
        clientId?: string;
        clientName: string;
        clientPhone?: string;
        serviceItems: Omit<TicketServiceItem, "id">[];
        productItems: Omit<TicketProductItem, "id">[];
        discount: number;
        payments: TicketPayment[];
        received: number;
      }) => {
        const now = new Date().toISOString();
        const ticketId = createId("tkt");
        const normalizedPhone = (input.clientPhone ?? "").replace(/\D/g, "");
        const existingClient = input.clientId
          ? data.clients.find((client) => client.id === input.clientId)
          : normalizedPhone
            ? data.clients.find((client) => client.whatsapp.replace(/\D/g, "") === normalizedPhone)
            : undefined;
        const client = existingClient ?? {
          id: createId("cli"),
          name: input.clientName.trim() || "Cliente mostrador",
          whatsapp: normalizedPhone,
          loyaltyVisits: 0,
          createdAt: now
        };
        const serviceItems: TicketServiceItem[] = input.serviceItems.map((item) => ({
          ...item,
          clientId: item.clientId ?? client.id,
          id: createId("tsi")
        }));
        const productItems: TicketProductItem[] = input.productItems.map((item) => ({
          ...item,
          id: createId("tpi")
        }));
        const subtotalServices = serviceItems.reduce((sum, item) => sum + item.price, 0);
        const subtotalProducts = productItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const discount = Math.min(Math.max(input.discount, 0), subtotalServices + subtotalProducts);
        const total = subtotalServices + subtotalProducts - discount;
        const paid = input.payments.reduce((sum, payment) => sum + payment.amount, 0);
        const ticket: Ticket = {
          id: ticketId,
          clientId: client.id,
          clientName: client.name,
          clientPhone: client.whatsapp,
          serviceItems,
          productItems,
          subtotalServices,
          subtotalProducts,
          discount,
          total,
          paid,
          change: Math.max(input.received - total, 0),
          payments: input.payments,
          status: "pagado",
          createdAt: now,
          closedAt: now
        };
        const paymentMethod = input.payments.length > 1 ? "Mixto" : input.payments[0]?.method ?? "Efectivo";
        const lineSales: Sale[] = [
          ...serviceItems.map((item) => ({
            id: createId("sale"),
            ticketId,
            appointmentId: item.appointmentId,
            clientId: item.clientId ?? client.id,
            serviceId: item.serviceId,
            barberId: item.barberId,
            paymentMethod,
            total: item.price,
            quantity: 1,
            createdAt: now
          })),
          ...productItems.map((item) => ({
            id: createId("sale"),
            ticketId,
            clientId: client.id,
            productId: item.productId,
            barberId: serviceItems[0]?.barberId ?? data.barbers[0]?.id ?? "",
            paymentMethod,
            total: item.price * item.quantity,
            costTotal: ((data.products ?? []).find((product) => product.id === item.productId)?.cost ?? 0) * item.quantity,
            quantity: item.quantity,
            createdAt: now
          })).filter((sale) => sale.barberId)
        ];

        setData((current) => ({
          ...current,
          clients: upsertClient(current.clients, {
            ...client,
            loyaltyVisits: (existingClient?.loyaltyVisits ?? client.loyaltyVisits) + serviceItems.length
          }),
          tickets: [ticket, ...(current.tickets ?? [])],
          sales: [...lineSales, ...current.sales],
          products: (current.products ?? []).map((product) => {
            const sold = productItems
              .filter((item) => item.productId === product.id)
              .reduce((sum, item) => sum + item.quantity, 0);
            return sold ? { ...product, stock: Math.max(product.stock - sold, 0) } : product;
          }),
          appointments: current.appointments.map((appointment) =>
            serviceItems.some((item) => item.appointmentId === appointment.id)
              ? { ...appointment, status: "atendida", sentToPos: true }
              : appointment
          )
        }));
        persist(async () => {
          await upsertClientToSupabase({
            ...client,
            loyaltyVisits: (existingClient?.loyaltyVisits ?? client.loyaltyVisits) + serviceItems.length
          }, userId);
          await Promise.all(lineSales.map((sale) => upsertSaleToSupabase(sale, userId)));
          await Promise.all(productItems.map((item) => {
            const product = (data.products ?? []).find((currentProduct) => currentProduct.id === item.productId);
            if (!product) return Promise.resolve();
            return upsertProductToSupabase({ ...product, stock: Math.max(product.stock - item.quantity, 0) }, userId);
          }));
          await Promise.all(serviceItems
            .filter((item) => item.appointmentId)
            .map((item) => updateSupabase("citas", item.appointmentId as string, userId, { estado: "atendida", enviada_pos: true })));
        }, setError, setNotice);

        return ticket;
      }
    };
  }, [data, ready, userId]);

  return api;
}

export type AgendaStore = ReturnType<typeof useAgendaStore>;

async function loadSupabaseData(userId: string): Promise<AppData> {
  try {
    const [clientsResult, appointmentsResult, salesResult, barbersResult, productsResult] = await Promise.all([
      supabase.from("clientes").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
      supabase.from("citas").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
      supabase.from("ventas").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
      supabase.from("barberos").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
      supabase.from("productos").select("*").eq("user_id", userId).order("created_at", { ascending: false })
    ]);

    if (barbersResult.error) {
      console.error("No se pudieron cargar los barberos desde Supabase.", barbersResult.error);
    }
    if (productsResult.error) {
      console.error("No se pudieron cargar los productos desde Supabase.", productsResult.error);
    }
    const firstError = [clientsResult.error, appointmentsResult.error, salesResult.error].find(Boolean);
    if (firstError) throw firstError;

    return normalizeData({
      ...EMPTY_DATA,
      clients: (clientsResult.data ?? []).map(mapClient),
      appointments: (appointmentsResult.data ?? []).map(mapAppointment),
      sales: (salesResult.data ?? []).map(mapSale),
      barbers: barbersResult.error ? [] : (barbersResult.data ?? []).map(mapBarber),
      products: productsResult.error ? [] : (productsResult.data ?? []).map(mapProduct)
    }, { includeDefaultBarbers: Boolean(barbersResult.error) });
  } catch (error) {
    console.error("No se pudieron cargar los datos de Supabase.", error);
    return normalizeData(EMPTY_DATA, { includeDefaultBarbers: true });
  }
}

function persist(
  action: () => Promise<unknown>,
  setError: (message: string) => void,
  setNotice?: (notice: { id: number; message: string } | null) => void
) {
  action()
    .then(() => {
      setError("");
      setNotice?.({ id: Date.now(), message: "✅ Información Actualizada" });
    })
    .catch((error) => {
      const message = error instanceof Error ? error.message : "No se pudo sincronizar con Supabase.";
      console.error("No se pudo sincronizar con Supabase.", error);
      setError(message);
    });
}

async function clearSupabaseData(userId: string) {
  const [salesResult, appointmentsResult, clientsResult, barbersResult, productsResult] = await Promise.all([
    supabase.from("ventas").delete().eq("user_id", userId),
    supabase.from("citas").delete().eq("user_id", userId),
    supabase.from("clientes").delete().eq("user_id", userId),
    supabase.from("barberos").delete().eq("user_id", userId),
    supabase.from("productos").delete().eq("user_id", userId)
  ]);
  const firstError = [salesResult.error, appointmentsResult.error, clientsResult.error, barbersResult.error, productsResult.error].find(Boolean);
  if (firstError) throw firstError;
}

async function updateSupabase(table: "citas" | "clientes" | "ventas", id: string, userId: string | null, patch: Record<string, unknown>) {
  if (!userId) throw new Error("Inicia sesión para guardar cambios.");
  const { error } = await supabase.from(table).update(patch).eq("id", id).eq("user_id", userId);
  if (error) throw error;
}

async function deleteAppointmentFromSupabase(appointmentId: string, userId: string | null) {
  if (!userId) throw new Error("Inicia sesión para borrar citas.");
  const { error } = await supabase.from("citas").delete().eq("id", appointmentId).eq("user_id", userId);
  if (error) throw error;
}

async function deleteSalesForAppointmentFromSupabase(appointmentId: string, userId: string | null) {
  if (!userId) throw new Error("Inicia sesión para modificar ventas.");
  const { error } = await supabase.from("ventas").delete().eq("cita_id", appointmentId).eq("user_id", userId);
  if (error) throw error;
}

async function upsertClientToSupabase(client: Client, userId: string | null) {
  if (!userId) throw new Error("Inicia sesión para guardar clientes.");
  const { error } = await supabase.from("clientes").upsert({
    id: client.id,
    user_id: userId,
    nombre: client.name,
    whatsapp: client.whatsapp,
    visitas_lealtad: client.loyaltyVisits,
    created_at: client.createdAt
  });
  if (error) throw error;
}

async function upsertAppointmentToSupabase(appointment: Appointment, userId: string | null) {
  if (!userId) throw new Error("Inicia sesión para guardar citas.");
  const { error } = await supabase.from("citas").upsert({
    id: appointment.id,
    user_id: userId,
    cliente_id: appointment.clientId,
    servicio_id: appointment.serviceId,
    barbero_id: appointment.barberId,
    fecha: appointment.date,
    hora: appointment.time,
    notas: appointment.notes,
    estado: appointment.status,
    enviada_pos: Boolean(appointment.sentToPos),
    created_at: appointment.createdAt
  });
  if (error) throw error;
}

async function upsertSaleToSupabase(sale: Sale, userId: string | null) {
  if (!userId) throw new Error("Inicia sesión para guardar ventas.");
  const { error } = await supabase.from("ventas").upsert({
    id: sale.id,
    user_id: userId,
    cita_id: sale.appointmentId,
    cliente_id: sale.clientId,
    servicio_id: sale.serviceId,
    producto_id: sale.productId,
    barbero_id: sale.barberId,
    metodo_pago: sale.paymentMethod,
    cantidad: sale.quantity ?? 1,
    total: sale.total,
    costo_total: sale.costTotal ?? 0,
    created_at: sale.createdAt
  });
  if (error) throw error;
}

async function upsertProductToSupabase(product: Product, userId: string | null) {
  if (!userId) throw new Error("Inicia sesión para guardar productos.");
  const { error } = await supabase.from("productos").upsert({
    id: product.id,
    user_id: userId,
    nombre: product.name,
    precio: product.price,
    costo: product.cost ?? 0,
    stock: product.stock,
    stock_minimo: product.minStock,
    active: product.active
  });
  if (error) throw error;
}

async function deleteProductFromSupabase(productId: string, userId: string | null) {
  if (!userId) throw new Error("Inicia sesión para borrar productos.");
  const { error } = await supabase.from("productos").delete().eq("id", productId).eq("user_id", userId);
  if (error) throw error;
}

async function upsertBarberToSupabase(barber: Barber, userId: string | null) {
  if (!userId) throw new Error("Inicia sesión para guardar barberos.");
  const { error } = await supabase.from("barberos").upsert({
    id: barber.id,
    user_id: userId,
    nombre: barber.name,
    foto_url: barber.photo ?? "",
    service_ids: barber.serviceIds ?? [],
    work_days: barber.workDays ?? [],
    start_time: barber.startTime,
    end_time: barber.endTime,
    breaks: barber.breaks ?? [],
    commission_type: barber.commissionType ?? "percentage",
    commission_rate: barber.commissionRate ?? 0,
    commission_fixed_amount: barber.commissionFixedAmount ?? 0,
    salary_period: barber.salaryPeriod ?? "weekly",
    base_salary: barber.baseSalary ?? 0,
    active: barber.active
  });
  if (error) throw error;
}

async function deleteBarberFromSupabase(barberId: string, userId: string | null) {
  if (!userId) throw new Error("Inicia sesión para borrar barberos.");
  const { error } = await supabase.from("barberos").delete().eq("id", barberId).eq("user_id", userId);
  if (error) throw error;
}

function mapClient(row: any): Client {
  return {
    id: row.id,
    name: row.nombre ?? row.name ?? "",
    whatsapp: row.whatsapp ?? row.telefono ?? row.phone ?? "",
    loyaltyVisits: Number(row.visitas_lealtad ?? row.loyalty_visits ?? 0),
    createdAt: row.created_at ?? new Date().toISOString()
  };
}

function mapAppointment(row: any): Appointment {
  return {
    id: row.id,
    clientId: row.cliente_id,
    serviceId: row.servicio_id,
    barberId: row.barbero_id,
    date: row.fecha,
    time: trimTime(row.hora),
    notes: row.notas ?? undefined,
    status: row.estado ?? "pendiente",
    sentToPos: Boolean(row.enviada_pos),
    createdAt: row.created_at ?? new Date().toISOString()
  };
}

function mapSale(row: any): Sale {
  return {
    id: row.id,
    appointmentId: row.cita_id ?? undefined,
    clientId: row.cliente_id ?? undefined,
    serviceId: row.servicio_id ?? undefined,
    productId: row.producto_id ?? undefined,
    barberId: row.barbero_id ?? "",
    paymentMethod: row.metodo_pago ?? "Efectivo",
    quantity: Number(row.cantidad ?? 1),
    total: Number(row.total ?? 0),
    costTotal: Number(row.costo_total ?? 0),
    createdAt: row.created_at ?? new Date().toISOString()
  };
}

function mapProduct(row: any): Product {
  return {
    id: row.id,
    name: row.nombre ?? row.name ?? "",
    price: Number(row.precio ?? row.price ?? 0),
    cost: Number(row.costo ?? row.cost ?? 0),
    stock: Number(row.stock ?? 0),
    minStock: Number(row.stock_minimo ?? row.min_stock ?? 0),
    active: Boolean(row.active ?? true)
  };
}

function mapBarber(row: any): Barber {
  return {
    id: row.id,
    name: row.nombre ?? row.name ?? "",
    photo: row.foto_url ?? row.photo ?? "",
    serviceIds: row.service_ids ?? [],
    workDays: row.work_days ?? [1, 2, 3, 4, 5, 6],
    startTime: trimTime(row.start_time ?? "10:00"),
    endTime: trimTime(row.end_time ?? "20:00"),
    breaks: row.breaks ?? [],
    commissionType: row.commission_type === "fixed" ? "fixed" : "percentage",
    commissionRate: Number(row.commission_rate ?? 0),
    commissionFixedAmount: Number(row.commission_fixed_amount ?? 0),
    salaryPeriod: row.salary_period === "monthly" ? "monthly" : "weekly",
    baseSalary: Number(row.base_salary ?? 0),
    active: Boolean(row.active ?? true)
  };
}

function trimTime(value: string) {
  return value?.slice(0, 5) ?? "00:00";
}

function normalizeData(data: AppData, options: { includeDefaultBarbers?: boolean } = {}): AppData {
  const services = mergeById(data.services ?? [], initialData.services);
  const serviceIds = services.map((service) => service.id);
  const barberSource = options.includeDefaultBarbers ? mergeById(data.barbers ?? [], initialData.barbers) : data.barbers ?? [];
  const barbers = barberSource.map((barber) => ({
    ...barber,
    serviceIds: Array.from(new Set([...(barber.serviceIds ?? []), ...serviceIds]))
  }));

  return {
    ...data,
    settings: { ...DEFAULT_SETTINGS, ...(data.settings ?? {}) },
    services,
    barbers,
    products: data.products ?? initialData.products ?? [],
    whatsappTemplates: data.whatsappTemplates ?? initialData.whatsappTemplates ?? [],
    tickets: data.tickets ?? []
  };
}

function mergeById<T extends { id: string }>(current: T[], defaults: T[]) {
  const currentIds = new Set(current.map((item) => item.id));
  return [...current, ...defaults.filter((item) => !currentIds.has(item.id))];
}

export function createWhatsAppUrl(input: {
  name: string;
  whatsapp: string;
  date: string;
  time: string;
  barber: string;
}) {
  const message = `Hola ${input.name}, te recordamos tu cita en Genuinos Mid Barbería el día ${formatDate(input.date)} a las ${input.time} con ${input.barber}.`;
  return `https://wa.me/52${input.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

export function createGoogleCalendarUrl(input: {
  clientName: string;
  phone: string;
  serviceName: string;
  barberName: string;
  date: string;
  time: string;
  duration: number;
  notes?: string;
}) {
  const start = new Date(`${input.date}T${input.time}:00`);
  const end = new Date(start.getTime() + input.duration * 60 * 1000);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `Cita Genuinos Mid: ${input.clientName}`,
    dates: `${toGoogleCalendarDate(start)}/${toGoogleCalendarDate(end)}`,
    details: [
      `Cliente: ${input.clientName}`,
      `Telefono: ${input.phone}`,
      `Servicio: ${input.serviceName}`,
      `Barbero: ${input.barberName}`,
      input.notes ? `Notas: ${input.notes}` : ""
    ].filter(Boolean).join("\n"),
    location: "Genuinos Mid Barberia",
    ctz: "America/Merida"
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function formatMoney(value: number) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0
  }).format(value);
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("es-MX", {
    weekday: "short",
    day: "2-digit",
    month: "short"
  }).format(new Date(`${value}T12:00:00`));
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function getAvailableSlots(data: AppData, date: string, barberId: string, serviceId: string) {
  const barber = data.barbers.find((item) => item.id === barberId && item.active);
  const service = data.services.find((item) => item.id === serviceId && item.active);
  if (!barber || !service || !barber.serviceIds.includes(serviceId)) return [];

  const day = new Date(`${date}T12:00:00`).getDay();
  if (!barber.workDays.includes(day)) return [];

  const start = toMinutes(barber.startTime);
  const end = toMinutes(barber.endTime);
  const busy = data.appointments
    .filter((appointment) => {
      return (
        appointment.date === date &&
        appointment.barberId === barberId &&
        appointment.status !== "cancelada"
      );
    })
    .map((appointment) => {
      const appointmentService = data.services.find((item) => item.id === appointment.serviceId);
      const slotStart = toMinutes(appointment.time);
      return { start: slotStart, end: slotStart + (appointmentService?.duration ?? SLOT_STEP) };
    });

  const blocks = data.blocks
    .filter((block) => block.date === date && block.barberId === barberId)
    .map((block) => ({ start: toMinutes(block.startTime), end: toMinutes(block.endTime) }));

  const breaks = (barber.breaks ?? []).map((item) => ({ start: toMinutes(item.start), end: toMinutes(item.end) }));
  const unavailable = [...busy, ...blocks, ...breaks];
  const slots: string[] = [];

  for (let minute = start; minute + service.duration <= end; minute += SLOT_STEP) {
    const candidate = { start: minute, end: minute + service.duration };
    const overlaps = unavailable.some((range) => candidate.start < range.end && candidate.end > range.start);
    if (!overlaps) slots.push(fromMinutes(minute));
  }

  return slots;
}

function upsertClient(clients: Client[], client: Client) {
  const exists = clients.some((item) => item.id === client.id);
  if (!exists) return [client, ...clients];
  return clients.map((item) => (item.id === client.id ? client : item));
}

function createId(prefix: string) {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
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

function toGoogleCalendarDate(value: Date) {
  return value.toISOString().replace(/[-:]|\.\d{3}/g, "");
}
