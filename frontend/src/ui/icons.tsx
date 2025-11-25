import * as React from "react";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Plus,
  Edit,
  Trash2,
  Search,
  Filter,
  Download,
  Upload,
  Save,
  Loader2,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Menu,
  ShoppingCart,
  LayoutGrid,
  LogIn,
  LogOut,
  LayoutDashboard,
  // 🔹 Nuevos
  FolderOpen,
  Tag,
  Box,
  Package,
  ClipboardList,
  Truck,
  CreditCard,
  Receipt,
  Settings,
  Users,
  BarChart3,
  CalendarDays,
  Home,
  BadgeCheck,
  Ban,
} from "lucide-react";

// 1. Diccionario de íconos
export const Icons = {
  // Base
  eye: Eye,
  eyeOff: EyeOff,
  mail: Mail,
  lock: Lock,
  user: User,
  success: CheckCircle2,
  error: XCircle,
  warn: AlertTriangle,
  add: Plus,
  edit: Edit,
  delete: Trash2,
  login: LogIn,
  logout: LogOut,
  search: Search,
  filter: Filter,
  download: Download,
  upload: Upload,
  save: Save,
  spinner: Loader2,
  chevronDown: ChevronDown,
  chevronUp: ChevronUp,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
  menu: Menu,
  shoppingCart: ShoppingCart,
  dashboard: LayoutDashboard,
  grid: LayoutGrid,

  // 🔹 Catálogo
  categories: FolderOpen,       // Categorías (alternativa: Tag)
  categoryTag: Tag,
  products: Box,                // Productos (alternativa: Package)
  productBox: Package,

  // 🔹 Pedidos y estados
  orders: ClipboardList,        // Pedidos
  orderPending: AlertTriangle,  // PENDIENTE
  orderCompleted: CheckCircle2, // COMPLETADO
  orderCancelled: Ban,          // CANCELADO

  // 🔹 Envíos y logística
  shipping: Truck,              // Envíos
  delivery: Truck,              // Alias

  // 🔹 Pagos y comprobantes
  payment: CreditCard,          // Pagos
  receipt: Receipt,             // Comprobantes/facturas

  // 🔹 Usuarios y administración
  settings: Settings,           // Configuración
  users: Users,                 // Gestión de usuarios
  reports: BarChart3,           // Reportes/analytics

  // 🔹 Utilitarios
  calendar: CalendarDays,
  home: Home,
  verified: BadgeCheck,
} as const;

// 2. Tipado automático
export type IconName = keyof typeof Icons;

// 3. Componente wrapper
export function Icon({
  name,
  className,
  size = 18,
}: {
  name: IconName;
  className?: string;
  size?: number;
}) {
  const Cmp = Icons[name];
  if (!Cmp) {
    console.error(`Icon "${name}" no existe en Icons`);
    return null;
  }
  return <Cmp className={className} size={size} />;
}
