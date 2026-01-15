import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Loader2 } from "lucide-react";

export default function SelectGuildPage() {
  const [, setLocation] = useLocation();
  const token = localStorage.getItem("auth_token");

  const { data: guilds, isLoading } = useQuery<any[]>({
    queryKey: ["/api/auth/guilds"],
    enabled: !!token,
    queryFn: async () => {
      const res = await fetch("/api/auth/guilds", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Unauthorized");
      return res.json();
    }
  });

  const selectGuild = (guildId: string) => {
    localStorage.setItem("selected_guild_id", guildId);
    setLocation("/");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <h1 className="text-3xl font-bold text-center">اختر السيرفر</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {guilds?.map((guild) => (
            <Card 
              key={guild.id} 
              className="cursor-pointer hover:border-primary/50 transition-colors bg-card/50 backdrop-blur-xl border-primary/20"
              onClick={() => selectGuild(guild.id)}
            >
              <CardContent className="flex flex-col items-center pt-6 space-y-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={guild.icon} />
                  <AvatarFallback>{guild.name[0]}</AvatarFallback>
                </Avatar>
                <CardTitle className="text-center text-lg">{guild.name}</CardTitle>
                <Button variant="outline" className="w-full">اختيار</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
