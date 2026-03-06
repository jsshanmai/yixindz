import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, MessageCircle, Bot, Clock, Search } from 'lucide-react';
import type { CustomerService } from '@/types';
import { CustomerServiceStorage } from '@/lib/storage';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function CustomerServicePage() {
  const [services, setServices] = useState<CustomerService[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<CustomerService | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    type: 'consult' as 'consult' | 'aftersale' | 'complaint',
    autoReply: false,
    aiEnabled: false,
    workHours: '9:00-18:00'
  });

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = () => {
    const allServices = CustomerServiceStorage.getAll();
    setServices(allServices);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'consult',
      autoReply: false,
      aiEnabled: false,
      workHours: '9:00-18:00'
    });
    setEditingService(null);
  };

  const handleOpenDialog = (service?: CustomerService) => {
    if (service) {
      setEditingService(service);
      setFormData({
        name: service.name,
        type: service.type,
        autoReply: service.config?.autoReply || false,
        aiEnabled: service.config?.aiEnabled || false,
        workHours: service.config?.workHours || '9:00-18:00'
      });
    } else {
      resetForm();
    }
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.name) {
      toast.error('请输入客服名称');
      return;
    }

    const typeNames: Record<string, string> = {
      consult: '咨询',
      aftersale: '售后',
      complaint: '投诉'
    };

    const serviceData: CustomerService = {
      id: editingService?.id || 'cs_' + Date.now(),
      name: formData.name,
      type: formData.type,
      typeName: typeNames[formData.type],
      status: 'active',
      config: {
        autoReply: formData.autoReply,
        aiEnabled: formData.aiEnabled,
        workHours: formData.workHours
      },
      createdAt: editingService?.createdAt || new Date().toISOString()
    };

    if (editingService) {
      CustomerServiceStorage.update(editingService.id, serviceData);
      toast.success('客服更新成功');
    } else {
      CustomerServiceStorage.add(serviceData);
      toast.success('客服添加成功');
    }

    setDialogOpen(false);
    resetForm();
    loadServices();
  };

  const handleToggleStatus = (service: CustomerService) => {
    const newStatus = service.status === 'active' ? 'inactive' : 'active';
    CustomerServiceStorage.update(service.id, { status: newStatus });
    toast.success(newStatus === 'active' ? '客服已启用' : '客服已停用');
    loadServices();
  };

  const handleDelete = (service: CustomerService) => {
    if (!confirm('确定要删除此客服吗？')) return;
    CustomerServiceStorage.delete(service.id);
    toast.success('客服已删除');
    loadServices();
  };

  const filteredServices = services.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const typeColors: Record<string, string> = {
    consult: 'bg-blue-500',
    aftersale: 'bg-green-500',
    complaint: 'bg-red-500'
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-[#3e3a37]">客服管理</h1>
        <Button 
          onClick={() => handleOpenDialog()}
          className="bg-[#2c5f2d] hover:bg-[#1e4a1f]"
        >
          <Plus size={16} className="mr-1" />
          添加客服
        </Button>
      </div>

      {/* 搜索 */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
        <Input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="搜索客服..."
          className="pl-9 border-[#e5e5e5]"
        />
      </div>

      {/* 客服列表 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredServices.map((service) => (
          <Card key={service.id} className="border-[#e5e5e5]">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={`w-10 h-10 rounded-full ${typeColors[service.type]} flex items-center justify-center`}>
                    <MessageCircle size={20} className="text-white" />
                  </div>
                  <div>
                    <div className="font-medium">{service.name}</div>
                    <div className="text-xs text-gray-500">{service.typeName}</div>
                  </div>
                </div>
                <Switch 
                  checked={service.status === 'active'}
                  onCheckedChange={() => handleToggleStatus(service)}
                />
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Bot size={14} />
                  <span>AI智能: {service.config?.aiEnabled ? '已启用' : '未启用'}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock size={14} />
                  <span>工作时间: {service.config?.workHours || '9:00-18:00'}</span>
                </div>
              </div>
              
              <div className="flex gap-2 mt-3">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex-1"
                  onClick={() => handleOpenDialog(service)}
                >
                  <Edit size={14} className="mr-1" />
                  编辑
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="text-red-500 border-red-200"
                  onClick={() => handleDelete(service)}
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        
        {filteredServices.length === 0 && (
          <div className="col-span-full text-center py-8 text-gray-500 bg-white rounded-lg border border-[#e5e5e5]">
            暂无客服数据
          </div>
        )}
      </div>

      {/* 添加/编辑弹窗 */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingService ? '编辑客服' : '添加客服'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>客服名称</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="请输入客服名称"
              />
            </div>
            
            <div className="space-y-2">
              <Label>客服类型</Label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                className="w-full h-10 px-3 border rounded-md"
              >
                <option value="consult">咨询</option>
                <option value="aftersale">售后</option>
                <option value="complaint">投诉</option>
              </select>
            </div>
            
            <div className="space-y-2">
              <Label>工作时间</Label>
              <Input
                value={formData.workHours}
                onChange={(e) => setFormData({ ...formData, workHours: e.target.value })}
                placeholder="如: 9:00-18:00"
              />
            </div>
            
            <div className="flex items-center justify-between">
              <Label>自动回复</Label>
              <Switch 
                checked={formData.autoReply}
                onCheckedChange={(checked) => setFormData({ ...formData, autoReply: checked })}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <Label>AI智能客服</Label>
              <Switch 
                checked={formData.aiEnabled}
                onCheckedChange={(checked) => setFormData({ ...formData, aiEnabled: checked })}
              />
            </div>
            
            <div className="flex gap-2 pt-2">
              <Button onClick={handleSubmit} className="flex-1 bg-[#2c5f2d] hover:bg-[#1e4a1f]">
                {editingService ? '更新' : '添加'}
              </Button>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                取消
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
