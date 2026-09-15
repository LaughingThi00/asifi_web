import { config } from "@/config/config";

/**
 * Product capabilities are selected here. Values and permissions still come
 * from the NestJS server. Turning a UI module off is never an authorization check.
 */
export const featureConfig = Object.freeze({
  authentication: true,
  emailVerification: true,
  oauth: Object.freeze({
    google: config.oauth.googleEnabled,
    facebook: false,
    apple: false,
  }),
  passkeys: false,
  twoFactorAuthentication: false,
  organizations: false,
  payments: Object.freeze({
    paddle: Boolean(config.payments.paddleClientToken),
    pay2s: true,
  }),
  media: true,
  notifications: true,
  pwa: true,
  marketing: Object.freeze({
    pricing: true,
    faq: true,
    contact: true,
    blog: false,
    changelog: false,
  }),
  security: Object.freeze({
    turnstile: config.security.turnstileEnabled,
  }),
});

export type FeatureConfig = typeof featureConfig;
