"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createClientSupabase } from "@/lib/supabase";
import { Trash2 } from "lucide-react";
import { Role } from "../assignments/page";

export default function RolesPage() {
  const supabase = createClientSupabase();
  const [roles, setRoles] = useState<Role[]>([]);
  const [newRole, setNewRole] = useState("");
  const [description, setDescription] = useState("");

  const fetchRoles = async () => {
    const { data } = await supabase
      .from("roles")
      .select("*")
      .order("created_at", { ascending: false });
    setRoles(data || []);
  };

  const addRole = async () => {
    if (!newRole) return;
    await supabase.from("roles").insert([{ name: newRole, description }]);
    setNewRole("");
    setDescription("");
    fetchRoles();
  };

  const deleteRole = async (id: string) => {
    await supabase.from("roles").delete().eq("id", id);
    fetchRoles();
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Add New Role</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col md:flex-row gap-2">
          <Input
            placeholder="Role Name"
            value={newRole}
            onChange={(e) => setNewRole(e.target.value)}
          />
          <Input
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <Button onClick={addRole}>Add</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Existing Roles</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {roles.map((role) => (
            <div
              key={role.id}
              className="flex justify-between items-center border-b pb-2"
            >
              <div>
                <p className="font-medium">{role.name}</p>
                <p className="text-sm text-gray-500">{role.description}</p>
              </div>
              <Button
                variant="destructive"
                size="icon"
                onClick={() => deleteRole(role.id)}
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
