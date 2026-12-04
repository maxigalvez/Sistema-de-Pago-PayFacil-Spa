import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ASSET_PATHS, formatChileanPhone, formatCLP } from '../data/initialData';
import { BottomNavBar, OperationalFooter, OperationalHeader } from '../components/AppShell';

export const ProfileScreen: React.FC = () => {
  const {
    merchant,
    navigate,
    updateMerchant,
    showGlobalToast,
  } = useApp();

  const [businessName, setBusinessName] = useState(merchant.businessName);
  const [email, setEmail] = useState(merchant.email);
  const [phone, setPhone] = useState(merchant.phone);
  const [footerNote, setFooterNote] = useState(merchant.receiptFooterNote);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateMerchant({
      businessName: businessName.trim() || merchant.businessName,
      email: email.trim() || merchant.email,
      phone: phone.trim() || merchant.phone,
      receiptFooterNote: footerNote.trim() || merchant.receiptFooterNote,
    });
    showGlobalToast('Perfil comercial actualizado correctamente.');
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <OperationalHeader
        currentScreen="perfil"
        merchant={merchant}
        onNavigate={navigate}
        onUpdateMerchant={updateMerchant}
      />

      <main className="w-full pt-24 md:pt-36 flex-1 max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex flex-col w-full pb-10 gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-[12px] font-semibold text-primary mb-1">
                Comercio Verificado KYC · {merchant.merchantCode}
              </p>
              <h1 className="font-display text-[26px] md:text-[32px] leading-[34px] font-bold text-on-surface tracking-tight">
                Perfil y Configuración
              </h1>
            </div>
            <button
              type="button"
              onClick={() => navigate('login')}
              className="self-start sm:self-auto px-4 py-2.5 rounded-xl bg-error-container/60 hover:bg-error-container text-on-error-container text-[13px] font-semibold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
              <span>Cerrar Sesión</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Merchant Identity & Bank Card */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex items-center gap-4">
                <img
                  src={ASSET_PATHS.merchantAvatar}
                  alt={merchant.titularName}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-full object-cover ring-2 ring-primary/20 shrink-0"
                />
                <div className="min-w-0">
                  <h2 className="font-display text-[18px] font-bold text-on-surface truncate">
                    {merchant.businessName}
                  </h2>
                  <p className="text-[13px] text-on-surface-variant truncate">{merchant.titularName}</p>
                  <p className="text-[12px] font-mono text-primary mt-0.5">{merchant.branchLabel}</p>
                </div>
              </div>

              <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm space-y-3">
                <h3 className="font-display text-[16px] font-semibold text-on-surface">
                  Terminal y Cuenta Bancaria
                </h3>
                <div className="p-3.5 rounded-xl bg-surface-container-low flex items-center justify-between text-[13px]">
                  <span className="text-on-surface-variant">Saldo Disponible</span>
                  <span className="font-display font-bold text-primary tabular-nums">
                    ${formatCLP(merchant.availableBalance)} CLP
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-container-low space-y-1 text-[13px]">
                  <p className="text-[11px] font-semibold text-on-surface-variant">Terminal SoftPOS</p>
                  <p className="font-semibold text-on-surface">
                    Terminal {merchant.terminalId} · Código {merchant.merchantCode}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-container-low space-y-1 text-[13px]">
                  <p className="text-[11px] font-semibold text-on-surface-variant">Cuenta de Liquidación 24h</p>
                  <p className="font-semibold text-on-surface">
                    {merchant.bankName} · {merchant.accountType}
                  </p>
                  <p className="font-mono text-[12px] text-on-surface-variant">{merchant.accountNumber}</p>
                </div>
              </div>
            </div>

            {/* Editable Profile Form */}
            <form
              onSubmit={handleSave}
              className="lg:col-span-7 bg-surface-container-lowest rounded-xl p-6 shadow-sm space-y-4"
            >
              <h3 className="font-display text-[18px] font-semibold text-on-surface">Datos del Comercio</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="profile-business" className="block text-[12px] font-semibold text-on-surface mb-1.5">
                    Nombre de Fantasía
                  </label>
                  <input
                    id="profile-business"
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg bg-surface-container-low text-[13px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label htmlFor="profile-rut" className="block text-[12px] font-semibold text-on-surface mb-1.5">
                    RUT Titular Verificado
                  </label>
                  <input
                    id="profile-rut"
                    type="text"
                    disabled
                    value={merchant.rut}
                    className="w-full h-11 px-3.5 rounded-lg bg-surface-container text-[13px] text-on-surface-variant font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="profile-email" className="block text-[12px] font-semibold text-on-surface mb-1.5">
                    Correo Electrónico
                  </label>
                  <input
                    id="profile-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg bg-surface-container-low text-[13px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label htmlFor="profile-phone" className="block text-[12px] font-semibold text-on-surface mb-1.5">
                    Teléfono Móvil (+56 9)
                  </label>
                  <input
                    id="profile-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(formatChileanPhone(e.target.value))}
                    className="w-full h-11 px-3.5 rounded-lg bg-surface-container-low text-[13px] text-on-surface font-mono focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="profile-footer" className="block text-[12px] font-semibold text-on-surface mb-1.5">
                  Leyenda en Pie de Comprobantes SII
                </label>
                <textarea
                  id="profile-footer"
                  rows={3}
                  value={footerNote}
                  onChange={(e) => setFooterNote(e.target.value)}
                  className="w-full p-3.5 rounded-lg bg-surface-container-low text-[13px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-3 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-[13px] font-semibold shadow-sm transition-colors cursor-pointer"
                >
                  Guardar Cambios de Perfil
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>

      <OperationalFooter />
      <BottomNavBar currentScreen="perfil" onNavigate={navigate} />
    </div>
  );
};
