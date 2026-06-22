"use client";

import { BookingPanel } from "@/components/booking-panel";
import { useAgendaStore } from "@/lib/store";

export default function ReservarPage() {
  const store = useAgendaStore();

  return (
    <main>
      <BookingPanel store={store} />
    </main>
  );
}
