import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUser } from '@clerk/react';
import { Settings as SettingsIcon, User, Shield, Key } from 'lucide-react';

export default function SettingsPage() {
  const { user } = useUser();

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <SettingsIcon className="w-8 h-8 text-primary" />
          Settings
        </h1>
        <p className="text-muted-foreground">Manage your workspace and profile preferences.</p>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="bg-card border w-full justify-start rounded-lg h-auto p-1 mb-6">
          <TabsTrigger value="profile" className="py-2.5 px-4"><User className="w-4 h-4 mr-2"/> Profile</TabsTrigger>
          <TabsTrigger value="workspace" className="py-2.5 px-4"><Shield className="w-4 h-4 mr-2"/> Workspace</TabsTrigger>
          <TabsTrigger value="api" className="py-2.5 px-4"><Key className="w-4 h-4 mr-2"/> API Keys</TabsTrigger>
        </TabsList>
        
        <TabsContent value="profile" className="space-y-6">
          <Card className="glass-card">
            <CardContent className="p-6 space-y-6">
              <div className="flex items-center gap-6">
                <img src={user?.imageUrl} alt="Profile" className="w-20 h-20 rounded-full border border-border" />
                <div>
                  <h3 className="font-medium text-lg">{user?.fullName}</h3>
                  <p className="text-muted-foreground">{user?.primaryEmailAddress?.emailAddress}</p>
                  <Button variant="outline" size="sm" className="mt-2">Change Avatar</Button>
                </div>
              </div>
              <div className="grid gap-4 border-t pt-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>First Name</Label>
                    <Input defaultValue={user?.firstName || ''} />
                  </div>
                  <div className="space-y-2">
                    <Label>Last Name</Label>
                    <Input defaultValue={user?.lastName || ''} />
                  </div>
                </div>
                <Button className="w-fit mt-2">Save Changes</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="workspace">
          <Card className="glass-card">
            <CardContent className="p-6 space-y-4">
              <div className="space-y-2">
                <Label>Workspace Name</Label>
                <Input defaultValue="Acme Corp Product Team" />
              </div>
              <div className="space-y-2">
                <Label>Domain</Label>
                <Input defaultValue="acme.discoveryos.com" disabled />
              </div>
              <Button className="mt-4">Update Workspace</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="api">
          <Card className="glass-card">
            <CardContent className="p-6 text-center py-12 text-muted-foreground border-dashed border-2 m-4 rounded-xl">
              <Key className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium text-foreground mb-2">API Access</h3>
              <p className="max-w-sm mx-auto mb-6">Create API keys to programmatically push research data from your own systems.</p>
              <Button>Generate New Key</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
