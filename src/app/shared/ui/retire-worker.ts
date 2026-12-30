/** Release the root registration installed by the former Urstein theme. */
export async function retireThemeWorker(): Promise<void> {
  if (!('serviceWorker' in navigator)) return;
  const registration = await navigator.serviceWorker.getRegistration('/');
  if (!registration?.active) return;
  const script = new URL(registration.active.scriptURL);
  if (script.origin === location.origin && /\/themes\/[^/]+\/js\/service_worker\.js$/.test(script.pathname)) {
    await navigator.serviceWorker.register('/?urstein_worker=retire', {scope:'/', updateViaCache:'none'});
  }
}
