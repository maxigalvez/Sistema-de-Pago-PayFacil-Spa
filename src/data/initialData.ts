import { MerchantProfile, PaymentLinkRecord, ReceiptRecord } from '../types';
import merchantAvatarImg from '../assets/images/merchant_profile_avatar_1795979982034.jpg';
import bistroLogoImg from '../assets/images/bistro_santiago_logo_1795979982494.jpg';
import softposCafeImg from '../assets/images/softpos_cafe_payment_1795979983210.jpg';
import bakeryOwnerImg from '../assets/images/bakery_owner_portrait_1795979983561.jpg';
import kycSelfieImg from '../assets/images/kyc_selfie_merchant_1795979984208.jpg';

export const ASSET_PATHS = {
  merchantAvatar: merchantAvatarImg,
  bistroLogo: bistroLogoImg,
  softposCafe: softposCafeImg,
  bakeryOwner: bakeryOwnerImg,
  kycSelfie: kycSelfieImg,
};

export function getRelativeIsoDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getRelativeDateLabel(daysAgo: number, timeStr: string): string {
  if (daysAgo === 0) return `Hoy - ${timeStr}`;
  if (daysAgo === 1) return `Ayer - ${timeStr}`;
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const formatted = d.toLocaleDateString('es-CL', { day: '2-digit', month: 'short' });
  return `${formatted} - ${timeStr}`;
}

export const DEFAULT_MERCHANT: MerchantProfile = {
  titularName: 'Matías Ignacio Silva Valdés',
  rut: '16.482.910-K',
  phone: '8452 1190',
  email: 'matias.silva@cafesantiago.cl',
  businessName: 'Café & Bistro Santiago',
  branchLabel: 'RUT 77.491.204-K · Casa Matriz Providencia',
  taxpayerType: 'juridica',
  businessCategory: 'gastronomia',
  terminalId: '#4029',
  merchantCode: 'PF-CL-4029',
  bankName: 'Banco de Chile / Edwards',
  accountType: 'Cuenta Corriente',
  accountNumber: '00-193-84021-08',
  receiptFooterNote: 'Gracias por preferir comercio local. Garantía legal 6 meses.',
  availableBalance: 2485900,
};

const nowMs = Date.now();
const DAY_MS = 24 * 60 * 60 * 1000;

