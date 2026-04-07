/**
 * Icon Components
 * Centralized icon exports using Lucide React
 * Replaces all emojis with professional icons
 * 
 * Usage:
 * import { HomeIcon, SearchIcon } from '../icons/Icons';
 * <HomeIcon size={24} />
 */

export {
  Home as HomeIcon,
  Search as SearchIcon,
  Heart as HeartIcon,
  ShoppingCart as CartIcon,
  User as UserIcon,
  Menu as MenuIcon,
  X as CloseIcon,
  ChevronLeft as BackIcon,
  ChevronRight as ForwardIcon,
  MapPin as LocationIcon,
  Star as StarIcon,
  Clock as ClockIcon,
  DollarSign as PriceIcon,
  Filter as FilterIcon,
  Settings as SettingsIcon,
  LogOut as LogOutIcon,
  Bell as NotificationIcon,
  CreditCard as PaymentIcon,
  Edit2 as EditIcon,
  Check as CheckIcon,
  AlertCircle as AlertIcon,
  Eye as EyeIcon,
  EyeOff as EyeOffIcon,
  Mail as MailIcon,
  Phone as PhoneIcon,
  Navigation as NavigationIcon,
  Plus as PlusIcon,
  Minus as MinusIcon,
  Trash2 as TrashIcon,
  Share2 as ShareIcon,
  Download as DownloadIcon,
  MoreVertical as MoreIcon,
  Moon as MoonIcon,
  Sun as SunIcon,
  Grid as GridIcon,
  List as ListIcon,
  Map as MapIcon,
  Zap as TrendingIcon,
  TrendingUp as PopularIcon,
  Package as OrderIcon,
  Loader as LoaderIcon,
  Info as InfoIcon,
  BookmarkPlus as BookmarkIcon,
  MapPinCheck as LocationCheckIcon,
  Coffee as CoffeeIcon,
  UtensilsCrossed as RestaurantIcon,
  Salad as HealthyIcon,
  Flame as HotIcon,
  Leaf as VegetarianIcon,
  Barcode as ScanIcon,
  PhoneIncoming as CallIcon,
  MessageSquare as ChatIcon,
} from 'lucide-react';

/**
 * Icon Component Wrapper for consistent sizing
 * Usage: <Icon name="home" size={24} className="custom-class" />
 */
export const Icon = ({ 
  name, 
  size = 24, 
  className = '', 
  strokeWidth = 2,
  onClick = null,
  ...props 
}) => {
  const iconMap = {
    'home': 'HomeIcon',
    'search': 'SearchIcon',
    'heart': 'HeartIcon',
    'cart': 'CartIcon',
    'user': 'UserIcon',
    'menu': 'MenuIcon',
    'close': 'CloseIcon',
    'back': 'BackIcon',
    'forward': 'ForwardIcon',
    'location': 'LocationIcon',
    'star': 'StarIcon',
    'clock': 'ClockIcon',
    'price': 'PriceIcon',
    'filter': 'FilterIcon',
    'settings': 'SettingsIcon',
    'logout': 'LogOutIcon',
    'bell': 'NotificationIcon',
    'payment': 'PaymentIcon',
    'edit': 'EditIcon',
    'check': 'CheckIcon',
    'alert': 'AlertIcon',
    'eye': 'EyeIcon',
    'eyeoff': 'EyeOffIcon',
    'mail': 'MailIcon',
    'phone': 'PhoneIcon',
    'navigation': 'NavigationIcon',
    'plus': 'PlusIcon',
    'minus': 'MinusIcon',
    'trash': 'TrashIcon',
    'share': 'ShareIcon',
    'download': 'DownloadIcon',
    'more': 'MoreIcon',
    'moon': 'MoonIcon',
    'sun': 'SunIcon',
    'grid': 'GridIcon',
    'list': 'ListIcon',
    'map': 'MapIcon',
    'trending': 'TrendingIcon',
    'popular': 'PopularIcon',
    'order': 'OrderIcon',
    'loader': 'LoaderIcon',
    'info': 'InfoIcon',
    'bookmark': 'BookmarkIcon',
    'locationcheck': 'LocationCheckIcon',
    'coffee': 'CoffeeIcon',
    'restaurant': 'RestaurantIcon',
    'healthy': 'HealthyIcon',
    'hot': 'HotIcon',
    'vegetarian': 'VegetarianIcon',
    'scan': 'ScanIcon',
    'call': 'CallIcon',
    'chat': 'ChatIcon',
  };

  // Get the icon component
  const IconComponent = iconMap[name.toLowerCase()];
  
  if (!IconComponent) {
    console.warn(`Icon '${name}' not found`);
    return null;
  }

  // Dynamically import the icon (Lucide exports)
  const iconModule = require('lucide-react');
  const Comp = iconModule[iconMap[name.toLowerCase()]];

  if (!Comp) return null;

  return (
    <Comp 
      size={size} 
      className={className}
      strokeWidth={strokeWidth}
      onClick={onClick}
      {...props}
    />
  );
};

/**
 * Preset Icon Sized Components
 * Provide consistent sizing throughout the app
 */
export const SmallIcon = (props) => <Icon size={16} {...props} />;
export const MediumIcon = (props) => <Icon size={24} {...props} />;
export const LargeIcon = (props) => <Icon size={32} {...props} />;
export const ExtraLargeIcon = (props) => <Icon size={48} {...props} />;
