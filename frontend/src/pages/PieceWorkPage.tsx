import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Plus, TrendingUp, User, DollarSign } from 'lucide-react';
import type { PieceWorkRecord, Employee } from '@/types';
import { PieceWorkStorage, EmployeeStorage, ProcessStorage } from '@/lib/storage';
import { generateId, formatDate, formatMoney, getMonthFirstDay, getMonthLastDay, getToday } from '@/lib/utils';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function PieceWorkPage() {
  const [activeTab, setActiveTab] = useState('records');
  const [records, setRecords] = useState<PieceWorkRecord[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({ employeeId: '', orderNo: '', process: '', quantity: '', unitPrice: '', date: getToday(), remark: '' });
  const [stats, setStats] = useState({ totalAmount: 0, totalQuantity: 0, employeeStats: [] as Array<{ name: string; amount: number; quantity: number }> });
  const [startDate, setStartDate] = useState(getMonthFirstDay());
  const [endDate, setEndDate] = useState(getMonthLastDay());

  useEffect(() => { loadData(); }, [startDate, endDate]);

  const loadData = () => {
    setEmployees(EmployeeStorage.getActive());
    const allRecords = PieceWorkStorage.getByDate(startDate, endDate);
    setRecords(allRecords.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    calculateStats(allRecords);
  };

  const calculateStats = (allRecords: PieceWorkRecord[]) => {
    const totalAmount = allRecords.reduce((sum, r) => sum + r.total, 0);
    const totalQuantity = allRecords.reduce((sum, r) => sum + r.quantity, 0);
    const employeeMap = new Map<string, { name: string; amount: number; quantity: number }>();
    allRecords.forEach(r => {
      const emp = employees.find(e => e.id === r.employeeId);
      const name = emp?.name || r.employeeName;
      if (!employeeMap.has(r.employeeId)) employeeMap.set(r.employeeId, { name, amount: 0, quantity: 0 });
      const stat = employeeMap.get(r.employeeId)!;
      stat.amount += r.total;
      stat.quantity += r.quantity;
    });
    setStats({ totalAmount, totalQuantity, employeeStats: Array.from(employeeMap.values()).sort((a, b) => b.amount - a.amount) });
  };

  const handleSubmit = () => {
    if (!formData.employeeId || !formData.process || !formData.quantity) { toast.error('请填写必填项'); return; }
    const employee = employees.find(e => e.id === formData.employeeId);
    if (!employee) { toast.error('员工不存在'); return; }
    const quantity = parseInt(formData.quantity) || 0;
    const unitPrice = parseFloat(formData.unitPrice) || 0;
    const record: PieceWorkRecord = {
      id: generateId('pw_'), employeeId: employee.id, employeeName: employee.name,
      orderNo: formData.orderNo, process: formData.process, quantity, unitPrice,
      total: quantity * unitPrice, date: formData.date, remark: formData.remark,
      createdAt: new Date().toISOString()
    };
    PieceWorkStorage.add(record);
    toast.success('计件记录添加成功');
    setDialogOpen(false);
    setFormData({ employeeId: '', orderNo: '', process: '', quantity: '', unitPrice: '', date: getToday(), remark: '' });
    loadData();
  };

  const handleDelete = (record: PieceWorkRecord) => {
    if (!confirm('确定要删除此记录吗？')) return;
    PieceWorkStorage.delete(record.id);
    toast.success('记录已删除');
    loadData();
  };

  const processes = ProcessStorage.getAll();

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <h1 className="text-base font-bold text-[#3e3a37]">员工计件工资</h1>
        <Button onClick={() => setDialogOpen(true)} size="sm" className="bg-[#2c5f2d] hover:bg-[#1e4a1f] h-6 text-[10px]">
          <Plus size={12} className="mr-1" />
          添加记录
        </Button>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-3 gap-1">
        <Card className="bg-gradient-to-br from-[#2c5f2d] to-[#1e4a1f] text-white shadow-sm">
          <CardContent className="p-1.5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[9px] opacity-80">本月工资总额</div>
                <div className="text-base font-bold">{formatMoney(stats.totalAmount)}</div>
              </div>
              <DollarSign size={18} className="opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardContent className="p-1.5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[9px] text-gray-500">本月总件数</div>
                <div className="text-base font-bold text-[#2c5f2d]">{stats.totalQuantity}</div>
              </div>
              <TrendingUp size={18} className="text-gray-300" />
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardContent className="p-1.5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[9px] text-gray-500">计件员工数</div>
                <div className="text-base font-bold text-[#2c5f2d]">{stats.employeeStats.length}</div>
              </div>
              <User size={18} className="text-gray-300" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3 h-6">
          <TabsTrigger value="records" className="text-[10px]">计件记录</TabsTrigger>
          <TabsTrigger value="stats" className="text-[10px]">员工统计</TabsTrigger>
          <TabsTrigger value="salary" className="text-[10px]">工资明细</TabsTrigger>
        </TabsList>

        <TabsContent value="records" className="mt-1">
          <div className="flex gap-1 mb-1">
            <div className="flex items-center gap-0.5">
              <Label className="text-[9px]">开始:</Label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-24 h-5 text-[9px]" />
            </div>
            <div className="flex items-center gap-0.5">
              <Label className="text-[9px]">结束:</Label>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-24 h-5 text-[9px]" />
            </div>
          </div>

          <div className="space-y-0.5">
            {records.map((record) => (
              <div key={record.id} className="flex items-center justify-between p-1 border rounded">
                <div>
                  <div className="flex items-center gap-1">
                    <span className="font-medium text-[10px]">{record.employeeName}</span>
                    <Badge variant="secondary" className="text-[8px]">{record.process}</Badge>
                  </div>
                  <div className="text-[9px] text-gray-500">订单: {record.orderNo || '无'} · {formatDate(record.date)}</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-[#2c5f2d] text-[10px]">{formatMoney(record.total)}</div>
                  <div className="text-[9px] text-gray-500">{record.quantity}件 × {formatMoney(record.unitPrice)}</div>
                  <Button variant="ghost" size="sm" className="text-red-500 h-4 text-[9px] px-0.5" onClick={() => handleDelete(record)}>删除</Button>
                </div>
              </div>
            ))}
            {records.length === 0 && <div className="text-center py-2 text-gray-500 text-[10px]">暂无记录</div>}
          </div>
        </TabsContent>

        <TabsContent value="stats" className="mt-1">
          <div className="space-y-0.5">
            {stats.employeeStats.map((stat, index) => (
              <div key={index} className="flex items-center justify-between p-1 bg-gray-50 rounded">
                <div className="flex items-center gap-1">
                  <div className="w-5 h-5 rounded-full bg-[#2c5f2d] text-white flex items-center justify-center text-[9px] font-bold">{index + 1}</div>
                  <div>
                    <div className="font-medium text-[10px]">{stat.name}</div>
                    <div className="text-[9px] text-gray-500">完成 {stat.quantity} 件</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-[#2c5f2d]">{formatMoney(stat.amount)}</div>
                  <div className="text-[9px] text-gray-500">平均 {formatMoney(stat.amount / (stat.quantity || 1))}/件</div>
                </div>
              </div>
            ))}
            {stats.employeeStats.length === 0 && <div className="text-center py-2 text-gray-500 text-[10px]">暂无数据</div>}
          </div>
        </TabsContent>

        <TabsContent value="salary" className="mt-1">
          <div className="overflow-x-auto border rounded">
            <table className="w-full text-[10px]">
              <thead className="bg-[#f4f0ea]">
                <tr className="border-b">
                  <th className="text-left py-1 px-1">员工</th>
                  <th className="text-right py-1 px-1">完成件数</th>
                  <th className="text-right py-1 px-1">单价范围</th>
                  <th className="text-right py-1 px-1">工资总额</th>
                </tr>
              </thead>
              <tbody>
                {stats.employeeStats.map((stat, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50">
                    <td className="py-1 px-1 font-medium">{stat.name}</td>
                    <td className="py-1 px-1 text-right">{stat.quantity}</td>
                    <td className="py-1 px-1 text-right">{formatMoney(stat.amount / stat.quantity)}/件</td>
                    <td className="py-1 px-1 text-right font-bold text-[#2c5f2d]">{formatMoney(stat.amount)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-gray-100 font-bold">
                  <td className="py-1 px-1">合计</td>
                  <td className="py-1 px-1 text-right">{stats.totalQuantity}</td>
                  <td className="py-1 px-1 text-right">-</td>
                  <td className="py-1 px-1 text-right text-[#2c5f2d]">{formatMoney(stats.totalAmount)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </TabsContent>
      </Tabs>

      {/* 添加计件记录弹窗 */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-sm p-3">
          <DialogHeader className="pb-1"><DialogTitle className="text-xs">添加计件记录</DialogTitle></DialogHeader>
          <div className="space-y-1">
            <div className="space-y-0">
              <Label className="text-[9px]">员工 *</Label>
              <Select value={formData.employeeId} onValueChange={(v) => setFormData({ ...formData, employeeId: v })}>
                <SelectTrigger className="h-5 text-[9px]"><SelectValue placeholder="请选择" /></SelectTrigger>
                <SelectContent>
                  {employees.map((emp) => <SelectItem key={emp.id} value={emp.id} className="text-[9px]">{emp.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-0">
              <Label className="text-[9px]">工序 *</Label>
              <Select value={formData.process} onValueChange={(v) => setFormData({ ...formData, process: v })}>
                <SelectTrigger className="h-5 text-[9px]"><SelectValue placeholder="请选择" /></SelectTrigger>
                <SelectContent>
                  {processes.map((p) => <SelectItem key={p.id} value={p.name} className="text-[9px]">{p.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-1">
              <div className="space-y-0">
                <Label className="text-[9px]">数量 *</Label>
                <Input type="number" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: e.target.value })} placeholder="数量" className="h-5 text-[9px]" />
              </div>
              <div className="space-y-0">
                <Label className="text-[9px]">单价</Label>
                <Input type="number" value={formData.unitPrice} onChange={(e) => setFormData({ ...formData, unitPrice: e.target.value })} placeholder="单价" className="h-5 text-[9px]" />
              </div>
            </div>
            <div className="space-y-0">
              <Label className="text-[9px]">日期</Label>
              <Input type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} className="h-5 text-[9px]" />
            </div>
            <div className="space-y-0">
              <Label className="text-[9px]">备注</Label>
              <Input value={formData.remark} onChange={(e) => setFormData({ ...formData, remark: e.target.value })} placeholder="备注" className="h-5 text-[9px]" />
            </div>
            <Button onClick={handleSubmit} size="sm" className="w-full bg-[#2c5f2d] hover:bg-[#1e4a1f] h-6 text-[10px]">确认添加</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
