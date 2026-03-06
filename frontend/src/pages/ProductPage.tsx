import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, Upload, Eye } from 'lucide-react';
import type { Product, User } from '@/types';
import { ProductStorage } from '@/lib/storage';
import { CATEGORY_DATA } from '@/lib/constants';
import { generateId, fileToBase64, compressImage, formatMoney } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface ProductPageProps {
  user: User;
}

export default function ProductPage({ user }: ProductPageProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [formData, setFormData] = useState({ name: '', categoryId: 'men', subCategoryId: '', gender: 'men' as 'men' | 'women', basePrice: '', description: '' });
  const [image, setImage] = useState('');

  const isAdmin = user.role === 'admin';
  const canEdit = isAdmin;

  useEffect(() => { loadProducts(); }, []);

  const loadProducts = () => { setProducts(ProductStorage.getAll()); };

  const resetForm = () => { setFormData({ name: '', categoryId: 'men', subCategoryId: '', gender: 'men', basePrice: '', description: '' }); setImage(''); setEditingProduct(null); };

  const handleOpenDialog = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({ name: product.name, categoryId: product.categoryId, subCategoryId: product.subCategoryId, gender: product.gender, basePrice: String(product.basePrice), description: product.description || '' });
      setImage(product.image);
    } else { resetForm(); }
    setDialogOpen(true);
  };

  const handleView = (product: Product) => { setViewingProduct(product); setViewDialogOpen(true); };

  const handleSubmit = () => {
    if (!formData.name || !formData.subCategoryId || !formData.basePrice) { toast.error('请填写必填项'); return; }
    const productData = { name: formData.name, code: formData.name, categoryId: formData.categoryId, subCategoryId: formData.subCategoryId, gender: formData.gender, basePrice: parseFloat(formData.basePrice) || 0, processingFee: 0, description: formData.description, image, status: 'active' as const };
    if (editingProduct) {
      ProductStorage.update(editingProduct.id, productData);
      toast.success('款式更新成功');
    } else {
      ProductStorage.add({ id: generateId('prod_'), ...productData, createdAt: new Date().toISOString() });
      toast.success('款式添加成功');
    }
    setDialogOpen(false);
    resetForm();
    loadProducts();
  };

  const handleDelete = (product: Product) => {
    if (!confirm('确定要删除此款式吗？')) return;
    ProductStorage.delete(product.id);
    toast.success('款式已删除');
    loadProducts();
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

  const getCategoryName = (categoryId: string) => CATEGORY_DATA[categoryId as keyof typeof CATEGORY_DATA]?.name || categoryId;

  const getSubCategoryName = (categoryId: string, subId: string) => {
    const category = CATEGORY_DATA[categoryId as keyof typeof CATEGORY_DATA];
    if (!category) return subId;
    const subCategories = category.subCategories;
    if (Array.isArray(subCategories)) {
      const sub = subCategories.find((s: any) => s.id === subId);
      return sub?.name || subId;
    }
    return subId;
  };

  const filteredProducts = selectedCategory === 'all' ? products : products.filter(p => p.categoryId === selectedCategory);

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <h1 className="text-base font-bold text-[#3e3a37]">款式库</h1>
        {canEdit && (
          <Button onClick={() => handleOpenDialog()} size="sm" className="bg-[#2c5f2d] hover:bg-[#1e4a1f] h-6 text-[10px]">
            <Plus size={12} className="mr-1" />
            添加款式
          </Button>
        )}
      </div>

      {/* 子品类导航 */}
      <div className="flex gap-0.5 flex-wrap">
        <button onClick={() => setSelectedCategory('all')} className={`px-1.5 py-0.5 text-[9px] rounded ${selectedCategory === 'all' ? 'bg-[#2c5f2d] text-white' : 'bg-gray-200 text-gray-700'}`}>全部</button>
        {Object.values(CATEGORY_DATA).map((cat: any) => (
          <button key={cat.id} onClick={() => setSelectedCategory(cat.id)} className={`px-1.5 py-0.5 text-[9px] rounded ${selectedCategory === cat.id ? 'bg-[#2c5f2d] text-white' : 'bg-gray-200 text-gray-700'}`}>{cat.name}</button>
        ))}
      </div>

      <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-1">
        {filteredProducts.map((product) => (
          <Card key={product.id} className="shadow-sm">
            <CardContent className="p-1">
              <div className="aspect-[4/3] bg-gray-100 rounded flex items-center justify-center overflow-hidden mb-0.5">
                {product.image ? <img src={product.image} alt={product.name} className="w-full h-full object-cover" /> : <span className="text-lg">👔</span>}
              </div>
              <div className="font-medium text-[10px] truncate">{product.name}</div>
              <Badge variant="secondary" className="text-[8px] mt-0.5 px-0.5 py-0">{getCategoryName(product.categoryId)}</Badge>
              <div className="text-[9px] text-gray-500 truncate">{getSubCategoryName(product.categoryId, product.subCategoryId)}</div>
              <div className="text-[#2c5f2d] font-semibold text-[10px] mt-0.5">{formatMoney(product.basePrice)}</div>
              <div className="flex gap-0.5 mt-0.5">
                <Button variant="outline" size="sm" className="flex-1 h-4 text-[8px] px-0.5" onClick={() => handleView(product)}><Eye size={8} className="mr-0.5" />查看</Button>
                {canEdit && (
                  <>
                    <Button variant="outline" size="sm" className="flex-1 h-4 text-[8px] px-0.5" onClick={() => handleOpenDialog(product)}><Edit size={8} className="mr-0.5" />编辑</Button>
                    <Button variant="outline" size="sm" className="h-4 text-[8px] px-0.5 text-red-500" onClick={() => handleDelete(product)}><Trash2 size={8} /></Button>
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
          <DialogHeader className="pb-1"><DialogTitle className="text-xs">款式详情</DialogTitle></DialogHeader>
          {viewingProduct && (
            <div className="space-y-1">
              <div className="flex justify-center">
                <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                  {viewingProduct.image ? <img src={viewingProduct.image} alt={viewingProduct.name} className="w-full h-full object-cover" /> : <span className="text-xl">👔</span>}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1 text-[10px]">
                <div><span className="text-gray-500">名称:</span> {viewingProduct.name}</div>
                <div><span className="text-gray-500">品类:</span> {getCategoryName(viewingProduct.categoryId)}</div>
                <div><span className="text-gray-500">子品类:</span> {getSubCategoryName(viewingProduct.categoryId, viewingProduct.subCategoryId)}</div>
                <div><span className="text-gray-500">性别:</span> {viewingProduct.gender === 'men' ? '男装' : '女装'}</div>
                <div className="col-span-2"><span className="text-gray-500">基础价格:</span> <span className="text-[#2c5f2d] font-semibold">{formatMoney(viewingProduct.basePrice)}</span></div>
                {viewingProduct.description && <div className="col-span-2"><span className="text-gray-500">描述:</span> {viewingProduct.description}</div>}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 编辑弹窗 */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md p-3">
          <DialogHeader className="pb-1"><DialogTitle className="text-xs">{editingProduct ? '编辑款式' : '添加款式'}</DialogTitle></DialogHeader>
          <div className="space-y-1">
            <div className="flex justify-center">
              <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden relative">
                {image ? <img src={image} alt="款式图片" className="w-full h-full object-cover" /> : <span className="text-xl">👔</span>}
                <label className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 cursor-pointer transition-opacity">
                  <Upload className="text-white w-3 h-3" />
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </label>
              </div>
            </div>
            <div className="space-y-0">
              <Label className="text-[9px]">款式名称 *</Label>
              <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="请输入" className="h-5 text-[10px]" />
            </div>
            <div className="grid grid-cols-2 gap-1">
              <div className="space-y-0">
                <Label className="text-[9px]">品类</Label>
                <Select value={formData.categoryId} onValueChange={(v) => setFormData({ ...formData, categoryId: v, subCategoryId: '' })}>
                  <SelectTrigger className="h-5 text-[10px]"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.values(CATEGORY_DATA).map((cat: any) => <SelectItem key={cat.id} value={cat.id} className="text-[10px]">{cat.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-0">
                <Label className="text-[9px]">子品类</Label>
                <Select value={formData.subCategoryId} onValueChange={(v) => setFormData({ ...formData, subCategoryId: v })}>
                  <SelectTrigger className="h-5 text-[10px]"><SelectValue placeholder="选择" /></SelectTrigger>
                  <SelectContent>
                    {(() => {
                      const subCategories = CATEGORY_DATA[formData.categoryId as keyof typeof CATEGORY_DATA]?.subCategories;
                      if (Array.isArray(subCategories)) {
                        return subCategories.map((sub: any) => <SelectItem key={sub.id} value={sub.id} className="text-[10px]">{sub.name}</SelectItem>);
                      }
                      return null;
                    })()}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1">
              <div className="space-y-0">
                <Label className="text-[9px]">性别</Label>
                <Select value={formData.gender} onValueChange={(v) => setFormData({ ...formData, gender: v as 'men' | 'women' })}>
                  <SelectTrigger className="h-5 text-[10px]"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="men" className="text-[10px]">男装</SelectItem>
                    <SelectItem value="women" className="text-[10px]">女装</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-0">
                <Label className="text-[9px]">基础价格 *</Label>
                <Input type="number" value={formData.basePrice} onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })} placeholder="价格" className="h-5 text-[10px]" />
              </div>
            </div>
            <div className="space-y-0">
              <Label className="text-[9px]">描述</Label>
              <Input value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="款式描述" className="h-5 text-[10px]" />
            </div>
            <div className="flex gap-1 pt-0.5">
              <Button onClick={handleSubmit} size="sm" className="flex-1 bg-[#2c5f2d] hover:bg-[#1e4a1f] h-5 text-[10px]">{editingProduct ? '更新' : '添加'}</Button>
              <Button variant="outline" size="sm" className="h-5 text-[10px]" onClick={() => setDialogOpen(false)}>取消</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
