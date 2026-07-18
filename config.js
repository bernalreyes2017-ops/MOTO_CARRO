// ============================================================
// Configuración de Google API
// ============================================================

export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

// Scopes necesarios para Google Sheets (separados por espacio)
export const GOOGLE_SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/drive.file',
  'openid',
  'profile',
  'email',
].join(' ');

// Nombre del archivo en Google Drive
export const SPREADSHEET_NAME = 'Control Motocarro';

// Meta diaria por defecto (en pesos colombianos)
export const DEFAULT_DAILY_GOAL = 80000;

// Clave de localStorage para viajes
export const STORAGE_KEY = 'motocarro_data';

// Clave de localStorage para gastos
export const EXPENSE_STORAGE_KEY = 'motocarro_expenses';

// Clave de localStorage para credenciales (sistema multi-usuario)
export const AUTH_STORAGE_KEY = 'motocarro_auth';

// Clave de localStorage para el ID del spreadsheet (evita re-buscar)
export const SHEET_ID_STORAGE_KEY = 'motocarro_sheet_id';

// Versión de la app
export const APP_VERSION = '2.3.0';

// Roles de usuario
export const ROLES = {
  ADMIN:     'admin',
  CONDUCTOR: 'conductor',
  CUSTOM:    'custom',
};

// Permisos disponibles (para asignar a usuarios custom)
export const ALL_PERMISSIONS = [
  { id: 'editTrip',      label: 'Editar viajes',           icon: '✏️' },
  { id: 'deleteTrip',    label: 'Eliminar viajes',          icon: '🗑️' },
  { id: 'editExpense',   label: 'Editar gastos',            icon: '💰' },
  { id: 'deleteExpense', label: 'Eliminar gastos',          icon: '🗑️' },
  { id: 'addCRMPoints',  label: 'Registrar puntos cliente', icon: '⭐' },
  { id: 'manageCRM',     label: 'Administrar clientes',     icon: '👥' },
  { id: 'syncGoogle',    label: 'Sincronizar con Drive',    icon: '☁️' },
];

// Credenciales por defecto
export const DEFAULT_CREDENTIALS = {
  [ROLES.ADMIN]: {
    username: 'admin',
    password: 'admin123',
    displayName: 'Administrador',
    icon: '👑',
  },
  [ROLES.CONDUCTOR]: {
    username: 'conductor',
    password: 'cond123',
    displayName: 'Conductor',
    icon: '🛺',
  },
};

// ============================================================
// Categorías de gastos
// ============================================================
export const EXPENSE_CATEGORIES = [
  { id: 'fuel',        label: 'Combustible',   icon: '🛢️' },
  { id: 'maintenance', label: 'Mantenimiento',  icon: '🔧' },
  { id: 'parts',       label: 'Repuestos',      icon: '⚙️' },
  { id: 'other',       label: 'Otro',           icon: '📝' },
];

// ============================================================
// CRM — Sistema de puntos para clientes frecuentes
// ============================================================
// Clave de localStorage para clientes
export const CRM_STORAGE_KEY = 'motocarro_crm';

// Puntos acumulados: $1.000 COP = 1 punto
export const POINTS_PER_COP = 1000;

// Valor de redención: 1 punto = $50 COP de descuento
export const REDEEM_VALUE_PER_POINT = 50;

// Prefijo del número de WhatsApp (Colombia)
export const WHATSAPP_COUNTRY_CODE = '57';