export const INITIAL_RECEIPTS: ReceiptRecord[] = [
  {
    id: 'rec-003492',
    folio: '#003492',
    dteNumber: 'DTE #003492',
    dateLabel: getRelativeDateLabel(0, '15:42 hrs'),
    timeLabel: '15:42 hrs',
    isoDate: getRelativeIsoDate(0),
    timestamp: nowMs - 18 * 60 * 1000,
    amount: 18500,
    fee: 327,
    netAmount: 18173,
    authCode: 'AUT-892410',
    txnId: 'TXN-2026-892410',
    paymentMethod: 'NFC Contactless',
    methodType: 'NFC',
    txStatus: 'Aprobada',
    cardLabel: 'Visa Débito •••• 4092',
    terminalLabel: 'Terminal #4029 (Caja 02)',
    destination: 'carlos.mendoza@empresa.cl',
    locationLabel: 'Mostrador Principal',
    channel: 'pending',
    statusLabel: 'Listo para despacho',
    securityHash: 'f7a9::3c92::8b01',
    items: [
      {
        qty: 2,
        name: 'Flat White Doble Selección',
        description: 'Leche vegetal de avena barista',
        total: 7600,
      },
      {
        qty: 1,
        name: 'Avocado Toast con Huevo Poché',
        description: 'Pan masa madre integral de centeno',
        total: 6900,
      },
      {
        qty: 1,
        name: 'Croissant de Almendras Artesanal',
        description: 'Horneado fresco de la tarde',
        total: 4000,
      },
    ],
  },
  {
    id: 'rec-003491',
    folio: '#003491',
    dteNumber: 'DTE #003491',
    dateLabel: getRelativeDateLabel(0, '15:30 hrs'),
    timeLabel: '15:30 hrs',
    isoDate: getRelativeIsoDate(0),
    timestamp: nowMs - 30 * 60 * 1000,
    amount: 34200,
    fee: 605,
    netAmount: 33595,
    authCode: 'AUT-774129',
    txnId: 'TXN-2026-774129',
    paymentMethod: 'NFC Contactless',
    methodType: 'NFC',
    txStatus: 'Aprobada',
    cardLabel: 'Mastercard Crédito •••• 5518',
    terminalLabel: 'Terminal #4029 (Caja 01)',
    destination: '+56 9 9341 2280',
    locationLabel: 'Mesa 04 (Salón)',
    channel: 'whatsapp',
    statusLabel: 'Enviado por WhatsApp',
    securityHash: 'a2c4::91e0::4d12',
    items: [
      {
        qty: 2,
        name: 'Brunch Completo Bistro',
        description: 'Incluye jugo prensado en frío y espresso',
        total: 25800,
      },
      {
        qty: 2,
        name: 'Tarta de Frambuesa Patagónica',
        description: 'Porción artesanal sin azúcar añadida',
        total: 8400,
      },
    ],
  },
  {
    id: 'rec-003490',
    folio: '#003490',
    dteNumber: 'DTE #003490',
    dateLabel: getRelativeDateLabel(0, '15:18 hrs'),
    timeLabel: '15:18 hrs',
    isoDate: getRelativeIsoDate(0),
    timestamp: nowMs - 45 * 60 * 1000,
    amount: 8400,
    fee: 149,
    netAmount: 8251,
    authCode: 'AUT-651092',
    txnId: 'TXN-2026-651092',
    paymentMethod: 'Código QR Presencial',
    methodType: 'QR',
    txStatus: 'Aprobada',
    cardLabel: 'MACH Wallet QR',
    terminalLabel: 'Terminal #4029 (QR Caja 01)',
    destination: 'valeria.silva@outlook.cl',
    locationLabel: 'Barra Café',
    channel: 'email',
    statusLabel: 'Entregado por Correo',
    securityHash: '9c1b::77d1::22a8',
    items: [
      {
        qty: 1,
        name: 'Cold Brew Naranja & Cardamomo',
        description: 'Extracción en frío 18 horas',
        total: 4200,
      },
      {
        qty: 1,
        name: 'Roll de Canela Glaseado',
        description: 'Masa brioche artesanal',
        total: 4200,
      },
    ],
  },
  {
    id: 'rec-003489',
    folio: '#003489',
    dteNumber: 'DTE #003489',
    dateLabel: getRelativeDateLabel(1, '18:55 hrs'),
    timeLabel: '18:55 hrs',
    isoDate: getRelativeIsoDate(1),
    timestamp: nowMs - 1 * DAY_MS,
    amount: 12900,
    fee: 228,
    netAmount: 12672,
    authCode: 'AUT-519084',
    txnId: 'TXN-2026-519084',
    paymentMethod: 'NFC Contactless',
    methodType: 'NFC',
    txStatus: 'Aprobada',
    cardLabel: 'Apple Pay Visa •••• 3014',
    terminalLabel: 'Terminal #4029 (Caja 02)',
    destination: 'Escaneado QR Directo',
    locationLabel: 'Retiro en Barra',
    channel: 'qr',
    statusLabel: 'Leído en Pantalla',
    securityHash: '5e88::10fa::66b3',
    items: [
      {
        qty: 3,
        name: 'Cappuccino Italiano',
        description: 'Tueste medio origen Colombia',
        total: 12900,
      },
    ],
  },
  {
    id: 'rec-003488',
    folio: '#003488',
    dteNumber: 'DTE #003488',
    dateLabel: getRelativeDateLabel(1, '14:22 hrs'),
    timeLabel: '14:22 hrs',
    isoDate: getRelativeIsoDate(1),
    timestamp: nowMs - 1 * DAY_MS - 3 * 3600 * 1000,
    amount: 46500,
    fee: 823,
    netAmount: 45677,
    authCode: 'AUT-442107',
    txnId: 'TXN-2026-442107',
    paymentMethod: 'Enlace de Pago Web',
    methodType: 'Enlace',
    txStatus: 'Aprobada',
    cardLabel: 'Webpay Mastercard •••• 8841',
    terminalLabel: 'Enlace Remoto #PF-8102',
    destination: '+56 9 7611 9832',
    locationLabel: 'Pedido Catering Oficina',
    channel: 'whatsapp',
    statusLabel: 'Enviado por WhatsApp',
    securityHash: '3b4f::80d2::19c7',
    items: [
      {
        qty: 1,
        name: 'Caja Coffee Break 6 Personas',
        description: 'Mini croissants, quiches y café de grano 1.5L',
        total: 46500,
      },
    ],
  },
  {
    id: 'rec-003487',
    folio: '#003487',
    dteNumber: 'DTE #003487',
    dateLabel: getRelativeDateLabel(2, '12:15 hrs'),
    timeLabel: '12:15 hrs',
    isoDate: getRelativeIsoDate(2),
    timestamp: nowMs - 2 * DAY_MS,
    amount: 24900,
    fee: 441,
    netAmount: 24459,
    authCode: 'AUT-391044',
    txnId: 'TXN-2026-391044',
    paymentMethod: 'Código QR Presencial',
    methodType: 'QR',
    txStatus: 'Aprobada',
    cardLabel: 'BancoEstado QR',
    terminalLabel: 'Terminal #4029 (QR Mesa 2)',
    destination: 'javiera.morales@gmail.com',
    locationLabel: 'Mesa 02 (Terraza)',
    channel: 'email',
    statusLabel: 'Entregado por Correo',
    securityHash: '7d12::5a30::11ef',
    items: [
      {
        qty: 2,
        name: 'Menú Ejecutivo Bistro',
        description: 'Plato de fondo + limonada menta jengibre',
        total: 24900,
      },
    ],
  },
  {
    id: 'rec-003486',
    folio: '#003486',
    dteNumber: 'DTE #003486',
    dateLabel: getRelativeDateLabel(4, '17:05 hrs'),
    timeLabel: '17:05 hrs',
    isoDate: getRelativeIsoDate(4),
    timestamp: nowMs - 4 * DAY_MS,
    amount: 72000,
    fee: 1274,
    netAmount: 70726,
    authCode: 'AUT-218950',
    txnId: 'TXN-2026-218950',
    paymentMethod: 'Enlace de Pago Web',
    methodType: 'Enlace',
    txStatus: 'Aprobada',
    cardLabel: 'Visa Crédito •••• 7740',
    terminalLabel: 'Enlace Remoto #PF-7940',
    destination: 'eventos@estudioandes.cl',
    locationLabel: 'Reserva Desayuno Corporativo',
    channel: 'email',
    statusLabel: 'Entregado por Correo',
    securityHash: '2f91::6b18::04aa',
    items: [
      {
        qty: 1,
        name: 'Servicio Catering 10 Personas',
        description: 'Despacho programado Providencia',
        total: 72000,
      },
    ],
  },
  {
    id: 'rec-003485',
    folio: '#003485',
    dteNumber: 'DTE #003485',
    dateLabel: getRelativeDateLabel(6, '10:40 hrs'),
    timeLabel: '10:40 hrs',
    isoDate: getRelativeIsoDate(6),
    timestamp: nowMs - 6 * DAY_MS,
    amount: 15800,
    fee: 280,
    netAmount: 15520,
    authCode: 'AUT-109382',
    txnId: 'TXN-2026-109382',
    paymentMethod: 'NFC Contactless',
    methodType: 'NFC',
    txStatus: 'Aprobada',
    cardLabel: 'Google Wallet Débito •••• 2291',
    terminalLabel: 'Terminal #4029 (Caja 01)',
    destination: '+56 9 6204 5109',
    locationLabel: 'Mostrador Mañana',
    channel: 'whatsapp',
    statusLabel: 'Enviado por WhatsApp',
    securityHash: '8e03::4a7c::93d5',
    items: [
      {
        qty: 2,
        name: 'Espresso Tónico & Bagel Salmón',
        description: 'Promoción mañana',
        total: 15800,
      },
    ],
  },
];

