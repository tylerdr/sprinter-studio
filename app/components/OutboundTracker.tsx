'use client'

import { track } from '@vercel/analytics'
import { useEffect } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { approvedTags, eventData, observeJourney, optOut, publicPath } from '@/lib/journey'

const storage = 'sprinter:studio:campaign:v1'
let previous: Parameters<typeof approvedTags>[0] = {}
let last = ''

export function OutboundTracker() {
  const route = usePathname()
  const search = useSearchParams().toString()
  useEffect(() => {
    if (optOut() || !publicPath(route)) return
    const params = new URLSearchParams(search)
    const source = params.get('utm_source')
    if (source) {
      const tags = approvedTags({
        utmSource: source, utmMedium: params.get('utm_medium') || undefined,
        utmCampaign: params.get('utm_campaign') || undefined, utmContent: params.get('utm_content') || undefined,
      })
      previous = {utmSource:tags.utm_source,utmMedium:tags.utm_medium,utmCampaign:tags.utm_campaign,utmContent:tags.utm_content}
      try { sessionStorage.setItem(storage,JSON.stringify(previous)) } catch { /* In-memory attribution still works. */ }
    } else if (!previous.utmSource) {
      try {
        const saved = JSON.parse(sessionStorage.getItem(storage) || '{}')
        if (saved && typeof saved.utmSource === 'string' && approvedTags(saved).utm_source) previous = saved
      } catch { /* Unknown state is ignored. */ }
    }
    const send = (name:string, input?:Parameters<typeof eventData>[1]) => {
      try { track(name,eventData(previous,input)) } catch { /* Navigation is independent of analytics. */ }
    }
    const key = route + JSON.stringify(approvedTags(previous))
    if (key !== last && source && previous.utmSource) send('campaign_entry')
    last = key
    const remove = observeJourney(() => previous,send)
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || (event.type === 'auxclick' && event.button !== 1)) return
      const anchor = event.target.closest<HTMLAnchorElement>('a[data-analytics-event]')
      if (!anchor?.dataset.analyticsEvent) return
      const url = new URL(anchor.href)
      const destination = url.protocol === 'mailto:' ? 'email' : url.host + (publicPath(url.pathname) || '')
      send(anchor.dataset.analyticsEvent,{destination,placement:anchor.dataset.placement ?? 'unknown'})
    }
    document.addEventListener('click', onClick, { capture: true })
    document.addEventListener('auxclick', onClick, { capture: true })
    return () => {
      remove()
      document.removeEventListener('click', onClick, { capture: true })
      document.removeEventListener('auxclick', onClick, { capture: true })
    }
  }, [route,search])
  return null
}
