import React, { Component } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { LoginScreen } from './screens/LoginScreen';
import { RegisterScreen } from './screens/RegisterScreen';
import { KycScreen } from './screens/KycScreen';
import { DashboardScreen } from './screens/DashboardScreen';
import { CobroNfcScreen } from './screens/CobroNfcScreen';
import { CobroQrScreen } from './screens/CobroQrScreen';
import { PaymentLinkScreen } from './screens/PaymentLinkScreen';
import { HistoryStatsScreen } from './screens/HistoryStatsScreen';
import { ReceiptsScreen } from './screens/ReceiptsScreen';
import { ProfileScreen } from './screens/ProfileScreen';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class AppErrorBoundary extends Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error?.message || 'Error inesperado al renderizar la aplicación.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-surface-container-lowest rounded-xl p-6 shadow-md text-center space-y-4">
            <h1 className="font-display text-[20px] font-bold text-on-surface">
              Ocurrió un problema al cargar PayFácil
            </h1>
            <p className="text-[13px] text-on-surface-variant">{this.state.errorMessage}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-lg bg-primary text-on-primary text-[13px] font-semibold cursor-pointer"
            >
              Recargar aplicación
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const AppRoutes: React.FC = () => {
  const {
    screen,
    merchant,
    receipts,
    activeReceiptId,
    lastIdentifier,
    globalToast,
    navigate,
    updateMerchant,
    login,
    selectReceipt,
    recordApprovedTransaction,
    updateReceiptDispatch,
    clearGlobalToast,
  } = useApp();

  return (
    <>
      {screen === 'login' && (
        <LoginScreen defaultIdentifier={lastIdentifier} onNavigate={navigate} onLogin={login} />
      )}

      {screen === 'registro' && (
        <RegisterScreen merchant={merchant} onRegisterComplete={updateMerchant} onNavigate={navigate} />
      )}

      {screen === 'kyc' && (
        <KycScreen merchant={merchant} onUpdateMerchant={updateMerchant} onNavigate={navigate} />
      )}

      {screen === 'dashboard' && <DashboardScreen />}

      {screen === 'cobro' && (
        <CobroNfcScreen
          merchant={merchant}
          onNavigate={navigate}
          onUpdateMerchant={updateMerchant}
          onTransactionApproved={recordApprovedTransaction}
        />
      )}

      {screen === 'cobro-qr' && <CobroQrScreen />}

      {screen === 'enlace-pago' && <PaymentLinkScreen />}

      {screen === 'historial' && <HistoryStatsScreen />}

      {screen === 'comprobantes' && (
        <ReceiptsScreen
          merchant={merchant}
          receipts={receipts}
          activeReceiptId={activeReceiptId}
          onSelectReceipt={selectReceipt}
          onUpdateReceiptDispatch={updateReceiptDispatch}
          onUpdateMerchant={updateMerchant}
          onNavigate={navigate}
        />
      )}

      {screen === 'perfil' && <ProfileScreen />}

      {globalToast && (
        <div
          role="status"
          onClick={clearGlobalToast}
          className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-inverse-surface text-inverse-on-surface rounded-xl shadow-xl cursor-pointer max-w-sm"
        >
          <span
            className={`material-symbols-outlined text-[20px] shrink-0 ${
              globalToast.isSuccess ? 'text-primary-fixed' : 'text-error'
            }`}
          >
            {globalToast.isSuccess ? 'check_circle' : 'error'}
          </span>
          <span className="text-[13px] font-semibold">{globalToast.message}</span>
        </div>
      )}
    </>
  );
};

export default function App() {
  return (
    <AppErrorBoundary>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
    </AppErrorBoundary>
  );
}
