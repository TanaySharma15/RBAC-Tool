"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { createClientSupabase } from "@/lib/supabase";
import { Trash2 } from "lucide-react";
export type Role = {
  id: string;
  name: string;
  description?: string;
};

export type Permission = {
  id: string;
  name: string;
  description?: string;
};

export type RolePermission = {
  role_id: string;
  permission_id: string;
  roles: { name: string };
  permissions: { name: string };
};
export default function RolePermissionsPage() {
  const supabase = createClientSupabase();
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [rolePermissions, setRolePermissions] = useState<RolePermission[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [selectedPermissionId, setSelectedPermissionId] = useState("");

  const fetchAllData = async () => {
    const { data: rolesData } = await supabase.from("roles").select("*");
    const { data: permissionsData } = await supabase
      .from("permissions")
      .select("*");
    const { data: rpData } = await supabase
      .from("role_permissions")
      .select("*, roles(name), permissions(name)");

    setRoles(rolesData || []);
    setPermissions(permissionsData || []);
    setRolePermissions(rpData || []);
  };

  const assignPermission = async () => {
    if (!selectedRoleId || !selectedPermissionId) return;
    await supabase
      .from("role_permissions")
      .insert([
        { role_id: selectedRoleId, permission_id: selectedPermissionId },
      ]);
    fetchAllData();
  };

  const removePermission = async (role_id: string, permission_id: string) => {
    await supabase
      .from("role_permissions")
      .delete()
      .match({ role_id, permission_id });
    fetchAllData();
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Assign Permission to Role</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col md:flex-row gap-2">
          <Select onValueChange={setSelectedRoleId}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select Role" />
            </SelectTrigger>
            <SelectContent>
              {roles.map((role) => (
                <SelectItem key={role.id} value={role.id}>
                  {role.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select onValueChange={setSelectedPermissionId}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select Permission" />
            </SelectTrigger>
            <SelectContent>
              {permissions.map((permission) => (
                <SelectItem key={permission.id} value={permission.id}>
                  {permission.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button onClick={assignPermission}>Assign</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Role-Permission Mappings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {rolePermissions.map((rp) => (
            <div
              key={`${rp.role_id}-${rp.permission_id}`}
              className="flex justify-between items-center border-b pb-2"
            >
              <div>
                <p className="font-medium">
                  {rp.roles?.name} &rarr; {rp.permissions?.name}
                </p>
              </div>
              <Button
                variant="destructive"
                size="icon"
                onClick={() => removePermission(rp.role_id, rp.permission_id)}
              >
                <Trash2 size={18} />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
