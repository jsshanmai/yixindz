import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Search } from 'lucide-react';
import type { Order } from '@/types';
import { OrderStorage } from '@/lib/storage';
import { ORDER_STATUS, EXPRESS_OPTIONS } from '@/lib/constants';
import { formatDate, formatMoney } from '@/lib/utils';

export default function OrderTrackingPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [notFound, setNotFound] = useState(false);

  const handleSearch = () => {
    if (!searchTerm.trim()) {
      toast.error('请输入订单号');
      return;
    }
    
    const found = OrderStorage.getByOrderNo(searchTerm.trim());
    if (found) {
      setOrder(found);
      setNotFound(false);
    } else {
      setOrder(null);
      setNotFound(true);
    }
  };

  const getStatusColor = (status: string) => {
    const info = ORDER_STATUS.find(s => s.value === status);
    return info?.color || 'gray';
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#3e3a37]">订单跟踪</h1>

      <div className="flex gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="输入订单号查询"
            className="pl-10"
          />
        </div>
        <Button onClick={handleSearch} className="bg-[#2c5f2d] hover:bg-[#1e4a1f]">
          查询
        </Button>
      </div>

      {notFound && (
        <div className="text-center py-12 text-gray-500">
          <p>未找到该订单</p>
        </div>
      )}

      {order && (
        <div className="space-y-6">
          {/* 订单基本信息 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>订单信息 - {order.orderNo}</span>
                <Badge className={`bg-${getStatusColor(order.status)}-500`}>
                  {order.status}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <div className="text-sm text-gray-500">品类</div>
                  <div className="font-medium">{order.category.sub}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">袖长</div>
                  <div className="font-medium">
                    {order.sizeInfo.sleeveLength === 'long' ? '长袖' : 
                     order.sizeInfo.sleeveLength === 'medium' ? '中袖' : '短袖'}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">加放规则</div>
                  <div className="font-medium">
                    {order.sizeInfo.easeRule === 'fitted' ? '合体' : '宽松'}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">订单金额</div>
                  <div className="font-semibold text-[#2c5f2d]">{formatMoney(order.total)}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 尺寸信息 */}
          <Card>
            <CardHeader>
              <CardTitle>尺寸信息</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {order.sizeInfo.height && (
                  <div>
                    <div className="text-sm text-gray-500">身高</div>
                    <div className="font-medium">{order.sizeInfo.height} cm</div>
                  </div>
                )}
                {order.sizeInfo.weight && (
                  <div>
                    <div className="text-sm text-gray-500">体重</div>
                    <div className="font-medium">{order.sizeInfo.weight} kg</div>
                  </div>
                )}
                {Object.entries(order.sizes).map(([k, v]) => (
                  v > 0 && (
                    <div key={k}>
                      <div className="text-sm text-gray-500">{k}</div>
                      <div className="font-medium">{v} cm</div>
                    </div>
                  )
                ))}
              </div>
            </CardContent>
          </Card>

          {/* 收货信息 */}
          <Card>
            <CardHeader>
              <CardTitle>收货信息</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div>
                  <span className="text-gray-500">收货人：</span>
                  <span className="font-medium">{order.address.contact}</span>
                </div>
                <div>
                  <span className="text-gray-500">电话：</span>
                  <span>{order.address.phone}</span>
                </div>
                <div>
                  <span className="text-gray-500">地址：</span>
                  <span>{order.address.province} {order.address.city} {order.address.district} {order.address.detail}</span>
                </div>
                <div>
                  <span className="text-gray-500">快递：</span>
                  <span>{EXPRESS_OPTIONS.find(e => e.id === order.express)?.name || order.express}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 生产进度 */}
          {order.processes && order.processes.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>生产进度</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {order.processes.map((process, index) => (
                    <div key={index} className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        process.status === 'done' ? 'bg-green-500 text-white' :
                        process.status === 'doing' ? 'bg-blue-500 text-white' :
                        'bg-gray-200 text-gray-500'
                      }`}>
                        {process.status === 'done' ? '✓' :
                         process.status === 'doing' ? '⋯' :
                         index + 1}
                      </div>
                      <div className="flex-1">
                        <div className="font-medium">{process.process}</div>
                        {process.startTime && (
                          <div className="text-sm text-gray-500">
                            开始: {formatDate(process.startTime)}
                          </div>
                        )}
                        {process.endTime && (
                          <div className="text-sm text-gray-500">
                            完成: {formatDate(process.endTime)}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* 订单时间 */}
          <Card>
            <CardContent className="p-4">
              <div className="text-sm text-gray-500">
                下单时间：{formatDate(order.createdAt, 'YYYY-MM-DD HH:mm:ss')}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
