// ========================================
// Helper Functions - Papelería Boyacá
// ========================================

import { RESPONSE_TIME_THRESHOLDS } from './constants';

/**
 * Formatea un número como moneda colombiana (COP)
 */
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

/**
 * Formatea una fecha en formato colombiano
 */
export const formatDate = (date: string | Date): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('es-CO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(dateObj);
};

/**
 * Formatea una fecha en formato corto
 */
export const formatDateShort = (date: string | Date): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('es-CO', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(dateObj);
};

/**
 * Calcula el tiempo relativo desde una fecha
 */
export const getRelativeTime = (date: Date): string => {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return 'hace unos segundos';
  if (diffMins < 60) return `hace ${diffMins} minuto${diffMins > 1 ? 's' : ''}`;
  if (diffHours < 24) return `hace ${diffHours} hora${diffHours > 1 ? 's' : ''}`;
  if (diffDays < 7) return `hace ${diffDays} día${diffDays > 1 ? 's' : ''}`;
  return formatDateShort(date);
};

/**
 * Obtiene el color según el tiempo de respuesta
 */
export const getResponseTimeColor = (responseTime: number): string => {
  if (responseTime <= RESPONSE_TIME_THRESHOLDS.EXCELLENT) return '#10b981'; // green
  if (responseTime <= RESPONSE_TIME_THRESHOLDS.GOOD) return '#3b82f6'; // blue
  if (responseTime <= RESPONSE_TIME_THRESHOLDS.FAIR) return '#f59e0b'; // orange
  if (responseTime <= RESPONSE_TIME_THRESHOLDS.POOR) return '#ef4444'; // red
  return '#991b1b'; // dark red
};

/**
 * Obtiene el label según el tiempo de respuesta
 */
export const getResponseTimeLabel = (responseTime: number): string => {
  if (responseTime <= RESPONSE_TIME_THRESHOLDS.EXCELLENT) return 'Excelente';
  if (responseTime <= RESPONSE_TIME_THRESHOLDS.GOOD) return 'Bueno';
  if (responseTime <= RESPONSE_TIME_THRESHOLDS.FAIR) return 'Aceptable';
  if (responseTime <= RESPONSE_TIME_THRESHOLDS.POOR) return 'Lento';
  return 'Muy lento';
};

/**
 * Trunca un texto a un número máximo de caracteres
 */
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

/**
 * Valida si un email es válido
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Decodifica un JWT token (sin validación)
 */
export const decodeJWT = (token: string): Record<string, unknown> | null => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
};

/**
 * Verifica si un token JWT ha expirado
 */
export const isTokenExpired = (token: string): boolean => {
  const decoded = decodeJWT(token);
  if (!decoded || !decoded.exp) return true;
  
  const currentTime = Math.floor(Date.now() / 1000);
  return (decoded.exp as number) < currentTime;
};

/**
 * Capitaliza la primera letra de un string
 */
export const capitalize = (text: string): string => {
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
};

/**
 * Genera un ID único simple
 */
export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Hace un delay asíncrono
 */
export const delay = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

/**
 * Formatea JSON para display
 */
export const formatJSON = (data: unknown): string => {
  try {
    return JSON.stringify(data, null, 2);
  } catch {
    return String(data);
  }
};
