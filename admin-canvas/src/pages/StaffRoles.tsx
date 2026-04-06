/**
 * Staff Roles Management Page
 * Admin can CRUD staff roles and assign modules
 */
import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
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
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Plus, Search, MoreVertical, Edit, Trash2, Loader2, Shield, Users, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { staffRoleService, StaffRole, ModulesByCategory } from "@/services/staffRoleService";
import { DeleteConfirmDialog } from "@/components/forms/DeleteConfirmDialog";

const StaffRoles = () => {
    const [roles, setRoles] = useState<StaffRole[]>([]);
    const [modules, setModules] = useState<ModulesByCategory>({});
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [dialogOpen, setDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedRole, setSelectedRole] = useState<StaffRole | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const { toast } = useToast();

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        allowed_modules: [] as string[],
        is_active: true,
    });

    useEffect(() => {
        fetchData();
        fetchModules();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const response = await staffRoleService.getAll({ limit: 100 });
            setRoles(response.data || []);
        } catch (error: any) {
            toast({
                title: "Error",
                description: error.response?.data?.message || "Failed to load roles",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    const fetchModules = async () => {
        try {
            const data = await staffRoleService.getModules(true) as ModulesByCategory;
            setModules(data);
        } catch (error: any) {
            console.error("Failed to load modules:", error);
        }
    };

    const resetForm = () => {
        setFormData({
            name: "",
            description: "",
            allowed_modules: [],
            is_active: true,
        });
        setSelectedRole(null);
        setIsEditing(false);
    };

    const handleOpenCreate = () => {
        resetForm();
        setDialogOpen(true);
    };

    const handleOpenEdit = (role: StaffRole) => {
        setSelectedRole(role);
        setIsEditing(true);
        setFormData({
            name: role.name,
            description: role.description || "",
            allowed_modules: role.allowed_modules || [],
            is_active: role.is_active,
        });
        setDialogOpen(true);
    };

    const handleOpenDelete = (role: StaffRole) => {
        setSelectedRole(role);
        setDeleteDialogOpen(true);
    };

    const toggleModule = (moduleKey: string) => {
        setFormData(prev => ({
            ...prev,
            allowed_modules: prev.allowed_modules.includes(moduleKey)
                ? prev.allowed_modules.filter(m => m !== moduleKey)
                : [...prev.allowed_modules, moduleKey]
        }));
    };

    const toggleCategory = (categoryModules: { key: string }[]) => {
        const moduleKeys = categoryModules.map(m => m.key);
        const allSelected = moduleKeys.every(key => formData.allowed_modules.includes(key));

        setFormData(prev => ({
            ...prev,
            allowed_modules: allSelected
                ? prev.allowed_modules.filter(m => !moduleKeys.includes(m))
                : [...new Set([...prev.allowed_modules, ...moduleKeys])]
        }));
    };

    const selectAllModules = () => {
        const allKeys = Object.values(modules).flat().map(m => m.key);
        setFormData(prev => ({
            ...prev,
            allowed_modules: allKeys
        }));
    };

    const clearAllModules = () => {
        setFormData(prev => ({
            ...prev,
            allowed_modules: []
        }));
    };

    const handleSubmit = async () => {
        if (!formData.name) {
            toast({ title: "Error", description: "Role name is required", variant: "destructive" });
            return;
        }

        if (formData.allowed_modules.length === 0) {
            toast({ title: "Error", description: "Select at least one module", variant: "destructive" });
            return;
        }

        try {
            setSubmitting(true);

            if (isEditing && selectedRole) {
                await staffRoleService.update(selectedRole.id, formData);
                toast({ title: "Success", description: "Role updated successfully" });
            } else {
                await staffRoleService.create(formData);
                toast({ title: "Success", description: "Role created successfully" });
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
        if (!selectedRole) return;

        try {
            setSubmitting(true);
            await staffRoleService.delete(selectedRole.id);
            toast({ title: "Success", description: "Role deleted successfully" });
            setDeleteDialogOpen(false);
            setSelectedRole(null);
            fetchData();
        } catch (error: any) {
            toast({
                title: "Error",
                description: error.response?.data?.message || "Failed to delete role",
                variant: "destructive",
            });
        } finally {
            setSubmitting(false);
        }
    };

    const filteredRoles = roles.filter(
        (r) =>
            r.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <AdminLayout title="Staff Roles" subtitle="Manage roles and assign module permissions">
            <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
                <div className="flex flex-1 gap-3">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                            placeholder="Search roles..."
                            className="pl-10"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
                <Button className="gap-2" onClick={handleOpenCreate}>
                    <Plus className="w-4 h-4" />
                    Create Role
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
                                    <TableHead>Role Name</TableHead>
                                    <TableHead>Description</TableHead>
                                    <TableHead>Modules</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredRoles.map((role) => (
                                    <TableRow key={role.id} className="group">
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Shield className="w-4 h-4 text-primary" />
                                                <span className="font-medium">{role.name}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground max-w-xs truncate">
                                            {role.description || "-"}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="secondary">
                                                {role.allowed_modules?.includes('*')
                                                    ? 'All Modules'
                                                    : `${role.allowed_modules?.length || 0} modules`}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            {role.is_system ? (
                                                <Badge variant="outline" className="border-primary text-primary">
                                                    <Lock className="w-3 h-3 mr-1" />
                                                    System
                                                </Badge>
                                            ) : (
                                                <Badge variant="outline">Custom</Badge>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="outline"
                                                className={role.is_active ? "border-success text-success" : "border-muted"}
                                            >
                                                {role.is_active ? "Active" : "Inactive"}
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
                                                    <DropdownMenuItem className="gap-2" onClick={() => handleOpenEdit(role)}>
                                                        <Edit className="w-4 h-4" /> Edit
                                                    </DropdownMenuItem>
                                                    {!role.is_system && (
                                                        <DropdownMenuItem
                                                            className="gap-2 text-destructive"
                                                            onClick={() => handleOpenDelete(role)}
                                                        >
                                                            <Trash2 className="w-4 h-4" /> Delete
                                                        </DropdownMenuItem>
                                                    )}
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {filteredRoles.length === 0 && !loading && (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                            No roles found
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
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{isEditing ? "Edit Role" : "Create New Role"}</DialogTitle>
                        <DialogDescription>
                            {isEditing
                                ? "Update role details and module permissions"
                                : "Create a new staff role and assign module access"}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-6 py-4">
                        {/* Basic Info */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Role Name *</Label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="e.g., Senior Nurse"
                                    disabled={isEditing && selectedRole?.is_system}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Status</Label>
                                <div className="flex items-center gap-2 h-10">
                                    <Switch
                                        checked={formData.is_active}
                                        onCheckedChange={(checked) =>
                                            setFormData({ ...formData, is_active: checked })
                                        }
                                    />
                                    <span className="text-sm">
                                        {formData.is_active ? "Active" : "Inactive"}
                                    </span>
                                </div>
                            </div>
                            <div className="col-span-2 space-y-2">
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Brief description of this role's responsibilities"
                                    rows={2}
                                />
                            </div>
                        </div>

                        {/* Module Selection */}
                        <Card>
                            <CardHeader className="pb-3">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <CardTitle className="text-base">Module Access</CardTitle>
                                        <CardDescription>
                                            Select which modules this role can access ({formData.allowed_modules.length} selected)
                                        </CardDescription>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button variant="outline" size="sm" onClick={selectAllModules}>
                                            Select All
                                        </Button>
                                        <Button variant="outline" size="sm" onClick={clearAllModules}>
                                            Clear
                                        </Button>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <Accordion type="multiple" defaultValue={Object.keys(modules)} className="w-full">
                                    {Object.entries(modules).map(([category, categoryModules]) => {
                                        const selectedCount = categoryModules.filter(m =>
                                            formData.allowed_modules.includes(m.key)
                                        ).length;
                                        const allSelected = selectedCount === categoryModules.length;

                                        return (
                                            <AccordionItem key={category} value={category}>
                                                <AccordionTrigger className="hover:no-underline">
                                                    <div className="flex items-center gap-3">
                                                        <Checkbox
                                                            checked={allSelected}
                                                            onCheckedChange={() => toggleCategory(categoryModules)}
                                                            onClick={(e) => e.stopPropagation()}
                                                        />
                                                        <span>{category}</span>
                                                        <Badge variant="secondary" className="ml-2">
                                                            {selectedCount}/{categoryModules.length}
                                                        </Badge>
                                                    </div>
                                                </AccordionTrigger>
                                                <AccordionContent>
                                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 pl-8 pt-2">
                                                        {categoryModules.map((module) => (
                                                            <label
                                                                key={module.key}
                                                                className="flex items-center gap-2 cursor-pointer hover:text-primary"
                                                            >
                                                                <Checkbox
                                                                    checked={formData.allowed_modules.includes(module.key)}
                                                                    onCheckedChange={() => toggleModule(module.key)}
                                                                />
                                                                <span className="text-sm">{module.label}</span>
                                                            </label>
                                                        ))}
                                                    </div>
                                                </AccordionContent>
                                            </AccordionItem>
                                        );
                                    })}
                                </Accordion>
                            </CardContent>
                        </Card>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleSubmit} disabled={submitting}>
                            {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            {isEditing ? "Update" : "Create"} Role
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <DeleteConfirmDialog
                open={deleteDialogOpen}
                onOpenChange={setDeleteDialogOpen}
                onConfirm={handleDelete}
                title="Delete Role"
                description={`Are you sure you want to delete "${selectedRole?.name}"? Staff members with this role will need to be reassigned.`}
                loading={submitting}
            />
        </AdminLayout>
    );
};

export default StaffRoles;
