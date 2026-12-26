// Appelé par Next au démarrage du serveur, avant la première requête.
export async function register() {
  // Garde lue à la compilation : process.exit n'existe pas dans le runtime Edge.
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { readEnv } = await import("@/env");

    try {
      readEnv();
    } catch (error) {
      // Une erreur seule ne suffit pas : `next start` resterait en vie en répondant 500.
      console.error((error as Error).message);
      process.exit(1);
    }
  }
}
