import React, { useRef, useState } from 'react';
import { AppScreen, MerchantProfile, ReceiptRecord } from '../types';
import { calculateMerchantFee, formatCLP } from '../data/initialData';
import { OperationalFooter, OperationalHeader } from '../components/AppShell';

interface CobroNfcScreenProps {
  merchant: MerchantProfile;
  counterMode: boolean;
  onToggleCounterMode: () => void;
  onNavigate: (screen: AppScreen) => void;
  onUpdateMerchant: (updates: Partial<MerchantProfile>) => void;
  onTransactionApproved: (receipt: ReceiptRecord, goToReceipts: boolean) => void;
}

type NfcStatus = 'idle' | 'ready' | 'reading';

export const CobroNfcScreen: React.FC<CobroNfcScreenProps> = ({
  merchant,
  counterMode,
  onToggleCounterMode,
  onNavigate,
  onUpdateMerchant,
  onTransactionApproved,
}) => {
  const [rawAmount, setRawAmount] = useState<string>('18500');
  const [concept, setConcept] = useState<string>('Consumo en tienda');
  const [nfcStatus, setNfcStatus] = useState<NfcStatus>('ready');
  const [approvedTx, setApprovedTx] = useState<ReceiptRecord | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const nfcCardRef = useRef<HTMLDivElement | null>(null);

  const numericAmount = parseInt(rawAmount, 10) || 0;
  const { fee, net } = calculateMerchantFee(numericAmount);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2800);
  };

  const buildApprovedReceipt = (): ReceiptRecord => {
    const now = new Date();
    const hh = now.getHours().toString().padStart(2, '0');
    const mm = now.getMinutes().toString().padStart(2, '0');
    const authNum = Math.floor(100000 + Math.random() * 900000);
    const folioNum = Math.floor(3493 + Math.random() * 600);
    const cards = [
      'Visa Débito •••• 8219',
      'Mastercard Crédito •••• 4410',
      'Apple Pay Visa •••• 3014',
      'Redcompra Débito •••• 9102',
    ];
    const pickedCard = cards[Math.floor(Math.random() * cards.length)];

    return {
      id: `rec-${Date.now()}`,
      folio: `#00${folioNum}`,
      dteNumber: `DTE #00${folioNum}`,
      dateLabel: `Hoy - ${hh}:${mm} hrs`,
      timeLabel: `${hh}:${mm} hrs`,
      amount: numericAmount,
      fee,
      netAmount: net,
      authCode: `AUT-${authNum}`,
      txnId: `TXN-2026-${authNum}`,
      paymentMethod: 'NFC Contactless',
      cardLabel: pickedCard,
      terminalLabel: `Terminal ${merchant.terminalId} (SoftPOS)`,
      destination: 'Por definir al emitir',
      locationLabel: concept.trim() || 'Venta Presencial',
      channel: 'pending',
      statusLabel: 'Listo para despacho',
      securityHash: `${authNum.toString(16)}::9a2c::4f10`,
      items: [
        {
          qty: 1,
          name: concept.trim() || 'Venta Presencial SoftPOS',
          description: `Cobro inmediato · Terminal ${merchant.terminalId}`,
          total: numericAmount,
        },
      ],
    };
  };

  const triggerNfcCharge = () => {
    if (numericAmount <= 0) {
      showToast('Ingresa un monto superior a $0 para cobrar.');
      return;
    }

    setNfcStatus('ready');
    if (window.innerWidth < 1024 && nfcCardRef.current) {
      nfcCardRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const simulateNfcTap = () => {
    if (numericAmount <= 0) {
      showToast('Primero ingresa un monto válido.');
      return;
    }
    if (nfcStatus === 'reading') return;

    setNfcStatus('reading');
    window.setTimeout(() => {
      const tx = buildApprovedReceipt();
      setApprovedTx(tx);
      setNfcStatus('ready');
    }, 1250);
  };

  const handleEmitReceipt = () => {
    if (!approvedTx) return;
    onTransactionApproved(approvedTx, true);
    setApprovedTx(null);
    setRawAmount('0');
  };

  const handleNewPayment = () => {
    if (approvedTx) {
      onTransactionApproved(approvedTx, false);
    }
    setApprovedTx(null);
    setRawAmount('0');
    setNfcStatus('ready');
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <OperationalHeader
        currentScreen="cobro"
        merchant={merchant}
        counterMode={counterMode}
        onToggleCounterMode={onToggleCounterMode}
        onNavigate={onNavigate}
        onUpdateMerchant={onUpdateMerchant}
      />

      <main className="w-full pt-36 flex-1 max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex flex-col w-full pb-10">
          {/* Top Operational Context Banner */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1 text-[11px] font-semibold uppercase tracking-wider">
                <span className="text-primary">Terminal Operativo {merchant.terminalId}</span>
                <span className="text-outline-variant">·</span>
                <span className="text-on-surface-variant">Lector SoftPOS NFC Activo</span>
              </div>
              <h1 className="font-display text-[24px] leading-[32px] font-semibold text-on-surface">
                Cobro Presencial Inmediato
              </h1>
            </div>

            {/* Active Method Indicator */}
            <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-container-lowest text-primary shadow-sm text-[12px] font-semibold self-start md:self-auto whitespace-nowrap">
              <span className="material-symbols-outlined text-[18px]">contactless</span>
              <span>NFC Contactless</span>
            </div>
          </div>

          {/* Primary Workspace: Split Layout POS */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT PANEL: Amount Input, Presets, Numpad & Fee Breakdown */}
            <div className="lg:col-span-7 bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-4">
              {/* Amount Display Zone */}
              <div className="bg-surface-container-low rounded-xl p-5 flex flex-col items-center justify-center relative overflow-hidden">
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="text-[12px] font-semibold text-on-surface-variant">Monto a Cobrar</span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-tertiary">
                    <span className="material-symbols-outlined text-[15px]">monetization_on</span>
                    CLP (Chile)
                  </span>
                </div>

                {/* Big Amount Input */}
                <div className="flex items-center justify-center py-2 text-primary font-display tracking-tight relative w-full">
                  <span className="text-[28px] mr-1.5 text-on-surface-variant font-bold select-none">$</span>
                  <input
                    id="inputMonto"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step={100}
                    value={rawAmount === '0' ? '' : rawAmount}
                    placeholder="0"
                    onChange={(e) => {
                      const clean = e.target.value.replace(/\D/g, '').slice(0, 8);
                      setRawAmount(clean || '0');
                    }}
                    className={`w-56 bg-transparent text-primary font-display text-center font-bold outline-none border-b-2 border-primary/30 focus:border-primary transition-colors tabular-nums ${
                      counterMode ? 'text-[52px] leading-tight' : 'text-[42px] leading-tight'
                    }`}
                  />
                </div>

                {/* Transparent Merchant Fee Breakdown */}
                <div className="w-full mt-3 bg-surface-container-lowest/90 rounded-lg px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-primary text-[18px]">info</span>
                    <span className="text-[11px] text-on-surface-variant">Comisión PayFácil (1.49% + IVA):</span>
                    <span id="fee-amount" className="text-[12px] font-bold text-on-surface tabular-nums">
                      -${formatCLP(fee)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-on-surface-variant">Abono Neto: </span>
                    <span id="net-amount" className="text-[12px] font-bold text-primary tabular-nums">
                      ${formatCLP(net)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Optional Sale Concept Input */}
              <div className="flex items-center gap-2 bg-surface-container-low rounded-lg px-3.5 py-2">
                <span className="material-symbols-outlined text-[18px] text-on-surface-variant">receipt</span>
                <input
                  type="text"
                  value={concept}
                  onChange={(e) => setConcept(e.target.value)}
                  placeholder="Descripción breve (ej. Mesa 4, Café + Pastel)"
                  className="w-full bg-transparent text-[13px] text-on-surface placeholder:text-outline focus:outline-none"
                />
              </div>

              {/* Primary Action CTA: Iniciar Cobro NFC */}
              <button
                id="btn-start-charge"
                type="button"
                onClick={triggerNfcCharge}
                className="w-full py-4 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-display text-[18px] font-semibold tracking-wide shadow-md active:scale-[0.98] transition-all flex items-center justify-center gap-2.5 group cursor-pointer"
              >
                <span className="material-symbols-outlined text-[24px]">contactless</span>
                <span>Iniciar Cobro NFC</span>
                <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
              </button>
            </div>

            {/* RIGHT PANEL: NFC Reader Live Sensor & Operational Guide */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div
                ref={nfcCardRef}
                id="nfc-target-card"
                className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col items-center justify-between text-center min-h-[480px] relative overflow-hidden transition-all duration-300"
              >
                {/* Live NFC Sensor Status Bar */}
                <div className="w-full flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      id="nfc-dot"
                      className={`w-2.5 h-2.5 rounded-full ${
                        nfcStatus === 'reading' ? 'bg-primary animate-ping' : 'bg-secondary-fixed-dim'
                      }`}
                    />
                    <span
                      id="nfc-status-label"
                      className={`text-[11px] font-semibold uppercase tracking-wider ${
                        nfcStatus === 'reading' ? 'text-tertiary animate-pulse' : 'text-primary'
                      }`}
                    >
                      {nfcStatus === 'reading' ? 'Leyendo Chip Contactless...' : 'Listo para aproximar tarjeta'}
                    </span>
                  </div>
                  <span className="material-symbols-outlined text-on-surface-variant text-[20px]">sensors</span>
                </div>

                {/* Concentric Waves Target Zone */}
                <div className="relative my-6 flex items-center justify-center w-60 h-60">
                  <div
                    id="wave-3"
                    className={`absolute inset-0 rounded-full bg-secondary-container/25 pointer-events-none ${
                      nfcStatus === 'reading' ? 'animate-ping opacity-75' : 'opacity-40'
                    }`}
                  />
                  <div
                    id="wave-2"
                    className={`absolute w-44 h-44 rounded-full bg-primary-fixed/30 pointer-events-none ${
                      nfcStatus === 'reading' ? 'animate-pulse' : ''
                    }`}
                  />
                  <button
                    type="button"
                    onClick={simulateNfcTap}
                    aria-label="Simular aproximación de tarjeta NFC"
                    className="relative w-36 h-36 rounded-full bg-surface-container-lowest shadow-md flex items-center justify-center z-10 hover:scale-[1.03] active:scale-[0.97] transition-transform cursor-pointer"
                  >
                    <div className="w-28 h-28 rounded-full bg-secondary-container/40 flex flex-col items-center justify-center">
                      <span
                        className="material-symbols-outlined text-primary text-[50px] material-symbols-filled"
                      >
                        contactless
                      </span>
                      <span className="text-[11px] font-bold text-on-secondary-fixed-variant mt-1">ZONA NFC</span>
                    </div>
                  </button>
                </div>

                {/* Guidance Message & Tap Simulation Button */}
                <div className="max-w-xs z-10 space-y-3">
                  <div>
                    <h2 id="sensor-prompt-title" className="font-display text-[20px] font-bold text-on-surface mb-1">
                      {nfcStatus === 'reading' ? 'Procesando Pago Seguro...' : 'Aproxime Tarjeta o Smartwatch'}
                    </h2>
                    <p id="sensor-prompt-desc" className="text-[12px] text-on-surface-variant leading-relaxed">
                      Acerque la tarjeta física o celular a la parte superior trasera de este dispositivo hasta escuchar
                      el pitido.
                    </p>
                  </div>

                  <button
                    id="btn-simulate-tap"
                    type="button"
                    disabled={nfcStatus === 'reading'}
                    onClick={simulateNfcTap}
                    className="w-full py-2.5 px-4 rounded-lg bg-secondary-container/50 hover:bg-secondary-container text-on-secondary-fixed-variant text-[12px] font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <span className="material-symbols-outlined text-[18px]">tap_and_play</span>
                    <span>
                      {nfcStatus === 'reading'
                        ? 'Validando criptograma EMV...'
                        : `Simular Tap NFC ($${formatCLP(numericAmount)})`}
                    </span>
                  </button>
                </div>
              </div>

              {/* Supported Networks Info */}
              <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-primary shrink-0">
                    <span className="material-symbols-outlined text-[22px]">credit_card</span>
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-on-surface">Redes Aceptadas</p>
                    <p className="text-[12px] text-on-surface-variant">
                      Visa, Mastercard, Redcompra, Apple Pay &amp; Google Wallet
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-on-secondary-fixed-variant whitespace-nowrap shrink-0">
                  100% Cifrado
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <OperationalFooter />

      {/* APPROVAL MODAL (#modal-success) */}
      {approvedTx && (
        <div
          id="modal-success"
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div className="bg-surface-container-lowest rounded-xl max-w-md w-full p-6 shadow-2xl relative">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-secondary-container flex items-center justify-center text-primary mb-3 shadow-sm">
                <span className="material-symbols-outlined text-[36px] material-symbols-filled">check_circle</span>
              </div>
              <span className="text-[11px] uppercase tracking-wider text-primary font-bold">
                Transacción Aprobada
              </span>
              <h3
                id="receipt-amount"
                className="font-display text-[32px] leading-[40px] text-on-surface font-bold mt-1 tabular-nums"
              >
                ${formatCLP(approvedTx.amount)} CLP
              </h3>
              <p className="text-[12px] text-on-surface-variant">Procesada exitosamente vía NFC Contactless</p>
            </div>

            <div className="bg-surface-container-low rounded-xl p-4 my-5 space-y-2.5 text-[12px]">
              <div className="flex justify-between items-center">
                <span className="text-on-surface-variant">Código de Autorización:</span>
                <span id="receipt-auth" className="font-mono font-bold text-on-surface tracking-wider tabular-nums">
                  {approvedTx.authCode}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-on-surface-variant">Nº de Operación:</span>
                <span id="receipt-tx" className="font-mono font-bold text-on-surface tabular-nums">
                  {approvedTx.txnId}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-on-surface-variant">Tarjeta:</span>
                <span className="font-medium text-on-surface flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">credit_card</span>
                  <span>{approvedTx.cardLabel}</span>
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-on-surface-variant">Fecha y Hora:</span>
                <span id="receipt-date" className="font-medium text-on-surface tabular-nums">
                  {approvedTx.dateLabel}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 bg-surface-container-lowest/70 rounded px-2.5 py-1.5">
                <span className="text-on-surface-variant">Comisión deducida:</span>
                <span id="receipt-fee" className="text-tertiary font-semibold tabular-nums">
                  -${formatCLP(approvedTx.fee)} CLP
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                id="btn-emit-receipt"
                type="button"
                onClick={handleEmitReceipt}
                className="w-full py-3.5 px-4 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-[14px] font-semibold flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">receipt_long</span>
                <span>Emitir Comprobante Digital (WhatsApp / Email)</span>
              </button>
              <button
                id="btn-new-payment"
                type="button"
                onClick={handleNewPayment}
                className="w-full py-3 px-4 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface text-[13px] font-semibold transition-all cursor-pointer"
              >
                Nuevo Cobro
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-inverse-surface text-inverse-on-surface px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5">
          <span className="material-symbols-outlined text-secondary-fixed text-[20px]">info</span>
          <span className="text-[13px] font-medium">{toastMsg}</span>
        </div>
      )}
    </div>
  );
};
