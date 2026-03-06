import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, User } from 'lucide-react';
import type { Employee } from '@/types';
import { EmployeeStorage } from '@/lib/storage';
import { generateId } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function EmployeePage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    role: 'worker',
    status: 'active'
  });

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = () => {
    setEmployees(EmployeeStorage.getAll());
  };

  const resetForm = () => {
    setFormData({
      name: '',
      phone: '',
      role: 'worker',
      status: 'active'
    });
    setEditingEmployee(null);
  };

  const handleOpenDialog = (employee?: Employee) => {
    if (employee) {
      setEditingEmployee(employee);
      setFormData({
        name: employee.name,
        phone: employee.phone,
        role: employee.role,
        status: employee.status
      });
    } else {
      resetForm();
    }
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.name) {
      toast.error('请输入员工姓名');
      return;
    }

    const employeeData = {
      name: formData.name,
      phone: formData.phone,
      role: formData.role as 'worker' | 'master',
      status: formData.status as 'active' | 'inactive'
    };

    if (editingEmployee) {
      EmployeeStorage.update(editingEmployee.id, employeeData);
      toast.success('员工更新成功');
    } else {
      EmployeeStorage.add({
        id: generateId('emp_'),
        ...employeeData,
        createdAt: new Date().toISOString()
      });
      toast.success('员工添加成功');
    }

    setDialogOpen(false);
    resetForm();
    loadEmployees();
  };

  const handleDelete = (employee: Employee) => {
    if (!confirm('确定要删除此员工吗？')) return;
    EmployeeStorage.delete(employee.id);
    toast.success('员工已删除');
    loadEmployees();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#3e3a37]">员工管理</h1>
        <Button onClick={() => handleOpenDialog()} className="bg-[#2c5f2d] hover:bg-[#1e4a1f]">
          <Plus size={18} className="mr-2" />
          添加员工
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {employees.map((employee) => (
          <Card key={employee.id}>
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-[#f4f0ea] flex items-center justify-center">
                  <User size={24} className="text-[#2c5f2d]" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div className="font-semibold">{employee.name}</div>
                    <Badge variant={employee.status === 'active' ? 'default' : 'secondary'}>
                      {employee.status === 'active' ? '在职' : '离职'}
                    </Badge>
                  </div>
                  <div className="text-sm text-gray-500">{employee.phone}</div>
                  <div className="text-sm text-gray-500">
                    {employee.role === 'worker' ? '普通员工' : '师傅'}
                  </div>
                </div>
              </div>
              
              <div className="flex gap-2 mt-4">
                <Button variant="outline" size="sm" onClick={() => handleOpenDialog(employee)}>
                  <Edit size={14} className="mr-1" />
                  编辑
                </Button>
                <Button variant="outline" size="sm" className="text-red-500" onClick={() => handleDelete(employee)}>
                  <Trash2 size={14} className="mr-1" />
                  删除
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingEmployee ? '编辑员工' : '添加员工'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>姓名 *</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="请输入员工姓名"
              />
            </div>
            
            <div className="space-y-2">
              <Label>电话</Label>
              <Input
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="请输入电话号码"
              />
            </div>
            
            <div className="space-y-2">
              <Label>职位</Label>
              <Select value={formData.role} onValueChange={(v) => setFormData({ ...formData, role: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="worker">普通员工</SelectItem>
                  <SelectItem value="master">师傅</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>状态</Label>
              <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">在职</SelectItem>
                  <SelectItem value="inactive">离职</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Button onClick={handleSubmit} className="w-full bg-[#2c5f2d] hover:bg-[#1e4a1f]">
              {editingEmployee ? '更新' : '添加'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
