import * as React from "react";
import {
  Eye, EyeOff, Mail, Lock, User, CheckCircle2, XCircle, AlertTriangle,
  Plus, Edit, Trash2, Search, Filter, Download, Upload, Save, Loader2,
  ChevronDown, ChevronUp, ChevronLeft, ChevronRight,
  Menu, ShoppingCart // 👈 añadimos estos dos
} from "lucide-react";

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
  // 👇 nuevos
  menu: Menu,
  shoppingCart: ShoppingCart,
} as const;

type IconName = keyof typeof Icons;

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
  return <Cmp className={className} size={size} />;
}
