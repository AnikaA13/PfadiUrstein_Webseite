import { Injectable, inject, computed } from '@angular/core';
import { WordpressApiService } from '../../shared/data/wordpress-api.service';

export interface StufeActivity {
  name: string;
  description: string;
}

export interface StufeData {
  id: string;
  name: string;
  ageRange: string;
  description: string;
  color: string;
  imageUrls: string[];
  /** Logo of the Stufe from WordPress. Always shown whole, never cropped */
  logoUrl?: string;
  activities: StufeActivity[];
  leiterStufe: string;
  /** Whether activities of this Stufe are published on the website (in WordPress: has_event of its groups) */
  hasEvents: boolean;
}

/**
 * Static mapping: Angular stufe id → WP group IDs for color/description lookup.
 * Each Stufe has one group today, so pages show the Stufe name and not the group name.
 */
export const STUFE_GROUP_IDS: Record<string, number[]> = {
  biber: [2],
  woelfe: [3, 4],
  pfader: [5],
  pio: [6],
};

const STUFEN_STATIC: StufeData[] = [
  {
    id: 'biber',
    name: 'Biberstufe',
    ageRange: 'Kindergarten',
    leiterStufe: 'Biberstufe',
    hasEvents: true,
    color: 'var(--stufe-biber)',
    description:
      'In der Biberstufe steigen die Kinder ins Pfadileben ein. Etwa alle drei bis vier Wochen treffen wir uns an einem Samstagnachmittag beim Pfadiheim, meistens draussen im Wald. Eine Aktivität dauert höchstens etwa zweieinhalb Stunden, und immer ist mindestens eine Leitungsperson über 20 dabei.',
    imageUrls: [
      'assets/Pictures/biber-1.jpg',
      'assets/Pictures/biber-2.jpg',
      'assets/Pictures/biber-3.jpg',
    ],
    activities: [
      {
        name: 'Im Wald unterwegs',
        description:
          'Spielen, entdecken und staunen: Die meisten Biber-Nachmittage finden draussen im Wald statt.',
      },
      {
        name: 'Basteln',
        description:
          'Bei schlechtem Wetter wird im Pfadiheim gebastelt und gespielt.',
      },
      {
        name: 'Familienaktivitäten',
        description:
          'Ab und zu sind Eltern und Geschwister eingeladen, einen Nachmittag mitzuerleben.',
      },
      {
        name: 'Biberweekend',
        description:
          'Ein Highlight ist das Biberweekend und der Besuch bei den Grossen im Pfingstlager.',
      },
    ],
  },
  {
    id: 'woelfe',
    name: 'Wolfsstufe',
    ageRange: '1. Klasse bis 10 Jahre',
    leiterStufe: 'Wolfsstufe',
    hasEvents: true,
    color: 'var(--stufe-woelfe)',
    description:
      'Bei den Wölfen erleben die Kinder jeden Samstag ein Abenteuer. Jede Aktivität erzählt eine Geschichte: Mal helfen die Wölfe Mogli im Dschungel, mal befreien sie den Yeti. Dabei entdecken sie die Natur, spielen viel draussen und werden Schritt für Schritt selbstständiger.',
    imageUrls: [
      'assets/Pictures/woelfe-1.jpg',
      'assets/Pictures/woelfe-2.jpg',
      'assets/Pictures/woelfe-3.jpg',
    ],
    activities: [
      {
        name: 'Geschichten und Abenteuer',
        description:
          'Jeder Samstag hat ein Thema, in das die Wölfe eintauchen und das sie gemeinsam lösen.',
      },
      {
        name: 'Spiele draussen',
        description:
          'Geländespiele, Postenläufe und Rätsel im Wald und auf der Wiese.',
      },
      {
        name: 'Wolfsweekend',
        description:
          'Anfang Jahr verbringen die Wölfe ein Wochenende zusammen in einem Lagerhaus.',
      },
      {
        name: 'Lager',
        description:
          'Pfingstlager im Zelt und abwechselnd Sommer- oder Herbstlager zusammen mit der Pfadistufe.',
      },
    ],
  },
  {
    id: 'pfader',
    name: 'Pfadistufe',
    ageRange: '10–14 Jahre',
    leiterStufe: 'Pfadistufe',
    hasEvents: true,
    color: 'var(--stufe-pfader)',
    description:
      'In der Pfadistufe sind die Jugendlichen oft draussen unterwegs. Sie lernen Pfaditechnik, machen Spiel und Sport und erleben auch besinnliche Momente. Höhepunkt des Jahres ist das Sommer- oder Herbstlager, in dem sie ihre Lagerbauten selbst aufstellen.',
    imageUrls: [
      'assets/Pictures/pfadi-1.jpg',
      'assets/Pictures/pfadi-2.jpg',
      'assets/Pictures/pfadi-3.jpg',
    ],
    activities: [
      {
        name: 'Pfaditechnik',
        description:
          'Knoten, Karte und Kompass, Feuer machen und Kochen über dem Feuer.',
      },
      {
        name: 'Spiel und Sport',
        description:
          'Grosse Geländespiele und sportliche Herausforderungen im Team.',
      },
      {
        name: 'Lagerbauten',
        description:
          'Im Lager bauen die Pfadis Küche, Tische und Türme aus Holz und Seil selbst.',
      },
      {
        name: 'Nachtübungen',
        description: 'Unterwegs im Dunkeln, als Gruppe und mit Taschenlampe.',
      },
    ],
  },
  {
    id: 'pio',
    name: 'Piostufe',
    ageRange: '14–16 Jahre',
    leiterStufe: 'Piostufe',
    hasEvents: false,
    color: 'var(--stufe-pio)',
    description:
      'In der Piostufe planen die Jugendlichen eigene Projekte und Unternehmungen und bereiten sich darauf vor, später selbst Verantwortung im Leiterteam zu übernehmen.',
    imageUrls: [
      'assets/Pictures/pio-1.jpg',
      'assets/Pictures/pio-2.jpg',
      'assets/Pictures/pio-3.jpg',
    ],
    activities: [
      {
        name: 'Eigene Projekte',
        description: 'Die Pios planen und organisieren eigene Unternehmungen.',
      },
      {
        name: 'Lager',
        description:
          'Mitarbeiten und eigene Programmteile in den Lagern der Abteilung.',
      },
      {
        name: 'Auf dem Weg ins Leiterteam',
        description:
          'Erste Leitungsaufgaben und Vorbereitung auf die J+S-Kurse.',
      },
    ],
  },
];

