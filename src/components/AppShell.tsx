import React, { useState } from 'react';
import { AppScreen, MerchantProfile } from '../types';
import { ASSET_PATHS, formatCLP } from '../data/initialData';
import { PayFacilLogo } from './PayFacilLogo';

type LegalTopic = 'terminos' | 'privacidad' | 'estado' | null;

export const AuthHeader: React.FC = () => {
  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="h-16 max-w-7xl mx-auto px-4 md:px-6 lg:px-8 flex items-center justify-between gap-8">
        <div className="flex items-center gap-3 shrink-0">
          <PayFacilLogo />
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-display text-[20px] font-bold tracking-tight text-on-surface whitespace-nowrap">
                PayFácil
              </span>
              <span className="text-[11px] font-semibold bg-primary-fixed text-on-primary-fixed px-1.5 py-0.5 rounded whitespace-nowrap">
                SoftPOS
              </span>
            </div>
            <span className="text-[11px] font-medium text-on-surface-variant leading-none whitespace-nowrap">
              Chile · Red de Pagos
            </span>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-3 px-3.5 py-1.5 rounded-lg bg-surface-container-low text-on-surface-variant shrink-0">
          <span className="material-symbols-outlined text-[16px] text-primary">verified_user</span>
          <span className="text-[12px] font-semibold whitespace-nowrap">
            TLS 1.3 · Cumplimiento PCI-DSS Nivel 1
          </span>
        </div>

        <div className="flex md:hidden items-center gap-1 text-primary pr-1 shrink-0">
          <span className="material-symbols-outlined text-[18px]">lock</span>
          <span className="text-[11px] font-semibold whitespace-nowrap">Seguro</span>
        </div>
      </div>
    </header>
  );
};

export const AuthFooter: React.FC = () => {
  const [legalTopic, setLegalTopic] = useState<LegalTopic>(null);

  return (
    <>
      <footer className="w-full bg-surface-container-lowest mt-auto border-t border-surface-container-high/50">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-6">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 text-on-surface-variant">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">security</span>
                <span className="text-[12px] font-semibold">Certificación Transbank &amp; CMF Chile</span>
              </div>
              <span className="hidden sm:inline text-outline-variant">·</span>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[20px]">verified</span>
                <span className="text-[12px] font-semibold">Protección Anti-Fraude EMV Contactless</span>
              </div>
              <span className="hidden sm:inline text-outline-variant">·</span>
              <span className="text-[12px] text-on-surface-variant">Soporte Comercios: 600 800 2000</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 text-[12px] font-medium text-on-surface-variant">
              <button
                type="button"
                onClick={() => setLegalTopic('terminos')}
                className="hover:text-primary transition-colors cursor-pointer whitespace-nowrap"
              >
                Términos de Servicio
              </button>
              <span className="text-outline-variant">·</span>
              <button
                type="button"
                onClick={() => setLegalTopic('privacidad')}
                className="hover:text-primary transition-colors cursor-pointer whitespace-nowrap"
              >
                Privacidad de Datos
              </button>
              <span className="text-outline-variant">·</span>
              <button
                type="button"
                onClick={() => setLegalTopic('estado')}
                className="hover:text-primary transition-colors cursor-pointer whitespace-nowrap"
              >
                Estado de Red
              </button>
              <span className="text-outline-variant">·</span>
              <span className="text-on-surface-variant whitespace-nowrap">© 2026 PayFácil SpA. Santiago, Chile.</span>
            </div>
          </div>
        </div>
      </footer>

      {legalTopic && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLegalTopic(null)}
        >
          <div
            className="bg-surface-container-lowest rounded-xl max-w-lg w-full p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-[20px] font-semibold text-on-surface">
                {legalTopic === 'terminos' && 'Términos de Servicio SoftPOS'}
                {legalTopic === 'privacidad' && 'Política de Privacidad y Datos CMF'}
                {legalTopic === 'estado' && 'Estado de la Red de Pagos'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalTopic(null)}
                className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-low transition-colors cursor-pointer"
                aria-label="Cerrar"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="space-y-3 text-[14px] text-on-surface-variant leading-relaxed">
              {legalTopic === 'terminos' && (
                <>
                  <p>
                    PayFácil SpA opera bajo la Ley Fintech N° 21.521 supervisada por la Comisión para el Mercado
                    Financiero (CMF) de Chile.
                  </p>
                  <p>
                    La comisión estándar por transacción NFC, QR o Enlace es de 1,49% + IVA (1,77% total) sin arriendo
                    mensual ni costos de mantención. Las liquidaciones se abonan en 24 horas hábiles.
                  </p>
                </>
              )}
              {legalTopic === 'privacidad' && (
                <>
                  <p>
                    Todos los datos biométricos KYC y credenciales comerciales se transmiten mediante cifrado TLS 1.3 y
                    se almacenan bajo estándar PCI-DSS Nivel 1.
                  </p>
                  <p>
                    Nunca almacenamos números completos de tarjeta ni códigos CVV en el dispositivo móvil del comercio.
                  </p>
                </>
              )}
              {legalTopic === 'estado' && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low">
                    <span className="font-medium text-on-surface">Switch Transbank &amp; Redcompra</span>
                    <span className="text-primary font-semibold">Operativo</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low">
                    <span className="font-medium text-on-surface">Emisión DTE / SII</span>
                    <span className="text-primary font-semibold">Operativo</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low">
                    <span className="font-medium text-on-surface">Motor Biométrico KYC</span>
                    <span className="text-primary font-semibold">Operativo</span>
                  </div>
                </div>
              )}
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setLegalTopic(null)}
                className="px-5 py-2.5 rounded-lg bg-primary text-on-primary text-[14px] font-semibold hover:bg-primary-container transition-colors cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

