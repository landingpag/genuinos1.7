import { AppData } from "@/lib/types";

export const initialData: AppData = {
  settings: {
    branchName: "Genuinos MID",
    websiteTitle: "Genuinos Mid Agenda",
    websiteDescription: "Reservas profesionales para barbería.",
    brandPersonality: "premium, directa y cercana",
    simultaneousReservations: false,
    overlappingReservations: false,
    resourceOverload: false
  },
  services: [
    {
      id: "srv-corte",
      name: "Corte",
      price: 250,
      duration: 45,
      active: true
    },
    {
      id: "srv-corte-barba",
      name: "Corte + barba",
      price: 350,
      duration: 60,
      active: true
    },
    {
      id: "srv-barba",
      name: "Barba",
      price: 200,
      duration: 30,
      active: true
    },
    {
      id: "srv-diseno",
      name: "Diseño",
      price: 150,
      duration: 20,
      active: true
    }
  ],
  products: [],
  whatsappTemplates: [
    {
      id: "tpl-recordatorio",
      name: "Recordatorio de cita",
      message: "Hola {cliente}, te recordamos tu cita en Genuinos MID el {fecha} a las {hora}. Te esperamos."
    },
    {
      id: "tpl-wallet",
      name: "Wallet / lealtad",
      message: "Hola {cliente}, ya puedes usar tu tarjeta de lealtad de Genuinos MID. Responde este mensaje para ayudarte a instalarla."
    }
  ],
  barbers: [
    {
      id: "bar-ramon",
      name: "Ramón",
      photo: "",
      serviceIds: ["srv-corte", "srv-corte-barba"],
      workDays: [1, 2, 3, 4, 5, 6],
      startTime: "10:00",
      endTime: "20:00",
      breaks: [],
      commissionType: "percentage",
      commissionRate: 40,
      commissionFixedAmount: 0,
      salaryPeriod: "weekly",
      baseSalary: 9000,
      active: true
    },
    {
      id: "bar-jose",
      name: "José",
      photo: "",
      serviceIds: ["srv-corte", "srv-corte-barba", "srv-barba", "srv-diseno"],
      workDays: [1, 2, 3, 4, 5, 6],
      startTime: "11:00",
      endTime: "19:00",
      breaks: [],
      commissionType: "percentage",
      commissionRate: 40,
      commissionFixedAmount: 0,
      salaryPeriod: "weekly",
      baseSalary: 8500,
      active: true
    },
    {
      id: "bar-miguel",
      name: "Miguel",
      photo: "",
      serviceIds: ["srv-corte", "srv-corte-barba", "srv-barba", "srv-diseno"],
      workDays: [2, 3, 4, 5, 6],
      startTime: "10:00",
      endTime: "18:00",
      breaks: [],
      commissionType: "percentage",
      commissionRate: 35,
      commissionFixedAmount: 0,
      salaryPeriod: "weekly",
      baseSalary: 8000,
      active: true
    }
  ],
  clients: [
    {
      id: "cli-001",
      name: "Diego Paredes",
      whatsapp: "9991234567",
      loyaltyVisits: 4,
      iosWalletInstalled: true,
      googleWalletInstalled: false,
      createdAt: new Date().toISOString()
    },
    {
      id: "cli-002",
      name: "Marco Vela",
      whatsapp: "9997654321",
      loyaltyVisits: 8,
      iosWalletInstalled: false,
      googleWalletInstalled: true,
      createdAt: new Date().toISOString()
    }
  ],
  appointments: [
    {
      id: "apt-001",
      clientId: "cli-001",
      serviceId: "srv-corte",
      barberId: "bar-ramon",
      date: new Date().toISOString().slice(0, 10),
      time: "11:00",
      status: "confirmada",
      createdAt: new Date().toISOString()
    },
    {
      id: "apt-002",
      clientId: "cli-002",
      serviceId: "srv-corte-barba",
      barberId: "bar-jose",
      date: new Date().toISOString().slice(0, 10),
      time: "16:00",
      status: "pendiente",
      createdAt: new Date().toISOString()
    }
  ],
  sales: [],
  blocks: [
    {
      id: "blk-001",
      barberId: "bar-miguel",
      date: new Date().toISOString().slice(0, 10),
      startTime: "12:00",
      endTime: "13:00",
      reason: "Bloqueo manual"
    }
  ]
};
