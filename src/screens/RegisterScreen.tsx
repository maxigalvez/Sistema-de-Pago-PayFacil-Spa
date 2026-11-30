import React, { useState } from 'react';
import { AppScreen, MerchantProfile } from '../types';
import { ASSET_PATHS, formatChileanPhone, formatRut, isValidRut } from '../data/initialData';
import { AuthFooter, AuthHeader } from '../components/AppShell';

interface RegisterScreenProps {
  merchant: MerchantProfile;
  onRegisterComplete: (updates: Partial<MerchantProfile>) => void;
  onNavigate: (screen: AppScreen) => void;
}

export const RegisterScreen: React.FC<RegisterScreenProps> = ({
  merchant,
  onRegisterComplete,
  onNavigate,
}) => {
  const [nombreTitular, setNombreTitular] = useState('');
  const [rutTitular, setRutTitular] = useState('');
  const [telefonoMovil, setTelefonoMovil] = useState('');
  const [emailComercio, setEmailComercio] = useState('');
  const [nombreNegocio, setNombreNegocio] = useState('');
  const [tipoContribuyente, setTipoContribuyente] = useState('');
  const [giroComercial, setGiroComercial] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptKyc, setAcceptKyc] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const rutFormattedLength = rutTitular.length;
  const rutIsValid = rutFormattedLength >= 10 && isValidRut(rutTitular);
  const rutIsInvalid = rutFormattedLength >= 10 && !isValidRut(rutTitular);

  const hasLength = password.length >= 8;
  const hasNumber = /[0-9]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  const passwordsMatch = passwordConfirm.length > 0 && password === passwordConfirm;

  const handleRutChange = (val: string) => {
    setRutTitular(formatRut(val));
  };

  const handlePhoneChange = (val: string) => {
    setTelefonoMovil(formatChileanPhone(val));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (rutTitular && !isValidRut(rutTitular)) {
      setFormError('Por favor ingresa un RUT chileno válido con dígito verificador.');
      return;
    }

    if (password !== passwordConfirm) {
      setFormError('Las contraseñas ingresadas no coinciden.');
      return;
    }

    if (!(hasLength && hasNumber && hasUpper && hasSymbol)) {
      setFormError('La contraseña debe cumplir con los 4 requisitos mínimos de seguridad.');
      return;
    }

    onRegisterComplete({
      titularName: nombreTitular.trim() || merchant.titularName,
      rut: rutTitular.trim() || merchant.rut,
      phone: telefonoMovil.trim() || merchant.phone,
      email: emailComercio.trim() || merchant.email,
      businessName: nombreNegocio.trim() || merchant.businessName,
      taxpayerType: tipoContribuyente || merchant.taxpayerType,
      businessCategory: giroComercial || merchant.businessCategory,
    });
    onNavigate('kyc');
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col justify-between">
      <AuthHeader />

      <main className="w-full pt-16 bg-surface flex-1 flex flex-col justify-center">
        <div className="relative w-full overflow-hidden">
          <div className="absolute -top-32 right-12 w-96 h-96 bg-primary-fixed/20 rounded-full blur-3xl pointer-events-none -z-10" />
          <div className="absolute top-1/2 -left-20 w-80 h-80 bg-secondary-container/20 rounded-full blur-3xl pointer-events-none -z-10" />

          <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-8 md:py-10">
            {/* Stepper / Onboarding Flow Header */}
            <section className="mb-8">
              <div className="max-w-3xl mb-6">
                <p className="text-[12px] font-semibold text-primary mb-2">
                  Alta de Comercio 100% Digital · Chile
                </p>
                <h1 className="font-display text-[32px] leading-[40px] font-bold text-on-surface tracking-tight text-balance">
                  Crea tu Cuenta Comercial PayFácil
                </h1>
                <p className="text-[16px] leading-[24px] text-on-surface-variant mt-1.5">
                  Comienza a cobrar con tecnología SoftPOS NFC desde tu smartphone hoy mismo sin costos fijos ni
                  terminales adicionales.
                </p>
              </div>

              <nav aria-label="Progreso de Onboarding" className="w-full bg-surface-container-lowest rounded-xl p-4 shadow-sm">
                <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <li className="flex items-center gap-3 bg-surface-container-low p-2.5 rounded-lg">
                    <div className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center font-display text-[18px] font-bold shrink-0 shadow-sm">
                      1
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[11px] uppercase tracking-wider text-primary font-semibold">
                        Paso 1 · Activo
                      </span>
                      <p className="text-[13px] text-on-surface truncate font-semibold">Datos Personales y Acceso</p>
                    </div>
                  </li>
                  <li className="flex items-center gap-3 p-2.5 rounded-lg opacity-75">
                    <div className="w-9 h-9 rounded-full bg-surface-container text-on-surface-variant flex items-center justify-center font-display text-[18px] font-semibold shrink-0">
                      2
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[11px] uppercase tracking-wider text-on-surface-variant">Paso 2</span>
                      <p className="text-[13px] text-on-surface truncate">Comercio y Rubro</p>
                    </div>
                  </li>
                  <li className="flex items-center gap-3 p-2.5 rounded-lg opacity-75">
                    <div className="w-9 h-9 rounded-full bg-surface-container text-on-surface-variant flex items-center justify-center font-display text-[18px] font-semibold shrink-0">
                      3
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[11px] uppercase tracking-wider text-on-surface-variant">Paso 3</span>
                      <p className="text-[13px] text-on-surface truncate">Validación KYC &amp; Cédula</p>
                    </div>
                  </li>
                  <li className="flex items-center gap-3 p-2.5 rounded-lg opacity-75">
                    <div className="w-9 h-9 rounded-full bg-surface-container text-on-surface-variant flex items-center justify-center font-display text-[18px] font-semibold shrink-0">
                      4
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[11px] uppercase tracking-wider text-on-surface-variant">Paso 4</span>
                      <p className="text-[13px] text-on-surface truncate">Cuenta Bancaria 24h</p>
                    </div>
                  </li>
                </ol>
              </nav>
            </section>

            {/* Main Layout: Form (8 cols) + Value Stack (4 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 bg-surface-container-lowest rounded-xl p-6 md:p-8 shadow-md">
                <form id="registroPayfacilForm" onSubmit={handleSubmit} className="flex flex-col gap-8">
                  {/* SECCIÓN A */}
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between pb-1">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-full bg-primary-fixed text-on-primary-fixed flex items-center justify-center text-[12px] font-bold">
                          A
                        </span>
                        <h2 className="font-display text-[20px] font-semibold text-on-surface">
                          Datos del Titular / Representante Legal
                        </h2>
                      </div>
                      <span className="text-[11px] font-medium text-on-surface-variant">Información fiscal CMF</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5 md:col-span-2">
                        <label htmlFor="nombreTitular" className="text-[12px] font-semibold text-on-surface">
                          Nombres y Apellidos Completos *
                        </label>
                        <div className="relative">
                          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px]">
                            person
                          </span>
                          <input
                            id="nombreTitular"
                            name="nombreTitular"
                            type="text"
                            required
                            value={nombreTitular}
                            onChange={(e) => setNombreTitular(e.target.value)}
                            placeholder="Ej. Constanza Silva Morales"
                            className="w-full h-12 pl-11 pr-4 bg-surface-container-low text-on-surface rounded-lg text-[14px] focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary transition-all placeholder:text-outline"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <div className="flex justify-between items-center">
                          <label htmlFor="rutTitular" className="text-[12px] font-semibold text-on-surface">
                            RUT Titular *
                          </label>
                          {rutIsValid && (
                            <span id="rutFeedback" className="text-[11px] font-semibold text-primary">
                              ✓ RUT Válido
                            </span>
                          )}
                          {rutIsInvalid && (
                            <span id="rutFeedback" className="text-[11px] font-medium text-error">
                              RUT inválido
                            </span>
                          )}
                        </div>
                        <div className="relative">
                          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px]">
                            badge
                          </span>
                          <input
                            id="rutTitular"
                            name="rutTitular"
                            type="text"
                            maxLength={12}
                            required
                            value={rutTitular}
                            onChange={(e) => handleRutChange(e.target.value)}
                            placeholder="16.482.903-K"
                            className="w-full h-12 pl-11 pr-4 bg-surface-container-low text-on-surface rounded-lg text-[14px] font-mono tabular-nums focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary transition-all placeholder:text-outline"
                          />
                        </div>
                        <span className="text-[11px] text-on-surface-variant">Con puntos y guión verificador</span>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="telefonoMovil" className="text-[12px] font-semibold text-on-surface">
                          Teléfono Celular (Validación SMS) *
                        </label>
                        <div className="relative flex items-center">
                          <div className="absolute left-3 flex items-center gap-1 text-on-surface-variant text-[12px] font-semibold pointer-events-none">
                            <span className="material-symbols-outlined text-[18px]">smartphone</span>
                            <span>+56 9</span>
                          </div>
                          <input
                            id="telefonoMovil"
                            name="telefonoMovil"
                            type="tel"
                            maxLength={9}
                            required
                            value={telefonoMovil}
                            onChange={(e) => handlePhoneChange(e.target.value)}
                            placeholder="8765 4321"
                            className="w-full h-12 pl-20 pr-4 bg-surface-container-low text-on-surface rounded-lg text-[14px] font-mono tabular-nums focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary transition-all placeholder:text-outline"
                          />
                        </div>
                        <span className="text-[11px] text-on-surface-variant">Enviaremos código OTP en el paso KYC</span>
                      </div>

                      <div className="flex flex-col gap-1.5 md:col-span-2">
                        <label htmlFor="emailComercio" className="text-[12px] font-semibold text-on-surface">
                          Correo Electrónico Comercial *
                        </label>
                        <div className="relative">
                          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px]">
                            alternate_email
                          </span>
                          <input
                            id="emailComercio"
                            name="emailComercio"
                            type="email"
                            required
                            value={emailComercio}
                            onChange={(e) => setEmailComercio(e.target.value)}
                            placeholder="contacto@tunegocio.cl"
                            className="w-full h-12 pl-11 pr-4 bg-surface-container-low text-on-surface rounded-lg text-[14px] focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary transition-all placeholder:text-outline"
                          />
                        </div>
                        <span className="text-[11px] text-on-surface-variant">
                          Recibirás comprobantes de venta y resúmenes diarios
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* SECCIÓN B */}
                  <div className="flex flex-col gap-4 bg-surface-container-low/50 p-5 rounded-xl">
                    <div className="flex items-center justify-between pb-1">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-full bg-primary-fixed text-on-primary-fixed flex items-center justify-center text-[12px] font-bold">
                          B
                        </span>
                        <h2 className="font-display text-[20px] font-semibold text-on-surface">
                          Datos del Negocio o Comercio
                        </h2>
                      </div>
                      <span className="text-[11px] font-medium text-on-surface-variant">Identidad SoftPOS</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5 md:col-span-2">
                        <label htmlFor="nombreNegocio" className="text-[12px] font-semibold text-on-surface">
                          Razón Social o Nombre de Fantasía *
                        </label>
                        <div className="relative">
                          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px]">
                            storefront
                          </span>
                          <input
                            id="nombreNegocio"
                            name="nombreNegocio"
                            type="text"
                            required
                            value={nombreNegocio}
                            onChange={(e) => setNombreNegocio(e.target.value)}
                            placeholder="Ej. Café & Bistro Santiago"
                            className="w-full h-12 pl-11 pr-4 bg-surface-container-lowest text-on-surface rounded-lg text-[14px] focus:outline-none focus:ring-2 focus:ring-primary transition-all placeholder:text-outline"
                          />
                        </div>
                        <span className="text-[11px] text-on-surface-variant">
                          Este nombre aparecerá en el voucher electrónico de tus clientes
                        </span>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="tipoContribuyente" className="text-[12px] font-semibold text-on-surface">
                          Tipo de Contribuyente *
                        </label>
                        <div className="relative">
                          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px]">
                            corporate_fare
                          </span>
                          <select
                            id="tipoContribuyente"
                            name="tipoContribuyente"
                            required
                            value={tipoContribuyente}
                            onChange={(e) => setTipoContribuyente(e.target.value)}
                            className="w-full h-12 pl-11 pr-10 bg-surface-container-lowest text-on-surface rounded-lg text-[14px] focus:outline-none focus:ring-2 focus:ring-primary appearance-none transition-all cursor-pointer"
                          >
                            <option value="" disabled>
                              Selecciona tu categoría
                            </option>
                            <option value="natural">Persona Natural con Giro / Boleta Honorarios</option>
                            <option value="juridica">Persona Jurídica (SpA, Ltda, EIRL)</option>
                            <option value="familiar">Microempresa Familiar (Ley MEF)</option>
                            <option value="informal">Emprendimiento Inicial (Sin Inicio Actividades SII)</option>
                          </select>
                          <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none text-[20px]">
                            expand_more
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="giroComercial" className="text-[12px] font-semibold text-on-surface">
                          Giro o Rubro Comercial *
                        </label>
                        <div className="relative">
                          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px]">
                            category
                          </span>
                          <select
                            id="giroComercial"
                            name="giroComercial"
                            required
                            value={giroComercial}
                            onChange={(e) => setGiroComercial(e.target.value)}
                            className="w-full h-12 pl-11 pr-10 bg-surface-container-lowest text-on-surface rounded-lg text-[14px] focus:outline-none focus:ring-2 focus:ring-primary appearance-none transition-all cursor-pointer"
                          >
                            <option value="" disabled>
                              Selecciona actividad
                            </option>
                            <option value="gastronomia">Gastronomía, Cafetería y Restaurantes</option>
                            <option value="minimarket">Minimarket, Botillería y Abarrotes</option>
                            <option value="retail">Comercio Minorista / Vestuario</option>
                            <option value="servicios">Servicios Profesionales y Técnicos</option>
                            <option value="salud_belleza">Belleza, Estética y Bienestar</option>
                            <option value="otro">Otro Rubro</option>
                          </select>
                          <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none text-[20px]">
                            expand_more
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* SECCIÓN C */}
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between pb-1">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-full bg-primary-fixed text-on-primary-fixed flex items-center justify-center text-[12px] font-bold">
                          C
                        </span>
                        <h2 className="font-display text-[20px] font-semibold text-on-surface">
                          Credenciales de Acceso Seguras
                        </h2>
                      </div>
                      <div className="flex items-center gap-1 text-primary">
                        <span className="material-symbols-outlined text-[16px]">lock</span>
                        <span className="text-[11px] font-semibold">Cifrado de Alto Nivel</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="password" className="text-[12px] font-semibold text-on-surface">
                          Crear Contraseña Maestra *
                        </label>
                        <div className="relative">
                          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px]">
                            key
                          </span>
                          <input
                            id="password"
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••••••"
                            className="w-full h-12 pl-11 pr-11 bg-surface-container-low text-on-surface rounded-lg text-[14px] focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary transition-all placeholder:text-outline"
                          />
                          <button
                            id="togglePasswordBtn"
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label="Mostrar u ocultar contraseña"
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface transition-colors p-1 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[20px]">
                              {showPassword ? 'visibility_off' : 'visibility'}
                            </span>
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="passwordConfirm" className="text-[12px] font-semibold text-on-surface">
                          Confirmar Contraseña *
                        </label>
                        <div className="relative">
                          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px]">
                            lock_reset
                          </span>
                          <input
                            id="passwordConfirm"
                            name="passwordConfirm"
                            type={showPassword ? 'text' : 'password'}
                            required
                            value={passwordConfirm}
                            onChange={(e) => setPasswordConfirm(e.target.value)}
                            placeholder="••••••••••••"
                            className="w-full h-12 pl-11 pr-11 bg-surface-container-low text-on-surface rounded-lg text-[14px] focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary transition-all placeholder:text-outline"
                          />
                          <span
                            className={`material-symbols-outlined absolute right-3.5 top-1/2 -translate-y-1/2 text-[20px] ${
                              !passwordConfirm
                                ? 'text-outline'
                                : passwordsMatch
                                  ? 'text-primary'
                                  : 'text-error'
                            }`}
                          >
                            {!passwordConfirm ? 'remove' : passwordsMatch ? 'check_circle' : 'cancel'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-surface-container-low p-3.5 rounded-lg flex flex-col gap-2">
                      <span className="text-[11px] font-semibold text-on-surface-variant">
                        Requisitos de seguridad mínimos:
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {[
                          { ok: hasLength, label: '8+ caracteres' },
                          { ok: hasNumber, label: 'Al menos 1 número' },
                          { ok: hasUpper, label: '1 Mayúscula' },
                          { ok: hasSymbol, label: '1 Símbolo especial' },
                        ].map((rule) => (
                          <div
                            key={rule.label}
                            className={`flex items-center gap-1.5 text-[12px] transition-colors ${
                              rule.ok ? 'text-primary font-medium' : 'text-on-surface-variant'
                            }`}
                          >
                            <span
                              className={`material-symbols-outlined text-[16px] ${
                                rule.ok ? 'text-primary' : 'text-outline'
                              }`}
                            >
                              {rule.ok ? 'check_circle' : 'radio_button_unchecked'}
                            </span>
                            <span>{rule.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Legal Consent */}
                  <div className="flex flex-col gap-3 pt-1">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        id="checkTerminos"
                        type="checkbox"
                        required
                        checked={acceptTerms}
                        onChange={(e) => setAcceptTerms(e.target.checked)}
                        className="mt-1 w-4 h-4 rounded text-primary focus:ring-primary bg-surface-container cursor-pointer accent-primary"
                      />
                      <span className="text-[12px] text-on-surface leading-relaxed">
                        Acepto los Términos de Servicio, la tarifa estándar SoftPOS del{' '}
                        <strong className="font-semibold">1,49% + IVA (1,77% final)</strong> por transacción sin costos
                        fijos, y las Políticas de Privacidad.
                      </span>
                    </label>
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        id="checkKyc"
                        type="checkbox"
                        required
                        checked={acceptKyc}
                        onChange={(e) => setAcceptKyc(e.target.checked)}
                        className="mt-1 w-4 h-4 rounded text-primary focus:ring-primary bg-surface-container cursor-pointer accent-primary"
                      />
                      <span className="text-[12px] text-on-surface leading-relaxed">
                        Autorizo el proceso de{' '}
                        <strong className="font-semibold">Validación Biométrica de Identidad (KYC)</strong> y cotejo de
                        antecedentes comerciales conforme a las directrices de la Comisión para el Mercado Financiero
                        (CMF).
                      </span>
                    </label>
                  </div>

                  {formError && (
                    <div className="p-3.5 rounded-lg bg-error-container text-on-error-container text-[13px] font-medium flex items-center gap-2">
                      <span className="material-symbols-outlined text-[18px]">error</span>
                      <span>{formError}</span>
                    </div>
                  )}

                  <div className="flex flex-col gap-4 pt-1">
                    <div className="flex items-center gap-3 p-3.5 bg-surface-container rounded-lg">
                      <span className="material-symbols-outlined text-primary text-[24px] shrink-0">verified_user</span>
                      <div className="min-w-0">
                        <p className="text-[12px] font-semibold text-on-surface">
                          Paso Inmediato: Validación Biométrica KYC
                        </p>
                        <p className="text-[12px] text-on-surface-variant">
                          Ten a mano tu cédula de identidad vigente y tu cámara disponible para la prueba selfie de vida.
                        </p>
                      </div>
                    </div>

                    <button
                      id="submitBtn"
                      type="submit"
                      className="w-full bg-primary hover:bg-primary-container text-on-primary py-4 px-6 rounded-lg text-[14px] font-semibold flex items-center justify-center gap-2 shadow-md hover:shadow-lg active:scale-[0.99] transition-all cursor-pointer"
                    >
                      <span>Crear Cuenta y Continuar a Validación de Identidad (KYC)</span>
                      <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                    </button>

                    <div className="text-center">
                      <p className="text-[14px] text-on-surface-variant">
                        ¿Ya tienes una cuenta comercial PayFácil?{' '}
                        <a
                          href="#login"
                          data-path="login"
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate('login');
                          }}
                          className="text-primary font-semibold hover:underline ml-1"
                        >
                          Inicia sesión aquí
                        </a>
                      </p>
                    </div>
                  </div>
                </form>
              </div>

              {/* Right Sidebar: Value Proposition & Trust */}
              <aside className="lg:col-span-4 flex flex-col gap-4">
                <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-4 overflow-hidden relative">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] uppercase tracking-wider text-primary font-semibold">
                      Ventajas PayFácil
                    </span>
                    <span className="text-[11px] font-semibold text-on-primary-fixed">Sin hardware extra</span>
                  </div>

                  <div className="relative w-full h-44 rounded-lg overflow-hidden bg-surface-container">
                    <img
                      src={ASSET_PATHS.softposCafe}
                      alt="Comercio en Santiago cobrando con smartphone NFC"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex items-end p-3">
                      <div className="flex items-center gap-2 text-white">
                        <span className="material-symbols-outlined text-[20px] text-secondary-fixed">contactless</span>
                        <span className="text-[12px] font-medium">Cobro Contactless directo en tu móvil</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-primary-fixed text-on-primary-fixed flex items-center justify-center shrink-0 mt-0.5">
                        <span className="material-symbols-outlined text-[16px]">check</span>
                      </div>
                      <div>
                        <h3 className="text-[13px] font-semibold text-on-surface">100% Digital y Libre de Equipos</h3>
                        <p className="text-[12px] text-on-surface-variant">
                          Sin arriendos mensuales de hardware, sin cables ni contratos de permanencia forzada.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-primary-fixed text-on-primary-fixed flex items-center justify-center shrink-0 mt-0.5">
                        <span className="material-symbols-outlined text-[16px]">bolt</span>
                      </div>
                      <div>
                        <h3 className="text-[13px] font-semibold text-on-surface">Activación NFC en minutos</h3>
                        <p className="text-[12px] text-on-surface-variant">
                          Superada la verificación biométrica KYC, tu teléfono queda habilitado para cobrar tarjetas Visa y
                          Mastercard.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-primary-fixed text-on-primary-fixed flex items-center justify-center shrink-0 mt-0.5">
                        <span className="material-symbols-outlined text-[16px]">account_balance</span>
                      </div>
                      <div>
                        <h3 className="text-[13px] font-semibold text-on-surface">Liquidación en 24 Horas Hábiles</h3>
                        <p className="text-[12px] text-on-surface-variant">
                          Transferencia directa a cualquier cuenta bancaria chilena (Cuenta Corriente o CuentaRUT).
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Transparent Rate Card */}
                <div className="bg-surface-container-low rounded-xl p-6 shadow-sm flex flex-col gap-3">
                  <div className="flex items-center gap-2 text-on-surface">
                    <span className="material-symbols-outlined text-primary text-[22px]">price_check</span>
                    <h3 className="font-display text-[20px] font-semibold">Tarifa Simple y Clara</h3>
                  </div>
                  <p className="text-[12px] text-on-surface-variant">
                    Sin letra chica ni costos ocultos de mantención de plataforma.
                  </p>
                  <div className="bg-surface-container-lowest p-4 rounded-lg flex items-baseline justify-between shadow-sm mt-1">
                    <div>
                      <span className="block text-[11px] text-on-surface-variant">Comisión por venta</span>
                      <span className="font-display text-[32px] text-primary font-bold tabular-nums">1,49%</span>
                      <span className="text-[11px] text-on-surface-variant ml-1">+ IVA</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[12px] font-semibold text-on-secondary-container">
                        Débito &amp; Crédito
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-on-surface-variant text-[11px] px-1 tabular-nums">
                    <span>
                      Costo mensual fijo: <strong>$0 CLP</strong>
                    </span>
                    <span>
                      Costo por retiro: <strong>$0 CLP</strong>
                    </span>
                  </div>
                </div>

                {/* Compliance Badges */}
                <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-3">
                  <span className="text-[11px] uppercase tracking-wider text-on-surface-variant font-semibold">
                    Seguridad y Respaldo Institucional
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { icon: 'encrypted', title: 'Cifrado 256-bit', sub: 'End-to-End' },
                      { icon: 'policy', title: 'Norma CMF', sub: 'Ley Fintech Chile' },
                      { icon: 'security', title: 'PCI-DSS Nivel 1', sub: 'Certificación Máxima' },
                      { icon: 'contactless', title: 'EMVCo SoftPOS', sub: 'Visa & Mastercard' },
                    ].map((badge) => (
                      <div key={badge.title} className="flex items-center gap-2 p-2.5 bg-surface-container-low rounded-lg">
                        <span className="material-symbols-outlined text-primary text-[20px]">{badge.icon}</span>
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-on-surface truncate">{badge.title}</p>
                          <p className="text-[10px] text-on-surface-variant truncate">{badge.sub}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Testimonial */}
                <div className="bg-surface-container p-4 rounded-xl flex items-center gap-3">
                  <img
                    src={ASSET_PATHS.bakeryOwner}
                    alt="Marcela Torres, dueña de Repostería Dulce Sur"
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-full object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[12px] text-on-surface italic line-clamp-2">
                      "Dejé el arriendo de terminales caros. Con PayFácil cobro con mi propio teléfono en segundos."
                    </p>
                    <span className="text-[11px] text-on-surface-variant font-semibold mt-0.5 block">
                      — Marcela T., Repostería Dulce Sur
                    </span>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </div>
      </main>

      <AuthFooter />
    </div>
  );
};
