import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import type { Process } from '@/types';
import { ProcessStorage } from '@/lib/storage';
import { generateId } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function ProcessPage() {
  const [processes, setProcesses] = useState<Process[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProcess, setEditingProcess] = useState<Process | null>(null);
  const [formData, setFormData] = useState({ name: '', price: '', description: '' });

  useEffect(() => { loadProcesses(); }, []);

  const loadProcesses = () => { setProcesses(ProcessStorage.getAll()); };

  const resetForm = () => { setFormData({ name: '', price: '', description: '' }); setEditingProcess(null); };

  const handleOpenDialog = (process?: Process) => {
    if (process) {
      setEditingProcess(process);
      setFormData({ name: process.name, price: String(process.price || ''), description: process.description || '' });
    } else { resetForm(); }
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.name) { toast.error('请输入工序名称'); return; }
    const processData = { name: formData.name, price: parseFloat(formData.price) || 0, description: formData.description };
    if (editingProcess) {
      ProcessStorage.update(editingProcess.id, processData);
      toast.success('工序更新成功');
    } else {
      ProcessStorage.add({ id: generateId('process_'), sort: processes.length, ...processData });
      toast.success('工序添加成功');
    }
    setDialogOpen(false);
    resetForm();
    loadProcesses();
  };

  const handleDelete = (process: Process) => {
    if (!confirm('确定要删除此工序吗？')) return;
    ProcessStorage.delete(process.id);
    const remaining = ProcessStorage.getAll();
    remaining.forEach((p, i) => { ProcessStorage.update(p.id, { sort: i }); });
    toast.success('工序已删除');
    loadProcesses();
  };

  const moveUp = (index: number) => {
    if (index === 0) return;
    const newProcesses = [...processes];
    [newProcesses[index - 1], newProcesses[index]] = [newProcesses[index], newProcesses[index - 1]];
    newProcesses.forEach((p, i) => { ProcessStorage.update(p.id, { sort: i }); });
    loadProcesses();
  };

  const moveDown = (index: number) => {
    if (index === processes.length - 1) return;
    const newProcesses = [...processes];
    [newProcesses[index], newProcesses[index + 1]] = [newProcesses[index + 1], newProcesses[index]];
    newProcesses.forEach((p, i) => { ProcessStorage.update(p.id, { sort: i }); });
    loadProcesses();
  };

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <h1 className="text-base font-bold text-[#3e3a37]">工序配置</h1>
        <Button onClick={() => handleOpenDialog()} size="sm" className="bg-[#2c5f2d] hover:bg-[#1e4a1f] h-6 text-[10px]">
          <Plus size={12} className="mr-1" />
          添加工序
        </Button>
      </div>

      <Card className="shadow-sm">
        <CardHeader className="py-1 px-1.5"><CardTitle className="text-[11px]">生产工序流程</CardTitle></CardHeader>
        <CardContent className="pt-0 pb-1 px-1.5">
          <div className="space-y-0.5">
            {processes.map((process, index) => (
              <div key={process.id} className="flex items-center gap-1 p-1 bg-gray-50 rounded">
                <div className="w-5 h-5 rounded-full bg-[#2c5f2d] text-white flex items-center justify-center text-[9px] font-bold">{index + 1}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-[10px]">{process.name}</div>
                  {process.description && <div className="text-[9px] text-gray-500 truncate">{process.description}</div>}
                  {process.price && process.price > 0 && <div className="text-[9px] text-[#2c5f2d]">计件单价: ¥{process.price}</div>}
                </div>
                <div className="flex items-center gap-0.5">
                  <Button variant="ghost" size="sm" className="h-5 w-5 p-0" onClick={() => moveUp(index)} disabled={index === 0}><ArrowUp size={10} /></Button>
                  <Button variant="ghost" size="sm" className="h-5 w-5 p-0" onClick={() => moveDown(index)} disabled={index === processes.length - 1}><ArrowDown size={10} /></Button>
                  <Button variant="ghost" size="sm" className="h-5 w-5 p-0" onClick={() => handleOpenDialog(process)}><Edit size={10} /></Button>
                  <Button variant="ghost" size="sm" className="h-5 w-5 p-0 text-red-500" onClick={() => handleDelete(process)}><Trash2 size={10} /></Button>
                </div>
              </div>
            ))}
            {processes.length === 0 && <div className="text-center py-2 text-gray-500 text-[10px]">暂无工序，请添加</div>}
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-sm p-3">
          <DialogHeader className="pb-1"><DialogTitle className="text-xs">{editingProcess ? '编辑工序' : '添加工序'}</DialogTitle></DialogHeader>
          <div className="space-y-1">
            <div className="space-y-0">
              <Label className="text-[9px]">工序名称 *</Label>
              <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="请输入" className="h-5 text-[9px]" />
            </div>
            <div className="space-y-0">
              <Label className="text-[9px]">计件单价</Label>
              <Input type="number" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} placeholder="计件单价（可选）" className="h-5 text-[9px]" />
            </div>
            <div className="space-y-0">
              <Label className="text-[9px]">描述</Label>
              <Input value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="工序描述（可选）" className="h-5 text-[9px]" />
            </div>
            <div className="flex gap-1 pt-0.5">
              <Button onClick={handleSubmit} size="sm" className="flex-1 bg-[#2c5f2d] hover:bg-[#1e4a1f] h-5 text-[10px]">{editingProcess ? '更新' : '添加'}</Button>
              <Button variant="outline" size="sm" className="h-5 text-[10px]" onClick={() => setDialogOpen(false)}>取消</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
