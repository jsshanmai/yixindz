import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { ChevronDown, ChevronUp, Upload, Wallet, AlertCircle } from 'lucide-react';
import type { User, Fabric, Accessory, Category } from '@/types';
import { 
  CategoryAPI,
  ProductAPI,
  FabricAPI,
  AccessoryAPI,
  OrderAPI,
  StoreAPI
} from '@/lib/api';
import { SIZE_TEMPLATES, EASE_RULES, DEFAULT_EASE_RULE, EXPRESS_OPTIONS, CHINA_REGIONS } from '@/lib/constants';
import { formatMoney, fileToBase64, compressImage } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

interface OrderCreatePageProps {
  user: User;
}

export default function OrderCreatePage({ user }: OrderCreatePageProps) {
  // 品类选择
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<any[]>([]);

  // 客户信息
  const [customerName, setCustomerName] = useState('');
  const [customerAge, setCustomerAge] = useState('');
  const [quantity, setQuantity] = useState(1);

  // 尺寸输入
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [sleeveLength, setSleeveLength] = useState<'long' | 'medium' | 'short'>('long');
  const [sizeMode, setSizeMode] = useState<'net' | 'garment'>('net');
  const [easeRule, setEaseRule] = useState<'fitted' | 'loose'>('fitted');
  const [sizes, setSizes] = useState<Record<string, string>>({});
  // 套装尺寸分开存储
  const [topSizes, setTopSizes] = useState<Record<string, string>>({});
  const [pantsSizes, setPantsSizes] = useState<Record<string, string>>({});

  // 面料选择
  const [fabricType, setFabricType] = useState<'catalog' | 'custom' | 'customer'>('catalog');
  const [catalogPrice, setCatalogPrice] = useState('280');
  const [selectedFabric, setSelectedFabric] = useState<string>('');
  const [processingFee, setProcessingFee] = useState('150');
  const [fabrics, setFabrics] = useState<Fabric[]>([]);

  // 辅料选择
  const [selectedAccessories, setSelectedAccessories] = useState<Array<{ id: string; name: string; price: number; quantity: number }>>([]);
  const [accessories, setAccessories] = useState<Accessory[]>([]);

  // 订单备注
  const [remarkText, setRemarkText] = useState('');
  const [remarkImages, setRemarkImages] = useState<string[]>([]);

  // 地址
  const [express, setExpress] = useState('sf-express');
  const [province, setProvince] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [addressDetail, setAddressDetail] = useState('');
  const [contact, setContact] = useState('');
  const [phone, setPhone] = useState('');
  const [cities, setCities] = useState<string[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);

  // 门店余额
  const [storeBalance, setStoreBalance] = useState(0);
  const [storeTotalAsset, setStoreTotalAsset] = useState(0);

  // 计算总价
  const [totalPrice, setTotalPrice] = useState(0);
  const [productPrice, setProductPrice] = useState(0);
  const [fabricPrice, setFabricPrice] = useState(0);
  const [accessoryPrice, setAccessoryPrice] = useState(0);

  // 套装尺寸输入标签
  const [suitSizeTab, setSuitSizeTab] = useState<'top' | 'pants'>('top');

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (user.storeId) {
      loadStoreBalance();
    }
  }, [user.storeId]);

  useEffect(() => {
    if (province && CHINA_REGIONS[province]) {
      setCities(Object.keys(CHINA_REGIONS[province]));
    }
  }, [province]);

  useEffect(() => {
    if (province && city && CHINA_REGIONS[province]?.[city]) {
      setDistricts(CHINA_REGIONS[province][city]);
    }
  }, [city, province]);

  useEffect(() => {
    calculateTotal();
  }, [catalogPrice, selectedFabric, processingFee, selectedAccessories, fabricType, quantity, productPrice]);

  const loadInitialData = async () => {
    try {
      const [categoriesData, fabricsData, accessoriesData] = await Promise.all([
        CategoryAPI.getAll(),
        FabricAPI.getActive(),
        AccessoryAPI.getActive()
      ]);
      setCategories(categoriesData || []);
      setFabrics(fabricsData || []);
      setAccessories(accessoriesData || []);
    } catch (error: any) {
      toast.error(error.message || '加载数据失败');
    }
  };

  const loadStoreBalance = async () => {
    try {
      const store = await StoreAPI.getById(user.storeId!);
      if (store) {
        setStoreBalance(store.balance || 0);
        setStoreTotalAsset(store.totalAsset || 0);
      }
    } catch (error: any) {
      console.error('加载门店余额失败', error);
    }
  };

  const loadProducts = async (categoryId: string, subCategoryId: string) => {
    try {
      const data = await ProductAPI.getByCategoryAndSub(categoryId, subCategoryId);
      setProducts(data || []);
    } catch (error: any) {
      toast.error(error.message || '加载款式失败');
    }
  };

  const calculateTotal = () => {
    let fabricTotal = 0;
    
    if (fabricType === 'catalog') {
      fabricTotal += parseFloat(catalogPrice) || 0;
    } else if (fabricType === 'custom' && selectedFabric) {
      const fabric = fabrics.find(f => f.id === selectedFabric);
      if (fabric) fabricTotal += fabric.price;
    } else if (fabricType === 'customer') {
      fabricTotal += parseFloat(processingFee) || 0;
    }

    let accessoryTotal = 0;
    selectedAccessories.forEach(acc => {
      accessoryTotal += acc.price * acc.quantity;
    });

    setFabricPrice(fabricTotal);
    setAccessoryPrice(accessoryTotal);
    setTotalPrice((productPrice + fabricTotal + accessoryTotal) * quantity);
  };

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev => 
      prev.includes(categoryId) 
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const selectSubCategory = async (categoryId: string, subId: string, basePrice: number) => {
    setSelectedCategory(categoryId);
    setSelectedSubCategory(subId);
    setProductPrice(basePrice || 0);
    setSizes({});
    setTopSizes({});
    setPantsSizes({});
    setSelectedProduct(null);
    // 加载该品类下的款式
    await loadProducts(categoryId, subId);
  };

  const selectProduct = (productId: string) => {
    setSelectedProduct(productId);
  };

  // 判断是否是套装
  const isSuit = () => {
    const category = categories.find(c => c.id === selectedCategory);
    return category?.code?.includes('Suit') || false;
  };

  // 判断是否是直筒松紧裤
  const isStraightPants = () => {
    const subCat = categories
      .flatMap(c => c.subCategories || [])
      .find(s => s.id === selectedSubCategory);
    return subCat?.code?.includes('straight') || false;
  };

  const getSizeTemplate = () => {
    if (!selectedCategory || !selectedSubCategory) return [];
    
    // 直筒松紧裤使用专用尺寸
    if (isStraightPants()) {
      return SIZE_TEMPLATES.pantsStraight;
    }
    
    // 套装
    if (isSuit()) {
      if (suitSizeTab === 'top') {
        return selectedCategory?.includes('women') ? SIZE_TEMPLATES.women : SIZE_TEMPLATES.men;
      } else {
        return SIZE_TEMPLATES.pantsStraight;
      }
    }
    
    // 普通裤子
    const category = categories.find(c => c.id === selectedCategory);
    if (category?.code?.includes('Pants')) {
      return SIZE_TEMPLATES.pantsStraight;
    }
    
    // 上衣
    return category?.code?.includes('women') ? SIZE_TEMPLATES.women : SIZE_TEMPLATES.men;
  };

  const getEaseRules = () => {
    if (!selectedCategory || !selectedSubCategory) return DEFAULT_EASE_RULE[easeRule];
    
    // 套装根据当前标签页获取规则
    let ruleKey = selectedSubCategory;
    if (isSuit()) {
      ruleKey = suitSizeTab === 'top' 
        ? (selectedCategory?.includes('women') ? 'womensuit-shirt' : 'mensuit-shirt')
        : (selectedCategory?.includes('women') ? 'womensuit-pants' : 'mensuit-pants');
    }
    
    const rules = EASE_RULES[ruleKey];
    if (rules && rules[sleeveLength]) {
      return rules[sleeveLength][easeRule];
    }
    return DEFAULT_EASE_RULE[easeRule];
  };

  const calculateGarmentSize = (name: string, value: number) => {
    if (sizeMode === 'garment') return value;
    const rules = getEaseRules();
    const ease = (rules as Record<string, number>)[name] || 0;
    return value + ease;
  };

  const handleSizeChange = (name: string, value: string) => {
    if (isSuit()) {
      if (suitSizeTab === 'top') {
        setTopSizes(prev => ({ ...prev, [name]: value }));
      } else {
        setPantsSizes(prev => ({ ...prev, [name]: value }));
      }
    } else {
      setSizes(prev => ({ ...prev, [name]: value }));
    }
  };

  const getCurrentSizes = () => {
    if (isSuit()) {
      return suitSizeTab === 'top' ? topSizes : pantsSizes;
    }
    return sizes;
  };

  const toggleAccessory = (acc: Accessory) => {
    setSelectedAccessories(prev => {
      const exists = prev.find(a => a.id === acc.id);
      if (exists) {
        return prev.filter(a => a.id !== acc.id);
      }
      return [...prev, { id: acc.id, name: acc.name, price: acc.price, quantity: 1 }];
    });
  };

  const updateAccessoryQuantity = (id: string, quantity: number) => {
    if (quantity < 1) return;
    setSelectedAccessories(prev => 
      prev.map(a => a.id === id ? { ...a, quantity } : a)
    );
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const base64 = await fileToBase64(file);
      const compressed = await compressImage(base64);
      setRemarkImages(prev => [...prev, compressed]);
      toast.success('图片上传成功');
    } catch {
      toast.error('图片上传失败');
    }
  };

  const removeRemarkImage = (index: number) => {
    setRemarkImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!selectedCategory || !selectedSubCategory) {
      toast.error('请选择品类');
      return;
    }
    if (!customerName) {
      toast.error('请填写客户姓名');
      return;
    }
    if (!province || !city || !district || !addressDetail) {
      toast.error('请填写完整的收货地址');
      return;
    }
    if (!contact || !phone) {
      toast.error('请填写收货人信息');
      return;
    }

    if (user.role === 'manager' && storeBalance < totalPrice) {
      toast.error('门店余额不足，请联系管理员充值');
      return;
    }

    // 合并套装尺寸
    const allSizes = isSuit() 
      ? { ...topSizes, ...pantsSizes }
      : sizes;

    const orderData = {
      categoryId: selectedCategory,
      subCategoryId: selectedSubCategory,
      productId: selectedProduct,
      customerName,
      customerAge: customerAge ? parseInt(customerAge) : undefined,
      customerHeight: height ? parseFloat(height) : undefined,
      customerWeight: weight ? parseFloat(weight) : undefined,
      sleeveLength,
      sizeMode,
      easeRule,
      sizes: Object.fromEntries(
        Object.entries(allSizes).map(([k, v]) => [k, parseFloat(v) || 0])
      ),
      fabricType,
      fabricId: selectedFabric || undefined,
      fabricPrice: fabricType === 'catalog' ? parseFloat(catalogPrice) : undefined,
      processingFee: fabricType === 'customer' ? parseFloat(processingFee) : undefined,
      quantity,
      accessories: selectedAccessories.map(acc => ({
        accessoryId: acc.id,
        accessoryName: acc.name,
        price: acc.price,
        quantity: acc.quantity
      })),
      express,
      province,
      city,
      district,
      addressDetail,
      contactName: contact,
      contactPhone: phone,
      remarkText,
      remarkImages
    };

    try {
      await OrderAPI.create(orderData);
      toast.success('订单提交成功！');
      
      // 重置表单
      setSelectedCategory(null);
      setSelectedSubCategory(null);
      setSelectedProduct(null);
      setCustomerName('');
      setCustomerAge('');
      setQuantity(1);
      setSizes({});
      setTopSizes({});
      setPantsSizes({});
      setSelectedAccessories([]);
      setRemarkText('');
      setRemarkImages([]);
      
      // 刷新余额
      if (user.storeId) {
        loadStoreBalance();
      }
    } catch (error: any) {
      toast.error(error.message || '订单提交失败');
    }
  };

  const renderCategoryGroup = (category: Category) => {
    const isExpanded = expandedCategories.includes(category.id);
    const subCats = category.subCategories || [];

    return (
      <div key={category.id} className="border rounded overflow-hidden">
        <button
          onClick={() => toggleCategory(category.id)}
          className="w-full flex items-center justify-between p-2 bg-gradient-to-r from-[#f9f5f0] to-[#f0e8e0] hover:from-[#f0e8e0] hover:to-[#e8e0d5] transition-colors text-sm"
        >
          <span className="font-medium">{category.icon} {category.name}</span>
          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        
        {isExpanded && (
          <div className="p-2 bg-white">
            <div className="space-y-1">
              {subCats.map((sub: any) => (
                <button
                  key={sub.id}
                  onClick={() => selectSubCategory(category.id, sub.id, sub.basePrice)}
                  className={`w-full flex items-center gap-2 p-2 rounded border transition-all text-left ${
                    selectedCategory === category.id && selectedSubCategory === sub.id
                      ? 'border-[#2c5f2d] bg-[#f0f7f0] ring-1 ring-[#2c5f2d]/20'
                      : 'border-gray-200 hover:border-[#2c5f2d] hover:bg-[#f9f5f0]'
                  }`}
                >
                  <div className="text-sm">
                    <div className="font-medium">{sub.name}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const sizeTemplate = getSizeTemplate();
  const currentSizes = getCurrentSizes();
  const garmentSizes = Object.fromEntries(
    Object.entries(currentSizes).map(([k, v]) => [k, calculateGarmentSize(k, parseFloat(v) || 0)])
  );

  return (
    <div className="space-y-3 h-full flex flex-col overflow-auto">
      {/* 顶部标题和余额 */}
      <div className="flex items-center justify-between flex-shrink-0">
        <h1 className="text-lg font-bold text-[#3e3a37]">新建订单</h1>
        {user.role === 'manager' && (
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1">
              <Wallet className="w-4 h-4 text-[#2c5f2d]" />
              <span className="text-gray-600">总资产:</span>
              <span className="font-semibold">{formatMoney(storeTotalAsset)}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-gray-600">余额:</span>
              <span className={`font-semibold ${storeBalance < totalPrice ? 'text-red-500' : 'text-[#2c5f2d]'}`}>
                {formatMoney(storeBalance)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 余额不足警告 */}
      {user.role === 'manager' && storeBalance < totalPrice && totalPrice > 0 && (
        <div className="flex items-center gap-2 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-600 flex-shrink-0">
          <AlertCircle className="w-4 h-4" />
          <span>门店余额不足，请联系管理员充值</span>
        </div>
      )}
      
      <div className="grid grid-cols-12 gap-3 flex-1 min-h-0">
        {/* 左侧：品类、款式 - 占3列 */}
        <div className="col-span-3 space-y-3 flex flex-col">
          {/* 品类选择 */}
          <Card className="shadow-sm flex-shrink-0">
            <CardHeader className="py-2 px-3">
              <CardTitle className="text-sm">选择品类</CardTitle>
            </CardHeader>
            <CardContent className="py-2 px-3">
              {categories.map(renderCategoryGroup)}
            </CardContent>
          </Card>

          {/* 选择款式 */}
          {selectedSubCategory && (
            <Card className="shadow-sm flex-shrink-0">
              <CardHeader className="py-2 px-3">
                <CardTitle className="text-sm">选择款式</CardTitle>
              </CardHeader>
              <CardContent className="py-2 px-3">
                <div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto">
                  {products.length > 0 ? products.map((product) => (
                    <button
                      key={product.id}
                      onClick={() => selectProduct(product.id)}
                      className={`p-2 border rounded text-left transition-all ${
                        selectedProduct === product.id
                          ? 'border-[#2c5f2d] bg-[#f0f7f0] ring-1 ring-[#2c5f2d]/20'
                          : 'border-gray-200 hover:border-[#2c5f2d]'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {product.image && (
                          <img src={product.image} alt={product.name} className="w-10 h-10 object-cover rounded" />
                        )}
                        <div className="text-sm">
                          <div className="font-medium">{product.name}</div>
                          <div className="text-[#2c5f2d]">¥{product.basePrice}</div>
                        </div>
                      </div>
                    </button>
                  )) : (
                    <div className="text-sm text-gray-500 p-2">暂无款式，请在款式库添加</div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* 面料选择 */}
          <Card className="shadow-sm flex-shrink-0">
            <CardHeader className="py-2 px-3">
              <CardTitle className="text-sm">选择面料</CardTitle>
            </CardHeader>
            <CardContent className="py-2 px-3">
              <Tabs value={fabricType} onValueChange={(v) => setFabricType(v as any)}>
                <TabsList className="grid w-full grid-cols-3 h-8">
                  <TabsTrigger value="catalog" className="text-sm">画册</TabsTrigger>
                  <TabsTrigger value="custom" className="text-sm">选面料</TabsTrigger>
                  <TabsTrigger value="customer" className="text-sm">来料</TabsTrigger>
                </TabsList>
                
                <TabsContent value="catalog" className="mt-2">
                  <div className="space-y-2">
                    <Label className="text-sm">画册面料价格</Label>
                    <Input
                      type="number"
                      value={catalogPrice}
                      onChange={(e) => setCatalogPrice(e.target.value)}
                      placeholder="请输入价格"
                      className="h-8 text-sm"
                      readOnly={user.role !== 'admin'}
                    />
                  </div>
                </TabsContent>
                
                <TabsContent value="custom" className="mt-2">
                  <div className="grid grid-cols-1 gap-2 max-h-32 overflow-y-auto">
                    {fabrics.map((fabric) => (
                      <button
                        key={fabric.id}
                        onClick={() => setSelectedFabric(fabric.id)}
                        className={`p-2 border rounded text-left transition-all ${
                          selectedFabric === fabric.id
                            ? 'border-[#2c5f2d] bg-[#f0f7f0] ring-1 ring-[#2c5f2d]/20'
                            : 'border-gray-200 hover:border-[#2c5f2d]'
                        }`}
                      >
                        <div className="font-medium text-sm">{fabric.name}</div>
                        <div className="text-[#2c5f2d] text-sm font-semibold">¥{fabric.price}</div>
                      </button>
                    ))}
                  </div>
                </TabsContent>
                
                <TabsContent value="customer" className="mt-2">
                  <div className="space-y-2">
                    <div className="space-y-2">
                      <Label className="text-sm">加工费</Label>
                      <Input
                        type="number"
                        value={processingFee}
                        onChange={(e) => setProcessingFee(e.target.value)}
                        placeholder="请输入加工费"
                        className="h-8 text-sm"
                        readOnly={user.role !== 'admin'}
                      />
                    </div>
                    <div className="p-2 bg-amber-50 border border-amber-200 rounded text-xs text-amber-800">
                      注意：来料加工面料如因工厂原因损坏，最高赔付不高于本单加工费。
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* 辅料选择 */}
          <Card className="shadow-sm flex-shrink-0">
            <CardHeader className="py-2 px-3">
              <CardTitle className="text-sm">选择辅料</CardTitle>
            </CardHeader>
            <CardContent className="py-2 px-3">
              <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto">
                {accessories.map((acc) => (
                  <button
                    key={acc.id}
                    onClick={() => toggleAccessory(acc)}
                    className={`p-2 border rounded text-center transition-all ${
                      selectedAccessories.some(a => a.id === acc.id)
                        ? 'border-[#2c5f2d] bg-[#f0f7f0] ring-1 ring-[#2c5f2d]/20'
                        : 'border-gray-200 hover:border-[#2c5f2d]'
                    }`}
                  >
                    <div className="font-medium text-sm">{acc.name}</div>
                    <div className="text-[#2c5f2d] text-sm">¥{acc.price}</div>
                  </button>
                ))}
              </div>
              
              {selectedAccessories.length > 0 && (
                <div className="mt-2 p-2 bg-gray-50 rounded">
                  <div className="text-sm font-medium mb-2">已选辅料：</div>
                  <div className="space-y-2">
                    {selectedAccessories.map((acc) => (
                      <div key={acc.id} className="flex items-center justify-between text-sm">
                        <span>{acc.name}</span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => updateAccessoryQuantity(acc.id, acc.quantity - 1)}
                            className="w-5 h-5 rounded bg-gray-200 flex items-center justify-center text-xs"
                          >
                            -
                          </button>
                          <span className="w-4 text-center">{acc.quantity}</span>
                          <button
                            onClick={() => updateAccessoryQuantity(acc.id, acc.quantity + 1)}
                            className="w-5 h-5 rounded bg-gray-200 flex items-center justify-center text-xs"
                          >
                            +
                          </button>
                          <span className="text-[#2c5f2d] w-10 text-right">¥{acc.price * acc.quantity}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* 右侧：客户信息、尺寸输入、地址、备注 - 占9列 */}
        <div className="col-span-9 space-y-3 flex flex-col">
          {/* 客户信息 */}
          <Card className="shadow-sm flex-shrink-0">
            <CardHeader className="py-2 px-3">
              <CardTitle className="text-sm">客户信息</CardTitle>
            </CardHeader>
            <CardContent className="py-2 px-3">
              <div className="grid grid-cols-5 gap-3">
                <div className="space-y-1">
                  <Label className="text-sm">客户姓名 <span className="text-red-500">*</span></Label>
                  <Input
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="请输入"
                    className="h-8 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-sm">年龄</Label>
                  <Input
                    type="number"
                    value={customerAge}
                    onChange={(e) => setCustomerAge(e.target.value)}
                    placeholder="岁"
                    className="h-8 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-sm">数量</Label>
                  <Input
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                    className="h-8 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-sm">身高</Label>
                  <Input
                    type="number"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    placeholder="cm"
                    className="h-8 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-sm">体重</Label>
                  <Input
                    type="number"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    placeholder="kg"
                    className="h-8 text-sm"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 尺寸输入 */}
          <Card className="shadow-sm flex-shrink-0">
            <CardHeader className="py-2 px-3">
              <CardTitle className="text-sm">
                {selectedSubCategory 
                  ? `${categories.find(c => c.id === selectedCategory)?.subCategories?.find((s: any) => s.id === selectedSubCategory)?.name || ''} - 尺寸输入`
                  : '尺寸输入'
                }
              </CardTitle>
            </CardHeader>
            <CardContent className="py-2 px-3">
              {!selectedSubCategory ? (
                <div className="text-center py-4 text-gray-500">
                  <p className="text-sm">请先选择品类</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* 套装切换标签 */}
                  {isSuit() && (
                    <Tabs value={suitSizeTab} onValueChange={(v) => setSuitSizeTab(v as 'top' | 'pants')}>
                      <TabsList className="grid w-48 grid-cols-2 h-8">
                        <TabsTrigger value="top" className="text-sm">上衣尺寸</TabsTrigger>
                        <TabsTrigger value="pants" className="text-sm">裤子尺寸</TabsTrigger>
                      </TabsList>
                    </Tabs>
                  )}

                  {/* 袖长和输入模式 - 仅上衣显示 */}
                  {(!isSuit() || suitSizeTab === 'top') && !isStraightPants() && (
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-sm">袖长</Label>
                        <div className="flex gap-2">
                          {(['long', 'medium', 'short'] as const).map((s) => (
                            <button
                              key={s}
                              onClick={() => setSleeveLength(s)}
                              className={`flex-1 py-1 text-sm rounded border transition-all ${
                                sleeveLength === s
                                  ? 'bg-[#2c5f2d] text-white border-[#2c5f2d]'
                                  : 'border-gray-300 hover:border-[#2c5f2d]'
                              }`}
                            >
                              {s === 'long' ? '长袖' : s === 'medium' ? '中袖' : '短袖'}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-sm">输入模式</Label>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setSizeMode('net')}
                            className={`flex-1 py-1 text-sm rounded border transition-all ${
                              sizeMode === 'net'
                                ? 'bg-[#2c5f2d] text-white border-[#2c5f2d]'
                                : 'border-gray-300 hover:border-[#2c5f2d]'
                            }`}
                          >
                            净尺寸
                          </button>
                          <button
                            onClick={() => setSizeMode('garment')}
                            className={`flex-1 py-1 text-sm rounded border transition-all ${
                              sizeMode === 'garment'
                                ? 'bg-[#2c5f2d] text-white border-[#2c5f2d]'
                                : 'border-gray-300 hover:border-[#2c5f2d]'
                            }`}
                          >
                            成衣尺寸
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 裤子输入模式 */}
                  {(isStraightPants() || (isSuit() && suitSizeTab === 'pants')) && (
                    <div className="space-y-1">
                      <Label className="text-sm">输入模式</Label>
                      <div className="flex gap-2 w-48">
                        <button
                          onClick={() => setSizeMode('net')}
                          className={`flex-1 py-1 text-sm rounded border transition-all ${
                            sizeMode === 'net'
                              ? 'bg-[#2c5f2d] text-white border-[#2c5f2d]'
                              : 'border-gray-300 hover:border-[#2c5f2d]'
                          }`}
                        >
                          净尺寸
                        </button>
                        <button
                          onClick={() => setSizeMode('garment')}
                          className={`flex-1 py-1 text-sm rounded border transition-all ${
                            sizeMode === 'garment'
                              ? 'bg-[#2c5f2d] text-white border-[#2c5f2d]'
                              : 'border-gray-300 hover:border-[#2c5f2d]'
                          }`}
                        >
                          成衣尺寸
                        </button>
                      </div>
                    </div>
                  )}

                  {/* 加放规则 */}
                  {sizeMode === 'net' && (
                    <div className="flex gap-2 w-48">
                      <button
                        onClick={() => setEaseRule('fitted')}
                        className={`flex-1 py-1 text-sm rounded border transition-all ${
                          easeRule === 'fitted'
                            ? 'bg-[#2c5f2d] text-white border-[#2c5f2d]'
                            : 'border-gray-300 hover:border-[#2c5f2d]'
                        }`}
                      >
                        合体加放
                      </button>
                      <button
                        onClick={() => setEaseRule('loose')}
                        className={`flex-1 py-1 text-sm rounded border transition-all ${
                          easeRule === 'loose'
                            ? 'bg-[#2c5f2d] text-white border-[#2c5f2d]'
                            : 'border-gray-300 hover:border-[#2c5f2d]'
                        }`}
                      >
                        宽松加放
                      </button>
                    </div>
                  )}

                  {/* 尺寸输入网格 */}
                  <div className="grid grid-cols-8 gap-2">
                    {sizeTemplate.map((item) => (
                      <div key={item} className="space-y-1">
                        <Label className="text-sm">{item}</Label>
                        <Input
                          type="number"
                          step="0.1"
                          value={currentSizes[item] || ''}
                          onChange={(e) => handleSizeChange(item, e.target.value)}
                          placeholder="cm"
                          className="h-8 text-sm"
                        />
                      </div>
                    ))}
                  </div>

                  {/* 成衣尺寸预览 */}
                  {sizeMode === 'net' && Object.keys(currentSizes).length > 0 && (
                    <div className="p-2 bg-[#f9f5f0] rounded border border-dashed border-[#d9d2c9]">
                      <div className="text-sm font-medium mb-1">成衣尺寸预览：</div>
                      <div className="text-sm text-gray-600 flex flex-wrap gap-2">
                        {Object.entries(garmentSizes).map(([k, v]) => (
                          currentSizes[k] && <span key={k}>{k}: {v.toFixed(1)}cm</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* 地址和备注并排 */}
          <div className="grid grid-cols-2 gap-3 flex-1 min-h-0">
            {/* 收件地址 */}
            <Card className="shadow-sm flex flex-col">
              <CardHeader className="py-2 px-3">
                <CardTitle className="text-sm">收件地址 <span className="text-red-500">*</span></CardTitle>
              </CardHeader>
              <CardContent className="py-2 px-3 space-y-2 flex-1 overflow-auto">
                <div className="space-y-1">
                  <Label className="text-sm">快递 <span className="text-red-500">*</span></Label>
                  <div className="flex flex-wrap gap-2">
                    {EXPRESS_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => setExpress(opt.id)}
                        className={`px-2 py-1 rounded text-sm border transition-all ${
                          express === opt.id
                            ? 'bg-[#2c5f2d] text-white border-[#2c5f2d]'
                            : 'border-gray-300 hover:border-[#2c5f2d]'
                        }`}
                      >
                        {opt.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-sm">地址 <span className="text-red-500">*</span></Label>
                  <div className="grid grid-cols-3 gap-2">
                    <Select value={province} onValueChange={setProvince}>
                      <SelectTrigger className="h-8 text-sm">
                        <SelectValue placeholder="省" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.keys(CHINA_REGIONS).map((p) => (
                          <SelectItem key={p} value={p} className="text-sm">{p}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select value={city} onValueChange={setCity} disabled={!province}>
                      <SelectTrigger className="h-8 text-sm">
                        <SelectValue placeholder="市" />
                      </SelectTrigger>
                      <SelectContent>
                        {cities.map((c) => (
                          <SelectItem key={c} value={c} className="text-sm">{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select value={district} onValueChange={setDistrict} disabled={!city}>
                      <SelectTrigger className="h-8 text-sm">
                        <SelectValue placeholder="区" />
                      </SelectTrigger>
                      <SelectContent>
                        {districts.map((d) => (
                          <SelectItem key={d} value={d} className="text-sm">{d}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Input
                    value={addressDetail}
                    onChange={(e) => setAddressDetail(e.target.value)}
                    placeholder="详细地址"
                    className="h-8 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="收货人"
                      className="h-8 text-sm"
                    />
                    <Input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="电话"
                      className="h-8 text-sm"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 订单备注 */}
            <Card className="shadow-sm flex flex-col">
              <CardHeader className="py-2 px-3">
                <CardTitle className="text-sm">订单备注</CardTitle>
              </CardHeader>
              <CardContent className="py-2 px-3 flex-1 overflow-auto">
                <Tabs defaultValue="text" className="h-full">
                  <TabsList className="grid w-32 grid-cols-2 h-8">
                    <TabsTrigger value="text" className="text-sm">文字</TabsTrigger>
                    <TabsTrigger value="image" className="text-sm">图片</TabsTrigger>
                  </TabsList>
                  <TabsContent value="text" className="mt-2 h-[calc(100%-2.5rem)]">
                    <Textarea
                      value={remarkText}
                      onChange={(e) => setRemarkText(e.target.value)}
                      placeholder="请输入备注..."
                      className="text-sm h-full resize-none"
                    />
                  </TabsContent>
                  <TabsContent value="image" className="mt-2">
                    <div className="space-y-2">
                      {remarkImages.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {remarkImages.map((img, idx) => (
                            <div key={idx} className="relative">
                              <img src={img} alt="备注" className="h-16 w-16 object-cover rounded" />
                              <button
                                onClick={() => removeRemarkImage(idx)}
                                className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                      <label className="flex flex-col items-center justify-center h-16 border-2 border-dashed border-gray-300 rounded cursor-pointer hover:border-[#2c5f2d]">
                        <Upload className="w-4 h-4 text-gray-400 mb-1" />
                        <span className="text-sm text-gray-500">上传图片</span>
                        <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                      </label>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* 底部总价和提交 */}
      <div className="flex items-center justify-between p-3 bg-white rounded shadow flex-shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <span className="text-sm text-gray-600">产品:</span>
            <span className="text-sm font-medium">{formatMoney(productPrice * quantity)}</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-sm text-gray-600">面料:</span>
            <span className="text-sm font-medium">{formatMoney(fabricPrice * quantity)}</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-sm text-gray-600">辅料:</span>
            <span className="text-sm font-medium">{formatMoney(accessoryPrice)}</span>
          </div>
          <div className="flex items-center gap-1 border-l pl-3">
            <span className="text-sm font-medium">合计:</span>
            <span className="text-lg font-bold text-[#2c5f2d]">{formatMoney(totalPrice)}</span>
          </div>
        </div>
        <Button
          onClick={handleSubmit}
          disabled={user.role === 'manager' && storeBalance < totalPrice}
          size="default"
          className="bg-[#2c5f2d] hover:bg-[#1e4a1f] px-6 h-9 text-sm"
        >
          提交订单
        </Button>
      </div>
    </div>
  );
}
assName="relative">
                              <img src={img} alt="备注" className="h-16 w-16 object-cover rounded" />
                              <button
                                onClick={() => removeRemarkImage(idx)}
                                className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                      <label className="flex flex-col items-center justify-center h-16 border-2 border-dashed border-gray-300 rounded cursor-pointer hover:border-[#2c5f2d]">
                        <Upload className="w-4 h-4 text-gray-400 mb-1" />
                        <span className="text-sm text-gray-500">上传图片</span>
                        <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                      </label>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* 底部总价和提交 */}
      <div className="flex items-center justify-between p-3 bg-white rounded shadow flex-shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <span className="text-sm text-gray-600">产品:</span>
            <span className="text-sm font-medium">{formatMoney(productPrice * quantity)}</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-sm text-gray-600">面料:</span>
            <span className="text-sm font-medium">{formatMoney(fabricPrice * quantity)}</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-sm text-gray-600">辅料:</span>
            <span className="text-sm font-medium">{formatMoney(accessoryPrice)}</span>
          </div>
          <div className="flex items-center gap-1 border-l pl-3">
            <span className="text-sm font-medium">合计:</span>
            <span className="text-lg font-bold text-[#2c5f2d]">{formatMoney(totalPrice)}</span>
          </div>
        </div>
        <Button
          onClick={handleSubmit}
          disabled={user.role === 'manager' && storeBalance < totalPrice}
          size="default"
          className="bg-[#2c5f2d] hover:bg-[#1e4a1f] px-6 h-9 text-sm"
        >
          提交订单
        </Button>
      </div>
    </div>
  );
}
