import React from 'react';
import { useApp } from '../context/AppContext';
import { formatCLP, getRelativeIsoDate } from '../data/initialData';
import { BottomNavBar, OperationalFooter, OperationalHeader } from '../components/AppShell';
import { PaymentMethodType } from '../types';

export const DashboardScreen: React.FC = () => {
  const {
    merchant,
    receipts,
    paymentLinks,
    navigate,
    updateMerchant,
    selectReceipt,
  } = useApp();

  const todayIso = getRelativeIsoDate(0);
  const todayReceipts = receipts.filter((r) => r.isoDate === todayIso && r.txStatus === 'Aprobada');
  const todayGross = todayReceipts.reduce((sum, r) => sum + r.amount, 0);
  const todayNet = todayReceipts.reduce((sum, r) => sum + r.netAmount, 0);
  const avgTicket = todayReceipts.length > 0 ? Math.round(todayGross / todayReceipts.length) : 0;

  const pendingLinks = paymentLinks.filter((l) => l.status === 'Pendiente');
  const recentReceipts = receipts.slice(0, 5);

  const methodIcon = (method: PaymentMethodType) => {
    if (method === 'QR') return 'qr_code_2';
    if (method === 'Enlace') return 'link';
    return 'contactless';
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <OperationalHeader
        currentScreen="dashboard"
        merchant={merchant}
        onNavigate={navigate}
        onUpdateMerchant={updateMerchant}
      />

      <main className="w-full pt-24 md:pt-36 flex-1 max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex flex-col w-full pb-10 gap-6">
          {/* Greeting & Operational Status */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-[12px] font-semibold text-primary mb-1">
                {merchant.businessName} · Terminal {merchant.terminalId}
              </p>
              <h1 className="font-display text-[26px] md:text-[32px] leading-[34px] md:leading-[40px] font-bold text-on-surface tracking-tight text-balance">
                Panel Principal de Ventas
              </h1>
            </div>
            <div className="flex items-center gap-2 text-[12px] text-on-surface-variant">
              <span className="material-symbols-outlined text-[18px] text-primary">account_balance</span>
              <span>
                {merchant.bankName} · {merchant.accountNumber}
              </span>
            </div>
          </div>

          {/* Focal Anchor: Available Balance Card + Today Summary */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-7 bg-primary text-on-primary rounded-2xl p-6 md:p-7 shadow-md flex flex-col justify-between relative overflow-hidden">
              <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-white/10 pointer-events-none" />
              <div className="relative z-10 flex items-start justify-between gap-4">
                <div>
                  <span className="text-[12px] font-medium text-primary-fixed">
                    Saldo Disponible para Liquidación
                  </span>
                  <div className="font-display text-[36px] md:text-[44px] leading-tight font-bold tracking-tight tabular-nums mt-1">
                    ${formatCLP(merchant.availableBalance)}{' '}
                    <span className="text-[16px] font-medium text-primary-fixed">CLP</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('cobro')}
                  className="px-4 py-2.5 rounded-xl bg-surface-container-lowest text-primary hover:bg-primary-fixed text-[13px] font-semibold flex items-center gap-1.5 shadow-sm transition-colors shrink-0 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">contactless</span>
                  <span>Cobrar ahora</span>
                </button>
              </div>

              <div className="relative z-10 mt-6 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-4 text-[12px]">
                <div className="flex items-center gap-2 text-primary-fixed">
                  <span className="material-symbols-outlined text-[17px]">schedule</span>
                  <span>Abono automático en 24 horas hábiles</span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('historial')}
                  className="text-on-primary font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>Ver estadísticas</span>
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </button>
              </div>
            </div>

            {/* Today KPI Summary Strip */}
            <div className="lg:col-span-5 bg-surface-container-lowest rounded-2xl p-6 shadow-sm flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-[16px] font-semibold text-on-surface">Resumen de Hoy</h2>
                <span className="text-[12px] font-medium text-on-surface-variant tabular-nums">
                  {todayReceipts.length} {todayReceipts.length === 1 ? 'venta' : 'ventas'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl bg-surface-container-low">
                  <p className="text-[11px] font-medium text-on-surface-variant">Ventas Brutas Hoy</p>
                  <p className="font-display text-[22px] font-bold text-on-surface tabular-nums mt-0.5">
                    ${formatCLP(todayGross)}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-container-low">
                  <p className="text-[11px] font-medium text-on-surface-variant">Abono Neto Hoy</p>
                  <p className="font-display text-[22px] font-bold text-primary tabular-nums mt-0.5">
                    ${formatCLP(todayNet)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-surface-container-low text-[12px]">
                <span className="text-on-surface-variant">Ticket promedio del día</span>
                <span className="font-semibold text-on-surface tabular-nums">${formatCLP(avgTicket)} CLP</span>
              </div>
            </div>
          </section>

          {/* Pending Payment Links Callout (if any) */}
          {pendingLinks.length > 0 && (
            <div className="bg-surface-container-low rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]">link</span>
                </div>
                <div>
                  <p className="text-[13px] font-semibold text-on-surface">
                    Tienes {pendingLinks.length}{' '}
                    {pendingLinks.length === 1 ? 'enlace de pago pendiente' : 'enlaces de pago pendientes'}
                  </p>
                  <p className="text-[12px] text-on-surface-variant">
                    Último enviado: {pendingLinks[0].concept} (${formatCLP(pendingLinks[0].amount)} CLP)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('enlace-pago')}
                className="px-4 py-2 rounded-lg bg-surface-container-lowest hover:bg-surface-container text-primary text-[12px] font-semibold shadow-xs transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
              >
                Gestionar enlaces
              </button>
            </div>
          )}

          {/* Quick Actions Grid: All Payment Methods + History */}
          <section className="space-y-3">
            <h2 className="font-display text-[18px] font-semibold text-on-surface">Accesos Rápidos</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <button
                type="button"
                onClick={() => navigate('cobro')}
                className="bg-surface-container-lowest hover:bg-surface-container-low rounded-xl p-5 shadow-sm text-left transition-all group cursor-pointer flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-secondary-container/60 text-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-[24px]">contactless</span>
                  </div>
                  <span className="material-symbols-outlined text-[18px] text-outline group-hover:text-primary group-hover:translate-x-0.5 transition-all">
                    arrow_forward
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-[16px] font-semibold text-on-surface">Cobro NFC Inmediato</h3>
                  <p className="text-[12px] text-on-surface-variant mt-1">
                    Aproxima tarjeta física o billetera móvil en mostrador.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigate('cobro-qr')}
                className="bg-surface-container-lowest hover:bg-surface-container-low rounded-xl p-5 shadow-sm text-left transition-all group cursor-pointer flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-primary-fixed/60 text-on-primary-fixed flex items-center justify-center">
                    <span className="material-symbols-outlined text-[24px]">qr_code_2</span>
                  </div>
                  <span className="material-symbols-outlined text-[18px] text-outline group-hover:text-primary group-hover:translate-x-0.5 transition-all">
                    arrow_forward
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-[16px] font-semibold text-on-surface">Cobro por Código QR</h3>
                  <p className="text-[12px] text-on-surface-variant mt-1">
                    Genera un QR dinámico en pantalla para pago presencial.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigate('enlace-pago')}
                className="bg-surface-container-lowest hover:bg-surface-container-low rounded-xl p-5 shadow-sm text-left transition-all group cursor-pointer flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-tertiary-fixed/70 text-on-tertiary-fixed flex items-center justify-center">
                    <span className="material-symbols-outlined text-[24px]">link</span>
                  </div>
                  <span className="material-symbols-outlined text-[18px] text-outline group-hover:text-primary group-hover:translate-x-0.5 transition-all">
                    arrow_forward
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-[16px] font-semibold text-on-surface">Enlace de Pago</h3>
                  <p className="text-[12px] text-on-surface-variant mt-1">
                    Crea un link único para cobrar a distancia por WhatsApp o correo.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigate('historial')}
                className="bg-surface-container-lowest hover:bg-surface-container-low rounded-xl p-5 shadow-sm text-left transition-all group cursor-pointer flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-surface-container text-on-surface flex items-center justify-center">
                    <span className="material-symbols-outlined text-[24px]">bar_chart</span>
                  </div>
                  <span className="material-symbols-outlined text-[18px] text-outline group-hover:text-primary group-hover:translate-x-0.5 transition-all">
                    arrow_forward
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-[16px] font-semibold text-on-surface">Historial y Estadísticas</h3>
                  <p className="text-[12px] text-on-surface-variant mt-1">
                    Filtra ventas por fecha, monto o método y revisa tus métricas.
                  </p>
                </div>
              </button>
            </div>
          </section>

          {/* Latest Income / Recent Transactions */}
          <section className="bg-surface-container-lowest rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-display text-[18px] font-semibold text-on-surface">Últimos Ingresos</h2>
                <p className="text-[12px] text-on-surface-variant">
                  Toca cualquier operación para ver o enviar su boleta electrónica
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('historial')}
                className="text-[12px] font-semibold text-primary hover:underline flex items-center gap-1 whitespace-nowrap cursor-pointer"
              >
                <span>Ver todo el historial</span>
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
              </button>
            </div>

            <div className="divide-y divide-surface-container-low">
              {recentReceipts.map((tx) => (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => {
                    selectReceipt(tx.id);
                    navigate('comprobantes');
                  }}
                  className="w-full py-3.5 px-2 -mx-2 rounded-lg hover:bg-surface-container-low/60 transition-colors flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-surface-container-low text-primary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[20px]">{methodIcon(tx.methodType)}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-on-surface truncate">
                        {tx.items[0]?.name || tx.locationLabel}
                      </p>
                      <p className="text-[11px] text-on-surface-variant truncate tabular-nums">
                        {tx.paymentMethod} · {tx.dateLabel} · {tx.folio}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="font-display text-[15px] font-bold text-primary tabular-nums">
                      +${formatCLP(tx.netAmount)}
                    </p>
                    <p className="text-[11px] text-on-surface-variant tabular-nums">
                      Bruto ${formatCLP(tx.amount)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      </main>

      <OperationalFooter />
      <BottomNavBar currentScreen="dashboard" onNavigate={navigate} />
    </div>
  );
};
