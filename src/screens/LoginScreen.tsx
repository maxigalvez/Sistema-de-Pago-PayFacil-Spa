import React, { useState } from 'react';
import { AppScreen } from '../types';
import { AuthFooter, AuthHeader } from '../components/AppShell';

interface LoginScreenProps {
  defaultIdentifier?: string;
  onNavigate: (screen: AppScreen) => void;
  onLogin: (identifier: string) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  defaultIdentifier = '77.491.204-K',
  onNavigate,
  onLogin,
}) => {
  const [identifier, setIdentifier] = useState(defaultIdentifier);
  const [password, setPassword] = useState('PayFacil#2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(true);
  const [mode, setMode] = useState<'login' | 'recovery'>('login');
  const [recoveryChannel, setRecoveryChannel] = useState<'email' | 'sms'>('email');
  const [recoveryIdentifier, setRecoveryIdentifier] = useState('');
  const [recoverySent, setRecoverySent] = useState(false);
  const [altAuthModal, setAltAuthModal] = useState<'claveunica' | 'token' | null>(null);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) return;
    onLogin(identifier.trim());
    onNavigate('dashboard');
  };

  const handleRecoverySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recoveryIdentifier.trim()) return;
    setRecoverySent(true);
  };

  const handleAltAuthConfirm = () => {
    setAltAuthModal(null);
    onLogin(identifier || '77.491.204-K');
    onNavigate('dashboard');
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col justify-between">
      <AuthHeader />

      <main className="w-full pt-16 bg-surface flex-1 flex flex-col justify-center">
        <div className="flex flex-col w-full py-8 md:py-12 px-4 md:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Column: SoftPOS Identity & Banking Trust Signals */}
            <div className="lg:col-span-5 flex flex-col justify-between rounded-xl bg-surface-container-low p-6 md:p-8 relative overflow-hidden shadow-sm">
              <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 right-0 w-64 h-64 rounded-full bg-secondary-fixed/20 blur-3xl pointer-events-none" />

              <div className="relative z-10">
                <p className="text-[12px] font-semibold text-primary mb-4">
                  Red Transbank · Switch CMF Activo
                </p>

                <h1 className="font-display text-[32px] leading-[40px] font-bold tracking-tight text-on-surface mb-3 text-balance">
                  Tu smartphone es tu{' '}
                  <span className="text-primary underline decoration-secondary-fixed decoration-4 underline-offset-4">
                    terminal de cobro
                  </span>
                  .
                </h1>
                <p className="text-[14px] leading-[22px] text-on-surface-variant mb-8">
                  Tecnología SoftPOS chilena con acreditación bancaria inmediata en tu cuenta corriente o vista en 24
                  horas hábiles.
                </p>

                {/* SoftPOS Terminal Summary Card */}
                <div className="relative w-full rounded-xl bg-surface p-5 shadow-sm mb-8">
                  <div className="flex items-center justify-between bg-surface-container-high/40 rounded-lg p-3 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary-fixed flex items-center justify-center text-on-primary-fixed">
                        <span className="material-symbols-outlined text-[24px]">contactless</span>
                      </div>
                      <div>
                        <p className="text-[13px] font-semibold text-on-surface">SoftPOS Móvil EMV</p>
                        <p className="text-[11px] text-on-surface-variant">Sensor NFC Listo</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-on-secondary-container">NFC Activo</span>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-on-surface-variant">
                      <span className="text-[12px]">Último Abono Banco Estado</span>
                      <span className="text-[13px] font-semibold text-on-surface tabular-nums">$148.500 CLP</span>
                    </div>
                    <div className="w-full bg-surface-container rounded-full h-1.5 overflow-hidden">
                      <div className="bg-primary h-full rounded-full w-4/5" />
                    </div>
                    <div className="flex items-center justify-between text-on-surface-variant text-[11px] font-medium">
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px] text-primary">check_circle</span>
                        Tasa 1,49% + IVA estándar
                      </span>
                      <span>Liquidación Hoy</span>
                    </div>
                  </div>
                </div>

                {/* Merchant Benefits */}
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="material-symbols-outlined text-[16px] text-primary">phonelink_ring</span>
                    </div>
                    <div>
                      <p className="text-[13px] font-semibold text-on-surface">Cero Arriendo de Equipos POS</p>
                      <p className="text-[12px] text-on-surface-variant">
                        Convierte teléfonos Android o iOS en puntos de venta sin mensualidades.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="material-symbols-outlined text-[16px] text-primary">account_balance</span>
                    </div>
                    <div>
                      <p className="text-[13px] font-semibold text-on-surface">Depósitos en 24 Horas Hábiles</p>
                      <p className="text-[12px] text-on-surface-variant">
                        Sin retenciones excesivas. Directo a tu banco preferido en Chile.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="material-symbols-outlined text-[16px] text-primary">verified_user</span>
                    </div>
                    <div>
                      <p className="text-[13px] font-semibold text-on-surface">Garantía PCI-DSS Nivel 1 &amp; CMF</p>
                      <p className="text-[12px] text-on-surface-variant">
                        Cifrado de grado bancario de extremo a extremo en cada transacción.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Merchant Testimonial */}
              <div className="relative z-10 pt-8 mt-6">
                <div className="flex items-center gap-3 p-3.5 rounded-xl bg-surface/85">
                  <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-primary text-[20px]">storefront</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-semibold text-on-surface truncate">
                      Camila Fuentes · Café Lastarria SpA
                    </p>
                    <p className="text-[12px] text-on-surface-variant truncate">
                      "Cobramos un 40% más rápido en terraza con PayFácil SoftPOS"
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Login (RE-02) & Credential Recovery (RE-03) */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="w-full bg-surface-container-lowest rounded-xl p-6 md:p-10 shadow-sm relative overflow-hidden">
                {mode === 'login' ? (
                  <div id="login-container" className="transition-all duration-200">
                    <div className="mb-8">
                      <div className="flex items-center justify-between mb-2">
                        <h2 className="font-display text-[24px] leading-[32px] font-semibold text-on-surface">
                          Acceso al Portal de Comercios
                        </h2>
                        <span className="text-[11px] font-mono font-semibold text-primary">Portal Comercios</span>
                      </div>
                      <p className="text-[14px] text-on-surface-variant">
                        Gestiona tus cobros SoftPOS, terminales móviles y liquidaciones bancarias.
                      </p>
                    </div>

                    <form id="form-login" onSubmit={handleLoginSubmit} className="space-y-5">
                      <div>
                        <label
                          htmlFor="login-rut-email"
                          className="block text-[12px] font-semibold text-on-surface mb-2"
                        >
                          RUT o Correo Electrónico
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                            <span className="material-symbols-outlined text-[20px] text-outline">badge</span>
                          </div>
                          <input
                            id="login-rut-email"
                            name="identificador"
                            type="text"
                            required
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            placeholder="77.491.204-K o usuario@comercio.cl"
                            className="w-full h-12 pl-11 pr-4 rounded-lg bg-surface-container-low text-on-surface placeholder:text-outline-variant text-[14px] focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                          />
                        </div>
                        <span className="block mt-1.5 text-[11px] text-on-surface-variant">
                          Ingresa con RUT de empresa o representante legal
                        </span>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label htmlFor="login-password" className="text-[12px] font-semibold text-on-surface">
                            Contraseña Segura
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              setRecoverySent(false);
                              setMode('recovery');
                            }}
                            className="text-[12px] font-semibold text-primary hover:underline hover:text-primary-container focus:outline-none cursor-pointer"
                          >
                            ¿Olvidaste tu contraseña o RUT?
                          </button>
                        </div>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                            <span className="material-symbols-outlined text-[20px] text-outline">lock</span>
                          </div>
                          <input
                            id="login-password"
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••••••"
                            className="w-full h-12 pl-11 pr-12 rounded-lg bg-surface-container-low text-on-surface placeholder:text-outline-variant text-[14px] focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                          />
                          <button
                            id="toggle-pwd-btn"
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label="Mostrar u ocultar contraseña"
                            className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-outline hover:text-on-surface cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[20px]">
                              {showPassword ? 'visibility_off' : 'visibility'}
                            </span>
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <label className="flex items-center gap-2.5 cursor-pointer select-none">
                          <input
                            id="remember-device"
                            type="checkbox"
                            checked={rememberDevice}
                            onChange={(e) => setRememberDevice(e.target.checked)}
                            className="w-4 h-4 rounded text-primary focus:ring-primary bg-surface-container accent-primary cursor-pointer"
                          />
                          <span className="text-[12px] text-on-surface">
                            Recordar este dispositivo seguro por 30 días
                          </span>
                        </label>
                        <div className="flex items-center gap-1 text-primary shrink-0">
                          <span className="material-symbols-outlined text-[16px]">shield</span>
                          <span className="text-[11px] font-semibold whitespace-nowrap">2FA Activo</span>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3.5 px-6 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-[14px] font-semibold flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-[0.99] cursor-pointer"
                      >
                        <span>Ingresar a mi Comercio</span>
                        <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                      </button>
                    </form>

                    <div className="relative my-7 text-center">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full bg-surface-container h-[1px]" />
                      </div>
                      <span className="relative bg-surface-container-lowest px-4 text-[11px] font-semibold text-outline uppercase tracking-wider">
                        O ingresa rápidamente mediante
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
                      <button
                        type="button"
                        onClick={() => setAltAuthModal('claveunica')}
                        className="flex items-center justify-center gap-2.5 h-12 px-4 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-primary text-[20px]">account_box</span>
                        <span className="text-[13px] font-semibold whitespace-nowrap">ClaveÚnica</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setAltAuthModal('token')}
                        className="flex items-center justify-center gap-2.5 h-12 px-4 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-secondary text-[20px]">mobile_friendly</span>
                        <span className="text-[13px] font-semibold whitespace-nowrap">Token SoftPOS</span>
                      </button>
                    </div>

                    <div className="text-center pt-2">
                      <p className="text-[14px] text-on-surface-variant">
                        ¿Aún no tienes cuenta?{' '}
                        <a
                          href="#registro"
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate('registro');
                          }}
                          className="text-[14px] text-primary font-semibold hover:underline"
                        >
                          Regístrate gratis aquí
                        </a>
                      </p>
                    </div>
                  </div>
                ) : (
                  <div id="recovery-container" className="transition-all duration-200">
                    <div className="flex items-center justify-between mb-4">
                      <button
                        type="button"
                        onClick={() => {
                          setRecoverySent(false);
                          setMode('login');
                        }}
                        className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                        <span>Volver a Inicio de Sesión</span>
                      </button>
                      <span className="text-[11px] font-mono font-semibold text-primary">Recuperación</span>
                    </div>

                    <div className="mb-6">
                      <h2 className="font-display text-[24px] leading-[32px] font-semibold text-on-surface mb-2">
                        Recuperar Acceso a PayFácil
                      </h2>
                      <p className="text-[14px] text-on-surface-variant">
                        Selecciona el canal seguro para recibir las instrucciones de desbloqueo o restablecimiento de tu
                        clave.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-5">
                      <button
                        id="channel-email-btn"
                        type="button"
                        onClick={() => {
                          setRecoveryChannel('email');
                          setRecoverySent(false);
                        }}
                        className={`p-3.5 rounded-lg text-left bg-surface-container-low border-2 transition-all flex flex-col gap-1.5 cursor-pointer ${
                          recoveryChannel === 'email' ? 'border-primary/50' : 'border-transparent hover:bg-surface-container'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`material-symbols-outlined text-[20px] ${
                              recoveryChannel === 'email' ? 'text-primary' : 'text-on-surface-variant'
                            }`}
                          >
                            mail
                          </span>
                          <span
                            className={`text-[11px] font-semibold ${
                              recoveryChannel === 'email' ? 'text-primary' : 'text-on-surface-variant'
                            }`}
                          >
                            {recoveryChannel === 'email' ? 'Activo' : ''}
                          </span>
                        </div>
                        <span className="text-[13px] font-semibold text-on-surface">Correo Electrónico</span>
                        <span className="text-[11px] text-on-surface-variant">Enlace directo seguro</span>
                      </button>

                      <button
                        id="channel-sms-btn"
                        type="button"
                        onClick={() => {
                          setRecoveryChannel('sms');
                          setRecoverySent(false);
                        }}
                        className={`p-3.5 rounded-lg text-left bg-surface-container-low border-2 transition-all flex flex-col gap-1.5 cursor-pointer ${
                          recoveryChannel === 'sms' ? 'border-primary/50' : 'border-transparent hover:bg-surface-container'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`material-symbols-outlined text-[20px] ${
                              recoveryChannel === 'sms' ? 'text-primary' : 'text-on-surface-variant'
                            }`}
                          >
                            sms
                          </span>
                          <span
                            className={`text-[11px] font-semibold ${
                              recoveryChannel === 'sms' ? 'text-primary' : 'text-on-surface-variant'
                            }`}
                          >
                            {recoveryChannel === 'sms' ? 'Activo' : ''}
                          </span>
                        </div>
                        <span className="text-[13px] font-semibold text-on-surface">Código SMS</span>
                        <span className="text-[11px] text-on-surface-variant">Teléfono (+56 9...)</span>
                      </button>
                    </div>

                    <form id="form-recovery" onSubmit={handleRecoverySubmit} className="space-y-5">
                      <div>
                        <label
                          htmlFor="recovery-identifier"
                          className="block text-[12px] font-semibold text-on-surface mb-2"
                        >
                          {recoveryChannel === 'email'
                            ? 'RUT Empresa o Correo Registrado'
                            : 'Teléfono Móvil o RUT Registrado'}
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                            <span className="material-symbols-outlined text-[20px] text-outline">
                              {recoveryChannel === 'email' ? 'badge' : 'phone_iphone'}
                            </span>
                          </div>
                          <input
                            id="recovery-identifier"
                            name="recoveryId"
                            type="text"
                            required
                            value={recoveryIdentifier}
                            onChange={(e) => setRecoveryIdentifier(e.target.value)}
                            placeholder={
                              recoveryChannel === 'email'
                                ? 'ej: 76.234.567-8 o pagos@comercio.cl'
                                : 'ej: +56 9 8765 4321 o 76.234.567-8'
                            }
                            className="w-full h-12 pl-11 pr-4 rounded-lg bg-surface-container-low text-on-surface placeholder:text-outline-variant text-[14px] focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                          />
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-surface-container flex items-start gap-3">
                        <span className="material-symbols-outlined text-primary text-[22px] shrink-0 mt-0.5">
                          lock_clock
                        </span>
                        <div className="space-y-1">
                          <p className="text-[13px] font-semibold text-on-surface">Seguridad de Token Financiero</p>
                          <p className="text-[12px] text-on-surface-variant">
                            Tu token de recuperación tendrá validez de 15 minutos con cifrado bancario RSA-4096. No
                            solicitaremos claves por llamada.
                          </p>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3.5 px-6 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-[14px] font-semibold flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-[0.99] cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[20px]">send</span>
                        <span>Enviar Instrucciones de Desbloqueo</span>
                      </button>
                    </form>

                    {recoverySent && (
                      <div
                        id="recovery-success"
                        className="mt-4 p-4 rounded-xl bg-secondary-container text-on-secondary-container"
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="material-symbols-outlined text-[20px]">check_circle</span>
                          <span className="text-[13px] font-bold">Instrucciones enviadas con éxito</span>
                        </div>
                        <p className="text-[12px]">
                          Enviamos el enlace de recuperación para <strong>{recoveryIdentifier}</strong>. Si no lo
                          encuentras en 2 minutos, verifica la carpeta Spam.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <AuthFooter />

      {/* ClaveÚnica / Token SoftPOS Interactive Verification Modal */}
      {altAuthModal && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setAltAuthModal(null)}
        >
          <div
            className="bg-surface-container-lowest rounded-xl max-w-md w-full p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-11 h-11 rounded-xl bg-primary-fixed text-on-primary-fixed flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]">
                  {altAuthModal === 'claveunica' ? 'account_box' : 'mobile_friendly'}
                </span>
              </div>
              <div>
                <h3 className="font-display text-[18px] font-bold text-on-surface">
                  {altAuthModal === 'claveunica' ? 'Acceso con ClaveÚnica' : 'Validación Token SoftPOS'}
                </h3>
                <p className="text-[12px] text-on-surface-variant">
                  {altAuthModal === 'claveunica'
                    ? 'Autenticación oficial del Estado de Chile'
                    : 'Autorización biométrica en dispositivo'}
                </p>
              </div>
            </div>
            <p className="text-[14px] text-on-surface-variant leading-relaxed mb-5">
              {altAuthModal === 'claveunica'
                ? 'Confirma tu identidad asociada al comercio Café & Bistro Santiago (RUT 77.491.204-K) para acceder directamente al terminal NFC.'
                : 'Se ha validado el certificado criptográfico de tu dispositivo móvil vinculado al Terminal #4029.'}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAltAuthModal(null)}
                className="px-4 py-2.5 rounded-lg bg-surface-container-low text-on-surface text-[13px] font-semibold hover:bg-surface-container cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleAltAuthConfirm}
                className="px-5 py-2.5 rounded-lg bg-primary text-on-primary text-[13px] font-semibold hover:bg-primary-container cursor-pointer flex items-center gap-1.5"
              >
                <span>Confirmar e Ingresar</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
