import { useState } from 'react';
import { AppScreen, MerchantProfile, ReceiptRecord } from './types';
import { DEFAULT_MERCHANT, INITIAL_RECEIPTS } from './data/initialData';
import { LoginScreen } from './screens/LoginScreen';
import { RegisterScreen } from './screens/RegisterScreen';
import { KycScreen } from './screens/KycScreen';
import { CobroNfcScreen } from './screens/CobroNfcScreen';
import { ReceiptsScreen } from './screens/ReceiptsScreen';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('login');
  const [merchant, setMerchant] = useState<MerchantProfile>(DEFAULT_MERCHANT);
  const [receipts, setReceipts] = useState<ReceiptRecord[]>(INITIAL_RECEIPTS);
  const [activeReceiptId, setActiveReceiptId] = useState<string>(INITIAL_RECEIPTS[0].id);
  const [counterMode, setCounterMode] = useState<boolean>(false);
  const [lastIdentifier, setLastIdentifier] = useState<string>('77.491.204-K');

  const handleNavigate = (next: AppScreen) => {
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateMerchant = (updates: Partial<MerchantProfile>) => {
    setMerchant((prev) => ({ ...prev, ...updates }));
  };

  const handleLogin = (identifier: string) => {
    setLastIdentifier(identifier);
  };

  const handleTransactionApproved = (newReceipt: ReceiptRecord, goToReceipts: boolean) => {
    setReceipts((prev) => [newReceipt, ...prev]);
    setActiveReceiptId(newReceipt.id);
    setMerchant((prev) => ({
      ...prev,
      availableBalance: prev.availableBalance + newReceipt.netAmount,
    }));
    if (goToReceipts) {
      handleNavigate('comprobantes');
    }
  };

  const handleUpdateReceiptDispatch = (
    id: string,
    channel: 'whatsapp' | 'email' | 'qr' | 'pdf',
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

  return (
    <>
      {screen === 'login' && (
        <LoginScreen
          defaultIdentifier={lastIdentifier}
          onNavigate={handleNavigate}
          onLogin={handleLogin}
        />
      )}

      {screen === 'registro' && (
        <RegisterScreen
          merchant={merchant}
          onRegisterComplete={handleUpdateMerchant}
          onNavigate={handleNavigate}
        />
      )}

      {screen === 'kyc' && (
        <KycScreen
          merchant={merchant}
          onUpdateMerchant={handleUpdateMerchant}
          onNavigate={handleNavigate}
        />
      )}

      {screen === 'cobro' && (
        <CobroNfcScreen
          merchant={merchant}
          counterMode={counterMode}
          onToggleCounterMode={() => setCounterMode((prev) => !prev)}
          onNavigate={handleNavigate}
          onUpdateMerchant={handleUpdateMerchant}
          onTransactionApproved={handleTransactionApproved}
        />
      )}

      {screen === 'comprobantes' && (
        <ReceiptsScreen
          merchant={merchant}
          receipts={receipts}
          activeReceiptId={activeReceiptId}
          counterMode={counterMode}
          onToggleCounterMode={() => setCounterMode((prev) => !prev)}
          onSelectReceipt={setActiveReceiptId}
          onUpdateReceiptDispatch={handleUpdateReceiptDispatch}
          onUpdateMerchant={handleUpdateMerchant}
          onNavigate={handleNavigate}
        />
      )}
    </>
  );
}
