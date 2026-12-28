import {Link} from "@/lib/router-compat";
import {useTranslation} from "react-i18next";
import {Button} from "@/components/ui/button";
export default function NotFound(){const {t}=useTranslation();return <div className="flex flex-1 items-center justify-center px-4 py-12"><div className="text-center"><h1 className="text-4xl mb-4">404</h1><p className="text-muted-foreground mb-4">{t("notFound")}</p><Button asChild><Link to="/">{t("backToHome")}</Link></Button></div></div>}
