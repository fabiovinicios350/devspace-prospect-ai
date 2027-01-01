import type { GoogleOidc, IdentidadeGoogle } from '../modules/auth/google-oidc.js';

/** Dublê do login Google: sem rede, devolve a identidade configurada no teste. */
export class GoogleFake implements GoogleOidc {
  identidade: IdentidadeGoogle = { email: 'dono@exemplo.com.br', emailVerificado: true };
  falhar = false;
  ultimoCodeVerifier: string | null = null;

  async iniciarLogin(state: string) {
    return {
      url: `https://accounts.google.test/auth?state=${encodeURIComponent(state)}`,
      codeVerifier: 'verificador-ficticio',
    };
  }

  async concluirLogin(_code: string, codeVerifier: string): Promise<IdentidadeGoogle> {
    this.ultimoCodeVerifier = codeVerifier;
    if (this.falhar) {
      throw new Error('falha simulada do Google');
    }
    return this.identidade;
  }
}
