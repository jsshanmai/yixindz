import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Search, Eye } from 'lucide-react';
import type { Order } from '@/types';
import { OrderStorage } from '@/lib/storage';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function ReviewPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = () => {
    const allOrders = OrderStorage.getAll();
    // 只显示有评价的订单
    const reviewedOrders = allOrders.filter(o => o.review);
    setOrders(reviewedOrders);
  };

  const handleViewDetail = (order: Order) => {
    setSelectedOrder(order);
    setDetailOpen(true);
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={16}
            className={star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
          />
        ))}
      </div>
    );
  };

  const filteredOrders = orders.filter(o => 
    o.orderNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.customerName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    total: orders.length,
    avgRating: orders.length > 0 
      ? (orders.reduce((sum, o) => sum + (o.review?.rating || 0), 0) / orders.length).toFixed(1)
      : '0',
    fiveStar: orders.filter(o => o.review?.rating === 5).length,
    oneStar: orders.filter(o => o.review?.rating === 1).length
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-[#3e3a37]">评价管理</h1>
      </div>

      {/* 统计 */}
      <div className="grid grid-cols-4 gap-3">
        <Card className="border-[#e5e5e5]">
          <CardContent className="p-3 text-center">
            <div className="text-2xl font-bold text-[#3e3a37]">{stats.total}</div>
            <div className="text-xs text-gray-500">总评价</div>
          </CardContent>
        </Card>
        <Card className="border-[#e5e5e5]">
          <CardContent className="p-3 text-center">
            <div className="text-2xl font-bold text-yellow-500">{stats.avgRating}</div>
            <div className="text-xs text-gray-500">平均评分</div>
          </CardContent>
        </Card>
        <Card className="border-[#e5e5e5]">
          <CardContent className="p-3 text-center">
            <div className="text-2xl font-bold text-green-500">{stats.fiveStar}</div>
            <div className="text-xs text-gray-500">五星好评</div>
          </CardContent>
        </Card>
        <Card className="border-[#e5e5e5]">
          <CardContent className="p-3 text-center">
            <div className="text-2xl font-bold text-red-500">{stats.oneStar}</div>
            <div className="text-xs text-gray-500">一星差评</div>
          </CardContent>
        </Card>
      </div>

      {/* 搜索 */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
        <Input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="搜索订单号或客户姓名..."
          className="pl-9 border-[#e5e5e5]"
        />
      </div>

      {/* 评价列表 */}
      <div className="space-y-2">
        {filteredOrders.map((order) => (
          <Card key={order.id} className="border-[#e5e5e5]">
            <CardContent className="p-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium">{order.orderNo}</span>
                    <span className="text-gray-400">|</span>
                    <span className="text-sm">{order.customerName}</span>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    {renderStars(order.review?.rating || 0)}
                    <Badge variant="outline" className="text-xs">
                      {order.review?.rating === 5 ? '非常满意' :
                       order.review?.rating === 4 ? '满意' :
                       order.review?.rating === 3 ? '一般' :
                       order.review?.rating === 2 ? '不满意' : '非常不满意'}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {order.review?.content}
                  </p>
                  <div className="text-xs text-gray-400 mt-1">
                    {new Date(order.review?.createdAt || '').toLocaleString()}
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => handleViewDetail(order)}
                >
                  <Eye size={16} />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        
        {filteredOrders.length === 0 && (
          <div className="text-center py-8 text-gray-500 bg-white rounded-lg border border-[#e5e5e5]">
            暂无评价数据
          </div>
        )}
      </div>

      {/* 详情弹窗 */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-[#3e3a37]">评价详情</DialogTitle>
          </DialogHeader>
          {selectedOrder?.review && (
            <div className="space-y-4 py-2">
              <div className="flex items-center gap-2">
                {renderStars(selectedOrder.review.rating)}
                <span className="text-sm text-gray-500">
                  {selectedOrder.review.rating}/5
                </span>
              </div>
              
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm">{selectedOrder.review.content}</p>
              </div>
              
              {selectedOrder.review.images && selectedOrder.review.images.length > 0 && (
                <div className="space-y-2">
                  <div className="text-sm text-gray-500">评价图片</div>
                  <div className="flex gap-2 flex-wrap">
                    {selectedOrder.review.images.map((img, idx) => (
                      <img 
                        key={idx} 
                        src={img} 
                        alt={`评价图片${idx + 1}`}
                        className="w-20 h-20 object-cover rounded-lg border"
                      />
                    ))}
                  </div>
                </div>
              )}
              
              <div className="text-xs text-gray-400">
                订单: {selectedOrder.orderNo} | 
                客户: {selectedOrder.customerName} | 
                时间: {new Date(selectedOrder.review.createdAt).toLocaleString()}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
