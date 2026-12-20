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
    "border:0;position:fixed;background:transparent;z-index:2147483000;display:none;max-width:100vw;color-scheme:light";
  let last = "closed";
  const phone = () => innerWidth <= 640;
  function tell() {
    frame.contentWindow?.postMessage(
      { fariFrame: { phone: phone(), width: innerWidth, height: innerHeight } },
      base,
    );
  }
  function size(state) {
    last = state || last;
    const open = last === "open" || last === "ended",
      mobile = phone();
    frame.style.right = mobile && open ? "0" : "16px";
    frame.style.bottom = mobile && open ? "0" : "16px";
    frame.style.borderRadius = mobile && open ? "0" : "16px";
    frame.style.overflow = "hidden";
    frame.style.boxShadow =
      open && !mobile ? "0 12px 40px rgba(16,24,40,.18)" : "none";
    frame.style.width = open
      ? mobile
        ? "100vw"
        : "380px"
      : last === "hello"
        ? "300px"
        : last === "minimized"
          ? "220px"
          : "76px";
    frame.style.height = open
      ? mobile
        ? "100dvh"
        : Math.min(560, innerHeight - 32) + "px"
      : last === "hello"
        ? "188px"
        : "76px";
    frame.style.display = "block";
    tell();
  }
  window.addEventListener("resize", () => size(last));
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
        tell();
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
