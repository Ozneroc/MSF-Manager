import { t, translated } from '../../../core/i18n/i18n';
import { RosterEntry } from '../../../core/models';
import { Substitute, TeamFit, Verdict } from '../../../core/state/war-plan';
import { linkText } from '../squad-labels';

export const VERDICT_LABELS: Record<Verdict, string> = translated({
  ready: 'Pronto',
  develop: 'Da sviluppare',
  substitute: 'Con sostituto',
  far: 'Lontano',
});

/** One line on how the player stands with a team. */
export function verdictText(fit: TeamFit): string {
  const owned = fit.slots.filter((s) => s.state === 'ready' || s.state === 'weak').length;
  switch (fit.verdict) {
    case 'ready':
      return t('Hai tutta la squadra pronta a combattere.');
    case 'develop':
      return t('Li hai tutti, alcuni vanno ancora sviluppati.');
    case 'substitute':
      return t('Ne hai {a} su {b} — lo componi ora con un sostituto.', {
        a: owned,
        b: fit.slots.length,
      });
    case 'far':
      return fit.slots.length
        ? t('Ne hai {a} su {b} — troppo pochi per giocarlo ora.', { a: owned, b: fit.slots.length })
        : t('I suoi personaggi non sono nei dati di gioco.');
  }
}

/** Why a substitute fits: role, kit or trait link, plug-and-play, readiness. */
export function substituteReasons(sub: Substitute, nameOf: (id: string) => string): string {
  const parts: string[] = [];
  if (sub.role) parts.push(t('stesso ruolo ({role})', { role: sub.role }));
  if (sub.link) parts.push(linkText(sub.link, nameOf));
  if (sub.key) parts.push(t('plug-and-play in Guerra'));
  if (sub.needs.length) parts.push(t('da sviluppare: {what}', { what: sub.needs[0].text }));
  return parts.join('; ') || t('il più forte dei liberi');
}

export function names(entries: RosterEntry[]): string {
  return entries.map((e) => e.name).join(', ');
}
