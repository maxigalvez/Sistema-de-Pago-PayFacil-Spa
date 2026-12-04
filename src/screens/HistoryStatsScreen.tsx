import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCLP, getRelativeIsoDate } from '../data/initialData';
import { PaymentMethodType, TransactionStatus } from '../types';
import { BottomNavBar, OperationalFooter, OperationalHeader } from '../components/AppShell';

type QuickDatePreset = 'all' | 'today' | '7d' | 'month';
type ActiveTab = 'list' | 'stats';

interface UnifiedTxRow {
  id: string;
  folioOrCode: string;
  isoDate: string;
  dateLabel: string;
  timeLabel: string;
  timestamp: number;
  concept: string;
  methodType: PaymentMethodType;
  paymentMethodLabel: string;
  amount: number;
  fee: number;
  netAmount: number;
  status: TransactionStatus;
  receiptId?: string;
  linkId?: string;
}

export const HistoryStatsScreen: React.FC = () => {
  const {
    merchant,
    receipts,
    paymentLinks,
    navigate,
    updateMerchant,
    selectReceipt,
    showGlobalToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<ActiveTab>('list');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [datePreset, setDatePreset] = useState<QuickDatePreset>('all');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [minAmount, setMinAmount] = useState<string>('');
  const [maxAmount, setMaxAmount] = useState<string>('');
  const [methodFilter, setMethodFilter] = useState<'all' | PaymentMethodType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Aprobada' | 'Pendiente'>('all');
  const [hoveredDayIso, setHoveredDayIso] = useState<string | null>(null);

  const unifiedRows: UnifiedTxRow[] = useMemo(() => {
    const receiptRows: UnifiedTxRow[] = receipts.map((r) => ({
      id: r.id,
      folioOrCode: r.folio,
      isoDate: r.isoDate,
      dateLabel: r.dateLabel,
      timeLabel: r.timeLabel,
      timestamp: r.timestamp,
      concept: r.items[0]?.name || r.locationLabel,
      methodType: r.methodType,
      paymentMethodLabel: `${r.paymentMethod} · ${r.cardLabel}`,
      amount: r.amount,
      fee: r.fee,
      netAmount: r.netAmount,
      status: r.txStatus,
      receiptId: r.id,
    }));

    const pendingLinkRows: UnifiedTxRow[] = paymentLinks
      .filter((l) => l.status === 'Pendiente')
      .map((l) => ({
        id: l.id,
        folioOrCode: l.code,
        isoDate: l.isoDate,
        dateLabel: l.createdAtLabel,
        timeLabel: l.createdAtLabel.split(' - ')[1] || '',
        timestamp: l.timestamp,
        concept: l.concept,
        methodType: 'Enlace',
        paymentMethodLabel: 'Enlace de Pago Web',
        amount: l.amount,
        fee: l.fee,
        netAmount: l.netAmount,
        status: 'Pendiente',
        linkId: l.id,
      }));

    return [...receiptRows, ...pendingLinkRows].sort((a, b) => b.timestamp - a.timestamp);
  }, [receipts, paymentLinks]);

  const filteredRows = useMemo(() => {
    const todayIso = getRelativeIsoDate(0);
    const sevenDaysIso = getRelativeIsoDate(6);
    const currentMonthPrefix = todayIso.slice(0, 7);

    const minVal = minAmount.trim() !== '' ? parseInt(minAmount, 10) : null;
    const maxVal = maxAmount.trim() !== '' ? parseInt(maxAmount, 10) : null;
    const q = searchQuery.trim().toLowerCase();

    return unifiedRows.filter((row) => {
      if (q) {
        const matchesText =
          row.folioOrCode.toLowerCase().includes(q) ||
          row.concept.toLowerCase().includes(q) ||
          row.paymentMethodLabel.toLowerCase().includes(q);
        if (!matchesText) return false;
      }

      if (methodFilter !== 'all' && row.methodType !== methodFilter) return false;
      if (statusFilter !== 'all' && row.status !== statusFilter) return false;

      if (datePreset === 'today' && row.isoDate !== todayIso) return false;
      if (datePreset === '7d' && row.isoDate < sevenDaysIso) return false;
      if (datePreset === 'month' && !row.isoDate.startsWith(currentMonthPrefix)) return false;

      if (dateFrom && row.isoDate < dateFrom) return false;
      if (dateTo && row.isoDate > dateTo) return false;

      if (minVal !== null && !Number.isNaN(minVal) && row.amount < minVal) return false;
      if (maxVal !== null && !Number.isNaN(maxVal) && row.amount > maxVal) return false;

      return true;
    });
  }, [unifiedRows, searchQuery, methodFilter, statusFilter, datePreset, dateFrom, dateTo, minAmount, maxAmount]);

  const approvedFiltered = useMemo(
    () => filteredRows.filter((r) => r.status === 'Aprobada'),
    [filteredRows]
  );

  const metrics = useMemo(() => {
    const totalGross = approvedFiltered.reduce((acc, r) => acc + r.amount, 0);
    const totalFees = approvedFiltered.reduce((acc, r) => acc + r.fee, 0);
    const totalNet = approvedFiltered.reduce((acc, r) => acc + r.netAmount, 0);
    const count = approvedFiltered.length;
    const avgTicket = count > 0 ? Math.round(totalGross / count) : 0;

    const byMethod: Record<PaymentMethodType, { count: number; gross: number; net: number }> = {
      NFC: { count: 0, gross: 0, net: 0 },
      QR: { count: 0, gross: 0, net: 0 },
      Enlace: { count: 0, gross: 0, net: 0 },
    };

    for (const row of approvedFiltered) {
      byMethod[row.methodType].count += 1;
      byMethod[row.methodType].gross += row.amount;
      byMethod[row.methodType].net += row.netAmount;
    }

    return { totalGross, totalFees, totalNet, count, avgTicket, byMethod };
  }, [approvedFiltered]);

  const dailySeries = useMemo(() => {
    const days: Array<{ iso: string; label: string; gross: number; count: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const iso = getRelativeIsoDate(i);
      const d = new Date();
      d.setDate(d.getDate() - i);
      const label = i === 0 ? 'Hoy' : d.toLocaleDateString('es-CL', { weekday: 'short', day: '2-digit' });
      days.push({ iso, label, gross: 0, count: 0 });
    }

    for (const row of approvedFiltered) {
      const bucket = days.find((d) => d.iso === row.isoDate);
      if (bucket) {
        bucket.gross += row.amount;
        bucket.count += 1;
      }
    }

    const maxGross = Math.max(1, ...days.map((d) => d.gross));
    return { days, maxGross };
  }, [approvedFiltered]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setDatePreset('all');
    setDateFrom('');
    setDateTo('');
    setMinAmount('');
    setMaxAmount('');
    setMethodFilter('all');
    setStatusFilter('all');
  };

  const handleExportCsv = () => {
    const header = ['Folio/Codigo', 'Fecha', 'Hora', 'Metodo', 'Detalle', 'Monto Bruto', 'Comision', 'Abono Neto', 'Estado'];
    const lines = filteredRows.map((r) => [
      r.folioOrCode,
      r.isoDate,
      r.timeLabel,
      r.methodType,
      `"${r.concept.replace(/"/g, '""')}"`,
      r.amount,
      r.fee,
      r.netAmount,
      r.status,
    ]);
    const csv = [header.join(','), ...lines.map((l) => l.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `PayFacil-Transacciones-${getRelativeIsoDate(0)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showGlobalToast(`Exportadas ${filteredRows.length} transacciones a CSV.`);
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    datePreset !== 'all' ||
    dateFrom !== '' ||
    dateTo !== '' ||
    minAmount !== '' ||
    maxAmount !== '' ||
    methodFilter !== 'all' ||
    statusFilter !== 'all';

  const methodIcon = (method: PaymentMethodType) => {
    if (method === 'QR') return 'qr_code_2';
    if (method === 'Enlace') return 'link';
    return 'contactless';
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <OperationalHeader
        currentScreen="historial"
        merchant={merchant}
        onNavigate={navigate}
        onUpdateMerchant={updateMerchant}
      />

      <main className="w-full pt-24 md:pt-36 flex-1 max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex flex-col w-full pb-10 gap-6">
          {/* Header + View Switcher */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-[12px] font-semibold text-primary mb-1">
                {merchant.businessName} · Reportes Unificados
              </p>
              <h1 className="font-display text-[26px] md:text-[32px] leading-[34px] md:leading-[40px] font-bold text-on-surface tracking-tight">
                Historial y Estadísticas
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex p-1 rounded-xl bg-surface-container-low">
                <button
                  type="button"
                  onClick={() => setActiveTab('list')}
                  className={`px-3.5 py-2 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'list'
                      ? 'bg-surface-container-lowest text-primary shadow-xs'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  Listado y Filtros
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('stats')}
                  className={`px-3.5 py-2 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'stats'
                      ? 'bg-surface-container-lowest text-primary shadow-xs'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  Estadísticas y Gráficos
                </button>
              </div>

              <button
                type="button"
                onClick={handleExportCsv}
                className="px-3.5 py-2.5 rounded-xl bg-surface-container-lowest hover:bg-surface-container-low text-on-surface text-[12px] font-semibold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px] text-primary">download</span>
                <span>Exportar CSV</span>
              </button>
            </div>
          </div>

          {/* Dynamic KPI Summary Strip */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm">
              <p className="text-[11px] font-semibold text-on-surface-variant">Total Vendido (Bruto)</p>
              <p className="font-display text-[24px] font-bold text-on-surface tabular-nums mt-1">
                ${formatCLP(metrics.totalGross)}
              </p>
              <p className="text-[11px] text-on-surface-variant mt-0.5 tabular-nums">
                {metrics.count} {metrics.count === 1 ? 'venta aprobada' : 'ventas aprobadas'}
              </p>
            </div>

            <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm">
              <p className="text-[11px] font-semibold text-on-surface-variant">Abono Neto Liquidado</p>
              <p className="font-display text-[24px] font-bold text-primary tabular-nums mt-1">
                ${formatCLP(metrics.totalNet)}
              </p>
              <p className="text-[11px] text-on-surface-variant mt-0.5">Transferencia en 24h hábiles</p>
            </div>

            <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm">
              <p className="text-[11px] font-semibold text-on-surface-variant">Comisiones (1.49% + IVA)</p>
              <p className="font-display text-[24px] font-bold text-on-surface tabular-nums mt-1">
                -${formatCLP(metrics.totalFees)}
              </p>
              <p className="text-[11px] text-on-surface-variant mt-0.5">Tasa única 1,77% final</p>
            </div>

            <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm">
              <p className="text-[11px] font-semibold text-on-surface-variant">Ticket Promedio</p>
              <p className="font-display text-[24px] font-bold text-on-surface tabular-nums mt-1">
                ${formatCLP(metrics.avgTicket)}
              </p>
              <p className="text-[11px] text-on-surface-variant mt-0.5">Saldo actual: ${formatCLP(merchant.availableBalance)}</p>
            </div>
          </section>

          {/* Filter Panel (RE-16) */}
          <section className="bg-surface-container-lowest rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-primary">filter_list</span>
                <h2 className="font-display text-[15px] font-semibold text-on-surface">Filtros de Búsqueda</h2>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-[12px] font-semibold text-primary hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">restart_alt</span>
                  <span>Limpiar filtros</span>
                </button>
              )}
            </div>

            {/* Quick Date Presets + Search */}
            <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
              <div className="flex flex-wrap items-center gap-1.5 bg-surface-container-low p-1 rounded-xl">
                {(
                  [
                    { key: 'all', label: 'Todas las fechas' },
                    { key: 'today', label: 'Hoy' },
                    { key: '7d', label: 'Últimos 7 días' },
                    { key: 'month', label: 'Este mes' },
                  ] as const
                ).map((preset) => (
                  <button
                    key={preset.key}
                    type="button"
                    onClick={() => {
                      setDatePreset(preset.key);
                      setDateFrom('');
                      setDateTo('');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      datePreset === preset.key && !dateFrom && !dateTo
                        ? 'bg-surface-container-lowest text-primary shadow-xs'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="relative flex-1 lg:max-w-xs">
                <span className="material-symbols-outlined text-[18px] text-outline absolute left-3 top-1/2 -translate-y-1/2">
                  search
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar folio, concepto o tarjeta..."
                  className="w-full h-10 pl-9 pr-3 rounded-lg bg-surface-container-low text-[13px] text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            {/* Granular Filters: Date Range, Amount Range, Method, Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 pt-1">
              <div>
                <label htmlFor="filter-date-from" className="block text-[11px] font-semibold text-on-surface-variant mb-1">
                  Fecha desde
                </label>
                <input
                  id="filter-date-from"
                  type="date"
                  value={dateFrom}
                  onChange={(e) => {
                    setDateFrom(e.target.value);
                    setDatePreset('all');
                  }}
                  className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-[12px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label htmlFor="filter-date-to" className="block text-[11px] font-semibold text-on-surface-variant mb-1">
                  Fecha hasta
                </label>
                <input
                  id="filter-date-to"
                  type="date"
                  value={dateTo}
                  onChange={(e) => {
                    setDateTo(e.target.value);
                    setDatePreset('all');
                  }}
                  className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-[12px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label htmlFor="filter-min-amount" className="block text-[11px] font-semibold text-on-surface-variant mb-1">
                  Monto mín. (CLP)
                </label>
                <input
                  id="filter-min-amount"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={minAmount}
                  onChange={(e) => setMinAmount(e.target.value.replace(/\D/g, ''))}
                  placeholder="Ej. 5000"
                  className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-[12px] text-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label htmlFor="filter-max-amount" className="block text-[11px] font-semibold text-on-surface-variant mb-1">
                  Monto máx. (CLP)
                </label>
                <input
                  id="filter-max-amount"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={maxAmount}
                  onChange={(e) => setMaxAmount(e.target.value.replace(/\D/g, ''))}
                  placeholder="Ej. 50000"
                  className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-[12px] text-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label htmlFor="filter-method" className="block text-[11px] font-semibold text-on-surface-variant mb-1">
                  Método de pago
                </label>
                <select
                  id="filter-method"
                  value={methodFilter}
                  onChange={(e) => setMethodFilter(e.target.value as 'all' | PaymentMethodType)}
                  className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-[12px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="all">Todos los métodos</option>
                  <option value="NFC">NFC Contactless</option>
                  <option value="QR">Código QR</option>
                  <option value="Enlace">Enlace de Pago</option>
                </select>
              </div>

              <div>
                <label htmlFor="filter-status" className="block text-[11px] font-semibold text-on-surface-variant mb-1">
                  Estado
                </label>
                <select
                  id="filter-status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'all' | 'Aprobada' | 'Pendiente')}
                  className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-[12px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="all">Todos los estados</option>
                  <option value="Aprobada">Aprobada</option>
                  <option value="Pendiente">Pendiente</option>
                </select>
              </div>
            </div>
          </section>

          {activeTab === 'list' ? (
            /* Unified Transaction List (RE-15) */
            <section className="bg-surface-container-lowest rounded-xl p-5 md:p-6 shadow-sm">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="font-display text-[17px] font-semibold text-on-surface">
                  Movimientos Unificados
                </h2>
                <span className="text-[12px] text-on-surface-variant tabular-nums">
                  {filteredRows.length} {filteredRows.length === 1 ? 'resultado' : 'resultados'}
                </span>
              </div>

              {filteredRows.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-surface-container-low text-on-surface-variant flex items-center justify-center mx-auto">
                    <span className="material-symbols-outlined text-[24px]">search_off</span>
                  </div>
                  <p className="font-display text-[16px] font-semibold text-on-surface">
                    No hay transacciones con esos filtros
                  </p>
                  <p className="text-[13px] text-on-surface-variant max-w-md mx-auto">
                    Prueba ampliando el rango de fechas o montos, o limpia los filtros activos para ver todo tu historial.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="px-4 py-2 rounded-lg bg-primary text-on-primary text-[12px] font-semibold hover:bg-primary-container transition-colors cursor-pointer"
                  >
                    Restablecer filtros
                  </button>
                </div>
              ) : (
                <>
                  {/* Desktop Table */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="text-on-surface-variant text-[11px] font-semibold border-b border-surface-container-high">
                          <th className="pb-2.5 pr-3">FOLIO · FECHA</th>
                          <th className="pb-2.5 pr-3">MÉTODO</th>
                          <th className="pb-2.5 pr-3">CONCEPTO / DETALLE</th>
                          <th className="pb-2.5 pr-3 text-right">MONTO BRUTO</th>
                          <th className="pb-2.5 pr-3 text-right">COMISIÓN</th>
                          <th className="pb-2.5 pr-3 text-right">ABONO NETO</th>
                          <th className="pb-2.5 text-right">ESTADO / ACCIÓN</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-surface-container-low text-[13px]">
                        {filteredRows.map((row) => (
                          <tr key={row.id} className="hover:bg-surface-container-low/50 transition-colors">
                            <td className="py-3.5 pr-3">
                              <div className="font-mono font-semibold text-on-surface tabular-nums">
                                {row.folioOrCode}
                              </div>
                              <div className="text-[11px] text-on-surface-variant tabular-nums">{row.dateLabel}</div>
                            </td>
                            <td className="py-3.5 pr-3">
                              <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-[18px] text-primary">
                                  {methodIcon(row.methodType)}
                                </span>
                                <span className="font-semibold text-on-surface">{row.methodType}</span>
                              </div>
                            </td>
                            <td className="py-3.5 pr-3">
                              <div className="font-medium text-on-surface truncate max-w-[230px]">{row.concept}</div>
                              <div className="text-[11px] text-on-surface-variant truncate max-w-[230px]">
                                {row.paymentMethodLabel}
                              </div>
                            </td>
                            <td className="py-3.5 pr-3 text-right font-semibold text-on-surface tabular-nums">
                              ${formatCLP(row.amount)}
                            </td>
                            <td className="py-3.5 pr-3 text-right text-on-surface-variant tabular-nums">
                              -${formatCLP(row.fee)}
                            </td>
                            <td className="py-3.5 pr-3 text-right font-bold text-primary tabular-nums">
                              ${formatCLP(row.netAmount)}
                            </td>
                            <td className="py-3.5 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <span
                                  className={`text-[11px] font-semibold ${
                                    row.status === 'Aprobada' ? 'text-primary' : 'text-amber-700'
                                  }`}
                                >
                                  {row.status}
                                </span>
                                {row.receiptId ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      selectReceipt(row.receiptId!);
                                      navigate('comprobantes');
                                    }}
                                    className="px-2.5 py-1 rounded-md bg-surface-container-low hover:bg-surface-container text-[11px] font-semibold text-primary cursor-pointer"
                                  >
                                    Boleta
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => navigate('enlace-pago')}
                                    className="px-2.5 py-1 rounded-md bg-surface-container-low hover:bg-surface-container text-[11px] font-semibold text-on-surface cursor-pointer"
                                  >
                                    Gestionar
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Card List */}
                  <div className="md:hidden divide-y divide-surface-container-low">
                    {filteredRows.map((row) => (
                      <div key={row.id} className="py-3.5 flex flex-col gap-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-9 h-9 rounded-lg bg-surface-container-low text-primary flex items-center justify-center shrink-0">
                              <span className="material-symbols-outlined text-[19px]">
                                {methodIcon(row.methodType)}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <p className="text-[13px] font-semibold text-on-surface truncate">{row.concept}</p>
                              <p className="text-[11px] text-on-surface-variant tabular-nums">
                                {row.methodType} · {row.folioOrCode} · {row.dateLabel}
                              </p>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="font-display text-[15px] font-bold text-on-surface tabular-nums">
                              ${formatCLP(row.amount)}
                            </p>
                            <p
                              className={`text-[11px] font-semibold ${
                                row.status === 'Aprobada' ? 'text-primary' : 'text-amber-700'
                              }`}
                            >
                              {row.status}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-on-surface-variant pl-11">
                          <span className="tabular-nums">
                            Comisión: -${formatCLP(row.fee)} · Neto:{' '}
                            <strong className="text-primary">${formatCLP(row.netAmount)}</strong>
                          </span>
                          {row.receiptId ? (
                            <button
                              type="button"
                              onClick={() => {
                                selectReceipt(row.receiptId!);
                                navigate('comprobantes');
                              }}
                              className="font-semibold text-primary cursor-pointer"
                            >
                              Ver boleta
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => navigate('enlace-pago')}
                              className="font-semibold text-on-surface cursor-pointer"
                            >
                              Ir al enlace
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </section>
          ) : (
            /* Statistics & Charts (RE-17) */
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Daily Sales Bar Chart (7 cols) */}
              <div className="lg:col-span-7 bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2 mb-6">
                  <div>
                    <h2 className="font-display text-[18px] font-semibold text-on-surface">
                      Evolución de Ventas (Últimos 7 Días)
                    </h2>
                    <p className="text-[12px] text-on-surface-variant">
                      Montos brutos aprobados según filtros aplicados
                    </p>
                  </div>
                  <span className="text-[12px] font-semibold text-primary tabular-nums">
                    ${formatCLP(dailySeries.days.reduce((s, d) => s + d.gross, 0))} CLP
                  </span>
                </div>

                <div className="h-56 flex items-end justify-between gap-2 sm:gap-4 pt-6 pb-2 border-b border-surface-container-high">
                  {dailySeries.days.map((day) => {
                    const heightPct = day.gross > 0 ? Math.max(10, Math.round((day.gross / dailySeries.maxGross) * 100)) : 4;
                    const isHovered = hoveredDayIso === day.iso;
                    return (
                      <div
                        key={day.iso}
                        onMouseEnter={() => setHoveredDayIso(day.iso)}
                        onMouseLeave={() => setHoveredDayIso(null)}
                        onClick={() => setHoveredDayIso(isHovered ? null : day.iso)}
                        className="flex-1 flex flex-col items-center justify-end h-full gap-2 relative cursor-pointer"
                      >
                        {isHovered && (
                          <div className="absolute -top-7 px-2 py-1 rounded-md bg-inverse-surface text-inverse-on-surface text-[10px] font-mono whitespace-nowrap shadow-md z-10 tabular-nums">
                            ${formatCLP(day.gross)} ({day.count})
                          </div>
                        )}
                        <div className="w-full max-w-[44px] h-full flex items-end justify-center">
                          <div
                            style={{ height: `${heightPct}%` }}
                            className={`w-full rounded-t-lg transition-all duration-300 ${
                              day.gross === 0
                                ? 'bg-surface-container-low'
                                : isHovered
                                  ? 'bg-primary-container'
                                  : 'bg-primary'
                            }`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between gap-2 sm:gap-4 pt-2.5 text-[11px] font-medium text-on-surface-variant">
                  {dailySeries.days.map((day) => (
                    <span key={day.iso} className="flex-1 text-center truncate">
                      {day.label}
                    </span>
                  ))}
                </div>
              </div>

              {/* Sales Breakdown by Payment Method (5 cols) */}
              <div className="lg:col-span-5 bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col justify-between gap-5">
                <div>
                  <h2 className="font-display text-[18px] font-semibold text-on-surface">
                    Ingresos por Método de Pago
                  </h2>
                  <p className="text-[12px] text-on-surface-variant">
                    Distribución entre cobro NFC, Código QR y Enlace Web
                  </p>
                </div>

                <div className="space-y-4">
                  {(
                    [
                      { key: 'NFC', label: 'NFC Contactless', icon: 'contactless', barClass: 'bg-primary' },
                      { key: 'QR', label: 'Código QR Presencial', icon: 'qr_code_2', barClass: 'bg-tertiary' },
                      { key: 'Enlace', label: 'Enlace de Pago Web', icon: 'link', barClass: 'bg-secondary-fixed-dim' },
                    ] as const
                  ).map((item) => {
                    const stats = metrics.byMethod[item.key];
                    const share =
                      metrics.totalGross > 0 ? Math.round((stats.gross / metrics.totalGross) * 100) : 0;
                    return (
                      <div key={item.key} className="space-y-1.5">
                        <div className="flex items-center justify-between text-[13px]">
                          <span className="flex items-center gap-2 font-semibold text-on-surface">
                            <span className="material-symbols-outlined text-[18px] text-primary">{item.icon}</span>
                            <span>{item.label}</span>
                          </span>
                          <span className="font-mono font-bold text-on-surface tabular-nums">
                            ${formatCLP(stats.gross)}
                          </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-surface-container-low overflow-hidden">
                          <div
                            style={{ width: `${share}%` }}
                            className={`h-full rounded-full transition-all duration-300 ${item.barClass}`}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-on-surface-variant tabular-nums">
                          <span>
                            {stats.count} {stats.count === 1 ? 'operación' : 'operaciones'}
                          </span>
                          <span>{share}% del total</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="p-3.5 rounded-xl bg-surface-container-low flex items-center justify-between text-[12px]">
                  <span className="text-on-surface-variant">Enlaces pendientes por cobrar</span>
                  <button
                    type="button"
                    onClick={() => navigate('enlace-pago')}
                    className="font-semibold text-primary hover:underline cursor-pointer tabular-nums"
                  >
                    {paymentLinks.filter((l) => l.status === 'Pendiente').length} activos
                  </button>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>

      <OperationalFooter />
      <BottomNavBar currentScreen="historial" onNavigate={navigate} />
    </div>
  );
};
