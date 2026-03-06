import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, ChevronDown, ChevronUp, Search } from 'lucide-react';
import type { Category, SubCategory } from '@/types';
import { CategoryStorage } from '@/lib/storage';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function CategoryManagePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedCats, setExpandedCats] = useState<string[]>([]);
  
  // 品类弹窗
  const [catDialogOpen, setCatDialogOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [catForm, setCatForm] = useState({ name: '', icon: '', type: 'men' });
  
  // 子品类弹窗
  const [subDialogOpen, setSubDialogOpen] = useState(false);
  const [currentCatId, setCurrentCatId] = useState('');
  const [editingSub, setEditingSub] = useState<SubCategory | null>(null);
  const [subForm, setSubForm] = useState({ name: '', type: '', desc: '' });

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = () => {
    const cats = CategoryStorage.getAll();
    setCategories(cats);
  };

  const toggleExpand = (catId: string) => {
    setExpandedCats(prev => 
      prev.includes(catId) 
        ? prev.filter(id => id !== catId)
        : [...prev, catId]
    );
  };

  // 品类操作
  const handleOpenCatDialog = (cat?: Category) => {
    if (cat) {
      setEditingCat(cat);
      setCatForm({ name: cat.name, icon: cat.icon, type: cat.type });
    } else {
      setEditingCat(null);
      setCatForm({ name: '', icon: '', type: 'men' });
    }
    setCatDialogOpen(true);
  };

  const handleSaveCat = () => {
    if (!catForm.name) {
      toast.error('请输入品类名称');
      return;
    }

    const catData: Category = {
      id: editingCat?.id || 'cat_' + Date.now(),
      name: catForm.name,
      icon: catForm.icon || '📦',
      type: catForm.type as any,
      subCategories: editingCat?.subCategories || [],
      sort: editingCat?.sort ?? categories.length
    };

    if (editingCat) {
      CategoryStorage.update(editingCat.id, catData);
      toast.success('品类更新成功');
    } else {
      CategoryStorage.add(catData);
      toast.success('品类添加成功');
    }

    setCatDialogOpen(false);
    loadCategories();
  };

  const handleDeleteCat = (catId: string) => {
    if (!confirm('确定要删除此品类吗？其下所有子品类也将被删除。')) return;
    CategoryStorage.delete(catId);
    toast.success('品类已删除');
    loadCategories();
  };

  // 子品类操作
  const handleOpenSubDialog = (catId: string, sub?: SubCategory) => {
    setCurrentCatId(catId);
    if (sub) {
      setEditingSub(sub);
      setSubForm({ name: sub.name, type: sub.type, desc: sub.desc });
    } else {
      setEditingSub(null);
      setSubForm({ name: '', type: '', desc: '' });
    }
    setSubDialogOpen(true);
  };

  const handleSaveSub = () => {
    if (!subForm.name) {
      toast.error('请输入子品类名称');
      return;
    }

    const subData: SubCategory = {
      id: editingSub?.id || 'sub_' + Date.now(),
      name: subForm.name,
      type: subForm.type || 'other',
      desc: subForm.desc || ''
    };

    const cat = categories.find(c => c.id === currentCatId);
    if (!cat) return;

    if (editingSub) {
      const subs = cat.subCategories.map(s => s.id === editingSub.id ? subData : s);
      CategoryStorage.update(currentCatId, { subCategories: subs });
      toast.success('子品类更新成功');
    } else {
      CategoryStorage.addSubCategory(currentCatId, subData);
      toast.success('子品类添加成功');
    }

    setSubDialogOpen(false);
    loadCategories();
  };

  const handleDeleteSub = (catId: string, subId: string) => {
    if (!confirm('确定要删除此子品类吗？')) return;
    CategoryStorage.deleteSubCategory(catId, subId);
    toast.success('子品类已删除');
    loadCategories();
  };

  const filteredCategories = categories.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const typeNames: Record<string, string> = {
    men: '男装',
    women: '女装',
    menSuit: '男套装',
    womenSuit: '女套装',
    menPants: '男裤',
    womenPants: '女裤'
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-[#3e3a37]">品类管理</h1>
        <Button 
          onClick={() => handleOpenCatDialog()}
          className="bg-[#2c5f2d] hover:bg-[#1e4a1f]"
        >
          <Plus size={16} className="mr-1" />
          添加品类
        </Button>
      </div>

      {/* 搜索 */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
        <Input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="搜索品类..."
          className="pl-9 border-[#e5e5e5]"
        />
      </div>

      {/* 品类列表 */}
      <div className="space-y-2">
        {filteredCategories.map((cat) => (
          <Card key={cat.id} className="border-[#e5e5e5]">
            <CardContent className="p-3">
              {/* 品类头部 */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{cat.icon}</span>
                  <div>
                    <span className="font-medium">{cat.name}</span>
                    <span className="text-xs text-gray-500 ml-2">({typeNames[cat.type]})</span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => toggleExpand(cat.id)}
                  >
                    {expandedCats.includes(cat.id) ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleOpenSubDialog(cat.id)}
                  >
                    <Plus size={16} />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleOpenCatDialog(cat)}
                  >
                    <Edit size={16} />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="text-red-500"
                    onClick={() => handleDeleteCat(cat.id)}
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </div>
              
              {/* 子品类列表 */}
              {expandedCats.includes(cat.id) && (
                <div className="mt-3 pl-8 space-y-1">
                  {cat.subCategories.map((sub) => (
                    <div 
                      key={sub.id} 
                      className="flex items-center justify-between p-2 bg-gray-50 rounded"
                    >
                      <div>
                        <span className="text-sm">{sub.name}</span>
                        <span className="text-xs text-gray-500 ml-2">{sub.desc}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleOpenSubDialog(cat.id, sub)}
                        >
                          <Edit size={14} />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="text-red-500"
                          onClick={() => handleDeleteSub(cat.id, sub.id)}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </div>
                  ))}
                  {cat.subCategories.length === 0 && (
                    <div className="text-sm text-gray-400 py-2">暂无子品类</div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
        
        {filteredCategories.length === 0 && (
          <div className="text-center py-8 text-gray-500 bg-white rounded-lg border border-[#e5e5e5]">
            暂无需品类数据
          </div>
        )}
      </div>

      {/* 品类弹窗 */}
      <Dialog open={catDialogOpen} onOpenChange={setCatDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCat ? '编辑品类' : '添加品类'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>品类名称</Label>
              <Input
                value={catForm.name}
                onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                placeholder="如：新中式男装"
              />
            </div>
            <div className="space-y-2">
              <Label>图标</Label>
              <Input
                value={catForm.icon}
                onChange={(e) => setCatForm({ ...catForm, icon: e.target.value })}
                placeholder="如：👔"
              />
            </div>
            <div className="space-y-2">
              <Label>类型</Label>
              <select
                value={catForm.type}
                onChange={(e) => setCatForm({ ...catForm, type: e.target.value })}
                className="w-full h-10 px-3 border rounded-md"
              >
                <option value="men">男装</option>
                <option value="women">女装</option>
                <option value="menSuit">男套装</option>
                <option value="womenSuit">女套装</option>
                <option value="menPants">男裤</option>
                <option value="womenPants">女裤</option>
              </select>
            </div>
            <div className="flex gap-2 pt-2">
              <Button onClick={handleSaveCat} className="flex-1 bg-[#2c5f2d] hover:bg-[#1e4a1f]">
                {editingCat ? '更新' : '添加'}
              </Button>
              <Button variant="outline" onClick={() => setCatDialogOpen(false)}>
                取消
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 子品类弹窗 */}
      <Dialog open={subDialogOpen} onOpenChange={setSubDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingSub ? '编辑子品类' : '添加子品类'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>子品类名称</Label>
              <Input
                value={subForm.name}
                onChange={(e) => setSubForm({ ...subForm, name: e.target.value })}
                placeholder="如：新中式衬衫"
              />
            </div>
            <div className="space-y-2">
              <Label>类型标识</Label>
              <Input
                value={subForm.type}
                onChange={(e) => setSubForm({ ...subForm, type: e.target.value })}
                placeholder="如：shirt"
              />
            </div>
            <div className="space-y-2">
              <Label>描述</Label>
              <Input
                value={subForm.desc}
                onChange={(e) => setSubForm({ ...subForm, desc: e.target.value })}
                placeholder="如：传统立领设计"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <Button onClick={handleSaveSub} className="flex-1 bg-[#2c5f2d] hover:bg-[#1e4a1f]">
                {editingSub ? '更新' : '添加'}
              </Button>
              <Button variant="outline" onClick={() => setSubDialogOpen(false)}>
                取消
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
