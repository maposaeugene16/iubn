import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Globe, Package, MapPin, DollarSign, ShoppingCart, Search } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';

interface SourcingProduct {
  id: string;
  name: string;
  description: string;
  category: string;
  origin_country: string;
  supplier_info: any;
  price_range: string;
  minimum_order: number;
  images: string[];
  is_available: boolean;
}

const SourcingPlatform = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [products, setProducts] = useState<SourcingProduct[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<SourcingProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOrderDialogOpen, setIsOrderDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<SourcingProduct | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const [orderForm, setOrderForm] = useState({
    quantity: 1,
    delivery_address: ''
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [products, searchTerm, categoryFilter]);

  const fetchProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('sourcing_products')
        .select('*')
        .eq('is_available', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (data) setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
      toast({
        title: "Error",
        description: "Failed to fetch sourcing products",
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

  const handlePlaceOrder = async () => {
    if (!user || !selectedProduct) return;

    try {
      const orderData = {
        product_id: selectedProduct.id,
        customer_id: user.id,
        quantity: orderForm.quantity,
        total_price: orderForm.quantity * 100, // Placeholder calculation
        delivery_address: orderForm.delivery_address,
        status: 'pending'
      };

      const { error } = await supabase
        .from('sourcing_orders')
        .insert([orderData]);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Order placed successfully! We'll contact you with pricing details."
      });

      setIsOrderDialogOpen(false);
      setSelectedProduct(null);
      setOrderForm({ quantity: 1, delivery_address: '' });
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
        <h2 className="text-3xl font-bold mb-4">International Sourcing Platform</h2>
        <p className="text-muted-foreground mb-6">
          Source products worldwide with our global supply network
        </p>
      </div>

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
                <Package className="h-5 w-5" />
                {product.name}
              </CardTitle>
              <CardDescription>{product.category}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-blue-500" />
                  <span className="text-sm">{product.origin_country}</span>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-green-500" />
                  <span className="text-sm">{product.price_range}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-purple-500" />
                  <span className="text-sm">Min order: {product.minimum_order}</span>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-3">
                  {product.description}
                </p>
                <Button 
                  className="w-full"
                  onClick={() => {
                    setSelectedProduct(product);
                    setIsOrderDialogOpen(true);
                  }}
                >
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Request Quote
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Order Dialog */}
      <Dialog open={isOrderDialogOpen} onOpenChange={setIsOrderDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request Quote</DialogTitle>
            <DialogDescription>
              Get a personalized quote for {selectedProduct?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                min={selectedProduct?.minimum_order || 1}
                value={orderForm.quantity}
                onChange={(e) => setOrderForm({...orderForm, quantity: parseInt(e.target.value)})}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Minimum order: {selectedProduct?.minimum_order}
              </p>
            </div>
            <div>
              <Label htmlFor="delivery_address">Delivery Address</Label>
              <Input
                id="delivery_address"
                value={orderForm.delivery_address}
                onChange={(e) => setOrderForm({...orderForm, delivery_address: e.target.value})}
                placeholder="Enter your delivery address"
              />
            </div>
            <div className="bg-muted p-4 rounded-lg">
              <h4 className="font-medium mb-2">Product Details</h4>
              <p className="text-sm"><strong>Origin:</strong> {selectedProduct?.origin_country}</p>
              <p className="text-sm"><strong>Category:</strong> {selectedProduct?.category}</p>
              <p className="text-sm"><strong>Price Range:</strong> {selectedProduct?.price_range}</p>
            </div>
            <Button onClick={handlePlaceOrder} className="w-full">
              Submit Quote Request
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SourcingPlatform;