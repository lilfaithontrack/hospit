import React, { useState, useEffect } from 'react';
import { AdminLayout } from "@/components/layout/AdminLayout";
import { insuranceService, InsuranceProvider, InsuranceClaim } from '../services/insuranceService';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Plus, Search, FileText, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';

/**
 * Insurance Management Page
 * Tabs: Providers, Claims
 */
const Insurance = () => {
  const [providers, setProviders] = useState<InsuranceProvider[]>([]);
  const [claims, setClaims] = useState<InsuranceClaim[]>([]);
  const [loading, setLoading] = useState(true);

  // Form States
  const [showProviderForm, setShowProviderForm] = useState(false);
  const [newProvider, setNewProvider] = useState({ name: '', code: '', email: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [provRes, claimRes] = await Promise.all([
        insuranceService.getProviders(),
        insuranceService.getClaims() // Fetches all claims
      ]);
      setProviders(provRes.data || []);
      setClaims(claimRes.data || []);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load insurance data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProvider = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await insuranceService.createProvider(newProvider);
      toast.success('Provider created');
      setShowProviderForm(false);
      fetchData();
    } catch (err) {
      toast.error('Error creating provider');
    }
  };

  const handleApproveClaim = async (claimId: string) => {
    try {
      await insuranceService.updateClaimStatus(claimId, 'Approved', 'Approved via Admin Panel');
      toast.success('Claim Approved & Bill Paid');
      fetchData();
    } catch (err) {
      toast.error('Error approving claim');
    }
  };

  return (
    <AdminLayout
      title="Insurance Management"
      subtitle="Manage providers and process claims"
    >
      <div className="space-y-6">
        <div className="flex justify-end items-center">
          <Button onClick={() => setShowProviderForm(true)}><Plus className="mr-2 h-4 w-4" /> Add Provider</Button>
        </div>

        {showProviderForm && (
          <Card className="mb-6 border-blue-200 bg-blue-50/50">
            <CardHeader><CardTitle>New Insurance Provider</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleCreateProvider} className="grid grid-cols-3 gap-4">
                <div><Label>Name</Label><Input value={newProvider.name} onChange={e => setNewProvider({ ...newProvider, name: e.target.value })} required /></div>
                <div><Label>Code</Label><Input value={newProvider.code} onChange={e => setNewProvider({ ...newProvider, code: e.target.value })} required /></div>
                <div><Label>Email</Label><Input value={newProvider.email} onChange={e => setNewProvider({ ...newProvider, email: e.target.value })} /></div>
                <div className="col-span-3 flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setShowProviderForm(false)}>Cancel</Button>
                  <Button type="submit">Save Provider</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="claims">
          <TabsList>
            <TabsTrigger value="claims">Claims Requests ({claims.filter(c => c.status === 'Pending').length})</TabsTrigger>
            <TabsTrigger value="providers">Providers List</TabsTrigger>
          </TabsList>

          {/* Claims Tab */}
          <TabsContent value="claims" className="space-y-4">
            {claims.map(claim => (
              <Card key={claim.id}>
                <CardContent className="p-4 flex justify-between items-center">
                  <div className="flex gap-4 items-center">
                    <div className="p-2 bg-blue-100 rounded-full"><FileText className="h-6 w-6 text-blue-600" /></div>
                    <div>
                      <p className="font-semibold">{claim.claim_number}</p>
                      <p className="text-sm text-gray-500">Amount: ${claim.amount}</p>
                      <p className="text-xs">Notes: {claim.notes}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={claim.status === 'Approved' ? 'default' : claim.status === 'Rejected' ? 'destructive' : 'secondary'}>
                      {claim.status}
                    </Badge>
                    {claim.status === 'Pending' && (
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleApproveClaim(claim.id)} className="bg-green-600 hover:bg-green-700">Approve</Button>
                        <Button size="sm" variant="destructive">Reject</Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
            {claims.length === 0 && <p className="text-center text-gray-500 py-10">No claims found.</p>}
          </TabsContent>

          {/* Providers Tab */}
          <TabsContent value="providers">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {providers.map(prov => (
                <Card key={prov.id}>
                  <CardHeader>
                    <CardTitle className="text-lg">{prov.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">Code: {prov.code}</p>
                    <p className="text-sm">Contact: {prov.contact_number || 'N/A'}</p>
                    <Badge className="mt-2" variant={prov.status === 'Active' ? 'default' : 'secondary'}>{prov.status}</Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
};

export default Insurance;
