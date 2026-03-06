import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  LayoutDashboard,
  FilePlus,
  ClipboardList,
  Search,
  Shirt,
  Layers,
  Puzzle,
  Store,
  Users,
  Settings,
  LogOut,
  Package,
  UserCircle,
  Workflow,
  Wallet,
  Ticket,
  Building2,
  MessageCircle,
  ChevronDown,
  ChevronRight,
  Database
} from 'lucide-react';
import type { User } from '@/types';
import DashboardPage from '@/pages/DashboardPage';
import OrderCreatePage from '@/pages/OrderCreatePage';
import OrderListPage from '@/pages/OrderListPage';
import OrderTrackingPage from '@/pages/OrderTrackingPage';
import ProductPage from '@/pages/ProductPage';
import FabricPage from '@/pages/FabricPage';
import AccessoryPage from '@/pages/AccessoryPage';
import StorePage from '@/pages/StorePage';
import UserPage from '@/pages/UserPage';
import ProcessPage from '@/pages/ProcessPage';
import StockPage from '@/pages/StockPage';
import EmployeePage from '@/pages/EmployeePage';
import PieceWorkPage from '@/pages/PieceWorkPage';
import AccountSettingsPage from '@/pages/AccountSettingsPage';
import InviteCodePage from '@/pages/InviteCodePage';
import BranchStorePage from '@/pages/BranchStorePage';
import CustomerServicePage from '@/pages/CustomerServicePage';
import ReviewPage from '@/pages/ReviewPage';
import CategoryManagePage from '@/pages/CategoryManagePage';
import ProductManagePage from '@/pages/ProductManagePage';
import FabricManagePage from '@/pages/FabricManagePage';
import AccessoryManagePage from '@/pages/AccessoryManagePage';

interface MainLayoutProps {
  user: User;
  onLogout: () => void;
}

interface MenuItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  roles: ('admin' | 'manager' | 'operator')[];
  children?: { id: string; label: string }[];
}

const menuItems: MenuItem[] = [
  // 基础功能 - 所有角色可见
  { id: 'order-create', label: '新建订单', icon: <FilePlus size={16} />, roles: ['admin', 'manager', 'operator'] },
  { id: 'order-list', label: '订单列表', icon: <ClipboardList size={16} />, roles: ['admin', 'manager', 'operator'] },
  
  // 主理人和管理员可见
  { id: 'products', label: '款式库', icon: <Shirt size={16} />, roles: ['admin', 'manager'] },
  { id: 'fabrics', label: '面料库', icon: <Layers size={16} />, roles: ['admin', 'manager'] },
  { id: 'accessories', label: '辅料库', icon: <Puzzle size={16} />, roles: ['admin', 'manager'] },
  
  // 管理员专属功能
  { id: 'dashboard', label: '数据统计', icon: <LayoutDashboard size={16} />, roles: ['admin'] },
  { id: 'stock', label: '进销存', icon: <Package size={16} />, roles: ['admin'] },
  { id: 'employees', label: '员工管理', icon: <UserCircle size={16} />, roles: ['admin'] },
  { id: 'piecework', label: '计件工资', icon: <Wallet size={16} />, roles: ['admin'] },
  { id: 'stores', label: '门店管理', icon: <Store size={16} />, roles: ['admin'] },
  { id: 'branch-stores', label: '分店管理', icon: <Building2 size={16} />, roles: ['admin', 'manager'] },
  { id: 'users', label: '用户管理', icon: <Users size={16} />, roles: ['admin'] },
  { id: 'invite-codes', label: '邀请码管理', icon: <Ticket size={16} />, roles: ['admin'] },
  { id: 'processes', label: '工序配置', icon: <Workflow size={16} />, roles: ['admin'] },
  { 
    id: 'backend', 
    label: '后台设置', 
    icon: <Database size={16} />, 
    roles: ['admin'],
    children: [
      { id: 'categories', label: '品类管理' },
      { id: 'product-manage', label: '款式库管理' },
      { id: 'fabric-manage', label: '面料库管理' },
      { id: 'accessory-manage', label: '辅料库管理' },
    ]
  },
  { id: 'customer-service', label: '客服管理', icon: <MessageCircle size={16} />, roles: ['admin'] },
  { id: 'reviews', label: '评价管理', icon: <Search size={16} />, roles: ['admin'] },
  
  // 通用功能
  { id: 'account', label: '账号设置', icon: <Settings size={16} />, roles: ['admin', 'manager', 'operator'] },
];