@Injectable({ providedIn: 'root' })
export class StufenService {
  private readonly wp = inject(WordpressApiService);

  /** Stufen enriched with color and logo from WP groups (falls back to static data) */
  readonly stufen = computed((): StufeData[] => {
    const wpGroups = this.wp.groups();
    if (wpGroups.length === 0) return STUFEN_STATIC;

    return STUFEN_STATIC.map((stufe) => {
      const groupIds = STUFE_GROUP_IDS[stufe.id] ?? [];
      const groups = wpGroups.filter((g) => groupIds.includes(g.id));
      return {
        ...stufe,
        color: groups.find((g) => g.color)?.color || stufe.color,
        logoUrl: groups.find((g) => g.image_url)?.image_url ?? undefined,
        hasEvents: groups.length ? groups.some((g) => g.has_event) : stufe.hasEvents,
      };
    });
  });

  /** Stufe names for WordPress groups, without repeats. A group without a Stufe keeps its own title */
  namesForGroups(groups: { id: number; title: string }[]): string[] {
    const names = groups.map(
      (group) =>
        STUFEN_STATIC.find((stufe) =>
          STUFE_GROUP_IDS[stufe.id]?.includes(group.id),
        )?.name ?? group.title,
    );
    return [...new Set(names)];
  }

  getAll(): StufeData[] {
    return this.stufen();
  }

  getById(id: string): StufeData | undefined {
    return this.stufen().find((s) => s.id === id);
  }
}
