import { CodeChallengeMethod, OAuth2Client } from 'google-auth-library';
import type { Config } from '../../config/env.js';

/** Identidade devolvida pelo Google depois que o ID token foi validado. */
export interface IdentidadeGoogle {
  email: string;
  emailVerificado: boolean;
}

export interface InicioLogin {
  url: string;
  codeVerifier: string;
}

/**
 * Tudo o que o login precisa do Google. A implementação real usa a google-auth-library;
 * os testes usam um dublê, sem rede.
 */
export interface GoogleOidc {
  /** Monta a URL de login do Google com `state` e PKCE. */
  iniciarLogin(state: string): Promise<InicioLogin>;
  /** Troca o código pelo ID token e valida assinatura, emissor, audiência e validade. */
  concluirLogin(code: string, codeVerifier: string): Promise<IdentidadeGoogle>;
}

export const CAMINHO_RETORNO_LOGIN = '/auth/google/callback';

export function criarGoogleOidc(config: Config): GoogleOidc {
  const cliente = new OAuth2Client({
    clientId: config.GOOGLE_CLIENT_ID,
    clientSecret: config.GOOGLE_CLIENT_SECRET,
    redirectUri: `${config.APP_BASE_URL}${CAMINHO_RETORNO_LOGIN}`,
  });

  return {
    async iniciarLogin(state) {
      const { codeVerifier, codeChallenge } = await cliente.generateCodeVerifierAsync();
      if (!codeChallenge) {
        throw new Error('PKCE indisponível');
      }
      const url = cliente.generateAuthUrl({
        scope: ['openid', 'email', 'profile'],
        state,
        code_challenge: codeChallenge,
        code_challenge_method: CodeChallengeMethod.S256,
        access_type: 'online',
        prompt: 'select_account',
      });
      return { url, codeVerifier };
    },

    async concluirLogin(code, codeVerifier) {
      const { tokens } = await cliente.getToken({ code, codeVerifier });
      if (!tokens.id_token) {
        throw new Error('Google não devolveu o ID token');
      }
      const ticket = await cliente.verifyIdToken({
        idToken: tokens.id_token,
        audience: config.GOOGLE_CLIENT_ID,
      });
      const payload = ticket.getPayload();
      if (!payload?.email) {
        throw new Error('ID token sem e-mail');
      }
      return { email: payload.email, emailVerificado: payload.email_verified === true };
    },
  };
}
