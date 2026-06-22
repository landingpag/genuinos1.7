export type AppointmentStatus = "pendiente" | "confirmada" | "atendida" | "cancelada";
export type PaymentMethod = "Efectivo" | "Tarjeta" | "Transferencia" | "Mixto";
export type CalendarView = "diaria" | "semanal" | "mensual";

export type Service = {
  id: string;
  name: string;
  price: number;
  duration: number;
  active: boolean;
};

export type Product = {
  id: string;
  name: string;
  price: number;
  cost?: number;
  stock: number;
  minStock: number;
  active: boolean;
};

export type Barber = {
  id: string;
  name: string;
  photo?: string;
  serviceIds: string[];
  workDays: number[];
  startTime: string;
  endTime: string;
  breaks: { start: string; end: string }[];
  commissionType?: "percentage" | "fixed";
  commissionRate?: number;
  commissionFixedAmount?: number;
  salaryPeriod?: "weekly" | "monthly";
  baseSalary?: number;
  active: boolean;
};

export type Client = {
  id: string;
  name: string;
  whatsapp: string;
  loyaltyVisits: number;
  iosWalletInstalled?: boolean;
  googleWalletInstalled?: boolean;
  createdAt: string;
};

export type Appointment = {
  id: string;
  clientId: string;
  serviceId: string;
  barberId: string;
  date: string;
  time: string;
  notes?: string;
  status: AppointmentStatus;
  createdAt: string;
  sentToPos?: boolean;
};

export type Sale = {
  id: string;
  ticketId?: string;
  appointmentId?: string;
  clientId?: string;
  serviceId?: string;
  productId?: string;
  barberId: string;
  paymentMethod: PaymentMethod;
  total: number;
  costTotal?: number;
  quantity?: number;
  createdAt: string;
};

export type TicketPayment = {
  method: PaymentMethod;
  amount: number;
};

export type TicketServiceItem = {
  id: string;
  personName: string;
  clientId?: string;
  appointmentId?: string;
  serviceId: string;
  barberId: string;
  price: number;
};

export type TicketProductItem = {
  id: string;
  productId: string;
  quantity: number;
  price: number;
};

export type Ticket = {
  id: string;
  clientId?: string;
  clientName: string;
  clientPhone?: string;
  serviceItems: TicketServiceItem[];
  productItems: TicketProductItem[];
  subtotalServices: number;
  subtotalProducts: number;
  discount: number;
  total: number;
  paid: number;
  change: number;
  payments: TicketPayment[];
  status: "abierto" | "pagado" | "cancelado";
  createdAt: string;
  closedAt?: string;
};

export type ScheduleBlock = {
  id: string;
  barberId: string;
  date: string;
  startTime: string;
  endTime: string;
  reason: string;
};

export type AppSettings = {
  branchName: string;
  websiteTitle?: string;
  websiteDescription?: string;
  brandPersonality?: string;
  simultaneousReservations?: boolean;
  overlappingReservations?: boolean;
  resourceOverload?: boolean;
};

export type WhatsAppTemplate = {
  id: string;
  name: string;
  message: string;
};

export type AppData = {
  settings?: AppSettings;
  services: Service[];
  products?: Product[];
  whatsappTemplates?: WhatsAppTemplate[];
  barbers: Barber[];
  clients: Client[];
  appointments: Appointment[];
  sales: Sale[];
  tickets?: Ticket[];
  blocks: ScheduleBlock[];
};
