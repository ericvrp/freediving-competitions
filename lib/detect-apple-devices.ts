export function detectAppleDevice() {
  // Get key browser properties
  const ua = navigator.userAgent.toLowerCase();
  const platform = navigator.platform;
  const maxTouch = navigator.maxTouchPoints || 0;

  // Quick check for iPhone/iPod
  const isIOS = /iphone|ipod/.test(ua); // && !window.MSStream;

  // Check for modern iPads or older iPads
  const isIPad =
    /ipad/.test(ua) ||
    (maxTouch > 0 &&
      platform === "MacIntel" &&
      !window.matchMedia("(hover: hover)").matches);

  return {
    isIOS, // true for iPhone/iPod
    isIPad, // true for any iPad
    isAppleMobile: isIOS || isIPad, // true for any Apple mobile device
    model: isIOS ? "iPhone/iPod" : isIPad ? "iPad" : "unknown",
  };
}
