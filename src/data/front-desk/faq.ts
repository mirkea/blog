import type { IndustryKey } from "./types";

export interface DemoFaqItem {
  q: string;
  a: string;
}

const NICHE_TOOL_SYNC: Record<IndustryKey, DemoFaqItem> = {
  clinici: {
    q: "Cum se leaga concret de iStoma si cum evitam suprapunerile intre medici si scaune?",
    a: "Verificam din start versiunea de iStoma si accesul pe care il aveti. Unde exista API activ, asistentul citeste si scrie direct in agenda; unde softul nu permite scriere directa, propune intervalul si trimite receptiei cererea gata completata pentru confirmare dintr-un click (sau sincronizeaza printr-un calendar comun). Programarea automata se activeaza doar pentru procedurile si medicii pe care ii aprobati, cu durata exacta si reverificare a locului liber inainte de confirmare.",
  },
  saloane: {
    q: "Cum se leaga de Mero, Fresha sau Google Calendar fara dublari pe aparate sau specialisti?",
    a: "Asistentul verifica locurile libere in timp real inainte sa propuna o ora, tinand cont de durata sedintei, specialist si camera sau aparat. Cu Google Calendar si Google Sheets sincronizarea este directa in ambele sensuri; pentru Mero sau Fresha verificam din prima ce permite planul tau (sincronizare prin calendar comun sau integrare directa), iar daca ceva nu se poate lega curat fara dublari, iti spun deschis inainte sa incepem.",
  },
  auto: {
    q: "Trebuie sa renunt la Google Calendar sau la tabelul meu, si stie sa imparta lucrarile pe posturi?",
    a: "Nu renunti la uneltele pe care le folosesti acum. Asistentul se conecteaza direct la Google Calendar, Google Sheets, Notion sau Trello si respecta regulile fiecarui post din hala (ce servicii intra pe fiecare post, cate ore sau zile ocupa si cand e liber), fara sa te oblige sa inveti un CRM nou.",
  },
};

const NICHE_EDGE_CASES: Record<IndustryKey, DemoFaqItem> = {
  clinici: {
    q: "Ce face daca un pacient trimite o radiografie, un mesaj vocal, pune o intrebare medicala sau e nemultumit?",
    a: "Este blocat din reguli sa dea sfaturi medicale, sa interpreteze radiografii sau poze si sa estimeze tratamente complexe. Pe WhatsApp intelege inclusiv mesajele vocale (le transcrie automat), iar cand apare o urgenta, o intrebare clinica, o radiografie sau un pacient nemultumit, raspunde politicos ca preia echipa si trimite imediat alerta receptiei cu rezumatul mesajului.",
  },
  saloane: {
    q: "Ce face daca o clienta intreaba de contraindicatii la laser, abonamente sau trimite mesaje vocale?",
    a: "Raspunde strict din lista ta de servicii si din regulile de pregatire si contraindicatii aprobate de tine, fara sa inventeze sfaturi medicale. Pe WhatsApp intelege si mesajele vocale (le transcrie automat), iar cand apare o situatie sensibila (sarcina, tratamente cu antibiotice, iritatii sau intrebari neclare) sau o clienta nemultumita, preda discutia catre tine cu alerta imediata. Pentru abonamente, citeste sedintele ramase din tabelul sau agenda ta.",
  },
  auto: {
    q: "Cum nu da preturi gresite la detailing sau ceramica si ce face cu poze sau mesaje vocale?",
    a: "La lucrarile care depind de starea masinii nu promite pret fix: spune clar \"de la X RON\", cere modelul masinii si 2-3 poze si precizeaza ca pretul final se confirma dupa verificare. Tu alegi ce servicii se programeaza direct si pentru ce lucrari complexe (polish multi-step, ceramica, PPF) aduna detaliile si pozele si te anunta sa aprobi inainte sa blocheze postul. Pe WhatsApp intelege inclusiv mesajele vocale trimise din mers; la poze cu zgarieturi, negocieri sau cazuri neobisnuite, iti trimite tie alerta.",
  },
};

