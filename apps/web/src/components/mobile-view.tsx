import { useEffect, useRef, useState } from "react";
import QRCode from "react-qr-code";
import type { Snack } from "snack-sdk";

type FileUpdate = Record<string, { type: "CODE"; contents: string } | null>;

const toSnackFiles = (files: Record<string, string>): FileUpdate =>
  Object.fromEntries(
    Object.entries(files).map(([path, contents]) => [path, { type: "CODE" as const, contents }])
  );

export default function PhonePreview({ files }: { files: Record<string, string> }) {
  const snackRef = useRef<Snack | null>(null);
  const windowRef = useRef<Window | null>(null);
  const filesRef = useRef(files);
  const prevKeysRef = useRef<string[]>([]);
  const [webUrl, setWebUrl] = useState<string | undefined>();
  const [expoUrl, setExpoUrl] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();

  filesRef.current = files;

  // create the Snack once, after the iframe has mounted
  useEffect(() => {
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;

    (async () => {
      try {
        const sdk = await import("snack-sdk");
        if (cancelled) return;

        const snack = new sdk.Snack({
          online: true,
          files: toSnackFiles(filesRef.current) as any,
          webPreviewRef: windowRef,
        });
        snackRef.current = snack;
        prevKeysRef.current = Object.keys(filesRef.current);

        const sync = () => {
          const s = snack.getState();
          setWebUrl(s.webPreviewURL);
          setExpoUrl(s.url);
        };
        unsubscribe = snack.addStateListener(sync);
        sync();
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    })();

    return () => {
      cancelled = true;
      unsubscribe?.();
      snackRef.current?.setOnline(false);
      snackRef.current = null;
    };
  }, []);

  // push new files, and delete files that no longer exist
  useEffect(() => {
    const snack = snackRef.current;
    if (!snack) return;

    const update = toSnackFiles(files);
    for (const key of prevKeysRef.current) {
      if (!(key in files)) update[key] = null;
    }
    prevKeysRef.current = Object.keys(files);
    snack.updateFiles(update as any);
  }, [files]);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-start gap-8">
        <div className="relative h-[620px] w-[300px] overflow-hidden rounded-[2.5rem] border-[10px] border-neutral-800 bg-black">
          <div className="absolute left-1/2 top-2 z-20 h-5 w-24 -translate-x-1/2 rounded-full bg-neutral-800" />

          {/* always mounted, so the SDK can get its contentWindow */}
          <iframe
            src={webUrl}
            ref={(el) => {
              windowRef.current = el?.contentWindow ?? null;
            }}
            allow="geolocation; camera; microphone"
            className="h-full w-full border-0"
          />

          {!webUrl && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-black text-sm text-neutral-500">
              Loading preview...
            </div>
          )}
        </div>

        {expoUrl && (
          <div className="rounded-lg bg-white p-3">
            <QRCode value={expoUrl} size={140} />
            <p className="mt-2 text-xs text-black">Scan with Expo Go</p>
          </div>
        )}
      </div>

      {error && <p className="max-w-md text-sm text-red-400">{error}</p>}
    </div>
  );
}