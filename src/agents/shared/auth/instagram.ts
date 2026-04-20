import { interrupt } from "@langchain/langgraph";
import { HumanInterrupt, HumanResponse } from "@langchain/langgraph/prebuilt";

const INSTAGRAM_SETUP_DOCS_URL =
  "https://developers.facebook.com/docs/instagram-api/getting-started";

/**
 * Verifica se as credenciais do Instagram estão configuradas.
 * Se não estiverem, retorna ou lança um interrupt pedindo autorização.
 *
 * Requer:
 *   - INSTAGRAM_ACCESS_TOKEN (token de acesso de longa duração)
 *   - INSTAGRAM_USER_ID (ID numérico da conta Instagram Business)
 */
export async function getInstagramAuthOrInterrupt(fields?: {
  returnInterrupt?: boolean;
}): Promise<HumanInterrupt | undefined> {
  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;
  const userId = process.env.INSTAGRAM_USER_ID;

  if (!accessToken || !userId) {
    const description = `# Autorização Instagram Necessária

As seguintes variáveis de ambiente estão faltando:
${!accessToken ? "- **INSTAGRAM_ACCESS_TOKEN**: Token de acesso Meta/Instagram\n" : ""}${!userId ? "- **INSTAGRAM_USER_ID**: ID numérico da conta Instagram Business\n" : ""}
Para configurar, siga as instruções em: ${INSTAGRAM_SETUP_DOCS_URL}

**Passos resumidos:**
1. Crie um app no [Meta for Developers](https://developers.facebook.com/)
2. Adicione o produto **Instagram Graph API**
3. Conecte sua conta Instagram Business a uma Página do Facebook
4. Gere um token de acesso com as permissões: \`instagram_basic\`, \`instagram_content_publish\`
5. Obtenha seu Instagram User ID via: \`GET /me?fields=id,name&access_token=SEU_TOKEN\`
6. Defina \`INSTAGRAM_ACCESS_TOKEN\` e \`INSTAGRAM_USER_ID\` no arquivo \`.env\`

Após configurar, aceite este interrupt para continuar.`;

    const authInterrupt: HumanInterrupt = {
      action_request: {
        action: "[AUTORIZAÇÃO NECESSÁRIA]: Instagram",
        args: {
          instagramSetupDocs: INSTAGRAM_SETUP_DOCS_URL,
        },
      },
      config: {
        allow_ignore: true,
        allow_accept: true,
        allow_edit: false,
        allow_respond: false,
      },
      description,
    };

    if (fields?.returnInterrupt) {
      return authInterrupt;
    }

    const res = interrupt<HumanInterrupt[], HumanResponse[]>([
      authInterrupt,
    ])[0];
    if (res.type === "accept") {
      return undefined;
    }
    if (res.type === "ignore") {
      throw new Error("Autorização do Instagram negada pelo usuário.");
    }
  }

  return undefined;
}
