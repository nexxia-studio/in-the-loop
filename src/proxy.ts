import { auth } from "@/auth/server";

// Premier tri : sans session, retour à la connexion. L'adresse admise, elle,
// n'est vérifiée que par requireAccount().
export default auth.middleware({ loginUrl: "/auth/sign-in" });

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
