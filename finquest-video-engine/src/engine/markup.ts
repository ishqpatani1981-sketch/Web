import type {Accent} from './types';

export type MarkWord = {t: string; style?: Accent; brk: boolean};

/** Parse "*gold*", "+green+", "~red~" (may span words) and " / " line breaks. */
export const parseMarkup = (text: string): MarkWord[] => {
  const out: MarkWord[] = [];
  let style: Accent | undefined;
  let brk = false;
  for (let tok of text.split(/\s+/).filter(Boolean)) {
    if (tok === '/') {
      brk = true;
      continue;
    }
    let cur = style;
    const open = tok.match(/^([*+~])(.+)$/);
    if (open && !style) {
      cur = open[1] === '*' ? 'gold' : open[1] === '+' ? 'green' : 'red';
      style = cur;
      tok = open[2];
    }
    const close = tok.match(/^(.*?)([*+~])([.,!?:;…—]*)$/);
    if (close && style) {
      tok = close[1] + close[3];
      style = undefined;
    }
    out.push({t: tok, style: cur, brk});
    brk = false;
  }
  return out;
};
