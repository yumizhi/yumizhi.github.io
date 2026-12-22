/** Keep compound research terms intact and isolate English hyphenation from CJK spacing rules. */
export function PaperTitle({ children }: { children: string }) {
  return (
    <span lang="en" className="en-term">
      {children.split(/(TIDE:\s+\S+|Trajectory-Aware|Text-to-Image|Meta-Learning)/).map((part, index) =>
        /^(TIDE:\s+\S+|Trajectory-Aware|Text-to-Image|Meta-Learning)$/.test(part)
          ? <span key={index} style={{ whiteSpace: 'nowrap' }}>{part}</span>
          : part
      )}
    </span>
  );
}
