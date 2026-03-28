import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQueueStore } from "@/store/queueStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { LogIn } from "lucide-react";

export default function DashboardLogin() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const agencies = useQueueStore((s) => s.agencies);
  const loginDashboard = useQueueStore((s) => s.loginDashboard);
  const [selected, setSelected] = useState("");

  // Show first 20 agencies as selectable
  const selectableAgencies = agencies.slice(0, 20);

  const handleLogin = () => {
    if (selected) {
      loginDashboard(selected);
      navigate("/dashboard");
    }
  };

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-xl">{t("login")} – {t("dashboard")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Select value={selected} onValueChange={setSelected}>
            <SelectTrigger>
              <SelectValue placeholder={t("selectAgency")} />
            </SelectTrigger>
            <SelectContent className="max-h-60">
              {selectableAgencies.map((a) => (
                <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={handleLogin} disabled={!selected} className="w-full" size="lg">
            <LogIn className="h-4 w-4 mr-2" />
            {t("login")}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
