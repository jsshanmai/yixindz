import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, Store as StoreIcon } from 'lucide-react';
import type { Store as StoreType } from '@/types';
import { StoreStorage } from '@/lib/storage';
import { CHINA_REGIONS } from '@/lib/constants';
import { generateId } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function StorePage() {
  const [stores, setStores] = useState<StoreType[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingStore, setEditingStore] = useState<StoreType | null>(null);
  const [formData, setFormData] = useState({ name: '', province: '', city: '', district: '', address: '', contact: '', phone: '' });
  const [cities, setCities] = useState<string[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);

  useEffect(() => { loadStores(); }, []);

  useEffect(() => {
    if (formData.province && CHINA_REGIONS[formData.province]) {
      setCities(Object.keys(CHINA_REGIONS[formData.province]));
    }
  }, [formData.province]);

  useEffect(() => {
    if (formData.province && formData.city && CHINA_REGIONS[formData.province]?.[formData.city]) {
      setDistricts(CHINA_REGIONS[formData.province][formData.city]);
    }
  }, [formData.city, formData.province]);

  const loadStores = () => { setStores(StoreStorage.getAll()); };

  const resetForm = () => { setFormData({ name: '', province: '', city: '', district: '', address: '', contact: '', phone: '' }); setEditingStore(null); };

  const handleOpenDialog = (store?: StoreType) => {
    if (store) {
      setEditingStore(store);
      setFormData({ name: store.name, province: store.province, city: store.city, district: store.district, address: store.address, contact: store.contact || '', phone: store.phone || '' });
    } else { resetForm(); }
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.province || !formData.city || !formData.district) { toast.error('请填写必填项'); return; }
    const storeData = { name: formData.name, province: formData.province, city: formData.city, district: formData.district, address: formData.address, contact: formData.contact, phone: formData.phone, balance: editingStore?.balance || 0, totalAsset: editingStore?.totalAsset || 0 };
    if (editingStore) {
      StoreStorage.update(editingStore.id, storeData);
      toast.success('门店更新成功');
    } else {
      StoreStorage.add({ id: generateId('store_'), ...storeData, balance: 0, totalAsset: 0, createdAt: new Date().toISOString() });
      toast.success('门店添加成功');
    }
    setDialogOpen(false);
    resetForm();
    loadStores();
  };

  const handleDelete = (store: StoreType) => {
    if (!confirm('确定要删除此门店吗？')) return;
    StoreStorage.delete(store.id);
    toast.success('门店已删除');
    loadStores();
  };

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <h1 className="text-base font-bold text-[#3e3a37]">门店管理</h1>
        <Button onClick={() => handleOpenDialog()} size="sm" className="bg-[#2c5f2d] hover:bg-[#1e4a1f] h-6 text-[10px]">
          <Plus size={12} className="mr-1" />
          添加门店
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-1">
        {stores.map((store) => (
          <Card key={store.id} className="shadow-sm">
            <CardContent className="p-1.5">
              <div className="flex items-start gap-1.5">
                <div className="w-6 h-6 rounded-full bg-[#f4f0ea] flex items-center justify-center flex-shrink-0">
                  <StoreIcon size={12} className="text-[#2c5f2d]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-[11px] truncate">{store.name}</div>
                  <div className="text-[9px] text-gray-500 truncate">{store.province} {store.city} {store.district}</div>
                  <div className="text-[9px] text-gray-500 truncate">{store.address}</div>
                  {store.contact && <div className="text-[9px] text-gray-500">联系人: {store.contact} {store.phone}</div>}
                </div>
              </div>
              
              <div className="flex gap-1 mt-1">
                <Button variant="outline" size="sm" className="h-5 text-[9px] px-1.5" onClick={() => handleOpenDialog(store)}>
                  <Edit size={10} className="mr-0.5" />编辑
                </Button>
                <Button variant="outline" size="sm" className="h-5 text-[9px] px-1.5 text-red-500" onClick={() => handleDelete(store)}>
                  <Trash2 size={10} className="mr-0.5" />删除
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md p-3">
          <DialogHeader className="pb-1"><DialogTitle className="text-xs">{editingStore ? '编辑门店' : '添加门店'}</DialogTitle></DialogHeader>
          <div className="space-y-1">
            <div className="space-y-0">
              <Label className="text-[9px]">门店名称 *</Label>
              <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="请输入" className="h-5 text-[9px]" />
            </div>
            <div className="space-y-0">
              <Label className="text-[9px]">所在地区 *</Label>
              <div className="grid grid-cols-3 gap-0.5">
                <Select value={formData.province} onValueChange={(v) => setFormData({ ...formData, province: v, city: '', district: '' })}>
                  <SelectTrigger className="h-5 text-[9px]"><SelectValue placeholder="省" /></SelectTrigger>
                  <SelectContent>{Object.keys(CHINA_REGIONS).map((p) => <SelectItem key={p} value={p} className="text-[9px]">{p}</SelectItem>)}</SelectContent>
                </Select>
                <Select value={formData.city} onValueChange={(v) => setFormData({ ...formData, city: v, district: '' })} disabled={!formData.province}>
                  <SelectTrigger className="h-5 text-[9px]"><SelectValue placeholder="市" /></SelectTrigger>
                  <SelectContent>{cities.map((c) => <SelectItem key={c} value={c} className="text-[9px]">{c}</SelectItem>)}</SelectContent>
                </Select>
                <Select value={formData.district} onValueChange={(v) => setFormData({ ...formData, district: v })} disabled={!formData.city}>
                  <SelectTrigger className="h-5 text-[9px]"><SelectValue placeholder="区" /></SelectTrigger>
                  <SelectContent>{districts.map((d) => <SelectItem key={d} value={d} className="text-[9px]">{d}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-0">
              <Label className="text-[9px]">详细地址</Label>
              <Input value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} placeholder="街道、门牌号等" className="h-5 text-[9px]" />
            </div>
            <div className="grid grid-cols-2 gap-1">
              <div className="space-y-0">
                <Label className="text-[9px]">联系人</Label>
                <Input value={formData.contact} onChange={(e) => setFormData({ ...formData, contact: e.target.value })} placeholder="姓名" className="h-5 text-[9px]" />
              </div>
              <div className="space-y-0">
                <Label className="text-[9px]">联系电话</Label>
                <Input value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="电话" className="h-5 text-[9px]" />
              </div>
            </div>
            <div className="flex gap-1 pt-0.5">
              <Button onClick={handleSubmit} size="sm" className="flex-1 bg-[#2c5f2d] hover:bg-[#1e4a1f] h-5 text-[10px]">{editingStore ? '更新' : '添加'}</Button>
              <Button variant="outline" size="sm" className="h-5 text-[10px]" onClick={() => setDialogOpen(false)}>取消</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
