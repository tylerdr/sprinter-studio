// Shared by Sprinter's four public sites. No third-party audience pixels or customer identifiers.
type ChannelData = { utmSource?: string; utmMedium?: string; utmCampaign?: string; utmContent?: string; utmTerm?: string };
type EventData = Record<string, string | number | boolean | null | undefined>;
const network = new Set(["sprinterconsulting.com","sprinter.ai","sprinterdataworks.com","sprinter.studio","sprinter-sessions.vercel.app"]);
const knownSources = new Set(["bestdatabuyers","linkedin","instagram","facebook","youtube","tiktok","x","threads","google","bing","email","partner","referral","sprinter","sprinter.ai","sprinterconsulting","sprinterconsulting.com","sprinterdataworks","sprinterdataworks.com","studio","sprinter.studio","sessions","newsletter","founder","consulting","dataworks","sprinter-ai","sprinter-consulting","tyler-dreher","sprinter_ai","sprinter_studio","sprinter_consulting","sprinter_qa","qa"]);
const knownMedia = new Set(["directory","organic_social","paid_social","organic","cpc","email","owned","site","referral","partner","profile","social","qr","qa","video","direct"]);
const knownCampaigns = /^(?:jan27_(?:workshop|founder|amble|family_office|sprinter|partner|briefing)|monday(?:[_-]test)?|private[_-]equity|owner_freedom_50|qa_owner_freedom|sprinter_network|brand[_-]network|portfolio|owner[_-]check|release_qa|field-session|first-of-five|film_library)$/;
const assetCodes = /^(?:(?:sprinter|founder|amble|office|film|workshop|check|session|brief|guide|partner|qa)[-_]\d{1,3}(?:[-_](?:a|b|post|clip|story|film|link|carousel|comment|linkedin|instagram|facebook|x|threads|tiktok|youtube(?:-shorts)?|email|partner|qr|referral|newsletter))?|(?:second-swim|loading-dock|reply-all|last-inch|repair-ticket|council-minutes|reporting-date|marina|second-notice|backup)-(?:linkedin|instagram|facebook|x|threads|tiktok|youtube(?:-shorts)?|email|partner|qr|referral|newsletter)|time_away_feed|owner_feed|field_guide|header|footer|home|library|field-guide|checklist|case|bio|contact|share)$/;
const networkKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

export function safeTag(value: unknown) {
  if (typeof value !== "string") return undefined;
  const token = value.trim();
  return /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,78}$/.test(token) && !/\d{7,}/.test(token)
    ? token : typeof token === "string" && network.has(token) ? token : undefined;
}

export function isPrivateRoute(pathname: string) {
  return /^\/(?:api(?:\/|$)|owner-handoff\/(?:delivery|order|receipt|private|checkout)|admin(?:\/|$)|private(?:\/|$)|operator(?:\/|$)|review\/|auth(?:\/|$)|account(?:\/|$)|_next\/)/i.test(pathname);
}

export function publicPath(pathname: string) {
  if (["/resources/vertical-ai-product-blueprint.html","/second-run.html"].includes(pathname)) return pathname;
  if (isPrivateRoute(pathname) || !/^\/[a-zA-Z0-9_/-]{0,120}$/.test(pathname) ||
    /(?:\d{7,}|[a-f0-9]{8}-[a-f0-9]{4}|[a-z0-9]{26,})/i.test(pathname)) return null;
  return pathname;
}

