"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { createClientSupabase } from "@/lib/supabase";
import { Shield, Users, Key, Link as LinkIcon } from "lucide-react";

interface DashboardStats {
  totalRoles: number;
  totalPermissions: number;
  totalAssignments: number;
  recentActivity: Array<{
    id: string;
    type: "role" | "permission" | "assignment";
    name: string;
    created_at: string;
  }>;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalRoles: 0,
    totalPermissions: 0,
    totalAssignments: 0,
    recentActivity: [],
  });
  const [loading, setLoading] = useState(true);
  const supabase = createClientSupabase();

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const { count: rolesCount } = await supabase
        .from("roles")
        .select("*", { count: "exact", head: true });

      const { count: permissionsCount } = await supabase
        .from("permissions")
        .select("*", { count: "exact", head: true });

      const { count: assignmentsCount } = await supabase
        .from("role_permissions")
        .select("*", { count: "exact", head: true });

      // Combine all recent activity
      const [rolesRes, permissionsRes, assignmentsRes] = await Promise.all([
        supabase
          .from("roles")
          .select("id, name, created_at")
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("permissions")
          .select("id, name, created_at")
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("role_permissions")
          .select("id, created_at, role_id, permission_id")
          .order("created_at", { ascending: false })
          .limit(5),
      ]);

      const roleActivities =
        rolesRes.data?.map((r) => ({
          id: r.id,
          name: r.name,
          type: "role" as const,
          created_at: r.created_at,
        })) ?? [];

      const permissionActivities =
        permissionsRes.data?.map((p) => ({
          id: p.id,
          name: p.name,
          type: "permission" as const,
          created_at: p.created_at,
        })) ?? [];

      const assignmentActivities = await Promise.all(
        (assignmentsRes.data ?? []).map(async (a) => {
          const role = await supabase
            .from("roles")
            .select("name")
            .eq("id", a.role_id)
            .single();
          const permission = await supabase
            .from("permissions")
            .select("name")
            .eq("id", a.permission_id)
            .single();
          return {
            id: a.id,
            type: "assignment" as const,
            name: `${role.data?.name} → ${permission.data?.name}`,
            created_at: a.created_at,
          };
        })
      );

      const recentActivity = [
        ...roleActivities,
        ...permissionActivities,
        ...assignmentActivities,
      ]
        .sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        )
        .slice(0, 10);

      setStats({
        totalRoles: rolesCount ?? 0,
        totalPermissions: permissionsCount ?? 0,
        totalAssignments: assignmentsCount ?? 0,
        recentActivity,
      });
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-4">Loading dashboard...</div>;

  return (
    <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" /> Total Roles
          </CardTitle>
          <CardDescription>
            Number of roles configured in the system.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">{stats.totalRoles}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="w-5 h-5" /> Total Permissions
          </CardTitle>
          <CardDescription>Number of distinct permissions.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">{stats.totalPermissions}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LinkIcon className="w-5 h-5" /> Role Assignments
          </CardTitle>
          <CardDescription>
            Number of permission assignments to roles.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">{stats.totalAssignments}</p>
        </CardContent>
      </Card>

      <Card className="md:col-span-2 lg:col-span-3">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" /> Recent Activity
          </CardTitle>
          <CardDescription>
            Latest changes in roles, permissions, and assignments.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {stats.recentActivity.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No recent activity found.
            </p>
          ) : (
            <ul className="space-y-2">
              {stats.recentActivity.map((item) => (
                <li key={item.id} className="flex justify-between items-center">
                  <span className="text-sm">
                    <Badge variant="outline" className="mr-2 capitalize">
                      {item.type}
                    </Badge>
                    {item.name}
                  </span>
                  <span className="text-xs text-gray-500">
                    {new Date(item.created_at).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
