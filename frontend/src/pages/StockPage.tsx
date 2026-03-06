import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { ArrowDown, ArrowUp, Package } from 'lucide-react';
import type { StockRecord, Fabric, Accessory } from '@/types';
import { StockStorage, FabricStorage, AccessoryStorage } from '@/lib/storage';
import { generateId, formatDate, formatMoney } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function StockPage() {
  const [activeTab, setActiveTab] = useState('inventory');
  const [fabrics, setFabrics] = useState<Fabric[]>([]);
  const [accessories, setAccessories] = useState<Accessory[]>([]);
  const [stockRecords, setStockRecords] = useState<StockRecord[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [stockType, setStockType] = useState<'in' | 'out'>('in');
  const [itemType, setItemType] = useState<'fabric' | 'accessory'>('fabric');
  
  const [formData, setFormData] = useState({
    itemId: '',
    quantity: '',
    price: '',
    supplier: '',
    orderNo: '',
    remark: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setFabrics(FabricStorage.getAll());
    setAccessories(AccessoryStorage.getAll());
    setStockRecords(StockStorage.getAll().sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ));
  };

  const handleSubmit = () => {
    if (!formData.itemId || !formData.quantity) {
      toast.error('请选择物品并输入数量');
      return;
    }

    const item = itemType === 'fabric' 
      ? fabrics.find(f => f.id === formData.itemId)
      : accessories.find(a => a.id === formData.itemId);

    if (!item) {
      toast.error('物品不存在');
      return;
    }

    const quantity = parseInt(formData.quantity) || 0;
    const price = parseFloat(formData.price) || 0;

    // 出库时检查库存
    if (stockType === 'out') {
      if (quantity > item.stock) {
        toast.error('库存不足');
        return;
      }
    }

    const record: StockRecord = {
      id: generateId('stock_'),
      type: stockType,
      itemType,
      itemId: item.id,
      itemName: item.name,
      quantity: stockType === 'in' ? quantity : -quantity,
      price,
      total: quantity * price,
      supplier: formData.supplier,
      orderNo: formData.orderNo,
      remark: formData.remark,
      operator: '当前用户',
      createdAt: new Date().toISOString()
    };

    StockStorage.add(record);
    toast.success(stockType === 'in' ? '入库成功' : '出库成功');
    
    setDialogOpen(false);
    setFormData({
      itemId: '',
      quantity: '',
      price: '',
      supplier: '',
      orderNo: '',
      remark: ''
    });
    loadData();
  };

  const openStockDialog = (type: 'in' | 'out') => {
    setStockType(type);
    setFormData({
      itemId: '',
      quantity: '',
      price: '',
      supplier: '',
      orderNo: '',
      remark: ''
    });
    setDialogOpen(true);
  };

  const getStockStatus = (current: number, min: number) => {
    if (current <= 0) return { label: '缺货', color: 'bg-red-500' };
    if (current <= min) return { label: '库存不足', color: 'bg-orange-500' };
    if (current <= min * 1.5) return { label: '库存偏低', color: 'bg-yellow-500' };
    return { label: '充足', color: 'bg-green-500' };
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#3e3a37]">进销存管理</h1>
        <div className="flex gap-2">
          <Button onClick={() => openStockDialog('in')} className="bg-[#2c5f2d] hover:bg-[#1e4a1f]">
            <ArrowDown size={18} className="mr-2" />
            入库
          </Button>
          <Button onClick={() => openStockDialog('out')} variant="outline">
            <ArrowUp size={18} className="mr-2" />
            出库
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="inventory">库存查询</TabsTrigger>
          <TabsTrigger value="records">出入库记录</TabsTrigger>
          <TabsTrigger value="low">库存预警</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 面料库存 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Package size={20} />
                  面料库存
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {fabrics.map((fabric) => {
                    const status = getStockStatus(fabric.stock, fabric.minStock);
                    return (
                      <div key={fabric.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <div className="font-medium">{fabric.name}</div>
                          <div className="text-sm text-gray-500">{fabric.code}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold">{fabric.stock} {fabric.unit}</div>
                          <Badge className={`${status.color} text-white text-xs`}>
                            {status.label}
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* 辅料库存 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Package size={20} />
                  辅料库存
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {accessories.map((acc) => {
                    const status = getStockStatus(acc.stock, acc.minStock);
                    return (
                      <div key={acc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <div className="font-medium">{acc.name}</div>
                          <div className="text-sm text-gray-500">{acc.typeName}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold">{acc.stock} {acc.unit}</div>
                          <Badge className={`${status.color} text-white text-xs`}>
                            {status.label}
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="records" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>出入库记录</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {stockRecords.map((record) => (
                  <div key={record.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        record.type === 'in' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'
                      }`}>
                        {record.type === 'in' ? <ArrowDown size={20} /> : <ArrowUp size={20} />}
                      </div>
                      <div>
                        <div className="font-medium">{record.itemName}</div>
                        <div className="text-sm text-gray-500">
                          {record.type === 'in' ? '入库' : '出库'} · {formatDate(record.createdAt)}
                        </div>
                        {record.remark && (
                          <div className="text-sm text-gray-400">{record.remark}</div>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-semibold ${record.type === 'in' ? 'text-green-600' : 'text-orange-600'}`}>
                        {record.type === 'in' ? '+' : ''}{record.quantity} {record.type === 'in' ? '入库' : '出库'}
                      </div>
                      {record.price > 0 && (
                        <div className="text-sm text-gray-500">{formatMoney(record.total)}</div>
                      )}
                    </div>
                  </div>
                ))}
                {stockRecords.length === 0 && (
                  <div className="text-center py-8 text-gray-500">暂无记录</div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="low" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg text-orange-600">库存不足面料</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {fabrics.filter(f => f.stock <= f.minStock).map((fabric) => (
                    <div key={fabric.id} className="flex items-center justify-between p-3 bg-orange-50 border border-orange-200 rounded-lg">
                      <div>
                        <div className="font-medium">{fabric.name}</div>
                        <div className="text-sm text-gray-500">最低库存: {fabric.minStock} {fabric.unit}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-orange-600">{fabric.stock} {fabric.unit}</div>
                        <div className="text-sm text-orange-500">缺货 {fabric.minStock - fabric.stock} {fabric.unit}</div>
                      </div>
                    </div>
                  ))}
                  {fabrics.filter(f => f.stock <= f.minStock).length === 0 && (
                    <div className="text-center py-8 text-gray-500">暂无库存不足面料</div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg text-orange-600">库存不足辅料</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {accessories.filter(a => a.stock <= a.minStock).map((acc) => (
                    <div key={acc.id} className="flex items-center justify-between p-3 bg-orange-50 border border-orange-200 rounded-lg">
                      <div>
                        <div className="font-medium">{acc.name}</div>
                        <div className="text-sm text-gray-500">最低库存: {acc.minStock} {acc.unit}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-orange-600">{acc.stock} {acc.unit}</div>
                        <div className="text-sm text-orange-500">缺货 {acc.minStock - acc.stock} {acc.unit}</div>
                      </div>
                    </div>
                  ))}
                  {accessories.filter(a => a.stock <= a.minStock).length === 0 && (
                    <div className="text-center py-8 text-gray-500">暂无库存不足辅料</div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* 入库/出库弹窗 */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{stockType === 'in' ? '入库' : '出库'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>物品类型</Label>
              <div className="flex gap-2">
                <button
                  onClick={() => setItemType('fabric')}
                  className={`flex-1 py-2 rounded border transition-all ${
                    itemType === 'fabric'
                      ? 'bg-[#2c5f2d] text-white border-[#2c5f2d]'
                      : 'border-gray-300 hover:border-[#2c5f2d]'
                  }`}
                >
                  面料
                </button>
                <button
                  onClick={() => setItemType('accessory')}
                  className={`flex-1 py-2 rounded border transition-all ${
                    itemType === 'accessory'
                      ? 'bg-[#2c5f2d] text-white border-[#2c5f2d]'
                      : 'border-gray-300 hover:border-[#2c5f2d]'
                  }`}
                >
                  辅料
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label>选择{itemType === 'fabric' ? '面料' : '辅料'}</Label>
              <Select value={formData.itemId} onValueChange={(v) => setFormData({ ...formData, itemId: v })}>
                <SelectTrigger>
                  <SelectValue placeholder={`请选择${itemType === 'fabric' ? '面料' : '辅料'}`} />
                </SelectTrigger>
                <SelectContent>
                  {(itemType === 'fabric' ? fabrics : accessories).map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name} (库存: {item.stock} {item.unit})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>数量</Label>
                <Input
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  placeholder="数量"
                />
              </div>
              <div className="space-y-2">
                <Label>单价</Label>
                <Input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="单价"
                />
              </div>
            </div>

            {stockType === 'in' && (
              <div className="space-y-2">
                <Label>供应商</Label>
                <Input
                  value={formData.supplier}
                  onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                  placeholder="供应商"
                />
              </div>
            )}

            {stockType === 'out' && (
              <div className="space-y-2">
                <Label>关联订单号</Label>
                <Input
                  value={formData.orderNo}
                  onChange={(e) => setFormData({ ...formData, orderNo: e.target.value })}
                  placeholder="关联订单号"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label>备注</Label>
              <Input
                value={formData.remark}
                onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
                placeholder="备注"
              />
            </div>

            <Button onClick={handleSubmit} className="w-full bg-[#2c5f2d] hover:bg-[#1e4a1f]">
              确认{stockType === 'in' ? '入库' : '出库'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
