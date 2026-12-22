export type PayMethod = "pix" | "cash" | "debit" | "credit";
export type ItemKind = "service" | "product";

export type Barber = {
  id: string;
  name: string;
  photo_url: string | null;
  active: boolean;
  /** null = comissão ainda não definida */
  service_pct: number | null;
  product_pct: number | null;
  commission_cents: number;
  tips_cents: number;
  paid_cents: number;
};
export type Service = {
  id: string;
  name: string;
  category: "cabelo" | "barba" | "combo" | "tratamento";
  duration_minutes: number;
  price_cents: number;
  active: boolean;
};
export type Product = {
  id: string;
  name: string;
  price_cents: number;
  cost_cents: number;
  stock: number;
  min_stock: number;
  active: boolean;
};
export type Customer = {
  id: string;
  name: string;
  phone: string | null;
  birthdate: string | null;
  notes: string | null;
  visits: number;
  spent_cents: number;
  last_visit_at: string | null;
};
export type TabItem = {
  id: string;
  kind: ItemKind;
  service_id: string | null;
  product_id: string | null;
  name: string;
  qty: number;
  unit_cents: number;
  cost_cents: number;
  barber_id: string;
  commission_cents: number;
};
export type Tab = {
  id: string;
  number: number;
  status: "open" | "paid" | "cancelled";
  customer_id: string | null;
  customer_name: string;
  barber_id: string;
  appointment_id: string | null;
  subtotal_cents: number;
  discount_cents: number;
  tip_cents: number;
  total_cents: number;
  opened_at: string;
  closed_at: string | null;
  items: TabItem[];
  payments: { method: PayMethod; amount_cents: number }[];
};
export type SiteAppointment = {
  id: string;
  starts_at: string;
  status: string;
  client_name: string;
  barber_id: string;
  total_cents: number;
  services: string[];
};
export type CashMove = {
  id: string;
  kind: "in" | "out";
  amount_cents: number;
  reason: string;
  created_at: string;
};
export type OpenSession = {
  id: string;
  opened_at: string;
  opening_cents: number;
  expected_cents: number;
  moves: CashMove[];
};
export type ClosedSession = {
  id: string;
  opened_at: string;
  closed_at: string;
  expected_cents: number;
  counted_cents: number;
  notes: string | null;
};
export type Expense = {
  id: string;
  description: string;
  category: string;
  amount_cents: number;
  due_date: string;
  paid_at: string | null;
  method: PayMethod | null;
  monthly: boolean;
};
export type Payout = {
  id: string;
  barber_id: string;
  kind: "advance" | "payment";
  amount_cents: number;
  note: string | null;
  paid_on: string;
};

export type Snapshot = {
  today: string; // AAAA-MM-DD em Brasília
  month: string; // AAAA-MM selecionado
  user: { name: string; isAdmin: boolean; barberId: string | null };
  barbers: Barber[];
  services: Service[];
  products: Product[];
  customers: Customer[];
  /** Abertas + pagas do mês atual e do mês selecionado */
  tabs: Tab[];
  appointments: SiteAppointment[];
  session: OpenSession | null;
  sessions: ClosedSession[];
  expenses: Expense[];
  payouts: Payout[];
};

export type Result = { ok: true; id?: string } | { ok: false; error: string };

export type Api = {
  openTab(i: { barberId: string; customerId?: string; name?: string; appointmentId?: string }): Promise<Result>;
  addItem(i: { tabId: string; kind: ItemKind; refId: string; barberId: string }): Promise<Result>;
  removeItem(i: { itemId: string }): Promise<Result>;
  closeTab(i: {
    tabId: string;
    discountCents: number;
    tipCents: number;
    payments: { method: PayMethod; amount: number }[];
  }): Promise<Result>;
  cancelTab(i: { tabId: string }): Promise<Result>;
  openCash(i: { openingCents: number }): Promise<Result>;
  closeCash(i: { countedCents: number; notes: string }): Promise<Result>;
  cashMove(i: { kind: "in" | "out"; amountCents: number; reason: string }): Promise<Result>;
  saveExpense(i: {
    id?: string;
    description: string;
    category: string;
    amountCents: number;
    dueDate: string;
    monthly: boolean;
  }): Promise<Result>;
  payExpense(i: { id: string; method: PayMethod }): Promise<Result>;
  deleteExpense(i: { id: string }): Promise<Result>;
  payout(i: {
    barberId: string;
    kind: "advance" | "payment";
    amountCents: number;
    note: string;
    fromCash: boolean;
  }): Promise<Result>;
  saveCustomer(i: { id?: string; name: string; phone: string; birthdate: string; notes: string }): Promise<Result>;
  saveProduct(i: {
    id?: string;
    name: string;
    priceCents: number;
    costCents: number;
    minStock: number;
    active: boolean;
  }): Promise<Result>;
  stockMove(i: { productId: string; qty: number; reason: string }): Promise<Result>;
  saveService(i: {
    id?: string;
    name: string;
    category: Service["category"];
    durationMinutes: number;
    priceCents: number;
    active: boolean;
  }): Promise<Result>;
  saveCommission(i: { barberId: string; servicePct: number; productPct: number }): Promise<Result>;
};
