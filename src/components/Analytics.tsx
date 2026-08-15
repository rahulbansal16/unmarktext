"use client";

import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useSyncExternalStore } from "react";

declare global {
  interface Window {
    clarity?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const gaId = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID;
const clarityId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID;
const consentKey = "unmark-analytics-consent";
const consentEvent = "unmark-consent-change";

type Consent = "granted" | "denied";

function updateConsent(consent: Consent) {
  window.gtag?.("consent", "update", {
    ad_personalization: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    analytics_storage: consent
  });
  window.clarity?.("consentv2", {
    ad_Storage: "denied",
    analytics_Storage: consent
  });
}

function PageViews() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!gaId) return;
    const query = searchParams.toString();
    window.gtag?.("event", "page_view", {
      page_location: window.location.href,
      page_path: query ? `${pathname}?${query}` : pathname,
      page_title: document.title
    });
  }, [pathname, searchParams]);

  return null;
}

export function ConsentBanner() {
  const decision = useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener("storage", onStoreChange);
      window.addEventListener(consentEvent, onStoreChange);
      return () => {
        window.removeEventListener("storage", onStoreChange);
        window.removeEventListener(consentEvent, onStoreChange);
      };
    },
    () => window.localStorage.getItem(consentKey) as Consent | null,
    () => "loading"
  );

  useEffect(() => {
    if (decision === "granted" || decision === "denied") updateConsent(decision);
  }, [decision]);

  const choose = (consent: Consent) => {
    window.localStorage.setItem(consentKey, consent);
    updateConsent(consent);
    window.dispatchEvent(new Event(consentEvent));
  };

  if (decision !== null) return null;

  return (
    <aside className="consent" aria-label="Analytics preferences">
      <div>
        <strong>Help us improve Unmark.</strong>
        <p>Optional analytics show us which features are useful. Your pasted text is never collected.</p>
      </div>
      <div className="consent__actions">
        <button className="button button--small button--ghost" onClick={() => choose("denied")}>
          Decline
        </button>
        <button className="button button--small" onClick={() => choose("granted")}>
          Allow analytics
        </button>
      </div>
    </aside>
  );
}

export function Analytics() {
  return (
    <>
      {gaId ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="google-analytics" strategy="afterInteractive">
            {`gtag('js',new Date());gtag('config','${gaId}',{send_page_view:false,anonymize_ip:true});`}
          </Script>
        </>
      ) : null}
      {clarityId ? (
        <Script id="microsoft-clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,'clarity','script','${clarityId}');clarity('consentv2',{ad_Storage:'denied',analytics_Storage:'denied'});`}
        </Script>
      ) : null}
      <Suspense fallback={null}>
        <PageViews />
      </Suspense>
      <ConsentBanner />
    </>
  );
}
