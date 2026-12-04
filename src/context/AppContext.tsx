import React, { createContext, useContext, useState } from 'react';
import {
  AppScreen,
  DispatchChannel,
  MerchantProfile,
  PaymentLinkRecord,
  ReceiptRecord,
} from '../types';
import {
  calculateMerchantFee,
  DEFAULT_MERCHANT,
  getRelativeIsoDate,
  INITIAL_PAYMENT_LINKS,
  INITIAL_RECEIPTS,
} from '../data/initialData';

interface GlobalToast {
  message: string;
  isSuccess: boolean;
}

interface AppContextValue {
  screen: AppScreen;
  merchant: MerchantProfile;
  receipts: ReceiptRecord[];
  paymentLinks: PaymentLinkRecord[];
  activeReceiptId: string;
  lastIdentifier: string;
  globalToast: GlobalToast | null;
  navigate: (next: AppScreen) => void;
  updateMerchant: (updates: Partial<MerchantProfile>) => void;
  login: (identifier: string) => void;
  selectReceipt: (id: string) => void;
  recordApprovedTransaction: (newReceipt: ReceiptRecord, goToReceipts: boolean) => void;
  updateReceiptDispatch: (
    id: string,
    channel: Exclude<DispatchChannel, 'pending'>,
    destination: string,
    statusLabel: string
  ) => void;
  createPaymentLink: (amount: number, concept: string, customerHint: string) => PaymentLinkRecord;
  simulatePayLink: (linkId: string) => ReceiptRecord | null;
  showGlobalToast: (message: string, isSuccess?: boolean) => void;
  clearGlobalToast: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [screen, setScreen] = useState<AppScreen>('login');
  const [merchant, setMerchant] = useState<MerchantProfile>(DEFAULT_MERCHANT);
  const [receipts, setReceipts] = useState<ReceiptRecord[]>(INITIAL_RECEIPTS);
  const [paymentLinks, setPaymentLinks] = useState<PaymentLinkRecord[]>(INITIAL_PAYMENT_LINKS);
  const [activeReceiptId, setActiveReceiptId] = useState<string>(INITIAL_RECEIPTS[0].id);
  const [lastIdentifier, setLastIdentifier] = useState<string>('77.491.204-K');
  const [globalToast, setGlobalToast] = useState<GlobalToast | null>(null);

  const showGlobalToast = (message: string, isSuccess = true) => {
    setGlobalToast({ message, isSuccess });
    window.setTimeout(() => {
      setGlobalToast((prev) => (prev?.message === message ? null : prev));
    }, 3400);
  };

  const clearGlobalToast = () => setGlobalToast(null);

  const navigate = (next: AppScreen) => {
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateMerchant = (updates: Partial<MerchantProfile>) => {
    setMerchant((prev) => ({ ...prev, ...updates }));
  };

  const login = (identifier: string) => {
    setLastIdentifier(identifier);
  };

  const selectReceipt = (id: string) => {
    setActiveReceiptId(id);
  };

  const recordApprovedTransaction = (newReceipt: ReceiptRecord, goToReceipts: boolean) => {
    setReceipts((prev) => [newReceipt, ...prev]);
    setActiveReceiptId(newReceipt.id);
    setMerchant((prev) => ({
      ...prev,
      availableBalance: prev.availableBalance + newReceipt.netAmount,
    }));
    if (goToReceipts) {
      navigate('comprobantes');
    }
  };

  const updateReceiptDispatch = (
    id: string,
    channel: Exclude<DispatchChannel, 'pending'>,
    destination: string,
    statusLabel: string
  ) => {
    setReceipts((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              channel,
              destination,
              statusLabel,
            }
          : item
      )
    );
  };

  const createPaymentLink = (amount: number, concept: string, customerHint: string): PaymentLinkRecord => {
    const now = new Date();
    const hh = now.getHours().toString().padStart(2, '0');
    const mm = now.getMinutes().toString().padStart(2, '0');
    const codeSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
    const codeNum = Math.floor(10 + Math.random() * 90);
    const code = `PF-${codeNum}${codeSuffix}`;
    const { fee, net } = calculateMerchantFee(amount);

    const newLink: PaymentLinkRecord = {
      id: `lnk-${Date.now()}`,
      code,
      url: `https://pagar.payfacil.cl/l/${code}`,
      amount,
      fee,
      netAmount: net,
      concept: concept.trim() || 'Venta a distancia PayFácil',
      customerHint: customerHint.trim(),
      createdAtLabel: `Hoy - ${hh}:${mm} hrs`,
      isoDate: getRelativeIsoDate(0),
      timestamp: Date.now(),
      status: 'Pendiente',
    };

    setPaymentLinks((prev) => [newLink, ...prev]);
    return newLink;
  };

  const simulatePayLink = (linkId: string): ReceiptRecord | null => {
    const target = paymentLinks.find((l) => l.id === linkId);
    if (!target || target.status === 'Pagado') return null;

    const now = new Date();
    const hh = now.getHours().toString().padStart(2, '0');
    const mm = now.getMinutes().toString().padStart(2, '0');
    const authNum = Math.floor(100000 + Math.random() * 900000);
    const folioNum = Math.floor(3500 + Math.random() * 500);

    const newReceipt: ReceiptRecord = {
      id: `rec-${Date.now()}`,
      folio: `#00${folioNum}`,
      dteNumber: `DTE #00${folioNum}`,
      dateLabel: `Hoy - ${hh}:${mm} hrs`,
      timeLabel: `${hh}:${mm} hrs`,
      isoDate: getRelativeIsoDate(0),
      timestamp: Date.now(),
      amount: target.amount,
      fee: target.fee,
      netAmount: target.netAmount,
      authCode: `AUT-${authNum}`,
      txnId: `TXN-2026-${authNum}`,
      paymentMethod: 'Enlace de Pago Web',
      methodType: 'Enlace',
      txStatus: 'Aprobada',
      cardLabel: 'Webpay Plus •••• 6104',
      terminalLabel: `Enlace Remoto #${target.code}`,
      destination: target.customerHint || 'Pago remoto web',
      locationLabel: target.concept,
      channel: 'pending',
      statusLabel: 'Listo para despacho',
      securityHash: `${authNum.toString(16)}::c41e::82b0`,
      items: [
        {
          qty: 1,
          name: target.concept,
          description: `Enlace de pago ${target.code}`,
          total: target.amount,
        },
      ],
    };

    setPaymentLinks((prev) =>
      prev.map((item) =>
        item.id === linkId ? { ...item, status: 'Pagado', paidReceiptId: newReceipt.id } : item
      )
    );
    recordApprovedTransaction(newReceipt, false);
    return newReceipt;
  };

  return (
    <AppContext.Provider
      value={{
        screen,
        merchant,
        receipts,
        paymentLinks,
        activeReceiptId,
        lastIdentifier,
        globalToast,
        navigate,
        updateMerchant,
        login,
        selectReceipt,
        recordApprovedTransaction,
        updateReceiptDispatch,
        createPaymentLink,
        simulatePayLink,
        showGlobalToast,
        clearGlobalToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp debe usarse dentro de AppProvider');
  }
  return ctx;
}
