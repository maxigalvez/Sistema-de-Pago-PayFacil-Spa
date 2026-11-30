import React, { useEffect, useRef, useState } from 'react';
import { AppScreen, MerchantProfile } from '../types';
import { ASSET_PATHS } from '../data/initialData';
import { OperationalFooter, OperationalHeader } from '../components/AppShell';

interface KycScreenProps {
  merchant: MerchantProfile;
  onUpdateMerchant: (updates: Partial<MerchantProfile>) => void;
  onNavigate: (screen: AppScreen) => void;
}

export const KycScreen: React.FC<KycScreenProps> = ({ merchant, onUpdateMerchant, onNavigate }) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [otpChannel, setOtpChannel] = useState<'sms' | 'email'>('sms');
  const [otpDigits, setOtpDigits] = useState<string[]>(['7', '2', '9', '4', '1', '8']);
  const [remainingSeconds, setRemainingSeconds] = useState(45);
  const [otpFeedback, setOtpFeedback] = useState('Código válido durante los próximos minutos');
  const [rescanningSide, setRescanningSide] = useState<'front' | 'back' | null>(null);
  const [bankName, setBankName] = useState(merchant.bankName);
  const [accountType, setAccountType] = useState(merchant.accountType);
  const [accountNumber, setAccountNumber] = useState(merchant.accountNumber);

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (step !== 2) return;
    if (remainingSeconds <= 0) return;
    const id = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [step, remainingSeconds]);

  const handleSwitchOtpChannel = (channel: 'sms' | 'email') => {
    setOtpChannel(channel);
    setRemainingSeconds(45);
    setOtpFeedback(
      channel === 'sms'
        ? `Código enviado por SMS al +56 9 ${merchant.phone}`
        : `Código enviado al correo ${merchant.email}`
    );
  };

  const handleResendOtp = () => {
    setRemainingSeconds(45);
    setOtpFeedback('Nuevo código de 6 dígitos enviado exitosamente.');
  };

  const handleOtpChange = (index: number, raw: string) => {
    const clean = raw.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = clean;
    setOtpDigits(next);
    if (clean && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleRescan = (side: 'front' | 'back') => {
    setRescanningSide(side);
    window.setTimeout(() => {
      setRescanningSide(null);
    }, 900);
  };

  const handleFinishKyc = () => {
    onUpdateMerchant({
      bankName,
      accountType,
      accountNumber,
    });
    setStep(5);
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <OperationalHeader
        currentScreen="kyc"
        merchant={merchant}
        counterMode={false}
        onToggleCounterMode={() => {}}
        onNavigate={onNavigate}
      />

      <main className="w-full flex-1 max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8 mt-24">
        <div className="flex flex-col w-full pb-10">
          {/* Operational Security Context Banner */}
          <div className="w-full flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6 bg-surface-container-low p-4 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <span className="material-symbols-outlined text-[20px]">shield</span>
              </div>
              <div>
                <p className="text-[14px] font-semibold text-on-surface">Validación de Identidad Obligatoria (KYC)</p>
                <p className="text-[12px] text-on-surface-variant">
                  Conforme a la normativa bancaria CMF y estándares PCI-DSS para liquidación en 24h.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 self-start md:self-auto px-3 py-1.5 bg-surface-container-highest/60 rounded-lg shrink-0">
              <span className="material-symbols-outlined text-[15px] text-primary">lock</span>
              <span className="text-[11px] font-semibold text-primary whitespace-nowrap">Cifrado Bancario 256-bit</span>
            </div>
          </div>

          {/* 4-Step Interactive Stepper */}
          <div className="w-full mb-8 px-1">
            <div className="grid grid-cols-4 relative items-center gap-2 md:gap-4">
              {[
                { num: 1, title: '1. Titular', sub: 'Datos base' },
                { num: 2, title: '2. OTP Seguro', sub: 'Verificación' },
                { num: 3, title: '3. Cédula & Facial', sub: 'Biometría' },
                { num: 4, title: '4. Cuenta Bancaria', sub: 'Cruce titular' },
              ].map((s) => {
                const isDone = step > s.num;
                const isActive = step === s.num;
                return (
                  <button
                    key={s.num}
                    type="button"
                    onClick={() => setStep(s.num as 1 | 2 | 3 | 4)}
                    className="group flex flex-col items-center text-center cursor-pointer focus:outline-none"
                  >
                    <div
                      id={`step-node-${s.num}`}
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                        isDone
                          ? 'bg-primary text-on-primary shadow-sm'
                          : isActive
                            ? 'bg-primary text-on-primary ring-4 ring-primary/20 shadow-sm'
                            : 'bg-surface-container-highest text-on-surface-variant'
                      }`}
                    >
                      {isDone ? (
                        <span className="material-symbols-outlined text-[18px]">check</span>
                      ) : (
                        <span className="text-[14px] font-bold tabular-nums">{s.num}</span>
                      )}
                    </div>
                    <span
                      className={`text-[11px] mt-2 font-semibold ${
                        isActive || isDone ? 'text-primary' : 'text-on-surface-variant'
                      }`}
                    >
                      {s.title}
                    </span>
                    <span className="hidden sm:inline text-[11px] text-on-surface-variant">{s.sub}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Multi-Step Card */}
          <div className="w-full max-w-[820px] mx-auto bg-surface-container-lowest rounded-xl shadow-sm p-5 sm:p-6 md:p-10">
            {/* STEP 1 */}
            {step === 1 && (
              <section id="step-view-1" className="flex flex-col gap-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-semibold text-primary uppercase tracking-wider">Paso 1 de 4</span>
                    <h2 className="font-display text-[24px] leading-[32px] font-semibold text-on-surface mt-1">
                      Datos Personales y de Negocio
                    </h2>
                    <p className="text-[14px] text-on-surface-variant mt-1">
                      Información base registrada para la emisión del SoftPOS.
                    </p>
                  </div>
                  <span className="text-[12px] font-semibold text-primary flex items-center gap-1 shrink-0">
                    <span className="material-symbols-outlined text-[16px]">verified</span> Validado
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-surface-container-low p-5 rounded-lg">
                  <div>
                    <span className="text-[11px] text-on-surface-variant">Nombre y Apellido</span>
                    <p className="text-[14px] font-semibold text-on-surface">{merchant.titularName}</p>
                  </div>
                  <div>
                    <span className="text-[11px] text-on-surface-variant">RUT / Cédula</span>
                    <p className="text-[14px] font-semibold font-mono text-on-surface tabular-nums">{merchant.rut}</p>
                  </div>
                  <div>
                    <span className="text-[11px] text-on-surface-variant">Teléfono Móvil</span>
                    <p className="text-[14px] font-semibold font-mono text-on-surface tabular-nums">
                      +56 9 {merchant.phone}
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] text-on-surface-variant">Correo Electrónico</span>
                    <p className="text-[14px] font-semibold text-on-surface">{merchant.email}</p>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-6 py-3 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-[14px] font-semibold transition-transform active:scale-[0.98] flex items-center gap-2 cursor-pointer"
                  >
                    <span>Continuar a Validación OTP</span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </button>
                </div>
              </section>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <section id="step-view-2" className="flex flex-col gap-6">
                <div>
                  <span className="text-[11px] font-semibold text-primary uppercase tracking-wider">Paso 2 de 4</span>
                  <h2 className="font-display text-[24px] leading-[32px] font-semibold text-on-surface mt-1">
                    Verificación por Código de Seguridad OTP
                  </h2>
                  <p className="text-[14px] text-on-surface-variant mt-1">
                    Hemos enviado un código dinámico de 6 dígitos para validar tu identidad celular y correo.
                  </p>
                </div>

                <div className="flex items-center gap-1.5 bg-surface-container-low p-1 rounded-lg max-w-md">
                  <button
                    id="tab-sms"
                    type="button"
                    onClick={() => handleSwitchOtpChannel('sms')}
                    className={`flex-1 py-2 px-3 rounded text-[12px] font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      otpChannel === 'sms'
                        ? 'bg-surface-container-lowest text-primary shadow-xs'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">sms</span>
                    <span>SMS (+56 9 {merchant.phone})</span>
                  </button>
                  <button
                    id="tab-email"
                    type="button"
                    onClick={() => handleSwitchOtpChannel('email')}
                    className={`flex-1 py-2 px-3 rounded text-[12px] font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      otpChannel === 'email'
                        ? 'bg-surface-container-lowest text-primary shadow-xs'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">mail</span>
                    <span>Correo Electrónico</span>
                  </button>
                </div>

                <div className="flex flex-col items-center gap-4 py-2">
                  <div className="flex items-center gap-2 sm:gap-3 justify-center w-full">
                    {otpDigits.map((digit, index) => (
                      <React.Fragment key={index}>
                        {index === 3 && <span className="text-on-surface-variant font-bold text-[20px]">-</span>}
                        <input
                          ref={(el) => {
                            otpRefs.current[index] = el;
                          }}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          value={digit}
                          onChange={(e) => handleOtpChange(index, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(index, e)}
                          aria-label={`Dígito OTP ${index + 1}`}
                          className="otp-input w-11 h-14 sm:w-14 sm:h-16 text-center text-[24px] font-display font-bold bg-surface-container-low text-on-surface rounded-lg focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary transition-all tabular-nums"
                        />
                      </React.Fragment>
                    ))}
                  </div>

                  <div id="otp-status-feedback" className="flex items-center gap-1.5 text-primary text-[12px] font-semibold">
                    <span className="material-symbols-outlined text-[16px]">lock_clock</span>
                    <span>{otpFeedback}</span>
                  </div>

                  <div className="flex items-center gap-2 text-on-surface-variant text-[12px]">
                    <span>¿No recibiste el mensaje?</span>
                    {remainingSeconds > 0 ? (
                      <span className="text-on-surface font-semibold tabular-nums">
                        Reenviar en{' '}
                        <span className="text-primary font-bold">
                          00:{remainingSeconds < 10 ? '0' : ''}
                          {remainingSeconds}
                        </span>
                        s
                      </span>
                    ) : (
                      <button
                        id="btn-resend-otp"
                        type="button"
                        onClick={handleResendOtp}
                        className="text-primary font-semibold hover:underline cursor-pointer"
                      >
                        Reenviar código ahora
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-lg text-on-surface-variant hover:bg-surface-container-low text-[13px] font-semibold transition-colors cursor-pointer"
                  >
                    Modificar teléfono o correo
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="w-full sm:w-auto px-6 py-3 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-[14px] font-semibold transition-transform active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Validar Código OTP</span>
                    <span className="material-symbols-outlined text-[18px]">verified</span>
                  </button>
                </div>
              </section>
            )}

            {/* STEP 3 */}
            {step === 3 && (
              <section id="step-view-3" className="flex flex-col gap-6">
                <div>
                  <span className="text-[11px] font-semibold text-primary uppercase tracking-wider">Paso 3 de 4</span>
                  <h2 className="font-display text-[24px] leading-[32px] font-semibold text-on-surface mt-1">
                    Cédula de Identidad y Biometría Facial
                  </h2>
                  <p className="text-[14px] text-on-surface-variant mt-1">
                    Digitalización de documento oficial (ambos lados) y comprobación de vida con cámara frontal.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Front ID Card Scanner */}
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[13px] font-semibold text-on-surface">1. Frente de Cédula / DNI</span>
                      <span className="text-[11px] font-semibold text-primary flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">check_circle</span>
                        {rescanningSide === 'front' ? 'Escaneando...' : 'Escaneado OK'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRescan('front')}
                      className="relative group h-44 rounded-xl bg-surface-container-low overflow-hidden flex flex-col justify-between p-4 text-left hover:bg-surface-container transition-colors border border-outline-variant/40 cursor-pointer"
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant">
                          República de Chile · Cédula de Identidad
                        </span>
                        <span className="material-symbols-outlined text-[18px] text-primary">
                          {rescanningSide === 'front' ? 'progress_activity' : 'sync'}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 my-auto">
                        <div className="w-12 h-14 rounded-md bg-surface-container-highest overflow-hidden shrink-0">
                          <img
                            src={ASSET_PATHS.kycSelfie}
                            alt="Foto cédula titular"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="space-y-0.5 min-w-0">
                          <p className="text-[12px] font-bold text-on-surface truncate uppercase">
                            {merchant.titularName}
                          </p>
                          <p className="text-[11px] font-mono text-primary font-semibold tabular-nums">
                            RUN {merchant.rut}
                          </p>
                          <p className="text-[10px] text-on-surface-variant">Nacionalidad Chilena · Vigente</p>
                        </div>
                      </div>

                      <div className="w-full flex justify-between items-center pt-1 border-t border-outline-variant/30">
                        <span className="text-[11px] font-semibold text-primary flex items-center gap-1">
                          <span className="material-symbols-outlined text-[15px]">document_scanner</span>
                          RUT Detectado y Validado
                        </span>
                        <span className="text-[10px] text-on-surface-variant">Toca para re-escanear</span>
                      </div>
                    </button>
                  </div>

                  {/* Back ID Card Scanner */}
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[13px] font-semibold text-on-surface">2. Reverso con Código OCR</span>
                      <span className="text-[11px] font-semibold text-primary flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">check_circle</span>
                        {rescanningSide === 'back' ? 'Leyendo MRZ...' : 'MRZ Leído'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRescan('back')}
                      className="relative group h-44 rounded-xl bg-surface-container-low overflow-hidden flex flex-col justify-between p-4 text-left hover:bg-surface-container transition-colors border border-outline-variant/40 cursor-pointer"
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant">
                          Lectura Óptica MRZ · N° Serie
                        </span>
                        <span className="material-symbols-outlined text-[18px] text-primary">
                          {rescanningSide === 'back' ? 'progress_activity' : 'sync'}
                        </span>
                      </div>

                      <div className="my-auto p-2.5 rounded-lg bg-surface-container-lowest/90 font-mono text-[10px] text-on-surface-variant leading-tight tracking-wider">
                        <p>INCHL5284910234&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;</p>
                        <p>9104128M3004124CHL&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;4</p>
                        <p className="text-primary font-semibold">SILVA&lt;VALDES&lt;&lt;MATIAS&lt;IGNACIO</p>
                      </div>

                      <div className="w-full flex justify-between items-center pt-1 border-t border-outline-variant/30">
                        <span className="text-[11px] font-semibold text-primary flex items-center gap-1">
                          <span className="material-symbols-outlined text-[15px]">check_circle</span>
                          Código de Serie Verificado
                        </span>
                        <span className="text-[10px] text-on-surface-variant">Toca para re-escanear</span>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Biometric Facial Verification Box */}
                <div className="bg-surface-container-low rounded-xl p-5 flex flex-col md:flex-row items-center gap-6">
                  <div className="relative w-32 h-32 rounded-full overflow-hidden shrink-0 shadow-md ring-4 ring-primary/25">
                    <img
                      src={ASSET_PATHS.kycSelfie}
                      alt="Verificación biométrica facial del titular"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 flex flex-col gap-1.5 text-center md:text-left">
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                      <span className="font-display text-[20px] font-semibold text-on-surface">
                        Validación Biométrica Facial
                      </span>
                      <span className="text-[12px] font-semibold text-primary tabular-nums">99,8% Coincidencia</span>
                    </div>
                    <p className="text-[13px] text-on-surface-variant leading-relaxed">
                      Prueba de vida completada exitosamente. Se corroboró la correlación entre la selfie biométrica y la
                      fotografía oficial del documento de identidad.
                    </p>
                    <div className="flex items-center justify-center md:justify-start gap-2 mt-1">
                      <span className="text-[12px] text-primary flex items-center gap-1 font-semibold">
                        <span className="material-symbols-outlined text-[16px]">verified_user</span>
                        Sin indicios de manipulación
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-lg text-on-surface-variant hover:bg-surface-container-low text-[13px] font-semibold transition-colors cursor-pointer"
                  >
                    Volver a OTP
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="w-full sm:w-auto px-6 py-3 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-[14px] font-semibold transition-transform active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Confirmar Identidad y Vincular Cuenta</span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </button>
                </div>
              </section>
            )}

            {/* STEP 4 */}
            {step === 4 && (
              <section id="step-view-4" className="flex flex-col gap-6">
                <div>
                  <span className="text-[11px] font-semibold text-primary uppercase tracking-wider">Paso 4 de 4</span>
                  <h2 className="font-display text-[24px] leading-[32px] font-semibold text-on-surface mt-1">
                    Verificación de Cuenta Bancaria de Destino
                  </h2>
                  <p className="text-[14px] text-on-surface-variant mt-1">
                    Para habilitar transferencias automáticas en &lt;24 horas, la cuenta debe coincidir 100% con la
                    identidad validada.
                  </p>
                </div>

                <div className="bg-surface-container-low p-5 rounded-xl flex flex-col gap-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-[13px] text-on-surface font-semibold flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-primary text-[20px]">fact_check</span>
                      Cruce de Identidad en Tiempo Real
                    </span>
                    <span
                      id="re05-badge"
                      className="text-[12px] font-bold text-primary flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-[15px]">check_circle</span>
                      Coincidencia 100% Exitosa
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-on-surface">
                    <div className="bg-surface-container-lowest p-4 rounded-lg flex flex-col gap-1.5">
                      <span className="text-[11px] text-on-surface-variant uppercase font-semibold">
                        Identidad KYC Verificada
                      </span>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] text-on-surface-variant">Titular:</span>
                        <span className="text-[12px] font-semibold text-right uppercase">{merchant.titularName}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] text-on-surface-variant">RUT:</span>
                        <span className="text-[12px] font-semibold font-mono tabular-nums">{merchant.rut}</span>
                      </div>
                    </div>

                    <div className="bg-surface-container-lowest p-4 rounded-lg flex flex-col gap-1.5">
                      <span className="text-[11px] text-on-surface-variant uppercase font-semibold">
                        Titular Cuenta Bancaria
                      </span>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] text-on-surface-variant">Titular Cta:</span>
                        <span className="text-[12px] font-semibold text-primary text-right uppercase">
                          {merchant.titularName}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] text-on-surface-variant">RUT Registrado:</span>
                        <span className="text-[12px] font-semibold font-mono text-primary tabular-nums">
                          {merchant.rut}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-semibold text-on-surface-variant">Banco Receptor</label>
                      <select
                        value={bankName}
                        onChange={(e) => setBankName(e.target.value)}
                        className="h-12 px-3 rounded-lg bg-surface-container-lowest text-on-surface text-[14px] focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                      >
                        <option>Banco de Chile / Edwards</option>
                        <option>Banco Santander</option>
                        <option>Banco Estado (CuentaRUT)</option>
                        <option>BCI</option>
                        <option>Scotiabank</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-semibold text-on-surface-variant">Tipo de Cuenta</label>
                      <select
                        value={accountType}
                        onChange={(e) => setAccountType(e.target.value)}
                        className="h-12 px-3 rounded-lg bg-surface-container-lowest text-on-surface text-[14px] focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                      >
                        <option>Cuenta Corriente</option>
                        <option>Cuenta Vista / Nómina</option>
                        <option>Cuenta de Ahorro</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-semibold text-on-surface-variant">Número de Cuenta</label>
                      <input
                        type="text"
                        value={accountNumber}
                        onChange={(e) => setAccountNumber(e.target.value)}
                        className="h-12 px-3 rounded-lg bg-surface-container-lowest text-on-surface font-mono text-[14px] tabular-nums focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-secondary-container/30 flex items-start gap-3">
                  <span className="material-symbols-outlined text-primary text-[24px] shrink-0 mt-0.5">bolt</span>
                  <div className="flex flex-col">
                    <span className="text-[13px] text-on-surface font-semibold">
                      Liquidaciones Automáticas en menos de 24 Horas Hábiles
                    </span>
                    <span className="text-[12px] text-on-surface-variant">
                      Al haber validado el 100% de la identidad contra la entidad financiera, las ventas cobradas mediante
                      NFC se acreditarán a las 06:00 AM del día siguiente sin retenciones manuales.
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-lg text-on-surface-variant hover:bg-surface-container-low text-[13px] font-semibold transition-colors cursor-pointer"
                  >
                    Revisar Cédula
                  </button>
                  <button
                    type="button"
                    onClick={handleFinishKyc}
                    className="w-full sm:w-auto px-6 py-3 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-[14px] font-semibold transition-transform active:scale-[0.98] flex items-center justify-center gap-2 shadow-md cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">verified</span>
                    <span>Aprobar Terminal &amp; Comenzar Cobros</span>
                  </button>
                </div>
              </section>
            )}

            {/* STEP 5: SUCCESS */}
            {step === 5 && (
              <section id="step-view-success" className="flex flex-col items-center text-center py-6 gap-5">
                <div className="w-16 h-16 rounded-full bg-secondary-container flex items-center justify-center text-primary shadow-md">
                  <span className="material-symbols-outlined text-[36px]">done_all</span>
                </div>
                <div>
                  <h2 className="font-display text-[32px] leading-[40px] font-bold text-on-surface">
                    ¡Terminal SoftPOS Habilitado!
                  </h2>
                  <p className="text-[15px] text-on-surface-variant max-w-md mx-auto mt-1.5">
                    Tu cuenta ha sido validada con éxito. Ya puedes recibir pagos con tarjeta de crédito, débito y prepago
                    vía NFC.
                  </p>
                </div>

                <div className="bg-surface-container-low p-4 rounded-lg max-w-sm w-full text-left flex flex-col gap-2 text-on-surface">
                  <div className="flex justify-between text-[12px]">
                    <span className="text-on-surface-variant">Comercio:</span>
                    <span className="font-bold">{merchant.businessName}</span>
                  </div>
                  <div className="flex justify-between text-[12px]">
                    <span className="text-on-surface-variant">ID Comercio:</span>
                    <span className="font-mono font-bold">{merchant.merchantCode}</span>
                  </div>
                  <div className="flex justify-between text-[12px]">
                    <span className="text-on-surface-variant">Depósito automático:</span>
                    <span className="text-primary font-semibold">Activo (&lt;24h)</span>
                  </div>
                  <div className="flex justify-between text-[12px]">
                    <span className="text-on-surface-variant">Estado de Terminal:</span>
                    <span className="text-primary font-semibold">Listo para cobro</span>
                  </div>
                </div>

                <a
                  href="#cobro"
                  data-path="cobro-nfc-inmediato"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('cobro');
                  }}
                  className="mt-2 px-6 py-3.5 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-[14px] font-semibold shadow-md transition-transform active:scale-[0.98] flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-[20px]">contactless</span>
                  <span>Ir a Cobro NFC Inmediato</span>
                </a>
              </section>
            )}
          </div>

          <div className="mt-6 max-w-[820px] mx-auto w-full flex items-center justify-center gap-1.5 text-on-surface-variant text-[12px] font-medium text-center">
            <span className="material-symbols-outlined text-primary text-[18px]">lock</span>
            <span>Protegido por biometría y cifrado bancario extremo a extremo</span>
          </div>
        </div>
      </main>

      <OperationalFooter />
    </div>
  );
};
