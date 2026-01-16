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
  Zap,
  Settings,
  MessageSquare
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
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Shortcuts State
  const [shortcutName, setShortcutName] = useState("");
  const [shortcutCommand, setShortcutCommand] = useState("timeout");
  const [isShortcutDialogOpen, setIsShortcutDialogOpen] = useState(false);

  // Panel State
  const [panelName, setPanelName] = useState("");
  const [panelTitle, setPanelTitle] = useState("");
  const [panelDescription, setPanelDescription] = useState("");
  const [buttonName, setButtonName] = useState("");
  const [welcomeMessage, setWelcomeMessage] = useState("");
  const [supportRoleId, setSupportRoleId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [requireReason, setRequireReason] = useState(false);
  const [isPanelDialogOpen, setIsPanelDialogOpen] = useState(false);

  const guildId = localStorage.getItem("selected_guild_id");
  const token = localStorage.getItem("auth_token");

  const { data: stats, isLoading: statsLoading } = useQuery<any>({
    queryKey: ["/api/stats"],
  });

  const { data: shortcuts, isLoading: shortcutsLoading } = useQuery<any[]>({
    queryKey: [`/api/shortcuts/${guildId}`],
    enabled: !!guildId,
  });

  const { data: panels, isLoading: panelsLoading } = useQuery<any[]>({
    queryKey: [`/api/panels/${guildId}`],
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

  const addPanelMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch(`/api/panels/${guildId}`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create panel");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/panels/${guildId}`] });
      setIsPanelDialogOpen(false);
      resetPanelForm();
      toast({ title: "تم الإنشاء", description: "تم إنشاء بانل التذكرة بنجاح." });
    },
  });

  const resetPanelForm = () => {
    setPanelName("");
    setPanelTitle("");
    setPanelDescription("");
    setButtonName("");
    setWelcomeMessage("");
    setSupportRoleId("");
    setCategoryId("");
    setRequireReason(false);
  };

  if (statsLoading || shortcutsLoading || panelsLoading) {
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
          <div className="max-w-7xl mx-auto space-y-8 text-right" dir="rtl">
            
            <div className="flex items-center justify-between flex-row-reverse">
              <div className="space-y-1">
                <h1 className="text-3xl font-bold text-white font-display tracking-tight">
                  إدارة البوت
                </h1>
                <p className="text-[#949BA4]">
                  تحكم في إعدادات واختصارات البوت الخاص بك.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              <StatsCard
                label="إجمالي التحذيرات"
                value={stats?.warningCount || 0}
                icon={ShieldAlert}
                color="danger"
                delay={0}
              />
              <StatsCard
                label="البانلات النشطة"
                value={stats?.panelCount || 0}
                icon={LayoutTemplate}
                color="primary"
                delay={0.1}
              />
              <StatsCard
                label="حالة البوت"
                value={stats?.botStatus === "online" ? "متصل" : "غير متصل"}
                icon={Activity}
                color={stats?.botStatus === "online" ? "success" : "danger"}
                delay={0.2}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Shortcuts Section */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#2B2D31] rounded-xl p-6 border border-[#1E1F22] shadow-sm"
              >
                <div className="flex items-center justify-between mb-6 flex-row-reverse">
                  <div className="flex items-center gap-3 flex-row-reverse">
                    <Zap className="w-6 h-6 text-yellow-500" />
                    <h2 className="text-xl font-bold text-white font-display">الاختصارات (Shortcuts)</h2>
                  </div>
                  <Dialog open={isShortcutDialogOpen} onOpenChange={setIsShortcutDialogOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" className="bg-yellow-600 hover:bg-yellow-700 text-white gap-2">
                        <Plus className="w-4 h-4" />
                        إضافة
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-[#313338] border-[#1E1F22] text-white text-right" dir="rtl">
                      <DialogHeader>
                        <DialogTitle>إضافة اختصار جديد</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label>اسم الاختصار (مثلاً: tm)</Label>
                          <Input 
                            value={shortcutName} 
                            onChange={(e) => setShortcutName(e.target.value)}
                            placeholder="tm"
                            className="bg-[#1E1F22] border-[#1E1F22]"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>الأمر المرتبط</Label>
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
                          {addShortcutMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "إضافة الاختصار"}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>

                <div className="space-y-3">
                  {shortcuts?.map((s) => (
                    <div key={s.shortcut} className="bg-[#1E1F22] p-4 rounded-lg flex items-center justify-between border border-[#1E1F22] flex-row-reverse">
                      <div className="flex items-center gap-3 flex-row-reverse">
                        <div className="bg-yellow-500/10 p-2 rounded-md">
                          <Zap className="w-4 h-4 text-yellow-500" />
                        </div>
                        <div className="text-right">
                          <p className="text-white font-medium">{s.shortcut}</p>
                          <p className="text-xs text-[#949BA4]">{s.command}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  {shortcuts?.length === 0 && (
                    <p className="text-[#949BA4] text-center py-4">لا توجد اختصارات مضافة.</p>
                  )}
                </div>
              </motion.div>

              {/* Panel Management Section */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#2B2D31] rounded-xl p-6 border border-[#1E1F22] shadow-sm"
              >
                <div className="flex items-center justify-between mb-6 flex-row-reverse">
                  <div className="flex items-center gap-3 flex-row-reverse">
                    <LayoutTemplate className="w-6 h-6 text-primary" />
                    <h2 className="text-xl font-bold text-white font-display">إدارة البانلات (Panels)</h2>
                  </div>
                  <Dialog open={isPanelDialogOpen} onOpenChange={setIsPanelDialogOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" className="bg-primary hover:bg-primary/90 text-white gap-2">
                        <Plus className="w-4 h-4" />
                        إنشاء بانل
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-[#313338] border-[#1E1F22] text-white max-w-2xl overflow-y-auto max-h-[90vh] text-right" dir="rtl">
                      <DialogHeader>
                        <DialogTitle>إنشاء بانل تذكرة جديد</DialogTitle>
                      </DialogHeader>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
                        <div className="space-y-2">
                          <Label>اسم البانل (داخلي)</Label>
                          <Input value={panelName} onChange={(e) => setPanelName(e.target.value)} placeholder="مثلاً: support-panel" className="bg-[#1E1F22] border-[#1E1F22]" />
                        </div>
                        <div className="space-y-2">
                          <Label>عنوان الايمبد</Label>
                          <Input value={panelTitle} onChange={(e) => setPanelTitle(e.target.value)} placeholder="نظام التذاكر" className="bg-[#1E1F22] border-[#1E1F22]" />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <Label>وصف البانل</Label>
                          <Textarea value={panelDescription} onChange={(e) => setPanelDescription(e.target.value)} placeholder="اضغط على الزر أدناه لفتح تذكرة..." className="bg-[#1E1F22] border-[#1E1F22]" />
                        </div>
                        <div className="space-y-2">
                          <Label>اسم الزر</Label>
                          <Input value={buttonName} onChange={(e) => setButtonName(e.target.value)} placeholder="فتح تذكرة" className="bg-[#1E1F22] border-[#1E1F22]" />
                        </div>
                        <div className="space-y-2">
                          <Label>معرف رتبة الدعم (ID)</Label>
                          <Input value={supportRoleId} onChange={(e) => setSupportRoleId(e.target.value)} placeholder="123456789..." className="bg-[#1E1F22] border-[#1E1F22]" />
                        </div>
                        <div className="space-y-2">
                          <Label>معرف القسم (Category ID)</Label>
                          <Input value={categoryId} onChange={(e) => setCategoryId(e.target.value)} placeholder="123456789..." className="bg-[#1E1F22] border-[#1E1F22]" />
                        </div>
                        <div className="flex items-center space-x-2 space-x-reverse mt-6">
                          <Checkbox id="reason" checked={requireReason} onCheckedChange={(val) => setRequireReason(!!val)} />
                          <Label htmlFor="reason">طلب سبب عند فتح التذكرة</Label>
                        </div>
                        <div className="md:col-span-2 space-y-2">
                          <Label>رسالة الترحيب (داخل التذكرة)</Label>
                          <Textarea value={welcomeMessage} onChange={(e) => setWelcomeMessage(e.target.value)} placeholder="أهلاً بك، فريق الدعم سيكون معك قريباً." className="bg-[#1E1F22] border-[#1E1F22]" />
                        </div>
                      </div>
                      <Button 
                        onClick={() => addPanelMutation.mutate({ 
                          name: panelName, 
                          title: panelTitle, 
                          description: panelDescription,
                          buttonName,
                          welcomeMessage,
                          supportRoleId,
                          categoryId,
                          requireReason
                        })}
                        disabled={addPanelMutation.isPending || !panelName}
                        className="w-full bg-primary hover:bg-primary/90"
                      >
                        {addPanelMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "إنشاء البانل"}
                      </Button>
                    </DialogContent>
                  </Dialog>
                </div>

                <div className="space-y-3">
                  {panels?.map((p) => (
                    <div key={p.id} className="bg-[#1E1F22] p-4 rounded-lg border border-[#1E1F22] flex items-center justify-between flex-row-reverse">
                      <div className="flex items-center gap-3 flex-row-reverse">
                        <MessageSquare className="w-5 h-5 text-primary" />
                        <div className="text-right">
                          <p className="text-white font-medium">{p.title}</p>
                          <p className="text-xs text-[#949BA4]">{p.name}</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" className="text-red-400 hover:text-red-500 hover:bg-red-500/10">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                  {panels?.length === 0 && (
                    <p className="text-[#949BA4] text-center py-4">لا توجد بانلات منشأة.</p>
                  )}
                </div>
              </motion.div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
