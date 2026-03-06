import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, Upload } from 'lucide-react';
import type { Accessory } from '@/types';
import { AccessoryStorage } from '@/lib/storage';
import { generateId, fileToBase64, compressImage, formatMoney } from '@/lib/utils';

const ACCESSORY_TYPES = [
  { id: 'button', name: '扣子' },
  { id: 'decoration', name: '装饰' },
  { id: 'embroidery', name: '刺绣' },
  { id: 'trademark', name: '商标' },
  { id: 'other', name: '其他' },
];

export default function AccessoryManagePage() {
  const [accessories, setAccessories] = useState<Accessory[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAccessory, setEditingAccessory] = useState<Accessory | null>(null);
  const [selectedType, setSelectedType] = useState<string>('all');
  
  const [formData, setFormData] = useState({
    name: '',
    type: 'button',
    price: '',
    unit: '个',
    stock: '',
    minStock: '',
    supplier: '',
    canOrder: true
  });
  const [image, setImage] = useState('');

  useEffect(() => {
    loadAccessories();
  }, []);

  const loadAccessories = () => {
    setAccessories(AccessoryStorage.getAll());
  };

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'button',
      price: '',
      unit: '个',
      stock: '',
      minStock: '',
      supplier: '',
      canOrder: true
    });
    setImage('');
    setEditingAccessory(null);
  };

  const handleOpenDialog = (accessory?: Accessory) => {
    if (accessory) {
      setEditingAccessory(accessory);
      setFormData({
        name: accessory.name,
        type: accessory.type,
        price: String(accessory.price),
        unit: accessory.unit,
        stock: String(accessory.stock),
        minStock: String(accessory.minStock),
        supplier: accessory.supplier || '',
        canOrder: (accessory as any).canOrder !== false
      });
      setImage(accessory.image);
    } else {
      resetForm();
    }
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.price) {
      toast.error('请填写必填项');
      return;
    }

    const typeName = ACCESSORY_TYPES.find(t => t.id === formData.type)?.name || '其他';

    const accessoryData = {
      name: formData.name,
      type: formData.type as 'button' | 'decoration' | 'embroidery' | 'trademark' | 'other',
      typeName,
      price: parseFloat(formData.price) || 0,
      unit: formData.unit,
      stock: parseInt(formData.stock) || 0,
      minStock: parseInt(formData.minStock) || 0,
      supplier: formData.supplier,
      canOrder: formData.canOrder,
      image,
      status: 'active' as const
    };

    if (editingAccessory) {
      AccessoryStorage.update(editingAccessory.id, accessoryData);
      toast.success('辅料更新成功');
    } else {
      AccessoryStorage.add({
        id: generateId('acc_'),
        ...accessoryData,
        createdAt: new Date().toISOString()
      });
      toast.success('辅料添加成功');
    }

    setDialogOpen(false);
    resetForm();
    loadAccessories();
  };

  const handleDelete = (accessory: Accessory) => {
    if (!confirm('确定要删除此辅料吗？')) return;
    AccessoryStorage.delete(accessory.id);
    toast.success('辅料已删除');
    loadAccessories();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const base64 = await fileToBase64(file);
      const compressed = await compressImage(base64);
      setImage(compressed);
    } catch {
      toast.error('图片上传失败');
    }
  };

  const isLowStock = (acc: Accessory) => acc.stock <= acc.minStock;

  const filteredAccessories = selectedType === 'all' 
    ? accessories 
    : accessories.filter(a => a.type === selectedType);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold text-[#3e3a37]">辅料库管理</h1>
        <Button onClick={() => handleOpenDialog()} size="sm" className="bg-[#2c5f2d] hover:bg-[#1e4a1f] h-7 text-xs">
          <Plus size={14} className="mr-1" />
          添加辅料
        </Button>
      </div>

      {/* 子品类导航 */}
      <div className="flex gap-1 flex-wrap">
        <button
          onClick={() => setSelectedType('all')}
          className={`px-2 py-0.5 text-[10px] rounded ${selectedType === 'all' ? 'bg-[#2c5f2d] text-white' : 'bg-gray-200 text-gray-700'}`}
        >
          全部
        </button>
        {ACCESSORY_TYPES.map((type) => (
          <button
            key={type.id}
            onClick={() => setSelectedType(type.id)}
            className={`px-2 py-0.5 text-[10px] rounded ${selectedType === type.id ? 'bg-[#2c5f2d] text-white' : 'bg-gray-200 text-gray-700'}`}
          >
            {type.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2">
        {filteredAccessories.map((accessory) => (
          <Card key={accessory.id} className={`${isLowStock(accessory) ? 'border-red-300' : ''} shadow-sm`}>
            <CardContent className="p-2">
              <div className="aspect-[4/3] bg-gray-100 rounded flex items-center justify-center overflow-hidden mb-1.5">
                {accessory.image ? (
                  <img src={accessory.image} alt={accessory.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xl">🔩</span>
                )}
              </div>
              <div className="flex items-start justify-between">
                <div className="truncate">
                  <div className="font-medium text-xs truncate">{accessory.name}</div>
                  <Badge variant="secondary" className="text-[9px] mt-0.5 px-1 py-0">{accessory.typeName}</Badge>
                </div>
                {isLowStock(accessory) && (
                  <Badge variant="destructive" className="text-[9px] px-1 py-0 ml-1 flex-shrink-0">缺货</Badge>
                )}
              </div>
              <div className="text-[#2c5f2d] font-semibold text-xs mt-0.5">
                {formatMoney(accessory.price)}/{accessory.unit}
              </div>
              <div className="text-[10px] text-gray-500">
                库存: {accessory.stock} {accessory.unit}
              </div>
              {(accessory as any).canOrder === false && (
                <div className="text-[9px] text-orange-500">不可订购</div>
              )}
              
              <div className="flex gap-1 mt-1.5">
                <Button variant="outline" size="sm" className="flex-1 h-5 text-[10px] px-1" onClick={() => handleOpenDialog(accessory)}>
                  <Edit size={10} className="mr-0.5" />
                  编辑
                </Button>
                <Button variant="outline" size="sm" className="h-5 text-[10px] px-1 text-red-500" onClick={() => handleDelete(accessory)}>
                  <Trash2 size={10} />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 编辑弹窗 */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md p-4">
          <DialogHeader className="pb-2">
            <DialogTitle className="text-sm">{editingAccessory ? '编辑辅料' : '添加辅料'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <div className="flex justify-center">
              <div className="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden relative">
                {image ? (
                  <img src={image} alt="辅料图片" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-2xl">🔩</span>
                )}
                <label className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 cursor-pointer transition-opacity">
                  <Upload className="text-white w-4 h-4" />
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </label>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label className="text-[10px]">辅料名称 *</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="请输入"
                  className="h-7 text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[10px]">类型</Label>
                <select 
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full h-7 text-xs border rounded px-1"
                >
                  {ACCESSORY_TYPES.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <Label className="text-[10px]">单价 *</Label>
                <Input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="单价"
                  className="h-7 text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[10px]">单位</Label>
                <Input
                  value={formData.unit}
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  placeholder="单位"
                  className="h-7 text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[10px]">库存</Label>
                <Input
                  type="number"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  placeholder="库存"
                  className="h-7 text-xs"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label className="text-[10px]">最低库存</Label>
                <Input
                  type="number"
                  value={formData.minStock}
                  onChange={(e) => setFormData({ ...formData, minStock: e.target.value })}
                  placeholder="最低库存"
                  className="h-7 text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[10px]">供应商</Label>
                <Input
                  value={formData.supplier}
                  onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                  placeholder="供应商"
                  className="h-7 text-xs"
                />
              </div>
            </div>

            {/* 刺绣、商标订购选项 */}
            {(formData.type === 'embroidery' || formData.type === 'trademark') && (
              <div className="flex items-center gap-2 py-1">
                <Checkbox 
                  id="canOrder" 
                  checked={formData.canOrder}
                  onCheckedChange={(checked) => setFormData({ ...formData, canOrder: checked as boolean })}
                />
                <Label htmlFor="canOrder" className="text-[10px] cursor-pointer">
                  允许客户订购此{formData.type === 'embroidery' ? '刺绣' : '商标'}
                </Label>
              </div>
            )}
            
            <div className="flex gap-2 pt-1">
              <Button onClick={handleSubmit} size="sm" className="flex-1 bg-[#2c5f2d] hover:bg-[#1e4a1f] h-7 text-xs">
                {editingAccessory ? '更新' : '添加'}
              </Button>
              <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setDialogOpen(false)}>
                取消
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
