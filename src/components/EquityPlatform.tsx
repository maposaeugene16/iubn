import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { TrendingUp, Building, CreditCard, Plus, FileText, DollarSign, Users, BarChart3 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';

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
}

const EquityPlatform = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [myCompanies, setMyCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCompanyDialogOpen, setIsCompanyDialogOpen] = useState(false);
  const [isInvestDialogOpen, setIsInvestDialogOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);

  const [companyForm, setCompanyForm] = useState({
    name: '',
    description: '',
    industry: '',
    valuation: 0,
    total_shares: 0,
    available_shares: 0,
    share_price: 0,
    pitch_deck_url: ''
  });

  const [investmentForm, setInvestmentForm] = useState({
    shares_count: 1
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [allCompaniesRes, myCompaniesRes] = await Promise.all([
        supabase.from('companies').select('*').eq('is_active', true).order('created_at', { ascending: false }),
        user ? supabase.from('companies').select('*').eq('owner_id', user.id).order('created_at', { ascending: false }) : Promise.resolve({ data: [] })
      ]);

      if (allCompaniesRes.data) setCompanies(allCompaniesRes.data);
      if (myCompaniesRes.data) setMyCompanies(myCompaniesRes.data);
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

  const handleCreateCompany = async () => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('companies')
        .insert([{
          ...companyForm,
          owner_id: user.id,
          is_active: true
        }]);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Company listing created successfully"
      });

      setIsCompanyDialogOpen(false);
      setCompanyForm({
        name: '',
        description: '',
        industry: '',
        valuation: 0,
        total_shares: 0,
        available_shares: 0,
        share_price: 0,
        pitch_deck_url: ''
      });
      fetchData();
    } catch (error) {
      console.error('Error creating company:', error);
      toast({
        title: "Error",
        description: "Failed to create company listing",
        variant: "destructive"
      });
    }
  };

  const handleInvest = async () => {
    if (!user || !selectedCompany) return;

    try {
      const totalAmount = selectedCompany.share_price * investmentForm.shares_count;

      const { error } = await supabase
        .from('equity_transactions')
        .insert([{
          company_id: selectedCompany.id,
          buyer_id: user.id,
          seller_id: selectedCompany.owner_id,
          shares_count: investmentForm.shares_count,
          price_per_share: selectedCompany.share_price,
          total_amount: totalAmount,
          transaction_type: 'purchase',
          status: 'pending'
        }]);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Investment order placed successfully"
      });

      setIsInvestDialogOpen(false);
      setSelectedCompany(null);
      setInvestmentForm({ shares_count: 1 });
    } catch (error) {
      console.error('Error placing investment:', error);
      toast({
        title: "Error",
        description: "Failed to place investment order",
        variant: "destructive"
      });
    }
  };

  const calculateMarketCap = (company: Company) => {
    return company.total_shares * company.share_price;
  };

  const calculateOwnershipPercentage = (sharesCount: number, totalShares: number) => {
    return ((sharesCount / totalShares) * 100).toFixed(2);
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
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-4">Equity Fundraising Platform</h2>
        <p className="text-muted-foreground mb-6">
          Buy and sell company shares with built-in pitch tools and collaboration features
        </p>
      </div>

      <Tabs defaultValue="invest" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="invest">Investment Opportunities</TabsTrigger>
          <TabsTrigger value="fundraise">My Companies</TabsTrigger>
        </TabsList>

        <TabsContent value="invest">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {companies.map((company) => (
              <Card key={company.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building className="h-5 w-5" />
                    {company.name}
                  </CardTitle>
                  <CardDescription>{company.industry}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex items-center gap-2">
                        <BarChart3 className="h-4 w-4 text-blue-500" />
                        <span>Valuation</span>
                      </div>
                      <span className="font-medium">${company.valuation?.toLocaleString()}</span>
                      
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-green-500" />
                        <span>Share Price</span>
                      </div>
                      <span className="font-medium">${company.share_price}</span>
                      
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-purple-500" />
                        <span>Available</span>
                      </div>
                      <span className="font-medium">{company.available_shares} shares</span>
                    </div>
                    
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {company.description}
                    </p>
                    
                    <div className="flex gap-2">
                      {company.pitch_deck_url && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => window.open(company.pitch_deck_url, '_blank')}
                        >
                          <FileText className="h-4 w-4 mr-1" />
                          Pitch Deck
                        </Button>
                      )}
                      <Button 
                        size="sm"
                        className="flex-1"
                        onClick={() => {
                          setSelectedCompany(company);
                          setIsInvestDialogOpen(true);
                        }}
                        disabled={company.available_shares === 0}
                      >
                        <TrendingUp className="h-4 w-4 mr-1" />
                        Invest
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="fundraise">
          <div className="mb-6">
            <Dialog open={isCompanyDialogOpen} onOpenChange={setIsCompanyDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  List My Company
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl">
                <DialogHeader>
                  <DialogTitle>List Your Company for Investment</DialogTitle>
                  <DialogDescription>
                    Create a compelling listing to attract investors to your business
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
                      <Label htmlFor="valuation">Company Valuation ($)</Label>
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
                      <Label htmlFor="available_shares">Shares for Sale</Label>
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
                      <Label htmlFor="share_price">Price per Share ($)</Label>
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
                    <Label htmlFor="description">Company Description</Label>
                    <Textarea
                      id="description"
                      value={companyForm.description}
                      onChange={(e) => setCompanyForm({...companyForm, description: e.target.value})}
                      placeholder="Describe your business model, market opportunity, and growth plans"
                      rows={4}
                    />
                  </div>
                  <Button onClick={handleCreateCompany}>
                    Create Company Listing
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myCompanies.map((company) => (
              <Card key={company.id} className="border-dashed">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building className="h-5 w-5" />
                    {company.name}
                  </CardTitle>
                  <CardDescription>{company.industry}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <span>Valuation:</span>
                      <span className="font-medium">${company.valuation?.toLocaleString()}</span>
                      <span>Share Price:</span>
                      <span className="font-medium">${company.share_price}</span>
                      <span>Available:</span>
                      <span className="font-medium">{company.available_shares} shares</span>
                      <span>Total Shares:</span>
                      <span className="font-medium">{company.total_shares}</span>
                    </div>
                    <Badge variant={company.is_active ? "default" : "secondary"}>
                      {company.is_active ? "Active Listing" : "Inactive"}
                    </Badge>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {company.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Investment Dialog */}
      <Dialog open={isInvestDialogOpen} onOpenChange={setIsInvestDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invest in {selectedCompany?.name}</DialogTitle>
            <DialogDescription>
              Purchase shares in this company
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-muted p-4 rounded-lg">
              <h4 className="font-medium mb-2">Investment Details</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span>Company:</span>
                <span className="font-medium">{selectedCompany?.name}</span>
                <span>Industry:</span>
                <span className="font-medium">{selectedCompany?.industry}</span>
                <span>Share Price:</span>
                <span className="font-medium">${selectedCompany?.share_price}</span>
                <span>Available Shares:</span>
                <span className="font-medium">{selectedCompany?.available_shares}</span>
              </div>
            </div>
            
            <div>
              <Label htmlFor="shares_count">Number of Shares</Label>
              <Input
                id="shares_count"
                type="number"
                min="1"
                max={selectedCompany?.available_shares || 1}
                value={investmentForm.shares_count}
                onChange={(e) => setInvestmentForm({...investmentForm, shares_count: parseInt(e.target.value)})}
              />
            </div>
            
            <div className="bg-muted p-4 rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <span>Shares:</span>
                <span>{investmentForm.shares_count}</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span>Price per Share:</span>
                <span>${selectedCompany?.share_price}</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span>Ownership:</span>
                <span>
                  {selectedCompany && calculateOwnershipPercentage(investmentForm.shares_count, selectedCompany.total_shares)}%
                </span>
              </div>
              <div className="flex justify-between items-center font-bold">
                <span>Total Investment:</span>
                <span>${(selectedCompany?.share_price || 0) * investmentForm.shares_count}</span>
              </div>
            </div>
            
            <Button onClick={handleInvest} className="w-full">
              <CreditCard className="h-4 w-4 mr-2" />
              Invest Now
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EquityPlatform;