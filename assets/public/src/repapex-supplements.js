/*
 * RepApex v2.7 · Průvodce doplňky stravy – statická vzdělávací data (načítá se až při otevření záložky).
 * Žádné značky, odkazy na nákup ani zdravotní tvrzení (nařízení EP a Rady (ES) č. 1924/2006).
 * Formulace „studie ukazují“, u každého doplňku upozornění, kdy se poradit s lékařem.
 */
export const DISCLAIMER =
  'Informace jsou vzdělávací a nenahrazují radu lékaře ani nutričního terapeuta. Doplňky nejsou nutné – základ je jídlo, spánek a trénink. Při nemoci, užívání léků, v těhotenství, při kojení a u osob mladších 18 let se poraď s lékařem.';

export const TIERS = [
  {
    key: 'strong',
    label: 'Silné důkazy',
    items: [
      {
        name: 'Kreatin monohydrát',
        dose: '3–5 g denně, kdykoli během dne. Nasycovací fáze není nutná.',
        what: 'Nejlépe prozkoumaný doplněk pro silový trénink. Studie ukazují vyšší výkon v opakovaných krátkých úsilích a větší přírůstky síly a svalů v kombinaci s tréninkem.',
        note: 'Na začátku obvykle +1–2 kg vody ve svalech, to je v pořádku. Při onemocnění ledvin jen po poradě s lékařem.',
        minor: true
      },
      {
        name: 'Kofein',
        dose: '3–6 mg na kg tělesné hmotnosti 30–60 min před tréninkem. Celkem nejvýš ~400 mg denně.',
        what: 'Studie ukazují vyšší výkon a nižší vnímanou námahu v silovém i vytrvalostním tréninku.',
        note: 'Nejpozději ~8 h před spaním, jinak zhoršuje spánek. Opatrně při vysokém tlaku, srdečních potížích a úzkostech. V těhotenství a při kojení po poradě s lékařem.',
        minor: true
      },
      {
        name: 'Proteinový prášek',
        dose: 'Podle potřeby, aby sis dobral denní cíl bílkovin. Typicky 25–40 g na porci.',
        what: 'Není to „doplněk navíc“, ale pohodlné jídlo. Počítá se do denních bílkovin stejně jako tvaroh nebo maso.',
        note: 'Když bílkoviny dobereš jídlem, není potřeba.'
      },
      {
        name: 'Vitamin D',
        dose: 'Jen při prokázaném nedostatku, dávku urči s lékařem podle krevního testu.',
        what: 'V Česku je v zimě nedostatek častý. Doplňování dává smysl hlavně tehdy, když ho skutečně chybí.',
        note: 'Vysoké dávky bez kontroly mohou škodit.'
      }
    ]
  },
  {
    key: 'moderate',
    label: 'Střední důkazy',
    items: [
      {
        name: 'Beta-alanin',
        dose: '3,2–6,4 g denně rozděleně, účinek se projeví po 2–4 týdnech.',
        what: 'Studie ukazují mírný přínos u úsilí trvajících zhruba 1–4 minuty (vysoké série, intervaly). U klasických sérií 6–10 opakování je přínos malý.',
        note: 'Brnění kůže po dávce je neškodné, zmírní ho menší dávky.'
      },
      {
        name: 'Citrulin malát',
        dose: '6–8 g asi hodinu před tréninkem.',
        what: 'Některé studie ukazují o něco víc opakování a menší únavu, výsledky jsou ale nejednotné.',
        note: 'Opatrně při užívání léků na tlak nebo erekci (nitráty, PDE5 inhibitory).'
      },
      {
        name: 'Dusičnany (červená řepa)',
        dose: 'Zhruba 6–8 mmol dusičnanů 2–3 h před výkonem (např. koncentrovaná řepná šťáva).',
        what: 'Přínos je doložený hlavně u vytrvalosti, u silového tréninku je menší.',
        note: 'Moč a stolice se můžou zbarvit do červena, to je neškodné.'
      }
    ]
  },
  {
    key: 'weak',
    label: 'Slabé nebo žádné důkazy',
    items: [
      { name: 'BCAA a EAA', what: 'Při dostatku bílkovin z jídla nepřinášejí nic navíc.' },
      { name: 'Testosteron boostery', what: 'U zdravých mužů studie nárůst testosteronu ani svalů neprokázaly.' },
      { name: 'Spalovače tuků', what: 'Účinek je zanedbatelný, často obsahují vysoké dávky stimulantů.' },
      { name: 'Glutamin', what: 'Pro růst svalů ani regeneraci u zdravých lidí nebyl prokázán přínos.' }
    ]
  }
];
