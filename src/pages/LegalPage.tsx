import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { translateLegalText } from '@/i18n/legal';

function inlineMarkdown(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).filter(Boolean).map((part, index) => {
    const bold = part.match(/^\*\*([^*]+)\*\*$/);
    if (bold) return <strong key={index} className="font-semibold text-foreground">{bold[1]}</strong>;

    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      return (
        <a key={index} href={link[2]} target="_blank" rel="noreferrer" className="font-medium text-primary underline underline-offset-4">
          {link[1]}
        </a>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

function LegalMarkdown({ text }: { text: string }) {
  const lines = text.split('\n');
  const blocks: ReactNode[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = (lines[index] ?? "").trim();
    if (!line) {
      index += 1;
      continue;
    }
    if (line === '---') {
      blocks.push(<hr key={index} className="border-border" />);
      index += 1;
      continue;
    }

    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      const level = (heading[1] ?? "").length;
      const content = inlineMarkdown(heading[2] ?? "");
      if (level === 1) blocks.push(<h1 key={index} className="pt-2 text-3xl font-bold tracking-tight">{content}</h1>);
      else if (level === 2) blocks.push(<h2 key={index} className="pt-4 text-xl font-semibold tracking-tight">{content}</h2>);
      else blocks.push(<h3 key={index} className="pt-2 text-lg font-semibold tracking-tight">{content}</h3>);
      index += 1;
      continue;
    }

    if (line.startsWith('- ')) {
      const items: string[] = [];
      while (index < lines.length && (lines[index] ?? "").trim().startsWith('- ')) {
        items.push((lines[index] ?? "").trim().slice(2));
        index += 1;
      }
      blocks.push(
        <ul key={`list-${index}`} className="list-disc space-y-2 ps-5 text-sm leading-relaxed text-muted-foreground">
          {items.map((item, itemIndex) => <li key={itemIndex}>{inlineMarkdown(item)}</li>)}
        </ul>,
      );
      continue;
    }

    blocks.push(<p key={index} className="text-sm leading-7 text-muted-foreground">{inlineMarkdown(line)}</p>);
    index += 1;
  }

  return <article className="space-y-4">{blocks}</article>;
}

export default function LegalPage({ kind }: { kind: 'terms' | 'privacy' }) {
  const { t, i18n } = useTranslation();
  const [text, setText] = useState('');

  useEffect(() => {
    void supabase.from('platform_settings').select('terms_text,privacy_text').maybeSingle().then(({ data }) => {
      setText(kind === 'terms' ? data?.terms_text ?? '' : data?.privacy_text ?? '');
    });
  }, [kind]);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:py-10">
      {text ? <LegalMarkdown text={translateLegalText(text, i18n.language)} /> : <h1 className="text-2xl font-bold tracking-tight">{t(kind)}</h1>}
    </div>
  );
}
