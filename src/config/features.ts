import { config } from "@/config/config";

/**
 * Product capabilities are selected here. Values and permissions still come
 * from the NestJS server. Turning a UI module off is never an authorization check.
 */
export const featureConfig = Object.freeze({
  authentication: true,
  emailVerification: false,
  oauth: Object.freeze({
    google: false,
    facebook: false,
    apple: false,
  }),
  passkeys: false,
  twoFactorAuthentication: false,
  organizations: false,
  payments: Object.freeze({
    paddle: false,
    pay2s: false,
  }),
  media: true,
  notifications: true,
  pwa: false,
  marketing: Object.freeze({
    pricing: false,
    faq: false,
    contact: true,
    blog: true,
    changelog: false,
  }),
  security: Object.freeze({
    turnstile: config.security.turnstileEnabled,
  }),
});

export type FeatureConfig = typeof featureConfig;
