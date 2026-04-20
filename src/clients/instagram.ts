/**
 * Instagram Graph API client para publicação de posts.
 *
 * Requer uma conta Instagram Business ou Creator conectada a uma Página do Facebook.
 *
 * Variáveis de ambiente necessárias:
 *   INSTAGRAM_ACCESS_TOKEN - Token de acesso de longa duração com permissões:
 *     instagram_basic, instagram_content_publish, pages_read_engagement
 *   INSTAGRAM_USER_ID - ID numérico da conta Instagram Business
 */

const GRAPH_API_BASE = "https://graph.facebook.com/v19.0";

interface InstagramMediaContainerResponse {
  id: string;
}

interface InstagramPublishResponse {
  id: string;
}

export class InstagramClient {
  private accessToken: string;
  private userId: string;

  constructor(input?: { accessToken?: string; userId?: string }) {
    const accessToken =
      process.env.INSTAGRAM_ACCESS_TOKEN || input?.accessToken;
    const userId = process.env.INSTAGRAM_USER_ID || input?.userId;

    if (!accessToken) {
      throw new Error(
        "Token de acesso do Instagram não encontrado. Defina INSTAGRAM_ACCESS_TOKEN.",
      );
    }
    if (!userId) {
      throw new Error(
        "ID do usuário Instagram não encontrado. Defina INSTAGRAM_USER_ID.",
      );
    }

    this.accessToken = accessToken;
    this.userId = userId;
  }

  /**
   * Cria um container de mídia e o publica no Instagram.
   * O Instagram exige uma imagem publicamente acessível (URL pública).
   *
   * @param imageUrl - URL pública da imagem (JPEG/PNG)
   * @param caption - Legenda do post (até 2200 caracteres, máx 30 hashtags)
   * @returns ID do post publicado
   */
  async createImagePost(
    imageUrl: string,
    caption: string,
  ): Promise<InstagramPublishResponse> {
    // Etapa 1: Criar container de mídia
    const containerUrl = new URL(`${GRAPH_API_BASE}/${this.userId}/media`);
    containerUrl.searchParams.set("image_url", imageUrl);
    containerUrl.searchParams.set("caption", caption);
    containerUrl.searchParams.set("access_token", this.accessToken);

    const containerRes = await fetch(containerUrl.toString(), {
      method: "POST",
    });

    if (!containerRes.ok) {
      const err = await containerRes.text();
      throw new Error(`Falha ao criar container de mídia no Instagram: ${err}`);
    }

    const container =
      (await containerRes.json()) as InstagramMediaContainerResponse;

    // Etapa 2: Publicar o container
    const publishUrl = new URL(
      `${GRAPH_API_BASE}/${this.userId}/media_publish`,
    );
    publishUrl.searchParams.set("creation_id", container.id);
    publishUrl.searchParams.set("access_token", this.accessToken);

    const publishRes = await fetch(publishUrl.toString(), {
      method: "POST",
    });

    if (!publishRes.ok) {
      const err = await publishRes.text();
      throw new Error(`Falha ao publicar post no Instagram: ${err}`);
    }

    return (await publishRes.json()) as InstagramPublishResponse;
  }

  /**
   * Verifica se as credenciais estão configuradas sem fazer chamadas à API.
   */
  static isConfigured(): boolean {
    return (
      !!process.env.INSTAGRAM_ACCESS_TOKEN &&
      !!process.env.INSTAGRAM_USER_ID
    );
  }
}
