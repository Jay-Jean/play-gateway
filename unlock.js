"use strict";

const statusText = document.getElementById("status");

async function unlockGame() {
  const secret = new URLSearchParams(location.hash.slice(1)).get("k");
  if (!secret || !/^[A-Za-z0-9_-]{43}$/.test(secret)) return;
  if (!globalThis.crypto?.subtle) {
    statusText.textContent = "请用手机浏览器打开完整的 HTTPS 试玩链接。";
    return;
  }

  statusText.textContent = "正在打开游戏…";
  let encrypted;
  try {
    const response = await fetch("game.enc", { cache: "no-store" });
    if (!response.ok) throw new Error("Game unavailable");
    encrypted = new Uint8Array(await response.arrayBuffer());
  } catch {
    statusText.textContent = "暂时无法加载游戏，请刷新页面再试。";
    return;
  }

  try {
    const base64 = secret.replace(/-/g, "+").replace(/_/g, "/") + "=";
    const rawKey = Uint8Array.from(atob(base64), (byte) => byte.charCodeAt(0));
    const key = await crypto.subtle.importKey("raw", rawKey, "AES-GCM", false, ["decrypt"]);
    const html = await crypto.subtle.decrypt({ name: "AES-GCM", iv: encrypted.subarray(0, 12) }, key, encrypted.subarray(12));
    const game = document.createElement("iframe");
    game.title = "下班之后 · 游戏";
    game.allow = "autoplay; fullscreen";
    game.srcdoc = new TextDecoder().decode(html);
    document.body.replaceChildren(game);
  } catch {
    statusText.textContent = "这条试玩链接已失效，请向分享者索取完整的新链接。";
  }
}

window.addEventListener("hashchange", () => location.reload());
unlockGame();
