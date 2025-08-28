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
import { TrendingUp, Building, CreditCard, Plus, Edit, Eye, FileText } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Company {
  id: string;
  owner_id: string;
  name: string;
  description: string;
  industry: string;
  valuation: number;
  total_shares: number;
  available_shares: number;
  share_price: number;
  pitch_deck_url: string;
  financial_documents: any;
  is_active: boolean;
  created_at: string;
}

interface EquityTransaction {
  id: string;
  company_id: string;
  buyer_id: string;
  seller_id: string;
  shares_count: number;
  price_per_share: number;
  total_amount: number;
  transaction_type: string;
  status: string;
  created_at: string;
}

const EquityManagement = () => {
  const { toast } = useToast();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [transactions, setTransactions] = useState<EquityTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);

  const [companyForm, setCompanyForm] = useState({
    name: '',
    description: '',
    industry: '',
    valuation: 0,
    total_shares: 0,
    available_shares: 0,
    share_price: 0,
    pitch_deck_url: '',
    financial_documents: {}
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [companiesRes, transactionsRes] = await Promise.all([
        supabase.from('companies').select('*').order('created_at', { ascending: false }),
        supabase.from('equity_transactions').select('*').order('created_at', { ascending: false })
      ]);

      if (companiesRes.data) setCompanies(companiesRes.data);
      if (transactionsRes.data) setTransactions(transactionsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to fetch equity data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCompany = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const companyData = {
        ...companyForm,
        owner_id: user.id,
        updated_at: new Date().toISOString()
      };

      if (editingCompany) {
        const { error } = await supabase
          .from('companies')
          .update(companyData)
          .eq('id', editingCompany.id);
        
        if (error) throw error;
        toast({
          title: "Success",
          description: "Company updated successfully"
        });
      } else {
        const { error } = await supabase
          .from('companies')
          .insert([companyData]);
        
        if (error) throw error;
        toast({
          title: "Success",
          description: "Company added to platform"
        });
      }

      setIsDialogOpen(false);
      setEditingCompany(null);
      setCompanyForm({
        name: '',
        description: '',
        industry: '',
        valuation: 0,
        total_shares: 0,
        available_shares: 0,
        share_price: 0,
        pitch_deck_url: '',
        financial_documents: {}
      });
      fetchData();
    } catch (error) {
      console.error('Error saving company:', error);
      toast({
        title: "Error",
        description: "Failed to save company",
        variant: "destructive"
      });
    }
  };

  const handleTransactionStatus = async (transactionId: string, status: string) => {
    try {
      const { error } = await supabase
        .from('equity_transactions')
        .update({ status })
        .eq('id', transactionId);

      if (error) throw error;
      
      toast({
        title: "Success",
        description: `Transaction ${status} successfully`
      });
      fetchData();
    } catch (error) {
      console.error('Error updating transaction status:', error);
      toast({
        title: "Error",
        description: "Failed to update transaction status",
        variant: "destructive"
      });
    }
  };

  const toggleCompanyStatus = async (companyId: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('companies')
        .update({ is_active: !isActive })
        .eq('id', companyId);

      if (error) throw error;
      
      toast({
        title: "Success",
        description: `Company ${!isActive ? 'activated' : 'deactivated'} successfully`
      });
      fetchData();
    } catch (error) {
      console.error('Error updating company status:', error);
      toast({
        title: "Error",
        description: "Failed to update company status",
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
          <h2 className="text-2xl font-bold">Equity Fundraising Management</h2>
          <p className="text-muted-foreground">Manage company listings and equity transactions</p>
        </div>
      </div>

      <Tabs defaultValue="companies" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="companies">Companies</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
        </TabsList>

        <TabsContent value="companies">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Building className="h-5 w-5" />
                    Companies ({companies.length})
                  </CardTitle>
                  <CardDescription>Manage companies seeking equity funding</CardDescription>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button onClick={() => setEditingCompany(null)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Company
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-3xl">
                    <DialogHeader>
                      <DialogTitle>{editingCompany ? 'Edit' : 'Add'} Company</DialogTitle>
                      <DialogDescription>
                        {editingCompany ? 'Update' : 'Add a new'} company to the equity platform
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="name">Company Name</Label>
                          <Input
                            id="name"
                            value={companyForm.name}
                            onChange={(e) => setCompanyForm({...companyForm, name: e.target.value})}
                            placeholder="Enter company name"
                          />
                        </div>
                        <div>
                          <Label htmlFor="industry">Industry</Label>
                          <Input
                            id="industry"
                            value={companyForm.industry}
                            onChange={(e) => setCompanyForm({...companyForm, industry: e.target.value})}
                            placeholder="e.g., Technology, Healthcare"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <Label htmlFor="valuation">Valuation ($)</Label>
                          <Input
                            id="valuation"
                            type="number"
                            value={companyForm.valuation}
                            onChange={(e) => setCompanyForm({...companyForm, valuation: parseFloat(e.target.value)})}
                          />
                        </div>
                        <div>
                          <Label htmlFor="total_shares">Total Shares</Label>
                          <Input
                            id="total_shares"
                            type="number"
                            value={companyForm.total_shares}
                            onChange={(e) => setCompanyForm({...companyForm, total_shares: parseInt(e.target.value)})}
                          />
                        </div>
                        <div>
                          <Label htmlFor="available_shares">Available Shares</Label>
                          <Input
                            id="available_shares"
                            type="number"
                            value={companyForm.available_shares}
                            onChange={(e) => setCompanyForm({...companyForm, available_shares: parseInt(e.target.value)})}
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="share_price">Share Price ($)</Label>
                          <Input
                            id="share_price"
                            type="number"
                            step="0.01"
                            value={companyForm.share_price}
                            onChange={(e) => setCompanyForm({...companyForm, share_price: parseFloat(e.target.value)})}
                          />
                        </div>
                        <div>
                          <Label htmlFor="pitch_deck_url">Pitch Deck URL</Label>
                          <Input
                            id="pitch_deck_url"
                            value={companyForm.pitch_deck_url}
                            onChange={(e) => setCompanyForm({...companyForm, pitch_deck_url: e.target.value})}
                            placeholder="https://..."
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                          id="description"
                          value={companyForm.description}
                          onChange={(e) => setCompanyForm({...companyForm, description: e.target.value})}
                          placeholder="Company description and business model"
                        />
                      </div>
                      <Button onClick={handleSaveCompany}>
                        {editingCompany ? 'Update' : 'Add'} Company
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
                    <TableHead>Company Name</TableHead>
                    <TableHead>Industry</TableHead>
                    <TableHead>Valuation</TableHead>
                    <TableHead>Share Price</TableHead>
                    <TableHead>Available Shares</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {companies.map((company) => (
                    <TableRow key={company.id}>
                      <TableCell className="font-medium">{company.name}</TableCell>
                      <TableCell>{company.industry}</TableCell>
                      <TableCell>${company.valuation?.toLocaleString()}</TableCell>
                      <TableCell>${company.share_price}</TableCell>
                      <TableCell>{company.available_shares}</TableCell>
                      <TableCell>
                        <Badge variant={company.is_active ? "default" : "secondary"}>
                          {company.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setEditingCompany(company);
                              setCompanyForm({
                                name: company.name,
                                description: company.description || '',
                                industry: company.industry || '',
                                valuation: company.valuation || 0,
                                total_shares: company.total_shares || 0,
                                available_shares: company.available_shares || 0,
                                share_price: company.share_price || 0,
                                pitch_deck_url: company.pitch_deck_url || '',
                                financial_documents: company.financial_documents || {}
                              });
                              setIsDialogOpen(true);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => toggleCompanyStatus(company.id, company.is_active)}
                          >
                            {company.is_active ? 'Deactivate' : 'Activate'}
                          </Button>
                          {company.pitch_deck_url && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => window.open(company.pitch_deck_url, '_blank')}
                            >
                              <FileText className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Equity Transactions ({transactions.length})
              </CardTitle>
              <CardDescription>Monitor and manage equity transactions</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Transaction ID</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead>Buyer</TableHead>
                    <TableHead>Seller</TableHead>
                    <TableHead>Shares</TableHead>
                    <TableHead>Price/Share</TableHead>
                    <TableHead>Total Amount</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell>{transaction.id.slice(0, 8)}...</TableCell>
                      <TableCell>{transaction.company_id.slice(0, 8)}...</TableCell>
                      <TableCell>{transaction.buyer_id.slice(0, 8)}...</TableCell>
                      <TableCell>{transaction.seller_id.slice(0, 8)}...</TableCell>
                      <TableCell>{transaction.shares_count}</TableCell>
                      <TableCell>${transaction.price_per_share}</TableCell>
                      <TableCell>${transaction.total_amount}</TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {transaction.transaction_type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={
                          transaction.status === 'completed' ? "default" :
                          transaction.status === 'cancelled' ? "destructive" : "secondary"
                        }>
                          {transaction.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Select
                          value={transaction.status}
                          onValueChange={(value) => handleTransactionStatus(transaction.id, value)}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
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

export default EquityManagement;