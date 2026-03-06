import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Eye, Search, User as UserIcon } from 'lucide-react';
import type { User } from '@/types';
import { UserStorage, OrderStorage } from '@/lib/storage';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface BranchStorePageProps {
  user: User;
}

export default function BranchStorePage({ user }: BranchStorePageProps) {
  const [subUsers, setSubUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userOrders, setUserOrders] = useState<any[]>([]);
  const [detailOpen, setDetailOpen] = useState(false);

  useEffect(() => {
    loadSubUsers();
  }, [user]);

  const loadSubUsers = () => {
    if (user.role === 'manager') {
      // 获取主理人名下的子账号
      const allUsers = UserStorage.getAll();
      const subs = allUsers.filter(u => 
        u.parentId === user.id || 
        (u.storeId === user.storeId && u.role === 'operator')
      );
      setSubUsers(subs);
    } else if (user.role === 'admin') {
      // 管理员可以看到所有子账号
      const allUsers = UserStorage.getAll();
      const subs = allUsers.filter(u => u.role === 'operator');
      setSubUsers(subs);
    }
  };

  const handleViewOrders = (subUser: User) => {
    setSelectedUser(subUser);
    const orders = OrderStorage.getByUser(subUser.id);
    setUserOrders(orders);
    setDetailOpen(true);
  };

  const getOrderStats = (userId: string) => {
    const orders = OrderStorage.getByUser(userId);
    return {
      total: orders.length,
      pending: orders.filter(o => o.status === '待审核').length,
      producing: orders.filter(o => o.status === '生产中').length,
      shipped: orders.filter(o => o.status === '已发货').length
    };
  };

  const filteredUsers = subUsers.filter(u => 
    u.account.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-[#3e3a37]">分店管理</h1>
        <div className="text-sm text-gray-500">
          共 {subUsers.length} 个子账号
        </div>
      </div>

      {/* 搜索 */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
        <Input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="搜索账号或用户名..."
          className="pl-9 border-[#e5e5e5]"
        />
      </div>

      {/* 子账号列表 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredUsers.map((subUser) => {
          const stats = getOrderStats(subUser.id);
          return (
            <Card key={subUser.id} className="border-[#e5e5e5]">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-full bg-[#2c5f2d]/10 flex items-center justify-center">
                      <UserIcon size={20} className="text-[#2c5f2d]" />
                    </div>
                    <div>
                      <div className="font-medium">{subUser.username}</div>
                      <div className="text-xs text-gray-500">{subUser.account}</div>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs">下单员</Badge>
                </div>
                
                <div className="grid grid-cols-4 gap-2 text-center mb-3">
                  <div className="bg-gray-50 rounded p-1">
                    <div className="text-lg font-bold text-[#3e3a37]">{stats.total}</div>
                    <div className="text-xs text-gray-500">总订单</div>
                  </div>
                  <div className="bg-yellow-50 rounded p-1">
                    <div className="text-lg font-bold text-yellow-600">{stats.pending}</div>
                    <div className="text-xs text-gray-500">待审核</div>
                  </div>
                  <div className="bg-blue-50 rounded p-1">
                    <div className="text-lg font-bold text-blue-600">{stats.producing}</div>
                    <div className="text-xs text-gray-500">生产中</div>
                  </div>
                  <div className="bg-green-50 rounded p-1">
                    <div className="text-lg font-bold text-green-600">{stats.shipped}</div>
                    <div className="text-xs text-gray-500">已发货</div>
                  </div>
                </div>
                
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full"
                  onClick={() => handleViewOrders(subUser)}
                >
                  <Eye size={14} className="mr-1" />
                  查看订单详情
                </Button>
              </CardContent>
            </Card>
          );
        })}
        
        {filteredUsers.length === 0 && (
          <div className="col-span-full text-center py-8 text-gray-500 bg-white rounded-lg border border-[#e5e5e5]">
            暂无子账号数据
          </div>
        )}
      </div>

      {/* 订单详情弹窗 */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-auto">
          <DialogHeader>
            <DialogTitle className="text-[#3e3a37]">
              {selectedUser?.username} 的订单详情
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            {userOrders.length === 0 ? (
              <div className="text-center py-4 text-gray-500">暂无订单</div>
            ) : (
              userOrders.map((order) => (
                <div key={order.id} className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-medium">{order.orderNo}</span>
                      <span className="text-gray-400 mx-2">|</span>
                      <span className="text-sm">{order.category.sub}</span>
                    </div>
                    <Badge className={
                      order.status === '待审核' ? 'bg-yellow-500' :
                      order.status === '生产中' ? 'bg-blue-500' :
                      order.status === '已发货' ? 'bg-green-500' :
                      'bg-gray-500'
                    }>
                      {order.status}
                    </Badge>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    客户: {order.customerName} | 
                    总价: ¥{order.total} | 
                    时间: {new Date(order.createdAt).toLocaleDateString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
