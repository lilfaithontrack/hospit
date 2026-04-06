/**
 * Staff Management Page
 * Admin can create staff with user accounts and assign roles
 */
import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus, Search, MoreVertical, Eye, Edit, Trash2, Loader2, Key, UserCheck, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { staffService } from "@/services/staffService";
import { staffRoleService, StaffRole } from "@/services/staffRoleService";
import { authService } from "@/services/authService";
import { DeleteConfirmDialog } from "@/components/forms/DeleteConfirmDialog";

const shiftStyles: Record<string, string> = {
  Morning: "bg-warning/10 text-warning border-warning/20",
  Afternoon: "bg-info/10 text-info border-info/20",
  Night: "bg-purple-500/10 text-purple-500 border-purple-500/20",
  Rotating: "bg-muted text-muted-foreground border-border",
};

const shifts = ["Morning", "Afternoon", "Night", "Rotating"];
const statuses = ["Active", "Inactive", "On Leave"];

const Staff = () => {
  const [staff, setStaff] = useState<any[]>([]);
  const [roles, setRoles] = useState<StaffRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: "",
    role_id: "",
    phone: "",
    email: "",
    shift: "Morning",
    status: "Active",
    join_date: new Date().toISOString().split("T")[0],
    salary: "",
    address: "",
    emergency_contact: "",
    createAccount: false,
    password: "",
  });

  useEffect(() => {
    fetchData();
    fetchRoles();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await staffService.getAll({ limit: 100 });
      setStaff(response.data || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to load staff",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      const activeRoles = await staffRoleService.getActiveRoles();
      setRoles(activeRoles);
    } catch (error: any) {
      console.error("Failed to load roles:", error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      role_id: "",
      phone: "",
      email: "",
      shift: "Morning",
      status: "Active",
      join_date: new Date().toISOString().split("T")[0],
      salary: "",
      address: "",
      emergency_contact: "",
      createAccount: false,
      password: "",
    });
    setSelectedStaff(null);
    setIsEditing(false);
  };

  const generatePassword = () => {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%";
    let password = "";
    for (let i = 0; i < 10; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormData({ ...formData, password });
  };

  const handleOpenCreate = () => {
    resetForm();
    setDialogOpen(true);
  };

  const handleOpenEdit = (member: any) => {
    setSelectedStaff(member);
    setIsEditing(true);
    setFormData({
      name: member.name || "",
      role_id: member.role_id || "",
      phone: member.phone || "",
      email: member.email || "",
      shift: member.shift || "Morning",
      status: member.status || "Active",
      join_date: member.join_date?.split("T")[0] || new Date().toISOString().split("T")[0],
      salary: member.salary?.toString() || "",
      address: member.address || "",
      emergency_contact: member.emergency_contact || "",
      createAccount: false,
      password: "",
    });
    setDialogOpen(true);
  };

  const handleOpenDelete = (member: any) => {
    setSelectedStaff(member);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.role_id || !formData.phone || !formData.email) {
      toast({ title: "Error", description: "Please fill all required fields", variant: "destructive" });
      return;
    }

    if (formData.createAccount && !formData.password) {
      toast({ title: "Error", description: "Password is required when creating an account", variant: "destructive" });
      return;
    }

    if (formData.createAccount && formData.password.length < 6) {
      toast({ title: "Error", description: "Password must be at least 6 characters", variant: "destructive" });
      return;
    }

    try {
      setSubmitting(true);

      if (isEditing && selectedStaff) {
        // Update existing staff
        const updatePayload = {
          name: formData.name,
          role_id: formData.role_id,
          role: roles.find(r => r.id === formData.role_id)?.name || '',
          phone: formData.phone,
          email: formData.email,
          shift: formData.shift,
          status: formData.status,
          salary: formData.salary ? parseFloat(formData.salary) : null,
          address: formData.address || null,
          emergency_contact: formData.emergency_contact || null,
        };
        await staffService.update(selectedStaff.id, updatePayload);
        toast({ title: "Success", description: "Staff member updated successfully" });
      } else if (formData.createAccount) {
        // Create staff with user account
        await authService.createStaffAccount({
          email: formData.email,
          password: formData.password,
          name: formData.name,
          role_id: formData.role_id,
          phone: formData.phone,
          shift: formData.shift,
        });
        toast({
          title: "Success",
          description: `Staff account created. Login: ${formData.email}`
        });
      } else {
        // Create staff without account
        const createPayload = {
          name: formData.name,
          role_id: formData.role_id,
          role: roles.find(r => r.id === formData.role_id)?.name || '',
          phone: formData.phone,
          email: formData.email,
          shift: formData.shift,
          status: formData.status,
          join_date: formData.join_date,
          salary: formData.salary ? parseFloat(formData.salary) : null,
          address: formData.address || null,
          emergency_contact: formData.emergency_contact || null,
        };
        await staffService.create(createPayload);
        toast({ title: "Success", description: "Staff member added successfully" });
      }

      setDialogOpen(false);
      resetForm();
      fetchData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Operation failed",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedStaff) return;

    try {
      setSubmitting(true);
      await staffService.delete(selectedStaff.id);
      toast({ title: "Success", description: "Staff member deleted successfully" });
      setDeleteDialogOpen(false);
      setSelectedStaff(null);
      fetchData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to delete staff member",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const filteredStaff = staff.filter(
    (s) =>
      s.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.role?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.staff_id?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRoleName = (roleId: string) => {
    return roles.find(r => r.id === roleId)?.name || '';
  };

  return (
    <AdminLayout title="Staff Management" subtitle="Manage hospital staff and create user accounts">
      <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
        <div className="flex flex-1 gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search staff..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <Button className="gap-2" onClick={handleOpenCreate}>
          <Plus className="w-4 h-4" />
          Add Staff
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Staff ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Shift</TableHead>
                  <TableHead>Account</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStaff.map((member) => (
                  <TableRow key={member.id} className="group">
                    <TableCell className="font-mono text-sm">{member.staff_id}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                          <AvatarFallback className="bg-primary/10 text-primary text-sm">
                            {member.name?.split(" ").map((n: string) => n[0]).join("").substring(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{member.name}</p>
                          <p className="text-xs text-muted-foreground">{member.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{member.role}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{member.phone}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={shiftStyles[member.shift] || ''}>
                        {member.shift}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {member.user_id ? (
                        <Badge variant="outline" className="border-success text-success">
                          <UserCheck className="w-3 h-3 mr-1" />
                          Active
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="border-muted text-muted-foreground">
                          No Account
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={member.status === 'Active' ? 'border-success text-success' : 'border-muted'}>
                        {member.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem className="gap-2">
                            <Eye className="w-4 h-4" /> View
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2" onClick={() => handleOpenEdit(member)}>
                            <Edit className="w-4 h-4" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2 text-destructive" onClick={() => handleOpenDelete(member)}>
                            <Trash2 className="w-4 h-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredStaff.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      No staff found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isEditing ? "Edit Staff Member" : "Add New Staff Member"}</DialogTitle>
            <DialogDescription>
              {isEditing ? "Update staff member information" : "Fill in the details to add a new staff member"}
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter full name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">Role *</Label>
              <Select value={formData.role_id} onValueChange={(v) => setFormData({ ...formData, role_id: v })}>
                <SelectTrigger><SelectValue placeholder="Select role" /></SelectTrigger>
                <SelectContent>
                  {roles.map((r) => <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone *</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+251 9XX XXX XXX"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="email@hospital.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shift">Shift</Label>
              <Select value={formData.shift} onValueChange={(v) => setFormData({ ...formData, shift: v })}>
                <SelectTrigger><SelectValue placeholder="Select shift" /></SelectTrigger>
                <SelectContent>
                  {shifts.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v })}>
                <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
                <SelectContent>
                  {statuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="join_date">Join Date</Label>
              <Input
                id="join_date"
                type="date"
                value={formData.join_date}
                onChange={(e) => setFormData({ ...formData, join_date: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="salary">Salary (ETB)</Label>
              <Input
                id="salary"
                type="number"
                value={formData.salary}
                onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                placeholder="Monthly salary"
              />
            </div>
            <div className="col-span-2 space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Home address"
              />
            </div>
            <div className="col-span-2 space-y-2">
              <Label htmlFor="emergency_contact">Emergency Contact</Label>
              <Input
                id="emergency_contact"
                value={formData.emergency_contact}
                onChange={(e) => setFormData({ ...formData, emergency_contact: e.target.value })}
                placeholder="Emergency contact name and phone"
              />
            </div>

            {/* Create Account Section */}
            {!isEditing && (
              <div className="col-span-2 border rounded-lg p-4 bg-muted/30 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base font-medium">Create Login Account</Label>
                    <p className="text-sm text-muted-foreground">
                      Allow this staff member to log into the system
                    </p>
                  </div>
                  <Switch
                    checked={formData.createAccount}
                    onCheckedChange={(checked) => setFormData({ ...formData, createAccount: checked })}
                  />
                </div>

                {formData.createAccount && (
                  <div className="space-y-4 pt-2 border-t">
                    <div className="space-y-2">
                      <Label>Username</Label>
                      <Input value={formData.email} disabled className="bg-muted" />
                      <p className="text-xs text-muted-foreground">Email will be used as username</p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="password">Password *</Label>
                      <div className="flex gap-2">
                        <Input
                          id="password"
                          type="text"
                          value={formData.password}
                          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                          placeholder="Enter password (min 6 characters)"
                          className="flex-1"
                        />
                        <Button type="button" variant="outline" onClick={generatePassword}>
                          <RefreshCw className="w-4 h-4 mr-2" />
                          Generate
                        </Button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 p-3 bg-primary/10 rounded-lg">
                      <Key className="w-4 h-4 text-primary" />
                      <p className="text-sm">
                        Save the password and share it with the staff member securely.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {isEditing ? "Update" : formData.createAccount ? "Create with Account" : "Add"} Staff
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDelete}
        title="Delete Staff Member"
        description={`Are you sure you want to delete ${selectedStaff?.name}? This action cannot be undone.`}
        loading={submitting}
      />
    </AdminLayout>
  );
};

export default Staff;
