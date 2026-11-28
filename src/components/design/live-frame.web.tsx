export type LiveFrameProps = { url: string; reloadKey: number };

/** Web version: the student's live site, exactly as anyone opening the link sees it. */
export function LiveFrame({ url, reloadKey }: LiveFrameProps) {
  return (
    <iframe
      key={reloadKey}
      title="Your live site"
      src={url}
      sandbox="allow-scripts allow-same-origin allow-forms"
      referrerPolicy="no-referrer"
      style={{ width: '100%', height: '100%', border: 0, background: '#ffffff' }}
    />
  );
}
