// Parcours de bout en bout du lot 1 · Créer une table et obtenir son lien (issue #1), dans un vrai
// navigateur. Chaque parcours échoue aussi sur toute erreur en console : c'est ainsi que Next.js
// signale une erreur de rendu, comme celle corrigée au commit 007c433 (Date.now() au pré-rendu).
import { expect, test, type Page } from "@playwright/test";
import { compterIdentites } from "./identites-base-locale";

const LIEN_INVITATION = /^http:\/\/localhost:\d+\/rejoindre\/[A-Za-z0-9]{10}$/;

function surveillerErreurs(page: Page): string[] {
  const erreurs: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") erreurs.push(message.text());
  });
  page.on("pageerror", (erreur) => erreurs.push(erreur.message));
  return erreurs;
}

async function creerTable(page: Page, nom: string): Promise<void> {
  await page.goto("/");
  await page.getByLabel("Nom de la table").fill(nom);
  await page.getByRole("button", { name: "Créer la table" }).click();
}

test("crée une table, montre son lien d'invitation et le copie, sans erreur en console", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const erreurs = surveillerErreurs(page);

  await creerTable(page, "La crypte");
  await expect(page.getByRole("heading", { level: 1, name: "La crypte" })).toBeVisible();
  const lien = page.getByLabel("Lien d'invitation");
  await expect(lien).toHaveValue(LIEN_INVITATION);
  await page.getByRole("button", { name: "Copier le lien" }).click();
  await expect(page.getByRole("status")).toHaveText("Lien copié.");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await lien.inputValue());

  // Ouverture directe de la page, sans passer par la redirection : le meneur la retrouve.
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "La crypte" })).toBeVisible();
  expect(erreurs).toEqual([]);
});

test("refuse un nom fait d'espaces et dit pourquoi, sans erreur en console", async ({ page }) => {
  const erreurs = surveillerErreurs(page);

  await creerTable(page, "   ");

  await expect(page.getByText("Donne un nom à ta table.")).toBeVisible();
  await expect(page).toHaveURL("/");
  expect(erreurs).toEqual([]);
});

// L'identité anonyme est la seule preuve d'être le meneur : un script injecté ne doit pas pouvoir
// la lire, et elle ne doit circuler qu'en HTTPS (constat de sécurité du lot 1).
test("garde le cookie de session hors de portée des scripts de la page", async ({ page, context }) => {
  await creerTable(page, "La crypte");
  await expect(page.getByRole("heading", { level: 1, name: "La crypte" })).toBeVisible();

  const cookiesDeSession = (await context.cookies()).filter((cookie) => cookie.name.startsWith("sb-"));

  expect(cookiesDeSession.length).toBeGreaterThan(0);
  for (const cookie of cookiesDeSession) {
    expect({ nom: cookie.name, httpOnly: cookie.httpOnly, secure: cookie.secure }).toEqual({
      nom: cookie.name,
      httpOnly: true,
      secure: true,
    });
  }
  expect(await page.evaluate(() => document.cookie)).not.toContain("sb-");
});

test("montre « Table introuvable » à un autre visiteur, sans erreur en console", async ({ page, browser }) => {
  await creerTable(page, "La tour noire");
  await expect(page.getByRole("heading", { level: 1, name: "La tour noire" })).toBeVisible();

  const autreVisiteur = await (await browser.newContext()).newPage();
  const erreurs = surveillerErreurs(autreVisiteur);
  await autreVisiteur.goto(page.url());

  await expect(autreVisiteur.getByRole("heading", { level: 1, name: "Table introuvable" })).toBeVisible();
  expect(erreurs).toEqual([]);
});

// Ouvrir une table ne donne pas d'identité : seule la création en donne une (ADR 005). Sinon, chaque
// visite d'un lien créerait un compte jetable et épuiserait le quota de connexions anonymes.
test("ne crée aucune identité quand un visiteur sans session ouvre une table", async ({ page, browser }) => {
  await creerTable(page, "La forge");
  await expect(page.getByRole("heading", { level: 1, name: "La forge" })).toBeVisible();
  const identitesAvant = await compterIdentites();

  const visiteurSansSession = await (await browser.newContext()).newPage();
  await visiteurSansSession.goto(page.url());
  await expect(visiteurSansSession.getByRole("heading", { level: 1, name: "Table introuvable" })).toBeVisible();

  expect(await compterIdentites()).toBe(identitesAvant);
});
