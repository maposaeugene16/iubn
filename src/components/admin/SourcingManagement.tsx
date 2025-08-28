import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Globe, Package, ShoppingCart, Plus, Edit, Eye } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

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
  created_at: string;
}

interface SourcingOrder {
  id: string;
  product_id: string;
  customer_id: string;
  quantity: number;
  total_price: number;
  delivery_address: string;
  status: string;
  order_date: string;
}

const SourcingManagement = () => {
  const { toast } = useToast();
  const [products, setProducts] = useState<SourcingProduct[]>([]);
  const [orders, setOrders] = useState<SourcingOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<SourcingProduct | null>(null);

  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    category: '',
    origin_country: '',
    supplier_info: {},
    price_range: '',
    minimum_order: 1
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [productsRes, ordersRes] = await Promise.all([
        supabase.from('sourcing_products').select('*').order('created_at', { ascending: false }),
        supabase.from('sourcing_orders').select('*').order('order_date', { ascending: false })
      ]);

      if (productsRes.data) setProducts(productsRes.data);
      if (ordersRes.data) setOrders(ordersRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to fetch sourcing data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProduct = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const productData = {
        ...productForm,
        created_by: user.id,
        updated_at: new Date().toISOString()
      };

      if (editingProduct) {
        const { error } = await supabase
          .from('sourcing_products')
          .update(productData)
          .eq('id', editingProduct.id);
        
        if (error) throw error;
        toast({
          title: "Success",
          description: "Product updated successfully"
        });
      } else {
        const { error } = await supabase
          .from('sourcing_products')
          .insert([productData]);
        
        if (error) throw error;
        toast({
          title: "Success",
          description: "Product added to sourcing catalog"
        });
      }

      setIsDialogOpen(false);
      setEditingProduct(null);
      setProductForm({
        name: '',
        description: '',
        category: '',
        origin_country: '',
        supplier_info: {},
        price_range: '',
        minimum_order: 1
      });
      fetchData();
    } catch (error) {
      console.error('Error saving product:', error);
      toast({
        title: "Error",
        description: "Failed to save product",
        variant: "destructive"
      });
    }
  };

  const handleOrderStatus = async (orderId: string, status: string) => {
    try {
      const { error } = await supabase
        .from('sourcing_orders')
        .update({ status })
        .eq('id', orderId);

      if (error) throw error;
      
      toast({
        title: "Success",
        description: `Order status updated to ${status}`
      });
      fetchData();
    } catch (error) {
      console.error('Error updating order status:', error);
      toast({
        title: "Error",
        description: "Failed to update order status",
        variant: "destructive"
      });
    }
  };

  const toggleProductAvailability = async (productId: string, isAvailable: boolean) => {
    try {
      const { error } = await supabase
        .from('sourcing_products')
        .update({ is_available: !isAvailable })
        .eq('id', productId);

      if (error) throw error;
      
      toast({
        title: "Success",
        description: `Product ${!isAvailable ? 'enabled' : 'disabled'} successfully`
      });
      fetchData();
    } catch (error) {
      console.error('Error updating product availability:', error);
      toast({
        title: "Error",
        description: "Failed to update product availability",
        variant: "destructive"
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">International Sourcing Management</h2>
          <p className="text-muted-foreground">Manage global sourcing products and orders</p>
        </div>
      </div>

      <Tabs defaultValue="products" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="products">Sourcing Products</TabsTrigger>
          <TabsTrigger value="orders">Orders</TabsTrigger>
        </TabsList>

        <TabsContent value="products">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5" />
                    Sourcing Products ({products.length})
                  </CardTitle>
                  <CardDescription>Manage international sourcing catalog</CardDescription>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button onClick={() => setEditingProduct(null)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Product
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>{editingProduct ? 'Edit' : 'Add'} Sourcing Product</DialogTitle>
                      <DialogDescription>
                        {editingProduct ? 'Update' : 'Add a new'} product to the international sourcing catalog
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
                            placeholder="e.g., Electronics, Textiles"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="origin_country">Origin Country</Label>
                          <Input
                            id="origin_country"
                            value={productForm.origin_country}
                            onChange={(e) => setProductForm({...productForm, origin_country: e.target.value})}
                            placeholder="e.g., China, India, Germany"
                          />
                        </div>
                        <div>
                          <Label htmlFor="price_range">Price Range</Label>
                          <Input
                            id="price_range"
                            value={productForm.price_range}
                            onChange={(e) => setProductForm({...productForm, price_range: e.target.value})}
                            placeholder="e.g., $10 - $50"
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="minimum_order">Minimum Order Quantity</Label>
                        <Input
                          id="minimum_order"
                          type="number"
                          value={productForm.minimum_order}
                          onChange={(e) => setProductForm({...productForm, minimum_order: parseInt(e.target.value)})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                          id="description"
                          value={productForm.description}
                          onChange={(e) => setProductForm({...productForm, description: e.target.value})}
                          placeholder="Detailed product description"
                        />
                      </div>
                      <Button onClick={handleSaveProduct}>
                        {editingProduct ? 'Update' : 'Add'} Product
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Origin</TableHead>
                    <TableHead>Price Range</TableHead>
                    <TableHead>Min Order</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell>{product.category}</TableCell>
                      <TableCell>{product.origin_country}</TableCell>
                      <TableCell>{product.price_range}</TableCell>
                      <TableCell>{product.minimum_order}</TableCell>
                      <TableCell>
                        <Badge variant={product.is_available ? "default" : "secondary"}>
                          {product.is_available ? "Available" : "Unavailable"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setEditingProduct(product);
                              setProductForm({
                                name: product.name,
                                description: product.description || '',
                                category: product.category || '',
                                origin_country: product.origin_country || '',
                                supplier_info: product.supplier_info || {},
                                price_range: product.price_range || '',
                                minimum_order: product.minimum_order
                              });
                              setIsDialogOpen(true);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => toggleProductAvailability(product.id, product.is_available)}
                          >
                            {product.is_available ? 'Disable' : 'Enable'}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                Sourcing Orders ({orders.length})
              </CardTitle>
              <CardDescription>Manage international sourcing orders</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Total Price</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Order Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>{order.id.slice(0, 8)}...</TableCell>
                      <TableCell>{order.customer_id.slice(0, 8)}...</TableCell>
                      <TableCell>{order.quantity}</TableCell>
                      <TableCell>${order.total_price}</TableCell>
                      <TableCell>
                        <Badge variant={
                          order.status === 'delivered' ? "default" :
                          order.status === 'cancelled' ? "destructive" : "secondary"
                        }>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{new Date(order.order_date).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Select
                          value={order.status}
                          onValueChange={(value) => handleOrderStatus(order.id, value)}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="confirmed">Confirmed</SelectItem>
                            <SelectItem value="shipped">Shipped</SelectItem>
                            <SelectItem value="delivered">Delivered</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SourcingManagement;