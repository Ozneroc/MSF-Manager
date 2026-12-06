import { TeamTab } from '../models';

/**
 * "Plug-and-play" characters that community guides add to many lineups, so one investment
 * pays off in several modes. Updated 9 October 2026 (Crucible Season 25 / Ultimate 32
 * setups, War season of September; see `source`); Sabretooth (Breaker) added 2 November 2026;
 * Crucible stage 6 corrected 4 November 2026; edit freely.
 */
export interface KeyCharacter {
  /** In-game name; "A|B" accepts alternative spellings. */
  name: string;
  modes: TeamTab[];
  /** Why it matters, shown in the UI. */
  why: string;
  source: string;
}

const CHURCH = 'https://www.marvel.church';

export const KEY_CHARACTERS: KeyCharacter[] = [
  {
    name: 'Professor Xavier',
    modes: ['arena', 'crucible', 'war'],
    why: "Blocca i buff chiave dell'avversario; aggiunto a Symbiote Six e Fantastic Four (MCU).",
    source: `${CHURCH}/arena-meta/`,
  },
  {
    name: 'Blue Marvel',
    modes: ['crucible', 'war'],
    why: 'Gli attacchi ignorano Defense Up e riducono la Max Health — nucleo di molte difese in Crucible.',
    source: `${CHURCH}/cosmic-crucible-the-best-defensive-setup/`,
  },
  {
    name: 'Silver Surfer (Breaker)',
    modes: ['war', 'crucible'],
    why: 'Si adatta a quasi ogni attacco in Guerra; aggira Defense Up e Safeguard.',
    source: `${CHURCH}/omen/`,
  },
  {
    name: 'Sabretooth (Breaker)',
    modes: ['war'],
    why: "Controller, ufficialmente «plug-and-play» per l'attacco in Guerra: Corruption sul Defense Up di tutto il team nemico (nonostante Safeguard) e rimozione di Barrier; counter a Odin, Mephisto e Retcon. Non abbinarlo a Mephisto (perde Exhausted). Sblocco dall'11/11.",
    source: 'https://marvelstrikeforce.com/en/updates/blog-update-10-27-26',
  },
  {
    name: 'Magik (Breaker)',
    modes: ['crucible', 'war', 'arena'],
    why: "Offensiva per ogni team (settembre 2026): Plates e Barrier all'inizio, protegge dalla riduzione di Max Health di Blue Marvel.",
    source: 'https://marvelstrikeforce.com/en/updates/blog-update-9-25-26',
  },
  {
    name: 'Annihilus',
    modes: ['arena', 'crucible'],
    why: 'Quinto membro di Symbiote Six in arena e sostituto in Exalted X-Men in Crucible.',
    source: `${CHURCH}/arena-meta/`,
  },
  {
    name: 'Quasar',
    modes: ['arena', 'crucible'],
    why: 'Defense Up e Immunity rapidi per il team; frequente nelle difese di arena e Crucible.',
    source: `${CHURCH}/cosmic-crucible-ultimate-32/`,
  },
  {
    name: 'Knull',
    modes: ['arena', 'crucible'],
    why: 'Leader di Symbiote Six e sostituto di Annihilus; forte in difesa.',
    source: `${CHURCH}/symbiote-six/`,
  },
  {
    name: 'Mephisto',
    modes: ['arena', 'war', 'crucible'],
    why: 'I team con Mephisto sono una delle poche eccezioni che A-Force non riesce a gestire.',
    source: `${CHURCH}/absolute-a-force/`,
  },
  {
    name: 'Odin',
    modes: ['arena', 'war', 'crucible'],
    why: 'Difesa in Guerra e in arena; in Crucible con Accursed.',
    source: `${CHURCH}/cosmic-crucible-ultimate-32/`,
  },
  {
    name: 'The Destroyer|Destroyer',
    modes: ['war', 'crucible', 'raids'],
    why: 'Gratuito da Battleworld «Fallen Asgard» (dal 29/09/2026); forza nella meta non ancora confermata.',
    source: 'https://marvelstrikeforce.com/en/updates/blog-update-9-24-26',
  },
  {
    name: 'Toxin',
    modes: ['arena', 'crucible'],
    why: 'Membro di Symbiote Six e quinto in Phoenix Force — due difese S in Crucible.',
    source: `${CHURCH}/cosmic-crucible-ultimate-32/`,
  },
  {
    name: 'Captain Britain',
    modes: ['crucible'],
    why: 'Difese Crucible S25: con Immortal Weapon per la fase 1, con Fantastic Four (MCU) + Nightcrawler per la fase 6.',
    source: `${CHURCH}/cosmic-crucible-the-best-defensive-setup/`,
  },
  {
    name: 'Sentry',
    modes: ['crucible'],
    why: 'Miglior difesa della fase 6 di Crucible S25: Fantastic Four (MCU) + Sentry + Blue Marvel.',
    source: `${CHURCH}/cosmic-crucible-the-best-defensive-setup/`,
  },
];
