import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Search, Eye, Edit, Trash2, Copy, RefreshCw, CheckCircle } from 'lucide-react';
import type { User, Order } from '@/types';
import { OrderAPI } from '@/lib/api';
import { formatDate, formatMoney } from '@/lib/utils';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { ORDER_STATUS } from '@/lib/constants';

interface OrderListPageProps {
  user: User;
}

export default function OrderListPage({ user }: OrderListPageProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [editStatus, setEditStatus] = useState('待审核');
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadOrders(); }, [user]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await OrderAPI.getAll();
      setOrders(data || []);
    } catch (error: any) {
      toast.error(error.message || '加载订单失败');
    } finally {
      setLoading(false);
    }
  };

  const handleView = async (order: Order) => {
    try {
      const data = await OrderAPI.getById(order.id);
      setSelectedOrder(data);
      setViewDialogOpen(true);
    } catch (error: any) {
      toast.error(error.message || '加载订单详情失败');
    }
  };

  const handleEdit = (order: Order) => {
    setSelectedOrder(order);
    setEditStatus(order.status);
    setEditDialogOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedOrder) return;
    try {
      await OrderAPI.updateStatus(selectedOrder.id, editStatus);
      toast.success('订单状态已更新');
      setEditDialogOpen(false);
      loadOrders();
    } catch (error: any) {
      toast.error(error.message || '更新失败');
    }
  };

  const handleDelete = async (order: Order) => {
    if (!confirm('确定要删除此订单吗？此操作不可恢复！')) return;
    try {
      await OrderAPI.delete(order.id);
      toast.success('订单已删除');
      loadOrders();
    } catch (error: any) {
      toast.error(error.message || '删除失败');
    }
  };

  const handleReorder = async (order: Order) => {
    try {
      await OrderAPI.reorder(order.id);
      toast.success('已创建新订单');
      loadOrders();
    } catch (error: any) {
      toast.error(error.message || '再来一单失败');
    }
  };

  const handleAudit = async (order: Order) => {
    try {
      await OrderAPI.audit(order.id);
      toast.success('订单已审核通过');
      loadOrders();
    } catch (error: any) {
      toast.error(error.message || '审核失败');
    }
  };

  const getStatusColor = (status: string) => {
    const statusItem = ORDER_STATUS.find(s => s.value === status);
    return statusItem?.color || 'gray';
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.orderNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.category?.sub?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-3 h-full flex flex-col">
      <div className="flex items-center justify-between flex-shrink-0">
        <h1 className="text-lg font-bold text-[#3e3a37]">订单列表</h1>
        <Button variant="outline" size="sm" onClick={loadOrders} className="h-8 text-sm" disabled={loading}>
          <RefreshCw size={16} className={`mr-1 ${loading ? 'animate-spin' : ''}`} />
          刷新
        </Button>
      </div>

      {/* 搜索和筛选 */}
      <div className="flex gap-3 flex-shrink-0">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <Input placeholder="搜索订单号、客户姓名..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 h-9 text-sm" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-36 h-9 text-sm">
            <SelectValue placeholder="全部状态" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="text-sm">全部状态</SelectItem>
            {ORDER_STATUS.map(s => <SelectItem key={s.value} value={s.value} className="text-sm">{s.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* 订单列表 */}
      <div className="border rounded overflow-auto flex-1">
        <table className="w-full text-sm min-w-[1400px]">
          <thead className="bg-[#f4f0ea] sticky top-0">
            <tr>
              <th className="px-3 py-2 text-left whitespace-nowrap text-sm">订单编号</th>
              <th className="px-3 py-2 text-left whitespace-nowrap text-sm">款式</th>
              <th className="px-3 py-2 text-left whitespace-nowrap text-sm">下单账号</th>
              <th className="px-3 py-2 text-left whitespace-nowrap text-sm">门店名称</th>
              <th className="px-3 py-2 text-left whitespace-nowrap text-sm">客户姓名</th>
              <th className="px-3 py-2 text-center whitespace-nowrap text-sm">件数</th>
              <th className="px-3 py-2 text-right whitespace-nowrap text-sm">金额</th>
              <th className="px-3 py-2 text-left whitespace-nowrap text-sm">下单日期</th>
              <th className="px-3 py-2 text-left whitespace-nowrap text-sm">发货日期</th>
              <th className="px-3 py-2 text-center whitespace-nowrap text-sm">订单状态</th>
              <th className="px-3 py-2 text-center whitespace-nowrap text-sm">订单详情</th>
              <th className="px-3 py-2 text-center whitespace-nowrap text-sm">审核</th>
              <th className="px-3 py-2 text-center whitespace-nowrap text-sm">再来一单</th>
              <th className="px-3 py-2 text-center whitespace-nowrap text-sm">编辑</th>
              <th className="px-3 py-2 text-center whitespace-nowrap text-sm">修改</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((order) => (
              <tr key={order.id} className="border-t hover:bg-gray-50">
                <td className="px-3 py-2 font-medium whitespace-nowrap text-sm">{order.orderNo}</td>
                <td className="px-3 py-2 whitespace-nowrap text-sm">{order.category?.sub || '-'}</td>
                <td className="px-3 py-2 whitespace-nowrap text-sm">{order.userName}</td>
                <td className="px-3 py-2 whitespace-nowrap text-sm">{order.storeId || '-'}</td>
                <td className="px-3 py-2 whitespace-nowrap text-sm">{order.customerName || '-'}</td>
                <td className="px-3 py-2 text-center whitespace-nowrap text-sm">{order.quantity || 1}</td>
                <td className="px-3 py-2 text-right text-[#2c5f2d] font-semibold whitespace-nowrap text-sm">{formatMoney(order.totalPrice)}</td>
                <td className="px-3 py-2 whitespace-nowrap text-sm">{formatDate(order.createdAt, 'YYYY-MM-DD')}</td>
                <td className="px-3 py-2 whitespace-nowrap text-sm">{order.shipTime ? formatDate(order.shipTime, 'YYYY-MM-DD') : '-'}</td>
                <td className="px-3 py-2 text-center whitespace-nowrap">
                  <Badge className={`text-sm ${getStatusColor(order.status)}`}>{order.status}</Badge>
                </td>
                <td className="px-3 py-2 text-center whitespace-nowrap">
                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => handleView(order)}><Eye size={16} /></Button>
                </td>
                <td className="px-3 py-2 text-center whitespace-nowrap">
                  {order.status === '待审核' && (
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-green-600" onClick={() => handleAudit(order)}><CheckCircle size={16} /></Button>
                  )}
                </td>
                <td className="px-3 py-2 text-center whitespace-nowrap">
                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => handleReorder(order)}><Copy size={16} /></Button>
                </td>
                <td className="px-3 py-2 text-center whitespace-nowrap">
                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => handleEdit(order)}><Edit size={16} /></Button>
                </td>
                <td className="px-3 py-2 text-center whitespace-nowrap">
                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-red-500" onClick={() => handleDelete(order)}><Trash2 size={16} /></Button>
                </td>
              </tr>
            ))}
            {filteredOrders.length === 0 && (
              <tr><td colSpan={15} className="px-3 py-4 text-center text-gray-500 text-sm">暂无订单数据</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 查看订单弹窗 */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-lg p-5">
          <DialogHeader className="pb-3"><DialogTitle className="text-base">订单详情</DialogTitle></DialogHeader>
          {selectedOrder && (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">订单号:</span><span>{selectedOrder.orderNo}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">品类:</span><span>{selectedOrder.category?.sub || '-'}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">客户:</span><span>{selectedOrder.customerName || '-'}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">金额:</span><span className="text-[#2c5f2d] font-semibold">{formatMoney(selectedOrder.totalPrice)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">状态:</span><Badge className={`text-sm ${getStatusColor(selectedOrder.status)}`}>{selectedOrder.status}</Badge></div>
              <div className="flex justify-between"><span className="text-gray-500">下单人:</span><span>{selectedOrder.userName}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">下单时间:</span><span>{formatDate(selectedOrder.createdAt)}</span></div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 编辑订单弹窗 */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-sm p-5">
          <DialogHeader className="pb-3"><DialogTitle className="text-base">修改订单状态</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Label className="text-sm">订单状态</Label>
            <Select value={editStatus} onValueChange={setEditStatus}>
              <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                {ORDER_STATUS.map(s => <SelectItem key={s.value} value={s.value} className="text-sm">{s.label}</SelectItem>)}
              </SelectContent>
            </Select>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" className="h-8 text-sm" onClick={() => setEditDialogOpen(false)}>取消</Button>
              <Button size="sm" className="bg-[#2c5f2d] hover:bg-[#1e4a1f] h-8 text-sm" onClick={handleSaveEdit}>保存</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