interface OperationalHeaderProps {
  currentScreen: AppScreen;
  merchant: MerchantProfile;
  onNavigate: (screen: AppScreen) => void;
  onUpdateMerchant?: (updates: Partial<MerchantProfile>) => void;
}

export const OperationalHeader: React.FC<OperationalHeaderProps> = ({
  currentScreen,
  merchant,
  onNavigate,
  onUpdateMerchant,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'terminals' | 'profile' | null>(null);
  const [editBusinessName, setEditBusinessName] = useState(merchant.businessName);
  const [editEmail, setEditEmail] = useState(merchant.email);
  const [editPhone, setEditPhone] = useState(merchant.phone);

  const isKyc = currentScreen === 'kyc';

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (onUpdateMerchant) {
      onUpdateMerchant({
        businessName: editBusinessName.trim() || merchant.businessName,
        email: editEmail.trim() || merchant.email,
        phone: editPhone.trim() || merchant.phone,
      });
    }
    setModalMode(null);
  };

  const navLinkClass = (active: boolean) =>
    `h-full flex items-center justify-center md:justify-start px-1.5 md:px-0 text-[13px] transition-colors shrink-0 whitespace-nowrap ${
      active
        ? 'text-primary border-b-2 border-primary font-semibold'
        : 'text-on-surface-variant hover:text-on-surface font-medium'
    }`;

  return (
    <>
      <header className="fixed top-0 w-full z-50 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="h-16 md:h-20 w-full px-4 md:px-6 lg:px-8 max-w-[1200px] mx-auto flex items-center justify-between gap-4">
          {/* Left Zone: Brand */}
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate(isKyc ? 'kyc' : 'dashboard')}
              className="flex items-center gap-2.5 text-left cursor-pointer shrink-0"
            >
              <PayFacilLogo className="w-8 h-8" />
              <span className="font-display text-[20px] font-bold tracking-tight text-primary whitespace-nowrap">
                PayFácil
              </span>
            </button>

            <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-secondary-container/40 rounded-lg text-on-secondary-fixed-variant">
              <span className="material-symbols-outlined text-[16px] text-primary">contactless</span>
              <span className="text-[11px] font-semibold whitespace-nowrap">Terminal Activo (NFC Listo)</span>
            </div>
          </div>

          {/* Right Zone: Operational Actions */}
          {isKyc ? (
            <div className="flex items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]">logout</span>
                <span className="hidden sm:inline">Cerrar Sesión</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 shrink-0">
              {/* Profile Dropdown */}
              <div className="relative group pl-1" onMouseLeave={() => setMenuOpen(false)}>
                <button
                  type="button"
                  id="btn-user-profile-menu"
                  aria-haspopup="true"
                  aria-expanded={menuOpen}
                  onClick={() => setMenuOpen((prev) => !prev)}
                  className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-surface-container-low transition-colors text-left cursor-pointer"
                >
                  <div className="text-right hidden md:block leading-tight">
                    <p className="text-[12px] font-semibold text-on-surface flex items-center gap-1 justify-end whitespace-nowrap">
                      <span>{merchant.businessName}</span>
                      <span
                        className={`material-symbols-outlined text-[16px] text-on-surface-variant transition-transform ${
                          menuOpen ? 'rotate-180' : 'group-hover:rotate-180'
                        }`}
                      >
                        expand_more
                      </span>
                    </p>
                    <p className="text-[11px] font-medium text-on-surface-variant tabular-nums whitespace-nowrap">
                      Terminal {merchant.terminalId}
                    </p>
                  </div>
                  <div className="relative shrink-0">
                    <img
                      alt={merchant.businessName}
                      className="w-9 h-9 rounded-full object-cover ring-2 ring-primary/20"
                      src={ASSET_PATHS.merchantAvatar}
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </button>

                <div
                  id="user-dropdown-menu"
                  className={`absolute right-0 top-full mt-1.5 w-72 bg-surface-container-lowest rounded-xl shadow-2xl border border-surface-container-high py-2 z-50 transition-all duration-200 ${
                    menuOpen
                      ? 'opacity-100 pointer-events-auto translate-y-0'
                      : 'opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto group-hover:translate-y-0 translate-y-1'
                  }`}
                >
                  <div className="px-4 py-2.5 mx-2 rounded-lg bg-surface-container-low/70 mb-2 border border-surface-container-low">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] font-medium text-on-surface-variant">Saldo Disponible</span>
                      <span className="text-[11px] font-semibold text-on-secondary-fixed-variant">
                        Liquidación 24h
                      </span>
                    </div>
                    <div className="font-display text-[20px] font-bold text-primary tabular-nums">
                      ${formatCLP(merchant.availableBalance)}{' '}
                      <span className="text-xs font-normal text-on-surface-variant">CLP</span>
                    </div>
                  </div>

                  <div className="py-1 border-b border-surface-container-low">
                    <a
                      href="#perfil"
                      onClick={(e) => {
                        e.preventDefault();
                        setMenuOpen(false);
                        onNavigate('perfil');
                      }}
                      className="flex items-center gap-2.5 px-4 py-2 text-[13px] font-medium text-on-surface hover:bg-surface-container-low transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px] text-primary">account_circle</span>
                      <span>Perfil del Comercio</span>
                    </a>
                    <a
                      href="#mi-comercio"
                      onClick={(e) => {
                        e.preventDefault();
                        setMenuOpen(false);
                        setModalMode('terminals');
                      }}
                      className="flex items-center gap-2.5 px-4 py-2 text-[13px] font-medium text-on-surface hover:bg-surface-container-low transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px] text-on-surface-variant">
                        storefront
                      </span>
                      <span>Mi Comercio y Terminales</span>
                    </a>
                    <a
                      href="#ajustes-perfil"
                      onClick={(e) => {
                        e.preventDefault();
                        setEditBusinessName(merchant.businessName);
                        setEditEmail(merchant.email);
                        setEditPhone(merchant.phone);
                        setMenuOpen(false);
                        setModalMode('profile');
                      }}
                      className="flex items-center gap-2.5 px-4 py-2 text-[13px] font-medium text-on-surface hover:bg-surface-container-low transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px] text-on-surface-variant">
                        manage_accounts
                      </span>
                      <span>Ajustes Rápidos</span>
                    </a>
                  </div>

                  <div className="pt-1">
                    <a
                      href="#cerrar-sesion"
                      onClick={(e) => {
                        e.preventDefault();
                        setMenuOpen(false);
                        onNavigate('login');
                      }}
                      className="flex items-center gap-2.5 px-4 py-2 text-[13px] font-semibold text-error hover:bg-error-container/20 transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px]">logout</span>
                      <span>Cerrar Sesión</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Desktop Sub-navigation bar */}
        {!isKyc && (
          <div className="hidden md:block w-full px-4 md:px-6 lg:px-8 max-w-[1200px] mx-auto border-t border-surface-container-low/80">
            <nav
              className="flex items-center gap-6 lg:gap-8 h-11 overflow-x-auto"
              data-active-classes="text-primary border-b-2 border-primary font-semibold"
            >
              <a
                href="#inicio"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('dashboard');
                }}
                className={navLinkClass(currentScreen === 'dashboard')}
              >
                Inicio
              </a>
              <a
                href="#cobro"
                data-path="cobro-nfc-inmediato"
                aria-current={currentScreen === 'cobro' ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('cobro');
                }}
                className={navLinkClass(currentScreen === 'cobro')}
              >
                Cobro NFC Inmediato
              </a>
              <a
                href="#cobro-qr"
                aria-current={currentScreen === 'cobro-qr' ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('cobro-qr');
                }}
                className={navLinkClass(currentScreen === 'cobro-qr')}
              >
                Cobro QR
              </a>
              <a
                href="#enlace-pago"
                aria-current={currentScreen === 'enlace-pago' ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('enlace-pago');
                }}
                className={navLinkClass(currentScreen === 'enlace-pago')}
              >
                Enlace de Pago
              </a>
              <a
                href="#historial"
                aria-current={currentScreen === 'historial' ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('historial');
                }}
                className={navLinkClass(currentScreen === 'historial')}
              >
                Historial y Estadísticas
              </a>
              <a
                href="#comprobantes"
                data-path="historial-&-comprobantes"
                aria-current={currentScreen === 'comprobantes' ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('comprobantes');
                }}
                className={navLinkClass(currentScreen === 'comprobantes')}
              >
                Comprobantes
              </a>
            </nav>
          </div>
        )}
      </header>

      {/* Modal: Mi Comercio y Terminales */}
      {modalMode === 'terminals' && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalMode(null)}
        >
          <div
            className="bg-surface-container-lowest rounded-xl max-w-md w-full p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-[20px] font-semibold text-on-surface">
                Mi Comercio y Terminales
              </h3>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container-low cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="space-y-3 text-[14px]">
              <div className="p-4 rounded-xl bg-surface-container-low space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                  Comercio Verificado
                </p>
                <p className="font-semibold text-on-surface text-[16px]">{merchant.businessName}</p>
                <p className="text-[12px] text-on-surface-variant">{merchant.branchLabel}</p>
                <p className="text-[12px] text-on-surface-variant font-mono">ID: {merchant.merchantCode}</p>
              </div>
              <div className="p-4 rounded-xl bg-surface-container-low flex items-center justify-between">
                <div>
                  <p className="font-semibold text-on-surface">Terminal SoftPOS {merchant.terminalId}</p>
                  <p className="text-[12px] text-on-surface-variant">Lector NFC Móvil · Caja Principal</p>
                </div>
                <span className="text-[12px] font-semibold text-primary">Activo</span>
              </div>
              <div className="p-4 rounded-xl bg-surface-container-low space-y-1">
                <p className="text-[12px] text-on-surface-variant">Cuenta de Liquidación 24h</p>
                <p className="font-semibold text-on-surface">
                  {merchant.bankName} · {merchant.accountType}
                </p>
                <p className="font-mono text-[12px] text-on-surface-variant">{merchant.accountNumber}</p>
              </div>
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="px-5 py-2.5 rounded-lg bg-primary text-on-primary text-[14px] font-semibold hover:bg-primary-container transition-colors cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Ajustes de Perfil */}
      {modalMode === 'profile' && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalMode(null)}
        >
          <div
            className="bg-surface-container-lowest rounded-xl max-w-md w-full p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-[20px] font-semibold text-on-surface">Ajustes de Perfil</h3>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container-low cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-[12px] font-semibold text-on-surface mb-1.5">
                  Nombre de Fantasía / Comercio
                </label>
                <input
                  type="text"
                  value={editBusinessName}
                  onChange={(e) => setEditBusinessName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg bg-surface-container-low text-on-surface text-[14px] focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-on-surface mb-1.5">
                  Correo de Notificaciones
                </label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg bg-surface-container-low text-on-surface text-[14px] focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-on-surface mb-1.5">
                  Teléfono Móvil (+56 9)
                </label>
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg bg-surface-container-low text-on-surface text-[14px] focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="px-4 py-2.5 rounded-lg bg-surface-container-low text-on-surface text-[13px] font-semibold hover:bg-surface-container transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-primary text-on-primary text-[13px] font-semibold hover:bg-primary-container transition-colors cursor-pointer"
                >
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

interface BottomNavBarProps {
  currentScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({ currentScreen, onNavigate }) => {
  const [chargeDrawerOpen, setChargeDrawerOpen] = useState(false);

  const isChargeActive =
    currentScreen === 'cobro' || currentScreen === 'cobro-qr' || currentScreen === 'enlace-pago';
  const isHistoryActive = currentScreen === 'historial' || currentScreen === 'comprobantes';

  const handleChargeSelect = (target: 'cobro' | 'cobro-qr' | 'enlace-pago') => {
    setChargeDrawerOpen(false);
    onNavigate(target);
  };

  return (
    <div className="md:hidden no-print">
      {chargeDrawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-inverse-surface/35 backdrop-blur-[2px]"
          onClick={() => setChargeDrawerOpen(false)}
        >
          <div
            className="fixed bottom-16 left-3 right-3 bg-surface-container-lowest rounded-2xl shadow-2xl border border-surface-container-high p-3 space-y-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-2 py-1 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                Elige método de cobro
              </span>
              <button
                type="button"
                onClick={() => setChargeDrawerOpen(false)}
                className="text-on-surface-variant p-1"
                aria-label="Cerrar selector"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleChargeSelect('cobro')}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-left transition-colors cursor-pointer ${
                currentScreen === 'cobro'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[22px]">contactless</span>
                <div>
                  <p className="text-[13px] font-semibold">Cobro NFC Inmediato</p>
                  <p className={`text-[11px] ${currentScreen === 'cobro' ? 'text-on-primary/80' : 'text-on-surface-variant'}`}>
                    Tarjeta física o billetera en tu celular
                  </p>
                </div>
              </div>
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </button>

            <button
              type="button"
              onClick={() => handleChargeSelect('cobro-qr')}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-left transition-colors cursor-pointer ${
                currentScreen === 'cobro-qr'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[22px]">qr_code_2</span>
                <div>
                  <p className="text-[13px] font-semibold">Cobro por Código QR</p>
                  <p className={`text-[11px] ${currentScreen === 'cobro-qr' ? 'text-on-primary/80' : 'text-on-surface-variant'}`}>
                    Código dinámico para escanear en mostrador
                  </p>
                </div>
              </div>
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </button>

            <button
              type="button"
              onClick={() => handleChargeSelect('enlace-pago')}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-left transition-colors cursor-pointer ${
                currentScreen === 'enlace-pago'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[22px]">link</span>
                <div>
                  <p className="text-[13px] font-semibold">Enlace de Pago</p>
                  <p className={`text-[11px] ${currentScreen === 'enlace-pago' ? 'text-on-primary/80' : 'text-on-surface-variant'}`}>
                    Venta a distancia por WhatsApp o correo
                  </p>
                </div>
              </div>
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </button>
          </div>
        </div>
      )}

      <nav
        aria-label="Navegación principal móvil"
        className="fixed bottom-0 inset-x-0 z-40 h-16 bg-surface-container-lowest/95 backdrop-blur-xl border-t border-surface-container-high shadow-[0_-4px_16px_rgba(0,0,0,0.06)] grid grid-cols-4"
      >
        <button
          type="button"
          onClick={() => {
            setChargeDrawerOpen(false);
            onNavigate('dashboard');
          }}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
            currentScreen === 'dashboard' ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[22px] ${
              currentScreen === 'dashboard' ? 'material-symbols-filled' : ''
            }`}
          >
            home
          </span>
          <span className="whitespace-nowrap">Inicio</span>
        </button>

        <button
          type="button"
          onClick={() => setChargeDrawerOpen((prev) => !prev)}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
            isChargeActive || chargeDrawerOpen ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[22px] ${
              isChargeActive || chargeDrawerOpen ? 'material-symbols-filled' : ''
            }`}
          >
            point_of_sale
          </span>
          <span className="whitespace-nowrap">Cobrar</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setChargeDrawerOpen(false);
            onNavigate('historial');
          }}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
            isHistoryActive ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[22px] ${
              isHistoryActive ? 'material-symbols-filled' : ''
            }`}
          >
            bar_chart
          </span>
          <span className="whitespace-nowrap">Historial</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setChargeDrawerOpen(false);
            onNavigate('perfil');
          }}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
            currentScreen === 'perfil' ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[22px] ${
              currentScreen === 'perfil' ? 'material-symbols-filled' : ''
            }`}
          >
            person
          </span>
          <span className="whitespace-nowrap">Perfil</span>
        </button>
      </nav>
    </div>
  );
};

export const OperationalFooter: React.FC = () => {
  return (
    <footer className="w-full bg-surface-container-lowest mt-10 pb-20 md:pb-0 shadow-[0_-1px_8px_rgba(0,0,0,0.03)] no-print">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8 py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-on-surface-variant">
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-6">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-primary text-[20px]">verified_user</span>
            <span className="text-[11px] font-semibold">PCI DSS Certified Level 1</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-primary text-[20px]">account_balance</span>
            <span className="text-[11px] font-semibold">Depósito Bancario 24h</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-[11px] font-medium text-on-surface-variant">© 2026 PayFácil SpA. Santiago, Chile.</span>
        </div>
      </div>
    </footer>
  );
};
