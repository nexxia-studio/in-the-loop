import { type NextRequest, NextResponse } from "next/server";

import { auth } from "@/auth/server";

// Premier tri : sans session, retour à la connexion. L'adresse admise, elle,
// n'est vérifiée que par requireAccount().
const authMiddleware = auth.middleware({ loginUrl: "/auth/sign-in" });

export default async function proxy(request: NextRequest) {
  const response = await authMiddleware(request);
  // Une action serveur redirigée ne s'exécute pas : « Se déconnecter », cliqué pendant une panne,
  // laisserait les cookies. La laisser passer n'ouvre rien : une action s'exécute déjà depuis la
  // connexion (ADR-008), d'où chacune vérifie elle-même ses droits par requireAccount().
  if (
    request.method === "POST" &&
    request.headers.has("next-action") &&
    response.headers.has("location")
  ) {
    return NextResponse.next();
  }
  const renewed = response.headers.getSetCookie();
  if (!response.headers.has("x-middleware-next") || renewed.length === 0) {
    return response;
  }

  // Le rendu doit recevoir les cookies renouvelés : sinon le SDK rappelle Neon pendant le rendu
  // et tente d'écrire un cookie, ce que Next interdit là.
  const jar = new Map(
    (request.headers.get("cookie") ?? "")
      .split("; ")
      .map((pair) => [pair.split("=")[0], pair]),
  );
  for (const cookie of renewed) {
    const pair = cookie.split(";")[0];
    jar.set(pair.split("=")[0], pair);
  }
  const headers = new Headers(request.headers);
  headers.set("cookie", [...jar.values()].join("; "));

  const forwarded = NextResponse.next({ request: { headers } });
  for (const cookie of renewed) {
    forwarded.headers.append("Set-Cookie", cookie);
  }
  return forwarded;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
