import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Sidebar } from "@/components/Sidebar";
import { MobileNav } from "@/components/MobileNav";
import { StatsCard } from "@/components/StatsCard";
import { 
  ShieldAlert, 
  LayoutTemplate, 
  Activity, 
  Server,
  Loader2,
  Ban,
  UserX,
  Plus,
  Trash2,
  Gamepad2,
  Globe,
  Zap
} from "lucide-react";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { BotBlacklist } from "@shared/schema";

export default function Home() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [userId, setUserId] = useState("");
  const [reason, setReason] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  // Shortcuts State
  const [shortcutName, setShortcutName] = useState("");
  const [shortcutCommand, setShortcutCommand] = useState("timeout");
  const [isShortcutDialogOpen, setIsShortcutDialogOpen] = useState(false);

  const guildId = localStorage.getItem("selected_guild_id");
  const token = localStorage.getItem("auth_token");

  // Presence State
  const [status, setStatus] = useState("online");
  const [activityType, setActivityType] = useState("0");
  const [activityText, setActivityText] = useState("");
  const [activityUrl, setActivityUrl] = useState("");

  const { data: stats, isLoading: statsLoading } = useQuery<any>({
    queryKey: ["/api/stats"],
  });

  useEffect(() => {
    if (stats?.presence) {
      setStatus(stats.presence.status);
      setActivityType(stats.presence.activityType);
      setActivityText(stats.presence.activityText);
      setActivityUrl(stats.presence.activityUrl || "");
    }
  }, [stats?.presence]);

  const { data: botBlacklist, isLoading: blacklistLoading } = useQuery<BotBlacklist[]>({
    queryKey: ["/api/blacklist/bot"],
  });

  const presenceMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch("/api/bot/presence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update presence");
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Bot presence updated successfully" });
    },
  });

  const addMutation = useMutation({
    mutationFn: async (data: { userId: string; reason: string }) => {
      const res = await fetch("/api/blacklist/bot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to add to blacklist");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blacklist/bot"] });
      setIsDialogOpen(false);
      setUserId("");
      setReason("");
      toast({ title: "Success", description: "User added to bot blacklist" });
    },
  });

  const removeMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/blacklist/bot/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to remove from blacklist");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blacklist/bot"] });
      toast({ title: "Success", description: "User removed from bot blacklist" });
    },
  });

  const { data: shortcuts, isLoading: shortcutsLoading } = useQuery<any[]>({
    queryKey: [`/api/shortcuts/${guildId}`],
    enabled: !!guildId,
  });

  const addShortcutMutation = useMutation({
    mutationFn: async (data: { shortcut: string; command: string }) => {
      const res = await fetch(`/api/shortcuts/${guildId}`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to add shortcut");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/shortcuts/${guildId}`] });
      setIsShortcutDialogOpen(false);
      setShortcutName("");
      toast({ title: "تمت الإضافة", description: "تمت إضافة الاختصار بنجاح." });
    },
  });

  if (statsLoading || blacklistLoading || shortcutsLoading) {
    return (
      <div className="min-h-screen bg-[#313338] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#313338] flex flex-col md:flex-row font-body text-[#DBDEE1]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 md:pl-72">
        <MobileNav />
        
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto space-y-8">
            
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h1 className="text-3xl font-bold text-white font-display tracking-tight">
                  Bot Management
                </h1>
                <p className="text-[#949BA4]">
                  Manage bot-wide settings and restrictions.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              <StatsCard
                label="Total Warnings"
                value={stats?.warningCount || 0}
                icon={ShieldAlert}
                color="danger"
                delay={0}
              />
              <StatsCard
                label="Active Panels"
                value={stats?.panelCount || 0}
                icon={LayoutTemplate}
                color="primary"
                delay={0.1}
              />
              <StatsCard
                label="Bot Status"
                value={stats?.botStatus === "online" ? "Online" : "Offline"}
                icon={Activity}
                color={stats?.botStatus === "online" ? "success" : "danger"}
                delay={0.2}
              />
            </div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#2B2D31] rounded-xl p-6 border border-[#1E1F22] shadow-sm mb-8"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <Zap className="w-6 h-6 text-yellow-500" />
                  <h2 className="text-xl font-bold text-white font-display">إدارة الاختصارات (Shortcuts)</h2>
                </div>
                <Dialog open={isShortcutDialogOpen} onOpenChange={setIsShortcutDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-yellow-600 hover:bg-yellow-700 text-white gap-2">
                      <Plus className="w-4 h-4" />
                      إضافة اختصار
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-[#313338] border-[#1E1F22] text-white">
                    <DialogHeader>
                      <DialogTitle>إضافة اختصار جديد</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="shortcutName">اسم الاختصار (مثلاً: tm)</Label>
                        <Input 
                          id="shortcutName" 
                          value={shortcutName} 
                          onChange={(e) => setShortcutName(e.target.value)}
                          placeholder="tm"
                          className="bg-[#1E1F22] border-[#1E1F22]"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="shortcutCommand">الأمر البرمجي</Label>
                        <Select value={shortcutCommand} onValueChange={setShortcutCommand}>
                          <SelectTrigger className="bg-[#1E1F22] border-[#1E1F22]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-[#313338] border-[#1E1F22] text-white">
                            <SelectItem value="timeout">Timeout (إسكات)</SelectItem>
                            <SelectItem value="warn">Warn (تحذير)</SelectItem>
                            <SelectItem value="ban">Ban (حظر)</SelectItem>
                            <SelectItem value="kick">Kick (طرد)</SelectItem>
                            <SelectItem value="nickname">Nickname (تغيير الاسم)</SelectItem>
                            <SelectItem value="warnings">Warnings (عرض التحذيرات)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button 
                        onClick={() => addShortcutMutation.mutate({ shortcut: shortcutName, command: shortcutCommand })}
                        disabled={addShortcutMutation.isPending || !shortcutName}
                        className="w-full bg-yellow-600 hover:bg-yellow-700"
                      >
                        {addShortcutMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "إضافة"}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {shortcuts?.map((s) => (
                  <div key={s.shortcut} className="bg-[#1E1F22] p-4 rounded-lg flex items-center justify-between border border-[#1E1F22]">
                    <div className="flex items-center gap-3">
                      <div className="bg-yellow-500/10 p-2 rounded-md">
                        <Zap className="w-4 h-4 text-yellow-500" />
                      </div>
                      <div>
                        <p className="text-white font-medium">{s.shortcut}</p>
                        <p className="text-xs text-[#949BA4]">{s.command}</p>
                      </div>
                    </div>
                  </div>
                ))}
                {shortcuts?.length === 0 && (
                  <p className="text-[#949BA4] text-center col-span-full py-4">لا توجد اختصارات مضافة حالياً.</p>
                )}
              </div>
            </motion.div>

          </div>
        </main>
      </div>
    </div>
  );
}
