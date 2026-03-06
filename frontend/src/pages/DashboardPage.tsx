import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { 
  ShoppingCart, 
  Package, 
  AlertTriangle,
  TrendingUp,
  Calendar,
  Clock,
  Truck,
  AlertCircle,
  ExternalLink
} from 'lucide-react';
import type { User, Order } from '@/types';
import { OrderStorage, FabricStorage, AccessoryStorage } from '@/lib/storage';
import { formatDate } from '@/lib/utils';

interface DashboardPageProps {
  user: User;
}

interface DashboardStats {
  totalOrders: number;
  todayOrders: number;
  monthOrders: number;
  overdueOrders: number;
  nearDeadlineOrders: number;
  todayShipOrders: number;
  tomorrowShipOrders: number;
  pendingOrders: number;
  producingOrders: number;
  shippedOrders: number;
  totalAmount: number;
  todayAmount: number;
  monthAmount: number;
  lowStockFabrics: number;
  lowStockAccessories: number;
}

export default function DashboardPage({ user }: DashboardPageProps) {
  const [stats, setStats] = useState<DashboardStats>({
    totalOrders: 0, todayOrders: 0, monthOrders: 0, overdueOrders: 0, nearDeadlineOrders: 0,
    todayShipOrders: 0, tomorrowShipOrders: 0, pendingOrders: 0, producingOrders: 0, shippedOrders: 0,
    totalAmount: 0, todayAmount: 0, monthAmount: 0, lowStockFabrics: 0, lowStockAccessories: 0,
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);

  useEffect(() => { calculateStats(); const interval = setInterval(calculateStats, 30000); return () => clearInterval(interval); }, [user]);

  const calculateStats = () => {
    let orders = OrderStorage.getAll();
    if (user.role === 'manager') orders = orders.filter(o => o.storeId === user.storeId);
    else if (user.role === 'operator') orders = orders.filter(o => o.userId === user.id);

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const totalOrders = orders.length;
    const todayOrders = orders.filter(o => new Date(o.createdAt) >= today).length;
    const monthOrders = orders.filter(o => new Date(o.createdAt) >= monthStart).length;
    
    const overdueOrders = orders.filter(o => {
      if (o.status === '已完成' || o.status === '已取消') return false;
      const createDate = new Date(o.createdAt);
      const deadline = new Date(createDate);
      deadline.setDate(deadline.getDate() + 7);
      return now > deadline;
    }).length;

    const nearDeadlineOrders = orders.filter(o => {
      if (o.status === '已完成' || o.status === '已取消') return false;
      const createDate = new Date(o.createdAt);
      const deadline = new Date(createDate);
      deadline.setDate(deadline.getDate() + 7);
      const nearDeadline = new Date(deadline);
      nearDeadline.setDate(nearDeadline.getDate() - 1);
      return now >= nearDeadline && now <= deadline;
    }).length;

    const todayShipOrders = orders.filter(o => o.status === '待发货').length;
    const tomorrowShipOrders = orders.filter(o => o.status === '生产中').length;
    const pendingOrders = orders.filter(o => o.status === '待审核').length;
    const producingOrders = orders.filter(o => o.status === '生产中').length;
    const shippedOrders = orders.filter(o => o.status === '已发货').length;

    const totalAmount = orders.reduce((sum, o) => sum + o.total, 0);
    const todayAmount = orders.filter(o => new Date(o.createdAt) >= today).reduce((sum, o) => sum + o.total, 0);
    const monthAmount = orders.filter(o => new Date(o.createdAt) >= monthStart).reduce((sum, o) => sum + o.total, 0);

    const fabrics = FabricStorage.getAll();
    const accessories = AccessoryStorage.getAll();
    const lowStockFabrics = fabrics.filter(f => f.stock <= f.minStock).length;
    const lowStockAccessories = accessories.filter(a => a.stock <= a.minStock).length;

    setStats({ totalOrders, todayOrders, monthOrders, overdueOrders, nearDeadlineOrders,
      todayShipOrders, tomorrowShipOrders, pendingOrders, producingOrders, shippedOrders,
      totalAmount, todayAmount, monthAmount, lowStockFabrics, lowStockAccessories,
    });

    setRecentOrders(orders.slice(0, 5));
  };

  const openExternalDashboard = () => {
    toast.info('正在打开数据大屏...');
    window.open('https://dashboard.example.com', '_blank');
  };

  const StatCard = ({ title, value, icon, color = 'green', subtitle, gradient }: { 
    title: string; value: number | string; icon: React.ReactNode; 
    color?: 'green' | 'red' | 'yellow' | 'blue' | 'purple';
    subtitle?: string; gradient?: string;
  }) => {
    const colorClasses = {
      green: 'from-[#2c5f2d] to-[#3d7a3e]',
      red: 'from-[#b35c44] to-[#c76b52]',
      yellow: 'from-[#d4a574] to-[#e5b885]',
      blue: 'from-[#4a7c9b] to-[#5a8cab]',
      purple: 'from-[#6b5b95] to-[#7b6ba5]',
    };

    return (
      <Card className="border-none shadow-sm overflow-hidden">
        <div className={`h-full bg-gradient-to-br ${gradient || colorClasses[color]} text-white p-1.5`}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-white/80 text-[9px]">{title}</p>
              <p className="text-base font-bold">{value}</p>
              {subtitle && <p className="text-white/60 text-[8px]">{subtitle}</p>}
            </div>
            <div className="p-0.5 bg-white/20 rounded">{icon}</div>
          </div>
        </div>
      </Card>
    );
  };

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-[#3e3a37]">数据统计看板</h1>
          <p className="text-[9px] text-gray-500">实时数据更新</p>
        </div>
        <Button variant="outline" size="sm" onClick={openExternalDashboard} className="border-[#2c5f2d] text-[#2c5f2d] hover:bg-[#2c5f2d] hover:text-white h-6 text-[10px]">
          <ExternalLink size={10} className="mr-1" />
          数据大屏
        </Button>
      </div>

      {/* 核心指标 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-1">
        <StatCard title="累计订单" value={stats.totalOrders} icon={<ShoppingCart size={12} />} color="green" subtitle={`¥${(stats.totalAmount / 10000).toFixed(1)}万`} />
        <StatCard title="本月订单" value={stats.monthOrders} icon={<Calendar size={12} />} color="blue" subtitle={`¥${(stats.monthAmount / 10000).toFixed(1)}万`} />
        <StatCard title="今日订单" value={stats.todayOrders} icon={<TrendingUp size={12} />} color="purple" subtitle={`¥${stats.todayAmount.toLocaleString()}`} />
        <StatCard title="逾期订单" value={stats.overdueOrders} icon={<AlertCircle size={12} />} color="red" />
      </div>

      {/* 货期相关 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-1">
        <StatCard title="货期临近" value={stats.nearDeadlineOrders} icon={<Clock size={12} />} color="yellow" />
        <StatCard title="今日发货" value={stats.todayShipOrders} icon={<Truck size={12} />} gradient="from-[#2c5f2d] via-[#5a8c5b] to-[#d4a574]" />
        <StatCard title="明天发货" value={stats.tomorrowShipOrders} icon={<Package size={12} />} gradient="from-[#2c5f2d] to-[#d4a574]" />
        <StatCard title="库存预警" value={stats.lowStockFabrics + stats.lowStockAccessories} icon={<AlertTriangle size={12} />} color="red" subtitle={`面料${stats.lowStockFabrics} 辅料${stats.lowStockAccessories}`} />
      </div>

      {/* 订单状态 */}
      <Card className="border-[#e5e5e5] shadow-sm">
        <CardContent className="p-1.5">
          <h3 className="font-semibold text-[#3e3a37] mb-1 text-[11px]">订单状态分布</h3>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-1">
            <div className="text-center p-1 bg-yellow-50 rounded border border-yellow-200">
              <div className="text-base font-bold text-yellow-600">{stats.pendingOrders}</div>
              <div className="text-[8px] text-yellow-700">待审核</div>
            </div>
            <div className="text-center p-1 bg-blue-50 rounded border border-blue-200">
              <div className="text-base font-bold text-blue-600">{stats.producingOrders}</div>
              <div className="text-[8px] text-blue-700">生产中</div>
            </div>
            <div className="text-center p-1 bg-purple-50 rounded border border-purple-200">
              <div className="text-base font-bold text-purple-600">{stats.todayShipOrders}</div>
              <div className="text-[8px] text-purple-700">待发货</div>
            </div>
            <div className="text-center p-1 bg-green-50 rounded border border-green-200">
              <div className="text-base font-bold text-green-600">{stats.shippedOrders}</div>
              <div className="text-[8px] text-green-700">已发货</div>
            </div>
            <div className="text-center p-1 bg-gray-50 rounded border border-gray-200">
              <div className="text-base font-bold text-gray-600">{stats.totalOrders - stats.pendingOrders - stats.producingOrders - stats.todayShipOrders - stats.shippedOrders}</div>
              <div className="text-[8px] text-gray-700">其他</div>
            </div>
            <div className="text-center p-1 bg-[#2c5f2d]/10 rounded border border-[#2c5f2d]/30">
              <div className="text-base font-bold text-[#2c5f2d]">{stats.totalOrders}</div>
              <div className="text-[8px] text-[#2c5f2d]">总计</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 最近订单 */}
      <Card className="border-[#e5e5e5] shadow-sm">
        <CardContent className="p-1.5">
          <h3 className="font-semibold text-[#3e3a37] mb-1 text-[11px]">最近订单</h3>
          <div className="space-y-0.5">
            {recentOrders.length === 0 ? (
              <div className="text-center py-1 text-gray-500 text-[10px]">暂无订单</div>
            ) : (
              recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-1 hover:bg-gray-50 rounded border border-transparent hover:border-[#e5e5e5] transition-colors">
                  <div className="flex items-center gap-1.5">
                    <div className={`w-1.5 h-1.5 rounded-full ${
                      order.status === '待审核' ? 'bg-yellow-500' : order.status === '生产中' ? 'bg-blue-500' : order.status === '已发货' ? 'bg-green-500' : 'bg-gray-500'
                    }`} />
                    <div>
                      <div className="font-medium text-[10px]">{order.orderNo}</div>
                      <div className="text-[9px] text-gray-500">{order.category.sub}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium text-[10px] text-[#2c5f2d]">¥{order.total.toLocaleString()}</div>
                    <div className="text-[9px] text-gray-500">{formatDate(order.createdAt, 'MM-DD HH:mm')}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
