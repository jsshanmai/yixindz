import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, Upload } from 'lucide-react';
import type { Fabric } from '@/types';
import { FabricStorage } from '@/lib/storage';
import { generateId, fileToBase64, compressImage, formatMoney } from '@/lib/utils';

const FABRIC_TYPES = [
  { id: 'silk', name: '丝绸' },
  { id: 'cotton', name: '棉麻' },
  { id: 'wool', name: '毛呢' },
  { id: 'linen', name: '亚麻' },
  { id: 'blend', name: '混纺' },
  { id: 'other', name: '其他' },
];

export default function FabricManagePage() {
  const [fabrics, setFabrics] = useState<Fabric[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingFabric, setEditingFabric] = useState<Fabric | null>(null);
  const [selectedType, setSelectedType] = useState<string>('all');
  
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    type: 'silk',
    price: '',
    unit: '米',
    stock: '',
    minStock: '',
    supplier: '',
    description: ''
  });
  const [image, setImage] = useState('');

  useEffect(() => {
    loadFabrics();
  }, []);

  const loadFabrics = () => {
    setFabrics(FabricStorage.getAll());
  };

  const resetForm = () => {
    setFormData({
      name: '',
      code: '',
      type: 'silk',
      price: '',
      unit: '米',
      stock: '',
      minStock: '',
      supplier: '',
      description: ''
    });
    setImage('');
    setEditingFabric(null);
  };

  const handleOpenDialog = (fabric?: Fabric) => {
    if (fabric) {
      setEditingFabric(fabric);
      setFormData({
        name: fabric.name,
        code: fabric.code,
        type: (fabric as any).type || 'silk',
        price: String(fabric.price),
        unit: fabric.unit,
        stock: String(fabric.stock),
        minStock: String(fabric.minStock),
        supplier: fabric.supplier || '',
        description: fabric.description || ''
      });
      setImage(fabric.image);
    } else {
      resetForm();
    }
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.code || !formData.price) {
      toast.error('请填写必填项');
      return;
    }

    const fabricData = {
      name: formData.name,
      code: formData.code,
      type: formData.type,
      price: parseFloat(formData.price) || 0,
      unit: formData.unit,
      stock: parseInt(formData.stock) || 0,
      minStock: parseInt(formData.minStock) || 0,
      supplier: formData.supplier,
      description: formData.description,
      image,
      status: 'active' as const
    };

    if (editingFabric) {
      FabricStorage.update(editingFabric.id, fabricData);
      toast.success('面料更新成功');
    } else {
      FabricStorage.add({
        id: generateId('fabric_'),
        ...fabricData,
        createdAt: new Date().toISOString()
      });
      toast.success('面料添加成功');
    }

    setDialogOpen(false);
    resetForm();
    loadFabrics();
  };

  const handleDelete = (fabric: Fabric) => {
    if (!confirm('确定要删除此面料吗？')) return;
    FabricStorage.delete(fabric.id);
    toast.success('面料已删除');
    loadFabrics();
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

  const isLowStock = (fabric: Fabric) => fabric.stock <= fabric.minStock;

  const filteredFabrics = selectedType === 'all' 
    ? fabrics 
    : fabrics.filter(f => (f as any).type === selectedType);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold text-[#3e3a37]">面料库管理</h1>
        <Button onClick={() => handleOpenDialog()} size="sm" className="bg-[#2c5f2d] hover:bg-[#1e4a1f] h-7 text-xs">
          <Plus size={14} className="mr-1" />
          添加面料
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
        {FABRIC_TYPES.map((type) => (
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
        {filteredFabrics.map((fabric) => (
          <Card key={fabric.id} className={`${isLowStock(fabric) ? 'border-red-300' : ''} shadow-sm`}>
            <CardContent className="p-2">
              <div className="aspect-[4/3] bg-gray-100 rounded flex items-center justify-center overflow-hidden mb-1.5">
                {fabric.image ? (
                  <img src={fabric.image} alt={fabric.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xl">🧵</span>
                )}
              </div>
              <div className="flex items-start justify-between">
                <div className="truncate">
                  <div className="font-medium text-xs truncate">{fabric.name}</div>
                  <div className="text-[10px] text-gray-500">{fabric.code}</div>
                </div>
                {isLowStock(fabric) && (
                  <Badge variant="destructive" className="text-[9px] px-1 py-0 ml-1 flex-shrink-0">缺货</Badge>
                )}
              </div>
              <div className="text-[#2c5f2d] font-semibold text-xs mt-0.5">
                {formatMoney(fabric.price)}/{fabric.unit}
              </div>
              <div className="text-[10px] text-gray-500">
                库存: {fabric.stock} {fabric.unit}
              </div>
              
              <div className="flex gap-1 mt-1.5">
                <Button variant="outline" size="sm" className="flex-1 h-5 text-[10px] px-1" onClick={() => handleOpenDialog(fabric)}>
                  <Edit size={10} className="mr-0.5" />
                  编辑
                </Button>
                <Button variant="outline" size="sm" className="h-5 text-[10px] px-1 text-red-500" onClick={() => handleDelete(fabric)}>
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
            <DialogTitle className="text-sm">{editingFabric ? '编辑面料' : '添加面料'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <div className="flex justify-center">
              <div className="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden relative">
                {image ? (
                  <img src={image} alt="面料图片" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-2xl">🧵</span>
                )}
                <label className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 cursor-pointer transition-opacity">
                  <Upload className="text-white w-4 h-4" />
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </label>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label className="text-[10px]">面料名称 *</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="请输入"
                  className="h-7 text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[10px]">面料编号 *</Label>
                <Input
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  placeholder="请输入"
                  className="h-7 text-xs"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <Label className="text-[10px]">类型</Label>
                <select 
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full h-7 text-xs border rounded px-1"
                >
                  {FABRIC_TYPES.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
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
            </div>
            
            <div className="grid grid-cols-3 gap-2">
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
            
            <div className="space-y-1">
              <Label className="text-[10px]">描述</Label>
              <Input
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="面料描述"
                className="h-7 text-xs"
              />
            </div>
            
            <div className="flex gap-2 pt-1">
              <Button onClick={handleSubmit} size="sm" className="flex-1 bg-[#2c5f2d] hover:bg-[#1e4a1f] h-7 text-xs">
                {editingFabric ? '更新' : '添加'}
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