export default function MainLayout({ user, onLogout }: MainLayoutProps) {
  const [activePage, setActivePage] = useState('order-create');
  const [expandedMenus, setExpandedMenus] = useState<string[]>(['backend']);

  const toggleMenu = (menuId: string) => {
    setExpandedMenus(prev => 
      prev.includes(menuId) 
        ? prev.filter(id => id !== menuId)
        : [...prev, menuId]
    );
  };

  const filteredMenuItems = menuItems.filter(item => item.roles.includes(user.role));

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage user={user} />;
      case 'order-create':
        return <OrderCreatePage user={user} />;
      case 'order-list':
        return <OrderListPage user={user} />;
      case 'order-tracking':
        return <OrderTrackingPage />;
      case 'products':
        return <ProductPage user={user} />;
      case 'fabrics':
        return <FabricPage user={user} />;
      case 'accessories':
        return <AccessoryPage user={user} />;
      case 'stock':
        return <StockPage />;
      case 'employees':
        return <EmployeePage />;
      case 'piecework':
        return <PieceWorkPage />;
      case 'stores':
        return <StorePage />;
      case 'branch-stores':
        return <BranchStorePage user={user} />;
      case 'users':
        return <UserPage />;
      case 'invite-codes':
        return <InviteCodePage />;
      case 'processes':
        return <ProcessPage />;
      case 'categories':
        return <CategoryManagePage />;
      case 'product-manage':
        return <ProductManagePage />;
      case 'fabric-manage':
        return <FabricManagePage />;
      case 'accessory-manage':
        return <AccessoryManagePage />;
      case 'customer-service':
        return <CustomerServicePage />;
      case 'reviews':
        return <ReviewPage />;
      case 'account':
        return <AccountSettingsPage user={user} />;
      default:
        return <OrderCreatePage user={user} />;
    }
  };

  // 所有角色使用统一的侧边栏宽度
  const sidebarWidth = 'w-44';

  return (
    <div className="flex h-screen bg-gradient-to-br from-[#f4f0ea] via-[#f9f5f0] to-[#e8e0d5] overflow-hidden">
      {/* 侧边栏 - 新中式风格 */}
      <div className={`${sidebarWidth} flex-shrink-0 bg-gradient-to-b from-[#3e3a37] via-[#4a4643] to-[#3e3a37] text-white flex flex-col shadow-xl relative`}>
        {/* 顶部装饰 */}
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#2c5f2d] via-[#b35c44] to-[#2c5f2d]"></div>
        
        {/* 用户信息 */}
        <div className="p-3 border-b border-[#5e5a57]/50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#2c5f2d] to-[#1e4a1f] flex items-center justify-center text-sm font-bold">
              {user.username.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm truncate">{user.username}</div>
              <div className="text-xs text-gray-400">
                {user.role === 'admin' ? '总管理员' : user.role === 'manager' ? '门店主理人' : '门店下单员'}
              </div>
            </div>
          </div>
        </div>
        
        {/* 菜单 - 紧凑布局 */}
        <nav className="flex-1 py-1 overflow-y-auto">
          {filteredMenuItems.map((item) => (
            <div key={item.id}>
              <button
                onClick={() => {
                  if (item.children) {
                    toggleMenu(item.id);
                  } else {
                    setActivePage(item.id);
                  }
                }}
                className={`w-full flex items-center gap-2 px-3 py-1.5 text-sm transition-all duration-200 ${
                  activePage === item.id || (item.children && item.children.some(c => c.id === activePage))
                    ? 'bg-[#5e5a57]/80 text-white border-l-2 border-[#b35c44]'
                    : 'text-gray-300 hover:bg-[#5e5a57]/50 hover:text-white'
                }`}
              >
                {item.icon}
                <span className="truncate flex-1 text-left">{item.label}</span>
                {item.children && (
                  <span className="flex-shrink-0">
                    {expandedMenus.includes(item.id) ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  </span>
                )}
              </button>
              {/* 子菜单 */}
              {item.children && expandedMenus.includes(item.id) && (
                <div className="bg-[#2a2826]/50">
                  {item.children.map((child) => (
                    <button
                      key={child.id}
                      onClick={() => setActivePage(child.id)}
                      className={`w-full flex items-center pl-8 pr-3 py-1 text-xs transition-all duration-200 ${
                        activePage === child.id
                          ? 'bg-[#5e5a57]/60 text-white border-l-2 border-[#b35c44]'
                          : 'text-gray-400 hover:bg-[#5e5a57]/40 hover:text-white'
                      }`}
                    >
                      <span className="truncate">{child.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
        
        {/* 退出按钮 */}
        <div className="p-2 border-t border-[#5e5a57]/50">
          <Button
            variant="ghost"
            size="sm"
            className="w-full text-gray-300 hover:bg-[#5e5a57]/50 hover:text-white text-sm h-8"
            onClick={onLogout}
          >
            <LogOut size={14} className="mr-1" />
            退出
          </Button>
        </div>
      </div>

      {/* 主内容区 */}
      <div className="flex-1 overflow-hidden">
        <main className="p-3 h-full overflow-auto">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}
