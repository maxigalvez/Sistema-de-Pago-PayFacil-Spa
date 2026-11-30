export type AppScreen = 'login' | 'registro' | 'kyc' | 'cobro' | 'comprobantes';

export interface MerchantProfile {
  titularName: string;
  rut: string;
  phone: string;
  email: string;
  businessName: string;
  branchLabel: string;
  taxpayerType: string;
  businessCategory: string;
  terminalId: string;
  merchantCode: string;
  bankName: string;
  accountType: string;
  accountNumber: string;
  receiptFooterNote: string;
  availableBalance: number;
}

export interface ReceiptItem {
  qty: number;
  name: string;
  description: string;
  total: number;
}

export type DispatchChannel = 'whatsapp' | 'email' | 'qr' | 'pdf' | 'pending';

export interface ReceiptRecord {
  id: string;
  folio: string;
  dteNumber: string;
  dateLabel: string;
  timeLabel: string;
  amount: number;
  fee: number;
  netAmount: number;
  authCode: string;
  txnId: string;
  paymentMethod: string;
  cardLabel: string;
  terminalLabel: string;
  destination: string;
  locationLabel: string;
  channel: DispatchChannel;
  statusLabel: string;
  securityHash: string;
  items: ReceiptItem[];
}
