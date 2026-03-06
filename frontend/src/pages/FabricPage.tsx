import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, Upload, Eye } from 'lucide-react';
import type { Fabric, User } from '@/types';
import { FabricStorage } from '@/lib/storage';
import { generateId, fileToBase64, compressImage, formatMoney } from '@/lib/utils';

interface FabricPageProps {
  user: User;
}

const FABRIC_TYPES = [
  { id: 'silk', name: '丝绸' },
  { id: 'cotton', name: '棉麻' },
  { id: 'wool', name: '毛呢' },
  { id: 'linen', name: '亚麻' },
  { id: 'blend', name: '混纺' },
  { id: 'other', name: '其他' },
];

export default function FabricPage({ user }: FabricPageProps) {
  const [fabrics, setFabrics] = useState<Fabric[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editingFabric, setEditingFabric] = useState<Fabric | null>(null);
  const [viewingFabric, setViewingFabric] = useState<Fabric | null>(null);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [formData, setFormData] = useState({ name: '', code: '', type: 'silk', price: '', unit: '米', stock: '', minStock: '', supplier: '', description: '' });
  const [image, setImage] = useState('');

  const isAdmin = user.role === 'admin';
  const canEdit = isAdmin;

  useEffect(() => { loadFabrics(); }, []);

  const loadFabrics = () => { setFabrics(FabricStorage.getAll()); };

  const resetForm = () => { setFormData({ name: '', code: '', type: 'silk', price: '', unit: '米', stock: '', minStock: '', supplier: '', description: '' }); setImage(''); setEditingFabric(null); };

  const handleOpenDialog = (fabric?: Fabric) => {
    if (fabric) {
      setEditingFabric(fabric);
      setFormData({ name: fabric.name, code: fabric.code, type: (fabric as any).type || 'silk', price: String(fabric.price), unit: fabric.unit, stock: String(fabric.stock), minStock: String(fabric.minStock), supplier: fabric.supplier || '', description: fabric.description || '' });
      setImage(fabric.image);
    } else { resetForm(); }
    setDialogOpen(true);
  };

  const handleView = (fabric: Fabric) => { setViewingFabric(fabric); setViewDialogOpen(true); };

  const handleSubmit = () => {
    if (!formData.name || !formData.code || !formData.price) { toast.error('请填写必填项'); return; }
    const fabricData = { name: formData.name, code: formData.code, type: formData.type, price: parseFloat(formData.price) || 0, unit: formData.unit, stock: parseInt(formData.stock) || 0, minStock: parseInt(formData.minStock) || 0, supplier: formData.supplier, description: formData.description, image, status: 'active' as const };
    if (editingFabric) {
      FabricStorage.update(editingFabric.id, fabricData);
      toast.success('面料更新成功');
    } else {
      FabricStorage.add({ id: generateId('fabric_'), ...fabricData, createdAt: new Date().toISOString() });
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
    } catch { toast.error('图片上传失败'); }
  };

  const isLowStock = (fabric: Fabric) => fabric.stock <= fabric.minStock;
  const filteredFabrics = selectedType === 'all' ? fabrics : fabrics.filter(f => (f as any).type === selectedType);

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <h1 className="text-base font-bold text-[#3e3a37]">面料库</h1>
        {canEdit && (
          <Button onClick={() => handleOpenDialog()} size="sm" className="bg-[#2c5f2d] hover:bg-[#1e4a1f] h-6 text-[10px]">
            <Plus size={12} className="mr-1" />
            添加面料
          </Button>
        )}
      </div>

      {/* 子品类导航 */}
      <div className="flex gap-0.5 flex-wrap">
        <button onClick={() => setSelectedType('all')} className={`px-1.5 py-0.5 text-[9px] rounded ${selectedType === 'all' ? 'bg-[#2c5f2d] text-white' : 'bg-gray-200 text-gray-700'}`}>全部</button>
        {FABRIC_TYPES.map((type) => (
          <button key={type.id} onClick={() => setSelectedType(type.id)} className={`px-1.5 py-0.5 text-[9px] rounded ${selectedType === type.id ? 'bg-[#2c5f2d] text-white' : 'bg-gray-200 text-gray-700'}`}>{type.name}</button>
        ))}
      </div>

      <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-1">
        {filteredFabrics.map((fabric) => (
          <Card key={fabric.id} className={`${isLowStock(fabric) ? 'border-red-300' : ''} shadow-sm`}>
            <CardContent className="p-1">
              <div className="aspect-[4/3] bg-gray-100 rounded flex items-center justify-center overflow-hidden mb-0.5">
                {fabric.image ? <img src={fabric.image} alt={fabric.name} className="w-full h-full object-cover" /> : <span className="text-lg">🧵</span>}
              </div>
              <div className="flex items-start justify-between">
                <div className="truncate">
                  <div className="font-medium text-[10px] truncate">{fabric.name}</div>
                  <div className="text-[9px] text-gray-500">{fabric.code}</div>
                </div>
                {isLowStock(fabric) && <Badge variant="destructive" className="text-[7px] px-0.5 py-0 ml-0.5 flex-shrink-0">缺货</Badge>}
              </div>
              <div className="text-[#2c5f2d] font-semibold text-[10px] mt-0.5">{formatMoney(fabric.price)}/{fabric.unit}</div>
              <div className="text-[9px] text-gray-500">库存: {fabric.stock} {fabric.unit}</div>
              <div className="flex gap-0.5 mt-0.5">
                <Button variant="outline" size="sm" className="flex-1 h-4 text-[8px] px-0.5" onClick={() => handleView(fabric)}><Eye size={8} className="mr-0.5" />查看</Button>
                {canEdit && (
                  <>
                    <Button variant="outline" size="sm" className="flex-1 h-4 text-[8px] px-0.5" onClick={() => handleOpenDialog(fabric)}><Edit size={8} className="mr-0.5" />编辑</Button>
                    <Button variant="outline" size="sm" className="h-4 text-[8px] px-0.5 text-red-500" onClick={() => handleDelete(fabric)}><Trash2 size={8} /></Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 查看详情弹窗 */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-sm p-3">
          <DialogHeader className="pb-1"><DialogTitle className="text-xs">面料详情</DialogTitle></DialogHeader>
          {viewingFabric && (
            <div className="space-y-1">
              <div className="flex justify-center">
                <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                  {viewingFabric.image ? <img src={viewingFabric.image} alt={viewingFabric.name} className="w-full h-full object-cover" /> : <span className="text-xl">🧵</span>}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1 text-[10px]">
                <div><span className="text-gray-500">名称:</span> {viewingFabric.name}</div>
                <div><span className="text-gray-500">编号:</span> {viewingFabric.code}</div>
                <div><span className="text-gray-500">价格:</span> <span className="text-[#2c5f2d] font-semibold">{formatMoney(viewingFabric.price)}</span></div>
                <div><span className="text-gray-500">单位:</span> {viewingFabric.unit}</div>
                <div><span className="text-gray-500">库存:</span> {viewingFabric.stock} {viewingFabric.unit}</div>
                <div><span className="text-gray-500">最低库存:</span> {viewingFabric.minStock} {viewingFabric.unit}</div>
                {viewingFabric.supplier && <div className="col-span-2"><span className="text-gray-500">供应商:</span> {viewingFabric.supplier}</div>}
                {viewingFabric.description && <div className="col-span-2"><span className="text-gray-500">描述:</span> {viewingFabric.description}</div>}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 编辑弹窗 */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md p-3">
          <DialogHeader className="pb-1"><DialogTitle className="text-xs">{editingFabric ? '编辑面料' : '添加面料'}</DialogTitle></DialogHeader>
          <div className="space-y-1">
            <div className="flex justify-center">
              <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden relative">
                {image ? <img src={image} alt="面料图片" className="w-full h-full object-cover" /> : <span className="text-xl">🧵</span>}
                <label className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 cursor-pointer transition-opacity">
                  <Upload className="text-white w-3 h-3" />
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </label>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1">
              <div className="space-y-0">
                <Label className="text-[9px]">面料名称 *</Label>
                <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="请输入" className="h-5 text-[10px]" />
              </div>
              <div className="space-y-0">
                <Label className="text-[9px]">面料编号 *</Label>
                <Input value={formData.code} onChange={(e) => setFormData({ ...formData, code: e.target.value })} placeholder="请输入" className="h-5 text-[10px]" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-1">
              <div className="space-y-0">
                <Label className="text-[9px]">类型</Label>
                <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} className="w-full h-5 text-[10px] border rounded px-1">
                  {FABRIC_TYPES.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div className="space-y-0">
                <Label className="text-[9px]">单价 *</Label>
                <Input type="number" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} placeholder="单价" className="h-5 text-[10px]" />
              </div>
              <div className="space-y-0">
                <Label className="text-[9px]">单位</Label>
                <Input value={formData.unit} onChange={(e) => setFormData({ ...formData, unit: e.target.value })} placeholder="单位" className="h-5 text-[10px]" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1">
              <div className="space-y-0">
                <Label className="text-[9px]">最低库存</Label>
                <Input type="number" value={formData.minStock} onChange={(e) => setFormData({ ...formData, minStock: e.target.value })} placeholder="最低库存" className="h-5 text-[10px]" />
              </div>
              <div className="space-y-0">
                <Label className="text-[9px]">供应商</Label>
                <Input value={formData.supplier} onChange={(e) => setFormData({ ...formData, supplier: e.target.value })} placeholder="供应商" className="h-5 text-[10px]" />
              </div>
            </div>
            <div className="space-y-0">
              <Label className="text-[9px]">描述</Label>
              <Input value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="面料描述" className="h-5 text-[10px]" />
            </div>
            <div className="flex gap-1 pt-0.5">
              <Button onClick={handleSubmit} size="sm" className="flex-1 bg-[#2c5f2d] hover:bg-[#1e4a1f] h-5 text-[10px]">{editingFabric ? '更新' : '添加'}</Button>
              <Button variant="outline" size="sm" className="h-5 text-[10px]" onClick={() => setDialogOpen(false)}>取消</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