const NICHE_DATA_EXIT: Record<IndustryKey, DemoFaqItem> = {
  clinici: {
    q: "Cum rezolvam GDPR si confidentialitatea datelor medicale, si ce se intampla daca vrem sa oprim?",
    a: "Semnam contract si acord de prelucrare a datelor (DPA) cu MIRKEA INTERACTIVE S.R.L. Contul Meta, numarul de WhatsApp si agenda raman pe numele clinicii, pe servere din UE, iar AI-ul ruleaza prin API business care nu foloseste conversatiile pentru antrenare. In plus, asistentul este configurat sa nu ceara CNP-uri, diagnostice sau fise medicale pe WhatsApp. Daca vreti sa opriti, se deconecteaza curat fara taxe de iesire, iar numarul si baza de pacienti raman 100% ale clinicii.",
  },
  saloane: {
    q: "Unde raman datele clientelor si ce se intampla daca vreau sa opresc?",
    a: "Totul ramane pe numele firmei tale din prima zi: contul Meta, numarul de WhatsApp, Google Calendar si tabelul sau agenda cu cliente, fara date blocate la un furnizor. Daca decizi sa opresti colaborarea, deconectam asistentul in aceeasi zi, fara taxe de iesire, iar tu ramai cu numarul, istoricul si toata lista de cliente.",
  },
  auto: {
    q: "Unde raman datele clientilor si ce se intampla daca vreau sa opresc?",
    a: "Totul ramane pe numele firmei tale din prima zi: contul Meta, numarul de WhatsApp, Google Calendar si tabelul sau agenda cu clienti, fara date blocate la un furnizor. Daca decizi sa opresti colaborarea, deconectam asistentul in aceeasi zi, fara taxe de iesire, iar tu ramai cu numarul, istoricul si toata lista de clienti.",
  },
};

export function getDemoFaq(niche: IndustryKey): DemoFaqItem[] {
  return [
    {
      q: "Ce imi trebuie ca sa pornim? Am nevoie de cont Meta Business sau de alt numar?",
      a: "Poti ramane cu numarul tau actual de WhatsApp Business (inclusiv cu aplicatia pe telefon si PC, prin conectarea oficiala Meta Coexistence, fara sa pierzi istoricul) sau putem folosi un numar separat, cum preferi. Pentru conectarea oficiala ai nevoie de un cont Meta Business verificat pe firma; daca nu il ai pus la punct, il configuram impreuna pas cu pas. Inainte sa atingem numarul tau real, testam totul pe un numar de test.",
    },
    {
      q: "Pot sa vad conversatiile si sa raspund eu manual oricand?",
      a: "Da, vezi toate discutiile in timp real, iar tonul il stabilim impreuna dupa cum vorbesti tu cu clientii. In secunda in care raspunzi tu sau echipa manual intr-o conversatie, asistentul se opreste automat pe acel chat ca sa nu vorbeasca peste voi.",
    },
    NICHE_TOOL_SYNC[niche],
    NICHE_EDGE_CASES[niche],
    {
      q: "Cat dureaza pana e gata si cat din timpul meu cere?",
      a: "De la tine am nevoie de 20-30 de minute la inceput: lista de servicii si preturi, programul si regulile de baza (merge chiar si trimis pe WhatsApp). In cateva zile ai demo-ul gata pe un numar de test ca sa il incerci de pe telefon, iar pornirea pe numarul firmei dureaza de regula 1-2 saptamani, fara sa intrerupem activitatea echipei.",
    },
    {
      q: "Cat costa concret? Exista taxe ascunse la Meta sau contract pe 12 luni?",
      a: "Ai un cost unic de configurare si un abonament lunar fix, fara comision pe programare sau per client si fara contract pe 12 luni (poti opri de la o luna la alta). Pretul exact depinde de uneltele pe care le legam si il primesti in scris inainte sa incepem. La Meta, raspunsurile la clientii care iti scriu sunt gratuite; separat platesti direct din contul firmei tale doar mesajele automate trimise din oficiu (remindere si follow-up), de regula cativa euro pe luna la volumul unei firme locale.",
    },
    NICHE_DATA_EXIT[niche],
  ];
}
