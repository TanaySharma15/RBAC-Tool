"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createClientSupabase } from "@/lib/supabase";
import { Trash2 } from "lucide-react";
import { Permission } from "../assignments/page";

export default function PermissionsPage() {
  const supabase = createClientSupabase();
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [newPermission, setNewPermission] = useState("");
  const [description, setDescription] = useState("");

  const fetchPermissions = async () => {
    const { data } = await supabase
      .from("permissions")
      .select("*")
      .order("created_at", { ascending: false });
    setPermissions(data || []);
  };

  const addPermission = async () => {
    if (!newPermission) return;
    await supabase
      .from("permissions")
      .insert([{ name: newPermission, description }]);
    setNewPermission("");
    setDescription("");
    fetchPermissions();
  };

  const deletePermission = async (id: string) => {
    await supabase.from("permissions").delete().eq("id", id);
    fetchPermissions();
  };

  useEffect(() => {
    fetchPermissions();
  }, []);

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Add New Permission</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col md:flex-row gap-2">
          <Input
            placeholder="Permission Name"
            value={newPermission}
            onChange={(e) => setNewPermission(e.target.value)}
          />
          <Input
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <Button onClick={addPermission}>Add</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Existing Permissions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {permissions.map((permission) => (
            <div
              key={permission.id}
              className="flex justify-between items-center border-b pb-2"
            >
              <div>
                <p className="font-medium">{permission.name}</p>
                <p className="text-sm text-gray-500">
                  {permission.description}
                </p>
              </div>
              <Button
                variant="destructive"
                size="icon"
                onClick={() => deletePermission(permission.id)}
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
