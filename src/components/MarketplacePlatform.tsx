import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Store, Package2, ShoppingBag, Plus, Search, Star, DollarSign } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';

interface MarketplaceProduct {
  id: string;
  seller_id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  stock_quantity: number;
  images: string[];
  shipping_info: any;
  is_active: boolean;
}

const MarketplacePlatform = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [products, setProducts] = useState<MarketplaceProduct[]>([]);
  const [myProducts, setMyProducts] = useState<MarketplaceProduct[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<MarketplaceProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [isBuyDialogOpen, setIsBuyDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<MarketplaceProduct | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    category: '',
    price: 0,
    stock_quantity: 0
  });

  const [orderForm, setOrderForm] = useState({
    quantity: 1,
    shipping_address: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [products, searchTerm, categoryFilter]);

  const fetchData = async () => {
    try {
      const [allProductsRes, myProductsRes] = await Promise.all([
        supabase.from('marketplace_products').select('*').eq('is_active', true).order('created_at', { ascending: false }),
        user ? supabase.from('marketplace_products').select('*').eq('seller_id', user.id).order('created_at', { ascending: false }) : Promise.resolve({ data: [] })
      ]);

      if (allProductsRes.data) setProducts(allProductsRes.data);
      if (myProductsRes.data) setMyProducts(myProductsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to fetch marketplace data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const filterProducts = () => {
    let filtered = products;

    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (categoryFilter) {
      filtered = filtered.filter(product => product.category === categoryFilter);
    }

    setFilteredProducts(filtered);
  };

  const handleCreateProduct = async () => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('marketplace_products')
        .insert([{
          ...productForm,
          seller_id: user.id,
          is_active: true
        }]);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Product listed successfully"
      });

      setIsProductDialogOpen(false);
      setProductForm({
        name: '',
        description: '',
        category: '',
        price: 0,
        stock_quantity: 0
      });
      fetchData();
    } catch (error) {
      console.error('Error creating product:', error);
      toast({
        title: "Error",
        description: "Failed to create product",
        variant: "destructive"
      });
    }
  };

  const handleBuyProduct = async () => {
    if (!user || !selectedProduct) return;

    try {
      const { error } = await supabase
        .from('marketplace_orders')
        .insert([{
          buyer_id: user.id,
          seller_id: selectedProduct.seller_id,
          product_id: selectedProduct.id,
          quantity: orderForm.quantity,
          total_amount: selectedProduct.price * orderForm.quantity,
          shipping_address: orderForm.shipping_address,
          status: 'pending',
          payment_status: 'pending'
        }]);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Order placed successfully"
      });

      setIsBuyDialogOpen(false);
      setSelectedProduct(null);
      setOrderForm({ quantity: 1, shipping_address: '' });
    } catch (error) {
      console.error('Error placing order:', error);
      toast({
        title: "Error",
        description: "Failed to place order",
        variant: "destructive"
      });
    }
  };

  const categories = [...new Set(products.map(p => p.category).filter(Boolean))];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-4">E-commerce Marketplace</h2>
        <p className="text-muted-foreground mb-6">
          Buy and sell products worldwide on our global marketplace
        </p>
      </div>

      <Tabs defaultValue="browse" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="browse">Browse Products</TabsTrigger>
          <TabsTrigger value="sell">My Products</TabsTrigger>
        </TabsList>

        <TabsContent value="browse">
          {/* Search and Filter */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 border rounded-md bg-background"
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          {/* Products Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <Card key={product.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package2 className="h-5 w-5" />
                    {product.name}
                  </CardTitle>
                  <CardDescription>{product.category}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-green-500" />
                      <span className="text-lg font-bold">${product.price}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Package2 className="h-4 w-4 text-blue-500" />
                      <span className="text-sm">{product.stock_quantity} in stock</span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {product.description}
                    </p>
                    <Button 
                      className="w-full"
                      onClick={() => {
                        setSelectedProduct(product);
                        setIsBuyDialogOpen(true);
                      }}
                      disabled={product.stock_quantity === 0}
                    >
                      <ShoppingBag className="h-4 w-4 mr-2" />
                      {product.stock_quantity === 0 ? 'Out of Stock' : 'Buy Now'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="sell">
          <div className="mb-6">
            <Dialog open={isProductDialogOpen} onOpenChange={setIsProductDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  List New Product
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>List New Product</DialogTitle>
                  <DialogDescription>
                    Add your product to our global marketplace
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name">Product Name</Label>
                      <Input
                        id="name"
                        value={productForm.name}
                        onChange={(e) => setProductForm({...productForm, name: e.target.value})}
                        placeholder="Enter product name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="category">Category</Label>
                      <Input
                        id="category"
                        value={productForm.category}
                        onChange={(e) => setProductForm({...productForm, category: e.target.value})}
                        placeholder="e.g., Electronics, Fashion"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="price">Price ($)</Label>
                      <Input
                        id="price"
                        type="number"
                        step="0.01"
                        value={productForm.price}
                        onChange={(e) => setProductForm({...productForm, price: parseFloat(e.target.value)})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="stock">Stock Quantity</Label>
                      <Input
                        id="stock"
                        type="number"
                        value={productForm.stock_quantity}
                        onChange={(e) => setProductForm({...productForm, stock_quantity: parseInt(e.target.value)})}
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={productForm.description}
                      onChange={(e) => setProductForm({...productForm, description: e.target.value})}
                      placeholder="Describe your product"
                    />
                  </div>
                  <Button onClick={handleCreateProduct}>
                    List Product
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* My Products Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myProducts.map((product) => (
              <Card key={product.id} className="border-dashed">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Store className="h-5 w-5" />
                    {product.name}
                  </CardTitle>
                  <CardDescription>{product.category}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold">${product.price}</span>
                      <Badge variant={product.is_active ? "default" : "secondary"}>
                        {product.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <Package2 className="h-4 w-4 text-blue-500" />
                      <span className="text-sm">{product.stock_quantity} in stock</span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {product.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Buy Dialog */}
      <Dialog open={isBuyDialogOpen} onOpenChange={setIsBuyDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Purchase Product</DialogTitle>
            <DialogDescription>
              Complete your order for {selectedProduct?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                max={selectedProduct?.stock_quantity || 1}
                value={orderForm.quantity}
                onChange={(e) => setOrderForm({...orderForm, quantity: parseInt(e.target.value)})}
              />
            </div>
            <div>
              <Label htmlFor="shipping_address">Shipping Address</Label>
              <Textarea
                id="shipping_address"
                value={orderForm.shipping_address}
                onChange={(e) => setOrderForm({...orderForm, shipping_address: e.target.value})}
                placeholder="Enter your complete shipping address"
              />
            </div>
            <div className="bg-muted p-4 rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <span>Unit Price:</span>
                <span>${selectedProduct?.price}</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span>Quantity:</span>
                <span>{orderForm.quantity}</span>
              </div>
              <div className="flex justify-between items-center font-bold">
                <span>Total:</span>
                <span>${(selectedProduct?.price || 0) * orderForm.quantity}</span>
              </div>
            </div>
            <Button onClick={handleBuyProduct} className="w-full">
              Place Order
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MarketplacePlatform;