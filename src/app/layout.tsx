// Gabarit racine du VTT : la langue, les polices et les styles du design system pour toutes les pages.
import type { Metadata } from "next";
import { classesPolices } from "@/components/design-system/polices";
import "@/components/design-system/tokens.css";
import "@/components/design-system/base.css";

export const metadata: Metadata = {
  title: "VTT · Table de jeu virtuelle",
  description: "Une table de jeu virtuelle pour jouer à un jeu de rôle à plusieurs, chacun depuis son navigateur.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={classesPolices}>
      <body>{children}</body>
    </html>
  );
}