export const INITIAL_PAYMENT_LINKS: PaymentLinkRecord[] = [
  {
    id: 'lnk-9021',
    code: 'PF-8492A1',
    url: 'https://pagar.payfacil.cl/l/PF-8492A1',
    amount: 29900,
    fee: 529,
    netAmount: 29371,
    concept: 'Box Degustación Pastelería x12',
    customerHint: 'Fernanda Riquelme (+56 9 8112 4090)',
    createdAtLabel: getRelativeDateLabel(0, '14:10 hrs'),
    isoDate: getRelativeIsoDate(0),
    timestamp: nowMs - 95 * 60 * 1000,
    status: 'Pendiente',
  },
  {
    id: 'lnk-8102',
    code: 'PF-8102C4',
    url: 'https://pagar.payfacil.cl/l/PF-8102C4',
    amount: 46500,
    fee: 823,
    netAmount: 45677,
    concept: 'Caja Coffee Break 6 Personas',
    customerHint: 'Estudio Jurídico Los Leones',
    createdAtLabel: getRelativeDateLabel(1, '13:45 hrs'),
    isoDate: getRelativeIsoDate(1),
    timestamp: nowMs - 1 * DAY_MS - 4 * 3600 * 1000,
    status: 'Pagado',
    paidReceiptId: 'rec-003488',
  },
];

export function formatCLP(value: number): string {
  return Math.round(value).toLocaleString('es-CL');
}

export function calculateMerchantFee(amount: number): { fee: number; net: number } {
  const safe = Math.max(0, Math.round(amount));
  const fee = Math.round(safe * 0.0177);
  return { fee, net: Math.max(0, safe - fee) };
}

export function formatRut(raw: string): string {
  const value = raw.replace(/[^0-9kK]/g, '').toUpperCase();
  if (value.length <= 1) return value;
  const dv = value.slice(-1);
  const body = value.slice(0, -1);
  let formatted = '';
  let count = 0;
  for (let i = body.length - 1; i >= 0; i--) {
    formatted = body[i] + formatted;
    count++;
    if (count === 3 && i !== 0) {
      formatted = '.' + formatted;
      count = 0;
    }
  }
  return `${formatted}-${dv}`;
}

export function isValidRut(rutString: string): boolean {
  const clean = rutString.replace(/[.-]/g, '').toUpperCase();
  if (clean.length < 8) return false;
  const body = clean.slice(0, -1);
  const dv = clean.slice(-1);
  if (!/^\d+$/.test(body)) return false;
  let sum = 0;
  let mul = 2;
  for (let i = body.length - 1; i >= 0; i--) {
    sum += parseInt(body[i], 10) * mul;
    mul = mul === 7 ? 2 : mul + 1;
  }
  const expectedDv = 11 - (sum % 11);
  const computed = expectedDv === 11 ? '0' : expectedDv === 10 ? 'K' : expectedDv.toString();
  return computed === dv;
}

export function formatChileanPhone(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (digits.length > 8) digits = digits.slice(0, 8);
  if (digits.length > 4) {
    return `${digits.slice(0, 4)} ${digits.slice(4)}`;
  }
  return digits;
}
