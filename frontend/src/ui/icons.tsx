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
} from "lucide-react";

// 1. Diccionario de íconos
export const Icons = {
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
