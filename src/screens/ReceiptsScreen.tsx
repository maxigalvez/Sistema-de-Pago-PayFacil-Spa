import React, { useEffect, useState } from 'react';
import { AppScreen, MerchantProfile, ReceiptRecord } from '../types';
import { ASSET_PATHS, formatChileanPhone, formatCLP } from '../data/initialData';
import { OperationalFooter, OperationalHeader } from '../components/AppShell';

interface ReceiptsScreenProps {
  merchant: MerchantProfile;
  receipts: ReceiptRecord[];
  activeReceiptId: string;
  counterMode: boolean;
  onToggleCounterMode: () => void;
  onSelectReceipt: (id: string) => void;
  onUpdateReceiptDispatch: (
    id: string,
    channel: 'whatsapp' | 'email' | 'qr' | 'pdf',
    destination: string,
    statusLabel: string
  ) => void;
  onUpdateMerchant: (updates: Partial<MerchantProfile>) => void;
  onNavigate: (screen: AppScreen) => void;
}

export const ReceiptsScreen: React.FC<ReceiptsScreenProps> = ({
  merchant,
  receipts,
  activeReceiptId,
  counterMode,
  onToggleCounterMode,
  onSelectReceipt,
  onUpdateReceiptDispatch,
  onUpdateMerchant,
  onNavigate,
}) => {
  const activeReceipt = receipts.find((r) => r.id === activeReceiptId) || receipts[0];

  const [phoneInput, setPhoneInput] = useState('8742 9012');
  const [emailInput, setEmailInput] = useState('carlos.mendoza@empresa.cl');
  const [searchQuery, setSearchQuery] = useState('');
  const [showQrModal, setShowQrModal] = useState(false);
  const [qrCountdown, setQrCountdown] = useState(299);
  const [showZoomModal, setShowZoomModal] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [footerDraft, setFooterDraft] = useState(merchant.receiptFooterNote);
  const [toast, setToast] = useState<{ message: string; isSuccess: boolean } | null>(null);

  const showToast = (message: string, isSuccess = true) => {
    setToast({ message, isSuccess });
    window.setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    if (!showQrModal) return;
    setQrCountdown(299);
    const id = window.setInterval(() => {
      setQrCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [showQrModal]);

  const subtotalNeto = Math.round(activeReceipt.amount / 1.19);
  const ivaAmount = activeReceipt.amount - subtotalNeto;

  const filteredReceipts = receipts.filter((r) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      r.folio.toLowerCase().includes(q) ||
      r.destination.toLowerCase().includes(q) ||
      r.statusLabel.toLowerCase().includes(q) ||
      r.locationLabel.toLowerCase().includes(q)
    );
  });

  const handleSendWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phoneInput.replace(/\D/g, '');
    if (digits.length < 8) {
      showToast('Ingresa los 8 dígitos del teléfono celular (+56 9).', false);
      return;
    }
    const formatted = `+56 9 ${digits.slice(0, 4)} ${digits.slice(4, 8)}`;
    onUpdateReceiptDispatch(activeReceipt.id, 'whatsapp', formatted, 'Enviado por WhatsApp');
    showToast(`Comprobante ${activeReceipt.folio} enviado por WhatsApp al ${formatted}`);
  };

  const handleSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;
    onUpdateReceiptDispatch(activeReceipt.id, 'email', emailInput.trim(), 'Entregado por Correo');
    showToast(`Boleta electrónica ${activeReceipt.dteNumber} despachada a ${emailInput.trim()}`);
  };

  const handleDownloadPdf = () => {
    const receiptText = [
      `PAYFÁCIL SOFTPOS - COMPROBANTE ELECTRÓNICO SII`,
      `================================================`,
      `Comercio: ${merchant.businessName}`,
      `${merchant.branchLabel}`,
      `Folio: ${activeReceipt.folio} (${activeReceipt.dteNumber})`,
      `Fecha y Hora: ${activeReceipt.dateLabel}`,
      `Método: ${activeReceipt.paymentMethod} - ${activeReceipt.cardLabel}`,
      `Autorización: ${activeReceipt.authCode}`,
      `Terminal: ${activeReceipt.terminalLabel}`,
      `------------------------------------------------`,
      ...activeReceipt.items.map(
        (item) => `${item.qty}x ${item.name} — $${formatCLP(item.total)} CLP`
      ),
      `------------------------------------------------`,
      `Subtotal Neto: $${formatCLP(subtotalNeto)} CLP`,
      `IVA (19%): $${formatCLP(ivaAmount)} CLP`,
      `TOTAL PAGADO: $${formatCLP(activeReceipt.amount)} CLP`,
      `Timbre Electrónico SII: ${activeReceipt.securityHash}`,
      `${merchant.receiptFooterNote}`,
    ].join('\n');

    const blob = new Blob([receiptText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Comprobante-PayFacil-${activeReceipt.folio.replace('#', '')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast(`Descargando comprobante ${activeReceipt.dteNumber}...`);
  };

  const handleOpenQr = () => {
    onUpdateReceiptDispatch(activeReceipt.id, 'qr', 'Escaneado QR Directo', 'Leído en Pantalla');
    setShowQrModal(true);
  };

  const qrMin = Math.floor(qrCountdown / 60)
    .toString()
    .padStart(2, '0');
  const qrSec = (qrCountdown % 60).toString().padStart(2, '0');

  const ReceiptCardContent = (
    <div className="relative bg-surface-container-lowest rounded-xl shadow-md overflow-hidden transition-all duration-300">
      {/* Perforated top notch */}
      <div className="h-3 w-full bg-surface-container-low flex justify-between items-center px-3">
        {Array.from({ length: 9 }).map((_, idx) => (
          <div key={idx} className="w-2.5 h-2.5 rounded-full bg-surface -mt-2" />
        ))}
      </div>

      <div className="p-6 flex flex-col">
        {/* Merchant Identity */}
        <div className="flex items-start justify-between pb-4 gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-surface-container-low flex items-center justify-center text-primary shadow-sm overflow-hidden shrink-0">
              <img
                src={ASSET_PATHS.bistroLogo}
                alt={`Logotipo ${merchant.businessName}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h3 className="font-display text-[18px] font-semibold text-on-surface leading-tight">
                {merchant.businessName}
              </h3>
              <p className="text-[12px] text-on-surface-variant">{merchant.branchLabel}</p>
            </div>
          </div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-on-secondary-fixed-variant shrink-0">
            Copia Cliente
          </span>
        </div>

        {/* Total Amount Presentation */}
        <div className="my-3 py-4 px-4 rounded-xl bg-surface-container-low/70 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] uppercase tracking-wider text-on-surface-variant mb-1">Monto Total Pagado</span>
          <div className="flex items-baseline gap-1 text-primary">
            <span className="font-display text-[20px] font-semibold">$</span>
            <span className="font-display text-[44px] leading-[52px] font-bold tracking-tight tabular-nums">
              {formatCLP(activeReceipt.amount)}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] text-secondary font-semibold mt-1">
            <span className="material-symbols-outlined text-[14px]">check_circle</span>
            Operación Exitosa en Línea
          </span>
        </div>

        {/* Transaction Specs */}
        <div className="space-y-2 py-2.5 text-on-surface-variant text-[12px]">
          <div className="flex justify-between items-center">
            <span>Fecha &amp; Hora:</span>
            <span className="font-semibold text-on-surface tabular-nums">{activeReceipt.dateLabel}</span>
          </div>
          <div className="flex justify-between items-center">
            <span>Método de Pago:</span>
            <span className="font-semibold text-on-surface flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px] text-primary">contactless</span>
              <span>
                {activeReceipt.paymentMethod} - {activeReceipt.cardLabel}
              </span>
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span>Código Autorización:</span>
            <span className="font-mono font-semibold text-on-surface tabular-nums">{activeReceipt.authCode}</span>
          </div>
          <div className="flex justify-between items-center">
            <span>Terminal &amp; Operador:</span>
            <span className="text-on-surface">{activeReceipt.terminalLabel}</span>
          </div>
        </div>

        {/* Dashed divider */}
        <div className="my-3 flex items-center gap-2">
          <div className="flex-1 border-b border-dashed border-outline-variant" />
          <span className="text-[10px] font-semibold text-outline uppercase tracking-widest">Detalle</span>
          <div className="flex-1 border-b border-dashed border-outline-variant" />
        </div>

        {/* Products / Services Breakdown */}
        <div className="space-y-2.5">
          {activeReceipt.items.map((item, idx) => (
            <div key={idx} className="flex justify-between items-start text-on-surface gap-2">
              <div className="flex gap-2">
                <span className="text-[12px] text-primary font-bold tabular-nums">{item.qty}x</span>
                <div>
                  <p className="text-[13px] font-semibold">{item.name}</p>
                  <p className="text-[11px] text-on-surface-variant">{item.description}</p>
                </div>
              </div>
              <span className="text-[13px] font-semibold tabular-nums shrink-0">${formatCLP(item.total)}</span>
            </div>
          ))}
        </div>

        {/* Tax Subtotal Calculation */}
        <div className="mt-4 bg-surface-container-low/50 rounded-lg p-3 space-y-1 text-[12px]">
          <div className="flex justify-between text-on-surface-variant">
            <span>Subtotal Neto</span>
            <span className="tabular-nums">${formatCLP(subtotalNeto)}</span>
          </div>
          <div className="flex justify-between text-on-surface-variant">
            <span>IVA (19%)</span>
            <span className="tabular-nums">${formatCLP(ivaAmount)}</span>
          </div>
          <div className="flex justify-between text-on-surface font-semibold pt-1">
            <span>Total Pagado</span>
            <span className="text-primary font-bold tabular-nums">${formatCLP(activeReceipt.amount)}</span>
          </div>
        </div>

        <p className="mt-3 text-[11px] text-on-surface-variant text-center italic">{merchant.receiptFooterNote}</p>

        {/* Security Hash Footer */}
        <div className="mt-4 pt-2 border-t border-surface-container-low flex items-center justify-between text-on-surface-variant">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[16px] text-primary">security</span>
            <span className="text-[11px] font-mono">TIMBRE ELECTRÓNICO SII</span>
          </div>
          <span className="text-[11px] font-mono text-outline">{activeReceipt.securityHash}</span>
        </div>
      </div>

      {/* Perforated bottom serration */}
      <div className="h-3 w-full bg-surface-container-low flex justify-between items-center px-3">
        {Array.from({ length: 9 }).map((_, idx) => (
          <div key={idx} className="w-2.5 h-2.5 rounded-full bg-surface -mb-2" />
        ))}
      </div>
    </div>
  );

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <OperationalHeader
        currentScreen="comprobantes"
        merchant={merchant}
        counterMode={counterMode}
        onToggleCounterMode={onToggleCounterMode}
        onNavigate={onNavigate}
        onUpdateMerchant={onUpdateMerchant}
      />

      <main className="w-full pt-36 flex-1 max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex flex-col w-full pb-10">
          {/* Operational Flow Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1 text-[11px] font-semibold uppercase tracking-wider">
                <span className="text-primary">Transacción Aprobada</span>
                <span className="text-outline-variant">·</span>
                <span className="text-on-surface-variant font-mono tabular-nums">
                  Auth #{activeReceipt.authCode}-CL
                </span>
              </div>
              <h1 className="font-display text-[32px] leading-[40px] font-bold text-on-surface tracking-tight">
                Emisión de Comprobante Digital
              </h1>
              <p className="text-[14px] text-on-surface-variant mt-0.5">
                Entrega inmediata al cliente mediante canales directos o lectura directa en pantalla.
              </p>
            </div>

            <div className="flex items-center gap-3 self-start md:self-auto no-print">
              <div className="flex items-center gap-1.5 text-on-secondary-fixed-variant text-[12px] font-semibold">
                <span className="material-symbols-outlined text-[18px] text-primary">verified</span>
                <span>Válido SII ({activeReceipt.dteNumber})</span>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container-high text-on-surface text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]">print</span>
                <span>Imprimir Térmica</span>
              </button>
            </div>
          </div>

          {/* Main Grid Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT PANEL: Digital Receipt Preview (5 cols) */}
            <div className="lg:col-span-5 flex flex-col gap-3">
              {ReceiptCardContent}

              <div className="flex items-center justify-between px-2 text-on-surface-variant no-print">
                <button
                  type="button"
                  onClick={() => setShowZoomModal(true)}
                  className="text-[12px] flex items-center gap-1 hover:text-primary transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">touch_app</span>
                  <span>Toca para ampliar vista</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFooterDraft(merchant.receiptFooterNote);
                    setShowCustomizeModal(true);
                  }}
                  className="text-[12px] text-primary font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">settings</span>
                  <span>Configurar logo o pie</span>
                </button>
              </div>
            </div>

            {/* RIGHT PANEL: Dispatch Actions & Recent History (7 cols) */}
            <div className="lg:col-span-7 flex flex-col gap-6 no-print">
              {/* DISPATCH MODULE */}
              <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-between pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-primary-container text-on-primary-container flex items-center justify-center">
                      <span className="material-symbols-outlined text-[20px]">send_to_mobile</span>
                    </div>
                    <div>
                      <h2 className="font-display text-[20px] font-semibold text-on-surface">Enviar al Cliente</h2>
                      <p className="text-[12px] text-on-surface-variant">
                        Selecciona el canal preferido del comprador para {activeReceipt.folio}
                      </p>
                    </div>
                  </div>
                  <span className="hidden sm:inline-block text-[11px] font-semibold text-primary">
                    Despacho Inmediato
                  </span>
                </div>

                <div className="space-y-4">
                  {/* CHANNEL 1: WhatsApp */}
                  <div className="p-4 rounded-xl bg-surface-container-low/60 flex flex-col gap-2.5 hover:bg-surface-container-low transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-sm">
                          <span className="material-symbols-outlined text-[15px]">chat</span>
                        </span>
                        <span className="text-[14px] text-on-surface font-semibold">Compartir por WhatsApp</span>
                      </div>
                      <span className="text-[11px] text-primary font-semibold">Tasa de apertura 98%</span>
                    </div>

                    <form id="formWhatsapp" onSubmit={handleSendWhatsApp} className="flex flex-col sm:flex-row gap-2.5">
                      <div className="relative flex-1">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-on-surface-variant text-[12px] font-semibold">
                          +56 9
                        </div>
                        <input
                          id="inputPhone"
                          type="tel"
                          required
                          value={phoneInput}
                          onChange={(e) => setPhoneInput(formatChileanPhone(e.target.value))}
                          placeholder="8765 4321"
                          className="w-full h-12 pl-16 pr-4 rounded-lg bg-surface-container-lowest text-on-surface placeholder:text-outline-variant text-[14px] font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
                        />
                      </div>
                      <button
                        type="submit"
                        className="h-12 px-5 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-transform active:scale-[0.98] shadow-sm whitespace-nowrap cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[18px]">send</span>
                        <span>Enviar por WhatsApp</span>
                      </button>
                    </form>
                    <p className="text-[11px] text-on-surface-variant flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px] text-primary">bolt</span>
                      <span>Se enviará el resumen con enlace web seguro al PDF oficial.</span>
                    </p>
                  </div>

                  {/* CHANNEL 2: Email */}
                  <div className="p-4 rounded-xl bg-surface-container-low/60 flex flex-col gap-2.5 hover:bg-surface-container-low transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-tertiary-container text-on-tertiary-container flex items-center justify-center">
                          <span className="material-symbols-outlined text-[15px]">mail</span>
                        </div>
                        <span className="text-[14px] text-on-surface font-semibold">
                          Enviar por Correo Electrónico
                        </span>
                      </div>
                      <span className="text-[11px] text-on-surface-variant">Con DTE XML adjunto</span>
                    </div>

                    <form id="formEmail" onSubmit={handleSendEmail} className="flex flex-col sm:flex-row gap-2.5">
                      <div className="relative flex-1">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-on-surface-variant">
                          <span className="material-symbols-outlined text-[20px]">alternate_email</span>
                        </div>
                        <input
                          id="inputEmail"
                          type="email"
                          required
                          value={emailInput}
                          onChange={(e) => setEmailInput(e.target.value)}
                          placeholder="cliente@ejemplo.cl"
                          className="w-full h-12 pl-10 pr-4 rounded-lg bg-surface-container-lowest text-on-surface placeholder:text-outline-variant text-[14px] focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
                        />
                      </div>
                      <button
                        type="submit"
                        className="h-12 px-5 rounded-lg bg-surface-container-highest hover:bg-surface-container text-on-surface text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[18px]">forward_to_inbox</span>
                        <span>Enviar Correo</span>
                      </button>
                    </form>
                  </div>

                  {/* SECONDARY CHANNELS ROW */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <button
                      type="button"
                      onClick={handleDownloadPdf}
                      className="h-14 px-4 rounded-xl bg-surface-container-low hover:bg-surface-container transition-all flex items-center justify-between text-left group cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-surface-container-lowest flex items-center justify-center text-primary group-hover:scale-105 transition-transform shadow-sm">
                          <span className="material-symbols-outlined text-[22px]">download</span>
                        </div>
                        <div>
                          <p className="text-[13px] text-on-surface font-semibold">Descargar Comprobante</p>
                          <p className="text-[11px] text-on-surface-variant">Copia local oficial</p>
                        </div>
                      </div>
                      <span className="material-symbols-outlined text-outline-variant group-hover:text-primary transition-colors text-[20px]">
                        arrow_downward
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleOpenQr}
                      className="h-14 px-4 rounded-xl bg-surface-container-low hover:bg-surface-container transition-all flex items-center justify-between text-left group cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-surface-container-lowest flex items-center justify-center text-primary group-hover:scale-105 transition-transform shadow-sm">
                          <span className="material-symbols-outlined text-[22px]">qr_code_scanner</span>
                        </div>
                        <div>
                          <p className="text-[13px] text-on-surface font-semibold">Código QR en Pantalla</p>
                          <p className="text-[11px] text-on-surface-variant">Escaneo directo con cámara</p>
                        </div>
                      </div>
                      <span className="material-symbols-outlined text-outline-variant group-hover:text-primary transition-colors text-[20px]">
                        open_in_new
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* RECENT DISPATCH STREAM / HISTORY TABLE */}
              <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-[20px]">history</span>
                    <h3 className="font-display text-[20px] font-semibold text-on-surface">
                      Historial Reciente de Emisión
                    </h3>
                  </div>
                  <div className="relative">
                    <span className="material-symbols-outlined text-[18px] text-outline absolute left-3 top-1/2 -translate-y-1/2">
                      search
                    </span>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar folio o destino..."
                      className="h-9 pl-9 pr-3 rounded-lg bg-surface-container-low text-[12px] text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="text-on-surface-variant text-[11px] font-semibold border-b border-surface-container-high">
                        <th className="pb-2">FOLIO / HORA</th>
                        <th className="pb-2">CLIENTE / DESTINO</th>
                        <th className="pb-2 text-right">TOTAL</th>
                        <th className="pb-2 text-right">ESTADO DE ENVÍO</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-container-low text-[12px]">
                      {filteredReceipts.map((item) => {
                        const isSelected = item.id === activeReceipt.id;
                        return (
                          <tr
                            key={item.id}
                            onClick={() => onSelectReceipt(item.id)}
                            className={`transition-colors cursor-pointer ${
                              isSelected ? 'bg-primary-fixed/20' : 'hover:bg-surface-container-low/50'
                            }`}
                          >
                            <td className="py-3 pr-2">
                              <div className="font-mono font-semibold text-on-surface tabular-nums">{item.folio}</div>
                              <div className="text-on-surface-variant text-[11px] tabular-nums">{item.timeLabel}</div>
                            </td>
                            <td className="py-3 pr-2">
                              <div className="text-on-surface font-medium truncate max-w-[160px]">
                                {item.destination}
                              </div>
                              <div className="text-on-surface-variant text-[11px]">{item.locationLabel}</div>
                            </td>
                            <td className="py-3 pr-2 text-right font-semibold text-on-surface tabular-nums">
                              ${formatCLP(item.amount)}
                            </td>
                            <td className="py-3 text-right">
                              <span
                                className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                                  item.channel === 'whatsapp'
                                    ? 'text-primary'
                                    : item.channel === 'email'
                                      ? 'text-tertiary'
                                      : 'text-on-surface-variant'
                                }`}
                              >
                                <span className="material-symbols-outlined text-[14px]">
                                  {item.channel === 'whatsapp'
                                    ? 'check_circle'
                                    : item.channel === 'email'
                                      ? 'mark_email_read'
                                      : item.channel === 'qr'
                                        ? 'qr_code_2'
                                        : 'schedule'}
                                </span>
                                <span>{item.statusLabel}</span>
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                      {filteredReceipts.length === 0 && (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-on-surface-variant text-[13px]">
                            No se encontraron comprobantes para "{searchQuery}".
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 pt-3 border-t border-surface-container-low flex flex-col sm:flex-row items-center justify-between text-on-surface-variant gap-2 text-[12px]">
                  <span className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[15px] text-primary">cloud_done</span>
                    <span>Sincronización SII al día · Toca una fila para previsualizar</span>
                  </span>
                  <span className="font-medium tabular-nums">{receipts.length} comprobantes en sesión</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <OperationalFooter />

      {/* QR CODE MODAL OVERLAY */}
      {showQrModal && (
        <div
          id="qrModal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/50 backdrop-blur-sm p-4"
          onClick={() => setShowQrModal(false)}
        >
          <div
            id="qrModalCard"
            className="relative w-full max-w-sm bg-surface-container-lowest rounded-xl p-6 shadow-2xl flex flex-col items-center text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              aria-label="Cerrar ventana"
              onClick={() => setShowQrModal(false)}
              type="button"
              className="absolute top-4 right-4 p-1.5 rounded-full text-on-surface-variant hover:bg-surface-container-high transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>

            <div className="w-12 h-12 rounded-full bg-secondary-container/50 text-primary flex items-center justify-center mb-2">
              <span className="material-symbols-outlined text-[28px]">qr_code_2</span>
            </div>
            <h3 className="font-display text-[20px] font-semibold text-on-surface">Escanea el Comprobante</h3>
            <p className="text-[12px] text-on-surface-variant mt-1 mb-4">
              Pide al cliente enfocar con la cámara de su smartphone para ver y guardar la boleta electrónica.
            </p>

            <div className="p-4 bg-white rounded-xl shadow-inner border border-surface-container-high flex flex-col items-center justify-center relative">
              <svg className="w-48 h-48 text-on-surface" fill="currentColor" viewBox="0 0 100 100" aria-hidden="true">
                <rect fill="#131b2e" height="26" rx="3" width="26" x="5" y="5" />
                <rect fill="white" height="18" rx="2" width="18" x="9" y="9" />
                <rect fill="#131b2e" height="10" rx="1" width="10" x="13" y="13" />
                <rect fill="#131b2e" height="26" rx="3" width="26" x="69" y="5" />
                <rect fill="white" height="18" rx="2" width="18" x="73" y="9" />
                <rect fill="#131b2e" height="10" rx="1" width="10" x="77" y="13" />
                <rect fill="#131b2e" height="26" rx="3" width="26" x="5" y="69" />
                <rect fill="white" height="18" rx="2" width="18" x="9" y="73" />
                <rect fill="#131b2e" height="10" rx="1" width="10" x="13" y="77" />
                <rect fill="#131b2e" height="5" rx="1" width="5" x="36" y="8" />
                <rect fill="#131b2e" height="5" rx="1" width="8" x="46" y="8" />
                <rect fill="#131b2e" height="5" rx="1" width="5" x="58" y="8" />
                <rect fill="#006948" height="6" rx="1" width="6" x="36" y="18" />
                <rect fill="#131b2e" height="6" rx="1" width="12" x="48" y="18" />
                <rect fill="#131b2e" height="6" rx="1" width="6" x="8" y="36" />
                <rect fill="#131b2e" height="5" rx="1" width="12" x="18" y="36" />
                <rect fill="#006948" height="8" rx="1" width="8" x="8" y="48" />
                <rect fill="#131b2e" height="12" rx="1" width="6" x="20" y="48" />
                <rect fill="#131b2e" height="6" rx="1" width="8" x="72" y="36" />
                <rect fill="#131b2e" height="6" rx="1" width="6" x="84" y="36" />
                <rect fill="#131b2e" height="6" rx="1" width="14" x="70" y="46" />
                <rect fill="#006948" height="14" rx="1" width="6" x="88" y="46" />
                <rect fill="#006948" height="32" rx="4" width="32" x="34" y="34" />
                <rect fill="white" height="24" rx="3" width="24" x="38" y="38" />
                <text fill="#006948" fontSize="11" fontWeight="bold" textAnchor="middle" x="50" y="54">
                  PF
                </text>
                <rect fill="#131b2e" height="8" rx="1" width="8" x="36" y="70" />
                <rect fill="#131b2e" height="6" rx="1" width="6" x="48" y="70" />
                <rect fill="#131b2e" height="6" rx="1" width="10" x="58" y="72" />
                <rect fill="#006948" height="6" rx="1" width="18" x="40" y="82" />
                <rect fill="#131b2e" height="8" rx="1" width="12" x="62" y="82" />
                <rect fill="#131b2e" height="6" rx="1" width="14" x="78" y="70" />
                <rect fill="#131b2e" height="10" rx="1" width="10" x="82" y="80" />
              </svg>
              <span className="text-[11px] text-on-surface font-mono mt-2 tracking-wider">
                val.payfacil.cl/r/{activeReceipt.authCode.replace('AUT-', '')}
              </span>
            </div>

            <div className="mt-4 flex flex-col gap-2 w-full">
              <div className="flex items-center justify-between text-on-surface-variant text-[12px] px-1">
                <span>Expira en:</span>
                <span id="countdownTimer" className="font-mono font-semibold text-primary tabular-nums">
                  {qrMin}:{qrSec} min
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowQrModal(false)}
                className="w-full h-11 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface text-[13px] font-semibold transition-colors cursor-pointer"
              >
                Finalizar Atención
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Zoom Preview Modal */}
      {showZoomModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/65 backdrop-blur-sm p-4 overflow-y-auto"
          onClick={() => setShowZoomModal(false)}
        >
          <div className="max-w-md w-full my-8 relative" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setShowZoomModal(false)}
              className="mb-3 ml-auto flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-container-lowest text-on-surface text-[12px] font-semibold shadow-md cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
              <span>Cerrar vista ampliada</span>
            </button>
            {ReceiptCardContent}
          </div>
        </div>
      )}

      {/* Customize Footer Modal */}
      {showCustomizeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/60 backdrop-blur-sm p-4"
          onClick={() => setShowCustomizeModal(false)}
        >
          <div
            className="bg-surface-container-lowest rounded-xl max-w-md w-full p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-[20px] font-semibold text-on-surface mb-2">
              Personalizar Comprobante
            </h3>
            <p className="text-[13px] text-on-surface-variant mb-4">
              Edita la leyenda personalizada que aparece al pie de las boletas digitales emitidas.
            </p>
            <textarea
              rows={3}
              value={footerDraft}
              onChange={(e) => setFooterDraft(e.target.value)}
              className="w-full p-3 rounded-lg bg-surface-container-low text-on-surface text-[13px] focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCustomizeModal(false)}
                className="px-4 py-2 rounded-lg bg-surface-container-low text-on-surface text-[13px] font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateMerchant({ receiptFooterNote: footerDraft.trim() || merchant.receiptFooterNote });
                  setShowCustomizeModal(false);
                  showToast('Ajustes de personalización: Logotipo y leyenda guardados.');
                }}
                className="px-5 py-2 rounded-lg bg-primary text-on-primary text-[13px] font-semibold hover:bg-primary-container cursor-pointer"
              >
                Guardar Leyenda
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          id="toastNotification"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-inverse-surface text-inverse-on-surface rounded-xl shadow-xl"
        >
          <span
            className={`material-symbols-outlined text-[20px] ${
              toast.isSuccess ? 'text-primary-fixed' : 'text-error'
            }`}
          >
            {toast.isSuccess ? 'check_circle' : 'error'}
          </span>
          <span className="text-[13px] font-semibold">{toast.message}</span>
        </div>
      )}
    </div>
  );
};
