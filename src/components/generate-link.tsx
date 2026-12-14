"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

// Use the reader app's authenticated generator. It owns the model credentials,
// image upload, request logs and publication to the shared gallery.
export function GenerateLink() {
  const router = useRouter();
  const opened = useRef(false);

  useEffect(() => {
    function onReturn() {
      if (!opened.current || document.hidden) return;
      opened.current = false;
      router.refresh();
    }
    window.addEventListener("focus", onReturn);
    document.addEventListener("visibilitychange", onReturn);
    return () => {
      window.removeEventListener("focus", onReturn);
      document.removeEventListener("visibilitychange", onReturn);
    };
  }, [router]);

  return (
    <a
      className="button button-primary generate-link"
      href="https://design-for-genai-q68akeub0-yz5133-6674.vercel.app/generate"
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => { opened.current = true; }}
      title="Opens Cover Match in a new tab. Generated covers are published in the gallery."
    >
      Generate cover <span aria-hidden="true">↗</span>
    </a>
  );
}
