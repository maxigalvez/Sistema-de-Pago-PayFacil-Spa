import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { calculateMerchantFee, formatCLP, getRelativeIsoDate } from '../data/initialData';
import { ReceiptRecord } from '../types';
import { BottomNavBar, OperationalFooter, OperationalHeader } from '../components/AppShell';
import { QrCodeMatrix } from '../components/QrCodeMatrix';

export const CobroQrScreen: React.FC = () => {
  const {
    merchant,
    navigate,
    updateMerchant,
    recordApprovedTransaction,
    showGlobalToast,
  } = useApp();

  const [rawAmount, setRawAmount] = useState<string>('14900');
  const [concept, setConcept] = useState<string>('Consumo en tienda');
  const [qrSessionId, setQrSessionId] = useState<string>(() => `QR-${Math.floor(100000 + Math.random() * 900000)}`);
  const [qrGenerated, setQrGenerated] = useState<boolean>(true);
  const [countdown, setCountdown] = useState<number>(300);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const numericAmount = parseInt(rawAmount, 10) || 0;
  const { fee, net } = calculateMerchantFee(numericAmount);

  useEffect(() => {
    if (!qrGenerated) return;
    const id = window.setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [qrGenerated, qrSessionId]);

  const handleGenerateQr = (e: React.FormEvent) => {
    e.preventDefault();
    if (numericAmount <= 0) {
      setLocalError('Ingresa un monto mayor a $0 CLP para generar el código QR.');
      return;
    }
    setLocalError(null);
    setQrSessionId(`QR-${Math.floor(100000 + Math.random() * 900000)}`);
    setCountdown(300);
    setQrGenerated(true);
  };

  const handleSimulateQrSuccess = () => {
    if (numericAmount <= 0) {
      setLocalError('Ingresa un monto válido antes de confirmar el pago.');
      return;
    }
    if (isSimulating) return;

    setLocalError(null);
    setIsSimulating(true);

    window.setTimeout(() => {
      const now = new Date();
      const hh = now.getHours().toString().padStart(2, '0');
      const mm = now.getMinutes().toString().padStart(2, '0');
      const authNum = Math.floor(100000 + Math.random() * 900000);
      const folioNum = Math.floor(3500 + Math.random() * 500);
      const wallets = ['MACH Wallet QR', 'Mercado Pago QR', 'BancoEstado QR', 'Tenpo Pay QR'];
      const pickedWallet = wallets[Math.floor(Math.random() * wallets.length)];
      const cleanConcept = concept.trim() || 'Venta Presencial QR';

      const newReceipt: ReceiptRecord = {
        id: `rec-${Date.now()}`,
        folio: `#00${folioNum}`,
        dteNumber: `DTE #00${folioNum}`,
        dateLabel: `Hoy - ${hh}:${mm} hrs`,
        timeLabel: `${hh}:${mm} hrs`,
        isoDate: getRelativeIsoDate(0),
        timestamp: Date.now(),
        amount: numericAmount,
        fee,
        netAmount: net,
        authCode: `AUT-${authNum}`,
        txnId: `TXN-2026-${authNum}`,
        paymentMethod: 'Código QR Presencial',
        methodType: 'QR',
        txStatus: 'Aprobada',
        cardLabel: pickedWallet,
        terminalLabel: `Terminal ${merchant.terminalId} (QR Dinámico)`,
        destination: 'Por definir al emitir',
        locationLabel: cleanConcept,
        channel: 'pending',
        statusLabel: 'Listo para despacho',
        securityHash: `${authNum.toString(16)}::7b19::3e40`,
        items: [
          {
            qty: 1,
            name: cleanConcept,
            description: `Cobro QR dinámico ${qrSessionId}`,
            total: numericAmount,
          },
        ],
      };

      setIsSimulating(false);
      showGlobalToast(`Pago QR por $${formatCLP(numericAmount)} CLP aprobado y abonado (+$${formatCLP(net)}).`);
      recordApprovedTransaction(newReceipt, true);
    }, 850);
  };

  const mins = String(Math.floor(countdown / 60)).padStart(2, '0');
  const secs = String(countdown % 60).padStart(2, '0');
  const qrPayload = `pf://qr/CL/${merchant.merchantCode}/${qrSessionId}?clp=${numericAmount}&desc=${encodeURIComponent(
    concept.trim() || 'venta'
  )}`;

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <OperationalHeader
        currentScreen="cobro-qr"
        merchant={merchant}
        onNavigate={navigate}
        onUpdateMerchant={updateMerchant}
      />

      <main className="w-full pt-24 md:pt-36 flex-1 max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex flex-col w-full pb-10">
          {/* Top Context Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1 text-[11px] font-semibold uppercase tracking-wider">
                <span className="text-primary">Terminal Operativo {merchant.terminalId}</span>
                <span className="text-outline-variant">·</span>
                <span className="text-on-surface-variant">QR Dinámico Interoperable</span>
              </div>
              <h1 className="font-display text-[24px] leading-[32px] font-semibold text-on-surface">
                Cobro por Código QR
              </h1>
            </div>

            <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-container-lowest text-primary shadow-sm text-[12px] font-semibold self-start md:self-auto whitespace-nowrap">
              <span className="material-symbols-outlined text-[18px]">qr_code_2</span>
              <span>Código QR Dinámico</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Panel: Amount, Concept & Fee Breakdown */}
            <form
              onSubmit={handleGenerateQr}
              className="lg:col-span-6 bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-4"
            >
              <div className="bg-surface-container-low rounded-xl p-5 flex flex-col items-center justify-center">
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="text-[12px] font-semibold text-on-surface-variant">Monto a Cobrar</span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-tertiary">
                    <span className="material-symbols-outlined text-[15px]">monetization_on</span>
                    CLP (Chile)
                  </span>
                </div>

                <div className="flex items-center justify-center py-2 text-primary font-display tracking-tight w-full">
                  <span className="text-[28px] mr-1.5 text-on-surface-variant font-bold select-none">$</span>
                  <input
                    id="inputMontoQr"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step={100}
                    value={rawAmount === '0' ? '' : rawAmount}
                    placeholder="0"
                    onChange={(e) => {
                      const clean = e.target.value.replace(/\D/g, '').slice(0, 8);
                      setRawAmount(clean || '0');
                      setLocalError(null);
                    }}
                    className="w-56 bg-transparent text-primary font-display text-center font-bold outline-none border-b-2 border-primary/30 focus:border-primary transition-colors tabular-nums text-[42px] leading-tight"
                  />
                </div>

                {/* Commission Breakdown */}
                <div className="w-full mt-3 bg-surface-container-lowest/90 rounded-lg px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-primary text-[18px]">info</span>
                    <span className="text-[11px] text-on-surface-variant">Comisión PayFácil (1.49% + IVA):</span>
                    <span className="text-[12px] font-bold text-on-surface tabular-nums">-${formatCLP(fee)}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-on-surface-variant">Abono Neto: </span>
                    <span className="text-[12px] font-bold text-primary tabular-nums">${formatCLP(net)}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 bg-surface-container-low rounded-lg px-3.5 py-2.5">
                <span className="material-symbols-outlined text-[18px] text-on-surface-variant">receipt</span>
                <input
                  type="text"
                  value={concept}
                  onChange={(e) => setConcept(e.target.value)}
                  placeholder="Concepto opcional (ej. Mesa 2, Pedido #14)"
                  className="w-full bg-transparent text-[13px] text-on-surface placeholder:text-outline focus:outline-none"
                />
              </div>

              {localError && (
                <div className="p-3 rounded-lg bg-error-container text-on-error-container text-[12px] font-medium flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">error</span>
                  <span>{localError}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-4 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-display text-[16px] font-semibold tracking-wide shadow-md active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[22px]">qr_code_2</span>
                <span>{qrGenerated ? 'Actualizar Código QR' : 'Generar Código QR'}</span>
              </button>

              <div className="p-4 rounded-xl bg-surface-container-low/70 flex items-start gap-3">
                <span className="material-symbols-outlined text-primary text-[20px] shrink-0 mt-0.5">
                  smartphone
                </span>
                <p className="text-[12px] text-on-surface-variant leading-relaxed">
                  Compatible con cámara del cliente, Apps bancarias chilenas, MACH, Tenpo y billeteras digitales
                  adheridas a la red de pagos.
                </p>
              </div>
            </form>

            {/* Right Panel: Dynamic QR Display & Payment Simulation */}
            <div className="lg:col-span-6 bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col items-center text-center">
              <div className="w-full flex items-center justify-between text-[12px] mb-4">
                <span className="font-semibold text-primary flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px]">qr_code_scanner</span>
                  <span>QR Activo · {qrSessionId}</span>
                </span>
                <span className="font-mono text-on-surface-variant tabular-nums">
                  Vigencia: {mins}:{secs}
                </span>
              </div>

              <div className="mb-4">
                <p className="text-[12px] text-on-surface-variant">{merchant.businessName}</p>
                <p className="font-display text-[30px] font-bold text-on-surface tabular-nums">
                  ${formatCLP(numericAmount)} CLP
                </p>
                <p className="text-[12px] text-on-surface-variant">{concept.trim() || 'Venta presencial en tienda'}</p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-surface-container-high shadow-inner mb-4">
                <QrCodeMatrix payload={qrPayload} size={220} />
              </div>

              <p className="text-[11px] font-mono text-on-surface-variant mb-5 break-all max-w-xs">
                val.payfacil.cl/qr/{qrSessionId}
              </p>

              <div className="w-full space-y-2.5">
                <button
                  type="button"
                  disabled={isSimulating || numericAmount <= 0}
                  onClick={handleSimulateQrSuccess}
                  className="w-full py-3.5 px-4 rounded-xl bg-secondary-container/70 hover:bg-secondary-container text-on-secondary-fixed font-display text-[14px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <span className="material-symbols-outlined text-[20px]">check_circle</span>
                  <span>
                    {isSimulating
                      ? 'Confirmando acreditación QR...'
                      : `Simular Pago Exitoso ($${formatCLP(numericAmount)})`}
                  </span>
                </button>
                <p className="text-[11px] text-on-surface-variant">
                  Al confirmarse el pago, se abonará a tu saldo y pasarás al comprobante digital.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <OperationalFooter />
      <BottomNavBar currentScreen="cobro-qr" onNavigate={navigate} />
    </div>
  );
};
