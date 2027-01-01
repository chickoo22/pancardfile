"use client";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { useLang } from "@/components/LangProvider";

export default function ShareResultActions({
  fileUrl,
  fileName = "document",
  mimeType = "application/octet-stream",
  title = "PhotoReady India File",
}) {
  const { pick } = useLang();
  const pathname = usePathname();
  const [sharing, setSharing] = useState(false);
  const [note, setNote] = useState("");

  if (!fileUrl) return null;

  const handleNativeShare = async () => {
    setNote("");
    setSharing(true);
    try {
      const res = await fetch(fileUrl);
      const blob = await res.blob();
      const file = new File([blob], fileName, { type: blob.type || mimeType });

      if (typeof navigator !== "undefined" && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title,
          text: `${title} (${fileName})`,
          files: [file],
        });
        return;
      }
      setNote(
        pick(
          "Direct file attachment is supported on mobile browsers. On desktop, download the file first and attach it in WhatsApp or Email.",
          "सीधे फ़ाइल शेयर करना मोबाइल ब्राउज़र पर काम करता है। डेस्कटॉप पर पहले फ़ाइल डाउनलोड करके WhatsApp या Email में अटैच करें।",
          "थेट फाइल शेअर करणे मोबाईल ब्राउझरवर काम करते. डेस्कटॉपवर आधी फाइल डाउनलोड करून WhatsApp किंवा Email मध्ये जोडा."
        )
      );
    } catch (err) {
      if (err?.name !== "AbortError") {
        setNote(
          pick(
            "Could not open share sheet. Please download the file and attach it manually.",
            "शेयर मेनू नहीं खुल सका। कृपया फ़ाइल डाउनलोड करके भेजें।",
            "शेअर मेनू उघडता आला नाही. कृपया फाइल डाउनलोड करून पाठवा."
          )
        );
      }
    } finally {
      setSharing(false);
    }
  };

  const toolUrl = `https://photoreadyindia.com${pathname || ""}`;
  const shareMessage = `${title} — created free on ${toolUrl}`;
  const waHref = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;
  const mailHref = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(
    `${shareMessage}\n\n(Attach your downloaded file: ${fileName})`
  )}`;

  return (
    <div className="pt-2 space-y-2">
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <button
          type="button"
          onClick={handleNativeShare}
          disabled={sharing}
          className="px-3 py-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 font-semibold text-gray-800 transition-colors"
        >
          {sharing
            ? pick("Preparing…", "तैयार हो रहा है…", "तयार होत आहे…")
            : pick("📤 Share File (App / Mobile)", "📤 फ़ाइल शेयर करें", "📤 फाइल शेअर करा")}
        </button>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-2 rounded-lg border border-green-300 bg-green-50 hover:bg-green-100 font-semibold text-green-800 transition-colors"
        >
          💬 WhatsApp
        </a>
        <a
          href={mailHref}
          className="px-3 py-2 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 font-semibold text-blue-800 transition-colors"
        >
          ✉️ Email
        </a>
      </div>
      {note && <p className="text-[11px] text-gray-500 text-center">{note}</p>}
    </div>
  );
}
