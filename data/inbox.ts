export type InboxType = "pedido" | "consulta" | "rally" | "licencia";
export type InboxStatus = "pendiente" | "pagado" | "atendido" | "enviado" | "archivado";

export interface InboxItem {
  id: string;
  type: InboxType;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  subject: string;
  message: string;
  status: InboxStatus;
  notes?: string;
  orderTotal?: number;
  items?: Array<{
    title: string;
    format: string;
    quantity: number;
    price: number;
  }>;
  shippingAddress?: string;
  photoTitle?: string;
  photoSlug?: string;
}

export const INITIAL_INBOX_ITEMS: InboxItem[] = [
  {
    "type": "consulta",
    "customerName": "Bot Test",
    "customerEmail": "bot@example.com",
    "subject": "Consulta",
    "message": "Intento sin Turnstile",
    "status": "pendiente",
    "id": "CON-2026-9216",
    "createdAt": "2026-12-02T12:55:55.552Z"
  }
];
