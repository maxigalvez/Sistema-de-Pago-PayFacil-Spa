import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { calculateMerchantFee, formatChileanPhone, formatCLP } from '../data/initialData';
import { BottomNavBar, OperationalFooter, OperationalHeader } from '../components/AppShell';

export const PaymentLinkScreen: React.FC = () => {
  const {
    merchant,
    paymentLinks,
    navigate,
    updateMerchant,
    createPaymentLink,
    simulatePayLink,
    selectReceipt,
    showGlobalToast,
  } = useApp();

  const [rawAmount, setRawAmount] = useState<string>('29900');
  const [concept, setConcept] = useState<string>('Box Degustación Pastelería');
  const [customerHint, setCustomerHint] = useState<string>('');
  const [selectedLinkId, setSelectedLinkId] = useState<string>(paymentLinks[0]?.id || '');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [shareChannel, setShareChannel] = useState<'whatsapp' | 'email' | null>(null);
  const [shareTarget, setShareTarget] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);

  const numericAmount = parseInt(rawAmount, 10) || 0;
  const { fee, net } = calculateMerchantFee(numericAmount);

  const activeLink = paymentLinks.find((l) => l.id === selectedLinkId) || paymentLinks[0];

  const handleCreateLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (numericAmount <= 0) {
      setFormError('Ingresa un monto mayor a $0 CLP para generar el enlace de pago.');
      return;
    }
    setFormError(null);
    const created = createPaymentLink(numericAmount, concept, customerHint);
    setSelectedLinkId(created.id);
    setShareChannel(null);
    showGlobalToast(`Enlace ${created.code} generado por $${formatCLP(created.amount)} CLP.`);
  };

  const handleCopyUrl = async (id: string, url: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
      }
    } catch {
      // Clipboard API fallback handled visually
    }
    setCopiedId(id);
    showGlobalToast('Enlace de pago copiado al portapapeles.');
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 2400);
  };

  const handleSendShare = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLink || !shareChannel || !shareTarget.trim()) return;
    if (shareChannel === 'whatsapp') {
      const digits = shareTarget.replace(/\D/g, '');
      if (digits.length < 8) {
        showGlobalToast('Ingresa los 8 dígitos del número móvil (+56 9).', false);
        return;
      }
      showGlobalToast(`Enlace ${activeLink.code} compartido por WhatsApp al +56 9 ${formatChileanPhone(digits)}.`);
    } else {
      showGlobalToast(`Enlace ${activeLink.code} enviado por correo a ${shareTarget.trim()}.`);
    }
    setShareChannel(null);
    setShareTarget('');
  };

  const handleSimulateClientPayment = () => {
    if (!activeLink || activeLink.status === 'Pagado') return;
    const createdReceipt = simulatePayLink(activeLink.id);
    if (createdReceipt) {
      showGlobalToast(
        `Enlace ${activeLink.code} pagado. +$${formatCLP(createdReceipt.netAmount)} CLP abonados al saldo.`
      );
    }
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <OperationalHeader
        currentScreen="enlace-pago"
        merchant={merchant}
        onNavigate={navigate}
        onUpdateMerchant={updateMerchant}
      />

      <main className="w-full pt-24 md:pt-36 flex-1 max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex flex-col w-full pb-10">
          {/* Top Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1 text-[11px] font-semibold uppercase tracking-wider">
                <span className="text-primary">Ventas a Distancia</span>
                <span className="text-outline-variant">·</span>
                <span className="text-on-surface-variant">Checkout Web Seguro</span>
              </div>
              <h1 className="font-display text-[24px] leading-[32px] font-semibold text-on-surface">
                Enlace de Pago Remoto
              </h1>
            </div>

            <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-container-lowest text-primary shadow-sm text-[12px] font-semibold self-start md:self-auto whitespace-nowrap">
              <span className="material-symbols-outlined text-[18px]">link</span>
              <span>Link de Pago Único</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT: Link Generator Form */}
            <form
              onSubmit={handleCreateLink}
              className="lg:col-span-5 bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-4"
            >
              <h2 className="font-display text-[18px] font-semibold text-on-surface">Crear Nuevo Enlace</h2>

              <div className="bg-surface-container-low rounded-xl p-4 flex flex-col items-center justify-center">
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="text-[12px] font-semibold text-on-surface-variant">Monto del Cobro</span>
                  <span className="text-[11px] font-semibold text-tertiary">CLP (Chile)</span>
                </div>

                <div className="flex items-center justify-center py-2 text-primary font-display w-full">
                  <span className="text-[26px] mr-1.5 text-on-surface-variant font-bold select-none">$</span>
                  <input
                    id="inputMontoEnlace"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step={100}
                    value={rawAmount === '0' ? '' : rawAmount}
                    placeholder="0"
                    onChange={(e) => {
                      const clean = e.target.value.replace(/\D/g, '').slice(0, 8);
                      setRawAmount(clean || '0');
                      setFormError(null);
                    }}
                    className="w-48 bg-transparent text-primary font-display text-[38px] leading-tight text-center font-bold outline-none border-b-2 border-primary/30 focus:border-primary transition-colors tabular-nums"
                  />
                </div>

                <div className="w-full mt-3 bg-surface-container-lowest/90 rounded-lg px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="text-on-surface-variant">
                    Comisión (1.49% + IVA):{' '}
                    <strong className="text-on-surface tabular-nums">-${formatCLP(fee)}</strong>
                  </span>
                  <span className="text-on-surface-variant">
                    Abono Neto: <strong className="text-primary tabular-nums">${formatCLP(net)}</strong>
                  </span>
                </div>
              </div>

              <div>
                <label htmlFor="link-concept" className="block text-[12px] font-semibold text-on-surface mb-1.5">
                  Concepto o Descripción de Venta
                </label>
                <input
                  id="link-concept"
                  type="text"
                  required
                  value={concept}
                  onChange={(e) => setConcept(e.target.value)}
                  placeholder="Ej. Pedido delivery, Reserva servicio, Abono..."
                  className="w-full h-11 px-3.5 rounded-lg bg-surface-container-low text-on-surface text-[13px] placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label htmlFor="link-customer" className="block text-[12px] font-semibold text-on-surface mb-1.5">
                  Referencia del Cliente (Opcional)
                </label>
                <input
                  id="link-customer"
                  type="text"
                  value={customerHint}
                  onChange={(e) => setCustomerHint(e.target.value)}
                  placeholder="Ej. María Soto o Pedido Instagram #204"
                  className="w-full h-11 px-3.5 rounded-lg bg-surface-container-low text-on-surface text-[13px] placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {formError && (
                <div className="p-3 rounded-lg bg-error-container text-on-error-container text-[12px] font-medium flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">error</span>
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 px-5 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-display text-[15px] font-semibold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">add_link</span>
                <span>Generar Enlace de Pago</span>
              </button>
            </form>

            {/* RIGHT: Active Link Details + Recent Links List */}
            <div className="lg:col-span-7 flex flex-col gap-5">
              {activeLink && (
                <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-mono text-on-surface-variant">
                        Enlace {activeLink.code} · {activeLink.createdAtLabel}
                      </p>
                      <h2 className="font-display text-[20px] font-semibold text-on-surface mt-0.5">
                        {activeLink.concept}
                      </h2>
                      {activeLink.customerHint && (
                        <p className="text-[12px] text-on-surface-variant mt-0.5">
                          Cliente: {activeLink.customerHint}
                        </p>
                      )}
                    </div>

                    <div className="text-right">
                      <p className="font-display text-[26px] font-bold text-on-surface tabular-nums">
                        ${formatCLP(activeLink.amount)} CLP
                      </p>
                      <span
                        className={`inline-flex items-center gap-1 text-[12px] font-semibold ${
                          activeLink.status === 'Pagado' ? 'text-primary' : 'text-amber-700'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          {activeLink.status === 'Pagado' ? 'check_circle' : 'schedule'}
                        </span>
                        <span>{activeLink.status === 'Pagado' ? 'Pagado' : 'Pendiente de pago'}</span>
                      </span>
                    </div>
                  </div>

                  {/* Unique URL Box + Copy Button */}
                  <div className="p-3.5 rounded-xl bg-surface-container-low flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="block text-[10px] uppercase tracking-wider font-semibold text-on-surface-variant mb-0.5">
                        URL Única de Pago
                      </span>
                      <p className="font-mono text-[13px] font-semibold text-on-surface truncate">
                        {activeLink.url}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(activeLink.id, activeLink.url)}
                      className={`px-4 py-2.5 rounded-lg text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-colors shrink-0 cursor-pointer ${
                        copiedId === activeLink.id
                          ? 'bg-secondary-container text-on-secondary-fixed'
                          : 'bg-primary text-on-primary hover:bg-primary-container'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[17px]">
                        {copiedId === activeLink.id ? 'check' : 'content_copy'}
                      </span>
                      <span>{copiedId === activeLink.id ? 'Enlace copiado' : 'Copiar enlace'}</span>
                    </button>
                  </div>

                  {/* Share Actions */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setShareChannel((prev) => (prev === 'whatsapp' ? null : 'whatsapp'));
                        setShareTarget('');
                      }}
                      className="py-3 px-4 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface text-[13px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px] text-primary">chat</span>
                      <span>Compartir por WhatsApp</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShareChannel((prev) => (prev === 'email' ? null : 'email'));
                        setShareTarget('');
                      }}
                      className="py-3 px-4 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface text-[13px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px] text-tertiary">mail</span>
                      <span>Compartir por Correo</span>
                    </button>
                  </div>

                  {/* Inline Share Input */}
                  {shareChannel && (
                    <form
                      onSubmit={handleSendShare}
                      className="p-4 rounded-xl bg-surface-container-low flex flex-col sm:flex-row gap-2.5"
                    >
                      <input
                        type={shareChannel === 'whatsapp' ? 'tel' : 'email'}
                        required
                        value={shareTarget}
                        onChange={(e) =>
                          setShareTarget(
                            shareChannel === 'whatsapp' ? formatChileanPhone(e.target.value) : e.target.value
                          )
                        }
                        placeholder={
                          shareChannel === 'whatsapp'
                            ? 'Celular cliente (8 dígitos, ej. 8742 9012)'
                            : 'cliente@correo.cl'
                        }
                        className="flex-1 h-11 px-3.5 rounded-lg bg-surface-container-lowest text-[13px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                      <button
                        type="submit"
                        className="h-11 px-5 rounded-lg bg-primary text-on-primary text-[13px] font-semibold hover:bg-primary-container transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Enviar Enlace
                      </button>
                    </form>
                  )}

                  {/* Simulate Customer Payment or View Receipt */}
                  <div className="pt-2 border-t border-surface-container-low flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    {activeLink.status === 'Pendiente' ? (
                      <>
                        <p className="text-[12px] text-on-surface-variant">
                          Abono estimado al pagarse:{' '}
                          <strong className="text-primary tabular-nums">${formatCLP(activeLink.netAmount)} CLP</strong>
                        </p>
                        <button
                          type="button"
                          onClick={handleSimulateClientPayment}
                          className="py-2.5 px-4 rounded-xl bg-secondary-container/75 hover:bg-secondary-container text-on-secondary-fixed text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span className="material-symbols-outlined text-[18px]">check_circle</span>
                          <span>Simular Pago del Cliente</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <p className="text-[12px] text-primary font-semibold">
                          Pago acreditado en tu saldo disponible (+${formatCLP(activeLink.netAmount)} CLP)
                        </p>
                        {activeLink.paidReceiptId && (
                          <button
                            type="button"
                            onClick={() => {
                              selectReceipt(activeLink.paidReceiptId!);
                              navigate('comprobantes');
                            }}
                            className="py-2.5 px-4 rounded-xl bg-primary text-on-primary hover:bg-primary-container text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <span className="material-symbols-outlined text-[18px]">receipt_long</span>
                            <span>Ver Comprobante Digital</span>
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Generated Links History */}
              <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display text-[17px] font-semibold text-on-surface">
                    Enlaces Generados Recientemente
                  </h3>
                  <span className="text-[12px] text-on-surface-variant tabular-nums">
                    {paymentLinks.length} enlaces
                  </span>
                </div>

                <div className="divide-y divide-surface-container-low">
                  {paymentLinks.map((lnk) => {
                    const isSelected = activeLink?.id === lnk.id;
                    return (
                      <button
                        key={lnk.id}
                        type="button"
                        onClick={() => {
                          setSelectedLinkId(lnk.id);
                          setShareChannel(null);
                        }}
                        className={`w-full py-3.5 px-3 rounded-lg text-left transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                          isSelected ? 'bg-primary-fixed/20' : 'hover:bg-surface-container-low/60'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[12px] font-semibold text-primary">{lnk.code}</span>
                            <span className="text-[11px] text-on-surface-variant">{lnk.createdAtLabel}</span>
                          </div>
                          <p className="text-[13px] font-semibold text-on-surface truncate mt-0.5">{lnk.concept}</p>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="font-display text-[14px] font-bold text-on-surface tabular-nums">
                            ${formatCLP(lnk.amount)}
                          </p>
                          <p
                            className={`text-[11px] font-semibold ${
                              lnk.status === 'Pagado' ? 'text-primary' : 'text-amber-700'
                            }`}
                          >
                            {lnk.status}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <OperationalFooter />
      <BottomNavBar currentScreen="enlace-pago" onNavigate={navigate} />
    </div>
  );
};
