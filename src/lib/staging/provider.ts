import Replicate from "replicate";

import { env } from "@/lib/env";
import { mockStagedImage } from "@/lib/ai/mock";

export type VirtualStageInput = {
  image_url: string;
  style: string;
};

export type VirtualStageOutput = {
  staged_image_url: string;
  prompt: string;
  provider: "replicate" | "mock";
};

export interface StagingProvider {
  stage(input: VirtualStageInput): Promise<VirtualStageOutput>;
}

export class MockStagingProvider implements StagingProvider {
  async stage(input: VirtualStageInput): Promise<VirtualStageOutput> {
    return {
      staged_image_url: mockStagedImage(input.style),
      prompt: `Virtual staging style: ${input.style}.`,
      provider: "mock",
    };
  }
}

export class ReplicateStagingProvider implements StagingProvider {
  private client: Replicate;

  constructor() {
    if (!env.REPLICATE_API_TOKEN) {
      throw new Error("Missing REPLICATE_API_TOKEN.");
    }
    this.client = new Replicate({ auth: env.REPLICATE_API_TOKEN });
  }

  async stage(input: VirtualStageInput): Promise<VirtualStageOutput> {
    // NOTE: This is intentionally isolated so we can swap models later.
    // Many Replicate models change input/output shapes; if this fails we fall back.
    const prompt =
      `Virtual staging for a real estate listing photo. Design direction: ${input.style}. ` +
      `Keep architecture unchanged, preserve room proportions, and add photorealistic furnishings, lighting, styling, and decor aligned to this exact style. ` +
      `The final image must feel premium, marketable, and believable for a realtor presentation.`;

    const output = (await this.client.run(
      // A broadly available image generation model; replace with a dedicated staging model anytime.
      "stability-ai/sdxl:39ed52f2a78e934b3ba6e2a89f5b1c712de7dfea535525255b1aa35c5565e08b",
      {
        input: {
          prompt,
          // Some models accept init_image; others accept image. We provide both defensively.
          image: input.image_url,
          init_image: input.image_url,
          num_outputs: 1,
          guidance_scale: 7,
          negative_prompt:
            "blurry, low quality, distorted, warped walls, unrealistic proportions, text, watermark",
        },
      }
    )) as any;

    const url =
      Array.isArray(output) ? output[0] : output?.output?.[0] ?? output?.[0] ?? output;
    if (!url || typeof url !== "string") {
      throw new Error("Replicate returned an unexpected output format.");
    }

    return { staged_image_url: url, prompt, provider: "replicate" };
  }
}

export function getStagingProvider(): StagingProvider {
  if (!env.REPLICATE_API_TOKEN) return new MockStagingProvider();
  try {
    return new ReplicateStagingProvider();
  } catch {
    return new MockStagingProvider();
  }
}

