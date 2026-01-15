import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState(1); // 1: username, 2: code
  const [userId, setUserId] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleRequestCode = async () => {
    try {
      const res = await apiRequest("POST", "/api/auth/request-code", { username });
      const data = await res.json();
      setUserId(data.userId);
      setStep(2);
      toast({ title: "تم إرسال الرمز", description: "يرجى التحقق من الرسائل الخاصة في ديسكورد." });
    } catch (err: any) {
      toast({ 
        variant: "destructive", 
        title: "خطأ", 
        description: "تعذر إرسال الرمز. تأكد من صحة الاسم وأن الرسائل الخاصة مفتوحة." 
      });
    }
  };

  const handleVerify = async () => {
    try {
      const res = await apiRequest("POST", "/api/auth/verify", { userId, code });
      const data = await res.json();
      localStorage.setItem("auth_token", data.token);
      setLocation("/select-guild");
    } catch (err: any) {
      toast({ variant: "destructive", title: "خطأ", description: "الرمز غير صحيح أو منتهي الصلاحية." });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md border-primary/20 bg-card/50 backdrop-blur-xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold bg-gradient-to-br from-primary to-primary/50 bg-clip-text text-transparent">
            تسجيل الدخول
          </CardTitle>
          <CardDescription>
            {step === 1 ? "أدخل اسم المستخدم أو ID الخاص بك في ديسكورد" : "أدخل الرمز المرسل لك في الخاص"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {step === 1 ? (
            <>
              <Input 
                placeholder="Username or ID" 
                value={username} 
                onChange={(e) => setUsername(e.target.value)}
                className="bg-background/50 border-primary/20"
              />
              <Button onClick={handleRequestCode} className="w-full">إرسال الرمز</Button>
            </>
          ) : (
            <>
              <Input 
                placeholder="الرمز (6 أرقام)" 
                value={code} 
                onChange={(e) => setCode(e.target.value)}
                className="bg-background/50 border-primary/20 text-center tracking-widest text-xl"
              />
              <Button onClick={handleVerify} className="w-full">تحقق</Button>
              <Button variant="ghost" onClick={() => setStep(1)} className="w-full text-xs">تغيير الاسم</Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
