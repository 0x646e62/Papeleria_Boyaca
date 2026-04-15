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
  // 🔹 Catálogo
  FolderOpen,
  Tag,
  Box,
  Package,
  // 🔹 Pedidos
  ClipboardList,
  ListOrdered,
  FileText,
  // 🔹 Envíos y estados
  Truck,
  Send,
  PackageCheck,
  PackageX,
  PackageSearch,
  // 🔹 Pagos y comprobantes
  CreditCard,
  Receipt,
  // 🔹 Admin
  Settings,
  Users,
  BarChart3,
  CalendarDays,
  Home,
  BadgeCheck,
  Ban,
  RefreshCw,
  // 🔹 Direcciones
  MapPin,
  Map,
  Navigation,
  Locate,
  Image,
  X,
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
  categories: FolderOpen,
  categoryTag: Tag,
  products: Box,
  productBox: Package,

  // 🔹 Pedidos y estados
  orders: ClipboardList,           // Listado de pedidos
  orderDetails: ListOrdered,       // Detalles de pedido
  orderFile: FileText,             // Comprobante/archivo del pedido
  orderPending: AlertTriangle,     // PENDIENTE
  orderProcessing: Settings,       // PROCESANDO
  orderShipped: Send,              // ENVIADO
  orderDelivered: PackageCheck,    // ENTREGADO
  orderCancelled: Ban,             // CANCELADO
  orderIssue: PackageSearch,       // Revisar/inspección

  // 🔹 Envíos y logística
  shipping: Truck,                 // Gestión de envíos
  delivery: Truck,                 // Alias
  shipmentCancelled: PackageX,     // Envío cancelado

  // 🔹 Pagos y comprobantes
  payment: CreditCard,
  receipt: Receipt,

  // 🔹 Usuarios y administración
  settings: Settings,
  users: Users,
  reports: BarChart3,

  // 🔹 Utilitarios
  calendar: CalendarDays,
  home: Home,
  verified: BadgeCheck,

  // 🔹 Direcciones de envío
  address: MapPin,
  addressMap: Map,
  addressNavigate: Navigation,
  addressLocate: Locate,

  image: Image,
  close: X,

  refresh: RefreshCw,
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
