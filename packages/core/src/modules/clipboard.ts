export default class clipboard {
  static writeHtml(str: string) {
    try {
      let ele = document.getElementById("fortune-copy-content");
      if (!ele) {
        ele = document.createElement("div");
        ele.setAttribute("contentEditable", "true");
        ele.id = "fortune-copy-content";
        ele.style.position = "fixed";
        ele.style.height = "0";
        ele.style.width = "0";
        ele.style.left = "-10000px";
        document.querySelector(".fortune-container")?.append(ele);
      }
      const previouslyFocusedElement = document.activeElement as HTMLElement;
      ele.style.display = "block";
      ele.innerHTML = str;

      // Fallback setup
      const plainText = ele.innerText || ele.textContent || ""; // In order to match the clipboard which only stores the visible text without formatting
      sessionStorage.setItem("localClipboard", plainText); // Also store in sessionStorage for fallback access

      const fallbackCopy = () => {
        ele?.focus({ preventScroll: true });
        document.execCommand("selectAll");
        document.execCommand("copy");
        setTimeout(() => {
          ele?.blur();
          previouslyFocusedElement?.focus?.();
        }, 10);
      };

      if (
        typeof navigator !== "undefined" &&
        navigator.clipboard &&
        typeof navigator.clipboard.write === "function" &&
        typeof ClipboardItem !== "undefined"
      ) {
        navigator.clipboard
          .write([
            new ClipboardItem({
              "text/html": new Blob([str], { type: "text/html" }),
              "text/plain": new Blob([plainText], { type: "text/plain" }),
            }),
          ])
          .catch(() => {
            fallbackCopy();
          });
        return;
      }

      fallbackCopy();
    } catch (e) {
      console.error(e);
    }
  }
}