export function optOut() {
  if (typeof navigator === "undefined") return false;
  return (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true ||
    navigator.doNotTrack === "1";
}

export function scrubPage<T extends { url: string }>(event: T): T | null {
  try {
    if (optOut()) return null;
    const url = new URL(event.url,window.location.origin);
    const pathname = publicPath(url.pathname);
    if (!pathname || url.origin !== window.location.origin) return null;
    return { ...event, url: url.origin + pathname };
  } catch { return null; }
}

// Only published channel codes are shared between properties or included in analytics.
export function approvedTags(value: ChannelData) {
  const tags: Record<string,string> = {};
  const source = value.utmSource?.toLowerCase();
  if (!source || !knownSources.has(source)) return tags;
  tags.utm_source = source;
  if (value.utmMedium && knownMedia.has(value.utmMedium)) tags.utm_medium = value.utmMedium;
  if (value.utmCampaign && knownCampaigns.test(value.utmCampaign)) tags.utm_campaign = value.utmCampaign;
  if (value.utmContent && assetCodes.test(value.utmContent)) tags.utm_content = value.utmContent;
  return tags;
}

function host(url: URL) { return url.hostname.toLowerCase().replace(/^www\./,""); }

export function campaignDestination(href: string, origin: string, value: ChannelData, code?: string) {
  try {
    if (optOut()) return href;
    const src = new URL(origin), dest = new URL(href,src);
    if (dest.protocol !== "https:" || dest.port || dest.username || dest.password ||
      !network.has(host(dest)) || host(dest) === host(src) || !publicPath(dest.pathname)) return href;
    const tags = approvedTags(value);
    if (!tags.utm_source && dest.searchParams.has("utm_source")) return href;
    if (!tags.utm_source) {
      if (!network.has(host(src))) return href;
      tags.utm_source = host(src);
      tags.utm_medium = "referral";
      tags.utm_campaign = "sprinter_network";
    }
    if (!tags.utm_content && code && assetCodes.test(code)) tags.utm_content = code;
    for (const name of networkKeys) dest.searchParams.delete(name);
    for (const [name,tag] of Object.entries(tags)) dest.searchParams.set(name,tag);
    if (network.has(host(src))) dest.searchParams.set("referrer_property",host(src));
    return dest.href;
  } catch { return href; }
}

export function eventData(attribution: ChannelData, properties?: EventData) {
  const tags: EventData = { ...approvedTags(attribution) };
  const path = publicPath(window.location.pathname);
  if (path) tags.route = path;
  // Exclude prose, URLs with query strings, contact fields, answers and record IDs.
  for (const [key,value] of Object.entries(properties || {})) {
    if (!["source","source_path","offer","status","film","placement","action","destination","series",
          "progress","kind","step","stage","asset","topic","format","result","practice"].includes(key)) continue;
    if (typeof value === "number" && value >= 0 && value < 1000) tags[key] = value;
    if (typeof value === "boolean") tags[key] = value;
    if (typeof value === "string" && /^[A-Za-z0-9 ./:_-]{1,96}$/.test(value) && !/(\d{7,}|:\/{2})/.test(value)) tags[key] = value;
  }
  return tags;
}

// Update the link before browser-native new-tab, keyboard or pointer navigation.
// Only the declared public destinations can receive a published campaign code.
export function observeJourney(read: () => ChannelData, send: (name: string, properties?: EventData) => void) {
  const begun = new WeakSet<HTMLFormElement>();
  function formEvent(ev: Event) {
    if (!(ev.target instanceof Element)) return;
    const form = ev.target.closest<HTMLFormElement>("form[data-offer]");
    if (!form) return;
    if (ev.type === "focusin" || ev.type === "input") {
      if (begun.has(form)) return;
      begun.add(form);
      send("lead_form_start",{offer:form.dataset.offer});
    } else if (ev.type === "submit") send("lead_form_attempt",{offer:form.dataset.offer});
    else if (ev.type === "invalid" && form.querySelector(":invalid") === ev.target)
      send("lead_form_validation",{offer:form.dataset.offer});
  }
  function navigate(ev: Event) {
    if (!(ev.target instanceof Element)) return;
    if (optOut() || !publicPath(window.location.pathname)) return;
    const link = ev.target.closest<HTMLAnchorElement>("a[href]");
    if (!link) return;
    const href = campaignDestination(link.href,window.location.href,read(),link.dataset.asset);
    if (href !== link.href) link.href = href;
    if (ev.type !== "click" && ev.type !== "auxclick") return;
    if (ev.type === "auxclick" && (ev as MouseEvent).button !== 1) return;
    try {
      const url = new URL(link.href);
      const placement = link.dataset.placement || "page";
      if (url.protocol === "mailto:") send("email_link_opened",{placement});
      else if (host(url) === "calendly.com" || host(url) === "cal.com") send("booking_opened",{placement});
      else if (url.origin !== window.location.origin && network.has(host(url)))
        send("practice_link",{destination:host(url),placement});
    } catch { /* Browser handles the link. */ }
  }
  const formEvents = ["focusin","input","submit","invalid"];
  const linkEvents = ["pointerdown","contextmenu","focusin","click","auxclick"];
  for (const name of formEvents) document.addEventListener(name,formEvent,true);
  for (const name of linkEvents) document.addEventListener(name,navigate,true);
  return () => {
    for (const name of formEvents) document.removeEventListener(name,formEvent,true);
    for (const name of linkEvents) document.removeEventListener(name,navigate,true);
  };
}
