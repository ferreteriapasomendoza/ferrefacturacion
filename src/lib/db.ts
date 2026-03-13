
export interface Supplier {
  id: string;
  name: string;
  contact: string;
  phones: string[];
  paymentTerms: string;
  paymentMethod?: string;
  discount: number;
  bankDetails: string;
  alias?: string;
  cbu?: string;
}

export interface Customer {
  id: string;
  name: string;
  contact: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  date: string;
  amount: number;
  supplierId: string;
  customerId: string;
  location: 'Local A' | 'Local B';
  driveUrl: string;
  paymentUrl?: string;
  receiptUrl?: string;
  status: 'Pendiente' | 'Pagado' | 'Vencido';
  userId: string;
}

export interface User {
  id: string;
  name: string;
  role: 'Admin' | 'User';
}

const STORAGE_KEY = 'BaseDeDatos_JSON';

const INITIAL_DATA = {
  suppliers: [
    { id: 's1', name: 'Global Tech S.A.', contact: 'juan@globaltech.com', phones: ['912345678'], paymentTerms: '30 días', paymentMethod: 'Transferencia', discount: 5, bankDetails: 'Banco BBVA', alias: 'GLOBAL.TECH.BBVA', cbu: '0170001222000012345678' },
    { id: 's2', name: 'Suministros Industriales', contact: 'ventas@suministros.com', phones: ['934567890', '600111222'], paymentTerms: '15 días', paymentMethod: 'Echeq', discount: 2, bankDetails: 'Banco Santander', alias: 'SUMI.IND.SANT', cbu: '0720001188000098765432' }
  ],
  customers: [
    { id: 'c1', name: 'Restaurante El Faro', contact: 'contacto@elfaro.com' },
    { id: 'c2', name: 'Hotel Central', contact: 'info@hotelcentral.es' }
  ],
  invoices: [],
  users: [
    { id: 'u1', name: 'Administrador Principal', role: 'Admin' },
    { id: 'u2', name: 'Gestor Local A', role: 'User' }
  ],
  paymentMethods: ['Efectivo', 'Transferencia', 'Echeq', 'Tarjeta de Crédito'],
  integrations: {
    googleDrive: {
      connected: false,
      folderId: '',
      clientId: ''
    }
  }
};

export const getDb = () => {
  if (typeof window === 'undefined') return INITIAL_DATA;
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return INITIAL_DATA;
  
  const parsed = JSON.parse(data);
  // Ensure we have all necessary top-level keys and merge integrations
  return {
    ...INITIAL_DATA,
    ...parsed,
    integrations: {
      ...INITIAL_DATA.integrations,
      ...(parsed.integrations || {})
    }
  };
};

export const saveDb = (data: any) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const updateIntegrations = (googleDrive: any) => {
  const db = getDb();
  db.integrations.googleDrive = { ...db.integrations.googleDrive, ...googleDrive };
  saveDb(db);
};

export const addInvoice = (invoice: Omit<Invoice, 'id'>) => {
  const db = getDb();
  const newInvoice = { ...invoice, id: Math.random().toString(36).substr(2, 9) };
  db.invoices.push(newInvoice);
  saveDb(db);
  return newInvoice;
};

export const updateInvoice = (invoice: Invoice) => {
  const db = getDb();
  db.invoices = db.invoices.map((i: Invoice) => i.id === invoice.id ? invoice : i);
  saveDb(db);
};

export const deleteInvoice = (id: string) => {
  const db = getDb();
  db.invoices = db.invoices.filter((i: Invoice) => i.id !== id);
  saveDb(db);
};

export const addSupplier = (supplier: Omit<Supplier, 'id'>) => {
  const db = getDb();
  const newSupplier = { ...supplier, id: Math.random().toString(36).substr(2, 9) };
  db.suppliers.push(newSupplier);
  saveDb(db);
  return newSupplier;
};

export const updateSupplier = (supplier: Supplier) => {
  const db = getDb();
  db.suppliers = db.suppliers.map((s: Supplier) => s.id === supplier.id ? supplier : s);
  saveDb(db);
};

export const deleteSupplier = (id: string) => {
  const db = getDb();
  if (db.suppliers) {
    db.suppliers = db.suppliers.filter((s: any) => s.id !== id);
    saveDb(db);
  }
};

export const addPaymentMethod = (method: string) => {
  const db = getDb();
  if (!db.paymentMethods.includes(method)) {
    db.paymentMethods.push(method);
    saveDb(db);
  }
};

export const deletePaymentMethod = (method: string) => {
  const db = getDb();
  db.paymentMethods = db.paymentMethods.filter((m: string) => m !== method);
  saveDb(db);
};
