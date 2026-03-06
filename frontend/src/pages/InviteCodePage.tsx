import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Plus, Copy, Trash2, Search } from 'lucide-react';
import type { InviteCode } from '@/types';
import { InviteCodeStorage, UserStorage } from '@/lib/storage';

export default function InviteCodePage() {
  const [codes, setCodes] = useState<InviteCode[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newCodeType, setNewCodeType] = useState<'manager' | 'operator'>('manager');
  const [newCodeCount, setNewCodeCount] = useState(1);

  useEffect(() => { loadCodes(); }, []);

  const loadCodes = () => {
    const allCodes = InviteCodeStorage.getAll();
    allCodes.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    setCodes(allCodes);
  };

  const handleGenerate = () => {
    const generated: InviteCode[] = [];
    for (let i = 0; i < newCodeCount; i++) {
      const code = InviteCodeStorage.generateCode();
      const newCode: InviteCode = { id: 'code_' + Date.now() + '_' + i, code, type: newCodeType, createdAt: new Date().toISOString() };
      InviteCodeStorage.add(newCode);
      generated.push(newCode);
    }
    toast.success(`成功生成 ${generated.length} 个邀请码`);
    setDialogOpen(false);
    loadCodes();
  };

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success('邀请码已复制');
  };

  const handleDelete = (id: string) => {
    if (confirm('确定要删除此邀请码吗？')) {
      InviteCodeStorage.delete(id);
      toast.success('邀请码已删除');
      loadCodes();
    }
  };

  const getUsedByInfo = (code: InviteCode) => {
    if (!code.usedBy) return null;
    const user = UserStorage.getById(code.usedBy);
    return user ? `${user.username} (${user.account})` : '未知用户';
  };

  const filteredCodes = codes.filter(c => 
    c.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.usedBy && getUsedByInfo(c)?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const unusedCount = codes.filter(c => !c.usedBy).length;
  const usedCount = codes.filter(c => c.usedBy).length;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <h1 className="text-base font-bold text-[#3e3a37]">邀请码管理</h1>
        <Button onClick={() => setDialogOpen(true)} size="sm" className="bg-[#2c5f2d] hover:bg-[#1e4a1f] h-6 text-[10px]">
          <Plus size={12} className="mr-1" />
          生成邀请码
        </Button>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-3 gap-1">
        <Card className="shadow-sm">
          <CardContent className="p-1.5">
            <div className="text-[9px] text-gray-500">总邀请码</div>
            <div className="text-xl font-bold text-[#3e3a37]">{codes.length}</div>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardContent className="p-1.5">
            <div className="text-[9px] text-gray-500">未使用</div>
            <div className="text-xl font-bold text-[#2c5f2d]">{unusedCount}</div>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardContent className="p-1.5">
            <div className="text-[9px] text-gray-500">已使用</div>
            <div className="text-xl font-bold text-[#b35c44]">{usedCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* 搜索 */}
      <div className="relative">
        <Search className="absolute left-1.5 top-1/2 -translate-y-1/2 text-gray-400" size={12} />
        <Input placeholder="搜索邀请码或使用人..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-6 h-6 text-[9px]" />
      </div>

      {/* 邀请码列表 */}
      <div className="border rounded overflow-hidden">
        <table className="w-full text-[10px]">
          <thead className="bg-[#f4f0ea]">
            <tr>
              <th className="px-1 py-1 text-left">邀请码</th>
              <th className="px-1 py-1 text-left">类型</th>
              <th className="px-1 py-1 text-left">状态</th>
              <th className="px-1 py-1 text-left">使用人</th>
              <th className="px-1 py-1 text-center">操作</th>
            </tr>
          </thead>
          <tbody>
            {filteredCodes.map((code) => (
              <tr key={code.id} className="border-t hover:bg-gray-50">
                <td className="px-1 py-1 font-mono text-[11px] tracking-wider">{code.code}</td>
                <td className="px-1 py-1">
                  <Badge variant={code.type === 'manager' ? 'default' : 'secondary'} className="text-[8px]">
                    {code.type === 'manager' ? '主理人' : '下单员'}
                  </Badge>
                </td>
                <td className="px-1 py-1">
                  {code.usedBy ? (
                    <Badge variant="outline" className="text-[#b35c44] border-[#b35c44] text-[8px]">已使用</Badge>
                  ) : (
                    <Badge variant="outline" className="text-[#2c5f2d] border-[#2c5f2d] text-[8px]">未使用</Badge>
                  )}
                </td>
                <td className="px-1 py-1 text-gray-600 text-[9px]">{getUsedByInfo(code) || '-'}</td>
                <td className="px-1 py-1 text-center">
                  <div className="flex items-center justify-center gap-0.5">
                    <Button variant="ghost" size="sm" className="h-5 w-5 p-0" onClick={() => handleCopy(code.code)} disabled={!!code.usedBy}>
                      <Copy size={10} />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-5 w-5 p-0 text-red-500" onClick={() => handleDelete(code.id)}>
                      <Trash2 size={10} />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredCodes.length === 0 && (
              <tr><td colSpan={5} className="px-1 py-2 text-center text-gray-500 text-[10px]">暂无邀请码数据</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 生成对话框 */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-sm p-3">
          <DialogHeader className="pb-1"><DialogTitle className="text-xs">生成邀请码</DialogTitle></DialogHeader>
          <div className="space-y-1 py-1">
            <div className="space-y-0">
              <Label className="text-[9px]">邀请码类型</Label>
              <div className="flex gap-3">
                <label className="flex items-center gap-1 cursor-pointer text-[10px]">
                  <input type="radio" value="manager" checked={newCodeType === 'manager'} onChange={() => setNewCodeType('manager')} className="w-3 h-3" />
                  主理人
                </label>
                <label className="flex items-center gap-1 cursor-pointer text-[10px]">
                  <input type="radio" value="operator" checked={newCodeType === 'operator'} onChange={() => setNewCodeType('operator')} className="w-3 h-3" />
                  下单员
                </label>
              </div>
            </div>
            <div className="space-y-0">
              <Label className="text-[9px]">生成数量</Label>
              <Input type="number" min={1} max={50} value={newCodeCount} onChange={(e) => setNewCodeCount(Math.min(50, Math.max(1, parseInt(e.target.value) || 1)))} className="h-5 text-[9px]" />
            </div>
          </div>
          <div className="flex justify-end gap-1">
            <Button variant="outline" size="sm" className="h-5 text-[10px]" onClick={() => setDialogOpen(false)}>取消</Button>
            <Button onClick={handleGenerate} size="sm" className="bg-[#2c5f2d] hover:bg-[#1e4a1f] h-5 text-[10px]">生成</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
