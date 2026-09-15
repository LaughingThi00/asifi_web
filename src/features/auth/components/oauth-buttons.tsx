import { config } from "@/config/config";
import { featureConfig } from "@/config/features";
import { Button } from "@/components/ui/button";
import { safeInternalPath } from "@/lib/security/urls";

type OAuthProvider = keyof typeof featureConfig.oauth;

export function OAuthButtons({ returnTo }: { returnTo?: string }) {
  const providers = (Object.keys(featureConfig.oauth) as OAuthProvider[]).filter(
    (provider) => featureConfig.oauth[provider],
  );
  if (providers.length === 0) return null;

  return (
    <div className="grid gap-2">
      {providers.map((provider) => {
        const url = new URL(`${config.api.url}/auth/oauth/${provider}/start`);
        url.searchParams.set("returnTo", safeInternalPath(returnTo));
        return (
          <Button key={provider} asChild variant="secondary" className="w-full capitalize">
            <a href={url.toString()}>Continue with {provider}</a>
          </Button>
        );
      })}
      <div className="text-faint my-2 flex items-center gap-3 text-xs" aria-hidden="true">
        <span className="bg-line h-px flex-1" />
        or
        <span className="bg-line h-px flex-1" />
      </div>
    </div>
  );
}
