import { test, expect } from "@playwright/test";

test("the ledger remains legible on a narrow phone",async({page})=>{
  await page.setViewportSize({width:320,height:720});
  await page.goto("/#pipeline");
  const ledger=page.locator("#pipeline");
  await expect(ledger).toBeVisible();
  await page.evaluate(()=>document.fonts.ready);
  const overflowing=await ledger.evaluate(root=>Array.from(root.querySelectorAll("a,h2,h3,span,p"))
    .filter(el=>el.clientWidth>0 && el.scrollWidth>el.clientWidth+2 && getComputedStyle(el).overflow!=="hidden")
    .map(el=>el.textContent?.trim().slice(0,46)));
  expect(overflowing).toEqual([]);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("the film link passes a public campaign and excludes unrecognized visitor details",async({page})=>{
  await page.goto("/?utm_source=linkedin&utm_medium=organic_social&utm_campaign=jan27_founder&utm_content=founder-02-linkedin&utm_term=private%40example.com&email=private%40example.com");
  const link=page.locator('a[href*="/films/last-inch"]').first();
  await expect(link).toBeVisible();
  await expect.poll(async()=>{
    await link.dispatchEvent("pointerdown");
    return link.getAttribute("href");
  }).toContain("utm_content=founder-02-linkedin");
  const href=await link.getAttribute("href");
  expect(href).toContain("utm_campaign=jan27_founder");
  expect(href).not.toMatch(/example|%40|utm_term|email=/);
});

test("a proposed partnership leads to the Studio inquiry at Sprinter AI with the campaign intact",async({page})=>{
  await page.goto("/?utm_source=linkedin&utm_medium=organic_social&utm_campaign=jan27_sprinter&utm_content=last-inch-linkedin&notes=private");
  const propose=page.locator('a[href*="/studio-inquiry"]').first();
  await expect(propose).toBeVisible();
  await expect.poll(async()=>{
    await propose.dispatchEvent("pointerdown");
    return propose.getAttribute("href");
  }).toContain("utm_content=last-inch-linkedin");
  const url=new URL((await propose.getAttribute("href"))!);
  expect(url.origin+url.pathname).toBe("https://sprinter.ai/studio-inquiry");
  expect(url.searchParams.get("utm_source")).toBe("linkedin");
  expect(url.search).not.toContain("private");
});
