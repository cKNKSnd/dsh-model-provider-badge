import type { Context } from "@deepseek-ai/cordis";

/** Client plugin declares the `slots` service as a hard dependency. */
export declare const inject: string[];

/** Registers the provider badge into the `conversation.input.right` seat. */
export declare function apply(ctx: Context): void;
