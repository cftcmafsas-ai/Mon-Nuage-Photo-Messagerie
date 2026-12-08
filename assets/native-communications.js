(() => {
  "use strict";

  const pluginName = "MonNuageCommunications";
  const capacitor = () => window.Capacitor || null;
  const nativePlugin = () => {
    const cap = capacitor();
    if (!cap || typeof cap.isNativePlatform !== "function" || !cap.isNativePlatform()) return null;
    if (typeof cap.registerPlugin === "function") return cap.registerPlugin(pluginName);
    return cap.Plugins?.[pluginName] || null;
  };
  const platform = () => {
    const cap = capacitor();
    if (cap?.isNativePlatform?.()) return cap.getPlatform?.() || "native";
    return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) ? "ios-web" :
      /Android/i.test(navigator.userAgent) ? "android-web" : "web";
  };
  const fallbackCapabilities = () => ({
    platform: platform(),
    nativeShell: false,
    contacts: false,
    callHistory: false,
    incomingSms: false,
    sendSmsInBackground: false,
    openDialer: true,
    openSmsComposer: true,
    note: "Mode web : ouverture des applications natives uniquement. Aucun accès aux données privées du téléphone."
  });

  async function capabilities() {
    const plugin = nativePlugin();
    if (!plugin?.getCapabilities) return fallbackCapabilities();
    try {
      return { ...fallbackCapabilities(), ...(await plugin.getCapabilities()), nativeShell: true };
    } catch (error) {
      console.warn("Capacités natives Mon Nuage indisponibles", error);
      return fallbackCapabilities();
    }
  }

  async function requestPermissions(requested = []) {
    const plugin = nativePlugin();
    if (!plugin?.requestPermissions) {
      return { granted: [], denied: requested, unsupported: true };
    }
    return plugin.requestPermissions({ permissions: requested });
  }

  async function openDialer(phone) {
    const number = String(phone || "").replace(/[^+\d]/g, "");
    if (!number) throw new Error("Numéro de téléphone invalide.");
    const plugin = nativePlugin();
    if (plugin?.openDialer) return plugin.openDialer({ phone: number });
    window.location.href = "tel:" + number;
    return { opened: true, native: false };
  }

  async function composeSms({ phone, body = "" } = {}) {
    const number = String(phone || "").replace(/[^+\d]/g, "");
    if (!number) throw new Error("Numéro de téléphone invalide.");
    const plugin = nativePlugin();
    if (plugin?.composeSms) return plugin.composeSms({ phone: number, body: String(body) });
    const ios = platform().startsWith("ios");
    window.location.href = "sms:" + number + (ios ? "&" : "?") + "body=" + encodeURIComponent(String(body));
    return { opened: true, native: false };
  }

  window.MonNuageNative = Object.freeze({
    platform,
    capabilities,
    requestPermissions,
    openDialer,
    composeSms
  });
})();
