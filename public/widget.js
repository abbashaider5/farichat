(() => {
  const script = document.currentScript,
    id = script.dataset.botId,
    base = new URL(script.src).origin;
  if (!id || document.querySelector("iframe[data-fari]")) return;
  const frame = document.createElement("iframe");
  frame.dataset.fari = id;
  frame.title = "Chat";
  frame.src = base + "/embed?id=" + encodeURIComponent(id);
  frame.style.cssText =
    "border:0;position:fixed;bottom:0;right:0;background:transparent;z-index:2147483000;display:none;max-height:100dvh;max-width:100vw;color-scheme:light";
  let last;
  function size(state) {
    last = state;
    const open = state === "open",
      phone = innerWidth <= 640;
    frame.style.width = open
      ? phone
        ? "100vw"
        : "436px"
      : state === "hello"
        ? "290px"
        : state === "minimized"
          ? "230px"
          : "94px";
    frame.style.height = open
      ? phone
        ? "100dvh"
        : "668px"
      : state === "hello"
        ? "205px"
        : "94px";
    frame.style.display = "block";
  }
  window.addEventListener("resize", () => last && size(last));
  window.addEventListener("message", async (e) => {
    if (e.origin !== base || e.source !== frame.contentWindow) return;
    if (e.data === "fari-ready") {
      try {
        const r = await fetch(
          base + "/api/start?id=" + encodeURIComponent(id),
          { method: "POST", credentials: "omit" },
        );
        if (!r.ok) return;
        const { token, settings } = await r.json();
        frame.contentWindow.postMessage({ fariToken: token }, base);
        if (settings)
          frame.contentWindow.postMessage({ fariSettings: settings }, base);
      } catch {}
    } else if (e.data?.fariLead) {
      try {
        localStorage.setItem("fari_lead", JSON.stringify(e.data.fariLead));
      } catch {}
      window.dispatchEvent(
        new CustomEvent("fari-lead", { detail: e.data.fariLead }),
      );
      const lead = e.data.fariLead;
      document
        .querySelectorAll(
          "input[name='name'],input[name='full_name'],input[name='phone'],input[name='email'],textarea[name='requirement']",
        )
        .forEach((el) => {
          const key = el.name === "full_name" ? "name" : el.name;
          if (lead[key] && !el.value) el.value = lead[key];
        });
    } else if (
      ["open", "hello", "closed", "minimized", "ended"].includes(
        e.data?.fariState,
      )
    )
      size(e.data.fariState === "ended" ? "open" : e.data.fariState);
  });
  document.body.appendChild(frame);
})();
