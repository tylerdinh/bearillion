# Missed answers, pass 2 (2026-12-18)

Researched 2026-12-18. This pass covers every answer in `reports/misses.md`. It skips verdicts already made in [misses-2026-12-18.md](misses-2026-12-18.md) (Barry Commoner, Gerty Cori, Love Larkin, Alec Basten, Bill Snyder, Bauer lawn, Kuehner Court, Serenity garden, meditation space, McCullough, Kelly Field).

Staged in `staging/bank-misses-2.json`. Before staging, I merged it in memory the way `scripts/import.js` does and re-ran every typed answer through `src/match.js`:

- No alias lands on the wrong bank entry.
- No tier changes.
- No new key clashes.
- Every name and alias still matches its own answer.

Verdicts:

- **Add**: a new answer, with a source I opened.
- **Alias**: a new alias on an existing answer, with its tier unchanged.
- **Reject**: wrong for the question.

"Junk" means first names, friends' names, keyboard mash, or cut-offs too short to mean anything.

---

## sports: "Name a WashU varsity sport."

Main source: the washubears.com navigation lists these varsity teams:

- Baseball
- Cross Country
- Football
- Men's and Women's Basketball, Soccer and Tennis
- Softball
- Swimming & Diving
- Track & Field
- Volleyball
- Women's Golf

The navigation also links "Crew", but only to a recruiting form. The rowing page itself says "We are WashU Rowing Club, a combined women's and men's crew team that competes at the highest levels of intercollegiate club rowing" (https://washubears.com/sports/2022/8/12/rowing.aspx). Cheerleading "is a non-varsity, co-ed, program" (https://washubears.com/sports/2022/6/6/athletics-department-cheerleading.aspx).

| Typed | Verdict | Evidence |
|---|---|---|
| dive (3) | **Alias** "dive" → Swimming & Diving | Same sport; the matcher can't stretch "dive" to "diving" |
| girls volleyball | **Alias** → Volleyball | WashU's volleyball team is women's only; "women's volleyball" already matches |
| relay, relsy | **Alias** "relay", "relays" → Track & Field | Track events. 2026 NCAA All-America list includes "4x100m – Third Place", "4x400m – Second Place" (https://washubears.com/news/2026/5/28/womens-track-and-field-10-members-of-no-2-washu-womens-track-field-earn-ustfccca-all-america-honors.aspx) |
| pole vault | **Alias** → Track & Field | Same page lists "Pole Vault" All-Americans |
| long jump | **Alias** → Track & Field | "Long Jump" results at the 2026 WashU Invite (https://washubears.com/news/2026/3/28/mens-track-and-field-washu-mens-outdoor-track-field-hosted-washu-invite-with-several-top-finishes.aspx) |
| water polo (19), squash (15), rowing (14), row (3), ultimate frisbee (12), frisbee (7), ultimate (2), hockey (7), rugby (5), badminton (5), lacrosse (4), pickleball (4), curling (4), fencing (3), field hockey (3), ping pong (3), table tennis (3), cricket (3), esports (2), gymnastics (2), skiing, ski, figure skating, ice skating, skating, wrestling, womens squash, womens hockey, plus their typos | **Reject** | Club sports, which the `allsports` question already accepts. Rowing is a club (see above) |
| cheer (2), dance (3) | **Reject** | Cheer is "non-varsity" (see above); dance is not an athletics team |
| league of legends and typos, handball, log rolling, padel, paddleball, spike, bridge, band, pep band, larp, chronos, monos, soros, james, tesck, gootbak, soc, disc, l polo | **Reject** | Not WashU varsity sports, or junk |

## majors: "Name a major in WashU's College of Arts & Sciences."

Main source: the 2026–27 Bulletin A&S majors directory (https://bulletin.wustl.edu/undergrad/artsci/majors/). It lists each major and also its named specializations and concentrations. I accept a specialization's name as an alias of its parent major, because a student in it is a major in that program.

| Typed | Verdict | Evidence |
|---|---|---|
| cognitive neuroscience, cognitive neoriscience, cogneuro | **Add** "Cognitive Neuroscience" (senior), aliases "Psychological & Brain Sciences: Cognitive Neuroscience", "PB&S: Cognitive Neuroscience", "cog neuro", "cogneuro" | A separate major: "Psychological & Brain Sciences: Cognitive Neuroscience Major" (directory; https://bulletin.wustl.edu/undergrad/artsci/majors/cognitiveneuroscience-ba/) |
| women in gender studies (2), women and gender studies, womens studies, women studies, women and gender, wigs (2), wiggs, wiga | **Alias** → Women, Gender, and Sexuality Studies: "Women and Gender Studies", "Women in Gender Studies", "Women's Studies", "Women Studies", "wigs" | Players' short names for WGSS. "wigs" (how "WGSS" is said aloud) is **unverified** student usage, but six players typed some form of it. Side effect: "Women's Studies" gives the loose key "study", so a bare "studies" would now match WGSS. No other answer uses that key |
| biophysics (2) | **Alias** "Biophysics" → Physics | "Physics Major, Biophysics Specialization" (directory) |
| asian studies (2), east asian studies, east asian culture, east asian cult, korean studies | **Alias** → East Asian Languages and Cultures: "East Asian Studies", "Asian Studies", "East Asian Culture", "Korean Studies" | EALC has "Chinese / Japanese / Korean Specialization[s]" (directory). It is the only Asia-focused major |
| middle eastern studies, middle eastern stidies, jewish studies, islamic studies | **Alias** → Jewish, Islamic, and Middle Eastern Studies: "Middle Eastern Studies", "Jewish Studies", "Islamic Studies" | JIMES has "Modern Middle Eastern Studies" and "Comparative Jewish and Islamic Studies" concentrations (directory) |
| philosophy science | **Alias** "Philosophy of Science" → Philosophy | "Philosophy Major, Philosophy of Science Specialization" |
| urban studies | **Alias** "Urban Studies" → Sociology | "Sociology Major, Urban Studies Specialization" |
| music composition | **Alias** → Music | "Music Major, Composition Concentration (BMus)" |
| microbiology, computational biology | **Alias** → Biology: "Microbiology", "Computational Biology", "Genomics and Computational Biology", "Ecology and Evolution" | "Biology Major, Microbiology / Genomics and Computational Biology / Ecology and Evolution Specialization" |
| archaeology, archeology, archaelogy, archealogy | **Alias** "Archaeology" → Art History and Archaeology | It is part of the major's name |
| eeps (4), earth and planetary sciences, eath and planetary sciences, geology, mineral | **Reject** | EEPS is a department that "offers majors in Earth Science, Environmental Science, and Planetary Science", all already answers (https://bulletin.wustl.edu/undergrad/artsci/majors/earthscience-ba/). "Earth and planetary sciences" is the name of a minor. Geology was a pre-2022 track |
| ecology | **Reject** | Could mean Biology's Ecology and Evolution specialization or Environmental Biology. The full specialization name is accepted |
| environmental studies | **Reject** | Not a major name. It could be any of the four Environmental majors |
| african studies, african gender, african gendet studies, asian american studies | **Reject** | No such majors; AFAS is African & *African American* Studies. Asian American Studies is not a major |
| cognitive science(s), pnp cognitive sciences concentration | **Reject** | No such major. PNP's concentrations are Cognitive Neuroscience and Language, Cognition and Culture |
| medical biophysics, medicinal physics, bioinformatics, biogeochemistry, parisitology, egyptology, astronomy, medical humanities, digital humanities, data science and humanities, cultural anthropology, cultural anthro, east asian history, chinese (human) geography, muslim studies, classical dance, communications | **Reject** | None is an A&S major or a listed specialization. Astrophysics, Anthropology, Dance and EALC are already answers under their real names |
| biomedical, biomedical engineering, finance, healthcare magamenet, human computer interaction, international law, ceramics, art | **Reject** | Majors in other schools (McKelvey, Olin, Sam Fox), or not majors |
| compurer science and, cs and msth | **Reject** | Typos beyond tolerance of Mathematics and Computer Science |
| middl, historical, library, sex, hearts, goon, at, bi, eads, wig, wigga | **Reject** | Junk or too short |

## engmajors: "Name a BS major in WashU's McKelvey School of Engineering."

| Typed | Verdict | Evidence |
|---|---|---|
| mems | **Alias** "MEMS" → Mechanical Engineering | MEMS is the department (Mechanical Engineering & Materials Science) behind the BSME; the bank's `courses` already uses MEMS course codes |

## olinmajors: "Name an undergraduate major at WashU's Olin Business School."

Main sources:

- **Majors**, from the Bulletin's Olin majors directory (https://bulletin.wustl.edu/undergrad/business/majors/):
  - Accounting
  - Economics and Strategy
  - Entrepreneurship
  - Finance
  - Health Care Management
  - Marketing
  - Organization and Strategic Management
  - Supply Chain, Operations, and Technology
  - Financial Engineering, as a second major only
- **Minors**, from the Olin minors directory (https://bulletin.wustl.edu/undergrad/business/minors/):
  - Business Analytics
  - Business of Entertainment
  - Business of Social Impact
  - Business of Sports
  - Business of the Arts

| Typed | Verdict | Evidence |
|---|---|---|
| economics (5), econ (3), econimicds, evonomics, econo | **Alias** "Economics" → Economics and Strategy | Olin's economics major is Economics and Strategy, and "Economics" is the natural short form. "econ" expands to "economics" in the matcher. A judgment call: the A&S Economics major is a separate program, but a player who names economics for Olin is pointing at this major |
| health management | **Alias** "Health Management" → Health Care Management | Shortened name |
| supply chain management | **Alias** "Supply Chain Management" → Supply Chain, Operations, and Technology | Shortened name |
| orginization stragety, organization | **Alias** "Organization and Strategy" → Organization and Strategic Management | Shortened name; the typo now matches, and "organization" gets a suggestion |
| business of the arts (3), buisness of the arts, business for arts, business of social impact (2), business of social, business of entertainment (2), entertainment, business of sports (2), business analytics (2), analytics (2), analyt | **Reject** | These are **minors**, not majors (minors directory above) |
| management (3), managment, managemnet | **Reject** | Too vague: both Health Care Management and Organization and Strategic Management end in "Management" |
| international business (2), international busi, global business, global b | **Reject** | Not a current Olin major or second major |
| macroeconomics (2), microeconomics, microecon, micro, eco, econnomy, supply chain economics, economics engineer, global economy | **Reject** | Courses or fields, not Olin majors |
| business (3), communications (3), sports (2), stats (2), math, cs, comp sci, computer science, computer, compiter, computer business, political science, public policy, public health, international relations, global politics/politcs, global policy | **Reject** | Not Olin majors. Business and CS is a joint major, and "business and computer" already gets a suggestion |
| marketing communications, digitao marketing, fashion marketing, business communications | **Reject** | Not majors; Marketing is already accepted |
| helathacr business, medical business, medical busibess, business of health, business of gealth, health, medical management, medicine management, hospital managment, health care amangemnt | **Reject** | Not names of the major. Health Care Management and "healthcare management" are already accepted. The last one is a typo beyond tolerance |
| orginization stragety operations, operation chain (management), supply management, strategy | **Reject** | Mixed-up names. "strategy" alone fits two majors |
| finance engineering | **Reject** (no change) | The matcher doesn't map it to Financial Engineering, because the word "finance" ties exactly with Finance. Left as is |
| investment banking, investing, stock, financial statistics, international finance, global finance, micro finance, data analysis, data analytics, sports analytics, sports management, hotel management, hospitality, managerial accounting, business decisions, bioeconomics, science, social, public, communication design, ginancr, finac, fi, s, co, ose, none, james | **Reject** | Not Olin majors, or junk |

## outdoor: "Name an outdoor space on WashU's Danforth Campus."

| Typed | Verdict | Evidence |
|---|---|---|
| ginkgo (2), ginko trees, gingko trees, ginkg, ginko, ginki | **Add** "Ginkgo Allée" (junior: 7 players), aliases "Ginkgo Allee", "ginkgo trees", "ginkgo", "ginkgos", "ginko", "gingko" | "The iconic 'Ginkgo Allée,' planted in 1927, is a controversial tree feature on campus: While the trees' vivid yellow fall leaves create one of the most stunning views on campus, their smelly fruit is less pleasing" (https://source.washu.edu/2022/11/planting-for-the-future-2). Also "ginkgo allées and canopy trees frame linear pedestrian paths and courtyards" (https://tclf.org/washington-university-st-louis-danforth-campus) |
| simon courtyard (2) | **Add** "Lopata Courtyard" (senior), aliases "Simon courtyard", "Simon Hall courtyard" | "the Lopata name can be found at Lopata Courtyard in Simon Hall" (https://source.washu.edu/2011/02/stanleys-opens-for-business/). Olin: "The outdoor courtyard in the center of the building is a favorite spot to study or relax between classes" (https://olin.washu.edu/about/why-olin/st-louis-and-beyond/danforth-campus/) |
| hillman terrace, hillman rooftop | **Add** "Calares Garden Terrace" (supersenior), aliases "Hillman terrace", "Hillman Hall terrace", "Hillman rooftop", "Hillman green roof", "Calares Terrace" | "Hillman Hall: Calares Garden Terrace. Green roof on the third floor of Hillman Hall … The terrace offers patio tables and seating" (https://orsel.washu.edu/2024/05/09/hillman-hall-calares-garden-terrace/) |
| mcmillan (4), mcmillan garden (2), mcmillan garde, mcmillen | **Alias** → Jill's Courtyard: "McMillan", "McMillan garden" | The renamed McMillan Courtyard, "a quiet shaded courtyard located adjacent to McMillan Hall" (https://eventmanagement.washu.edu/mcmillan-courtyard/). "McMillan" is the only outdoor answer by that name. "mcmillen" now matches through typo tolerance |
| duc courtyard (2), duccourtyard | **Alias** "DUC courtyard" → Edison Family Courtyard | "As the Danforth University Center's connection to the main campus, the Edison Family Courtyard features a large seating area … surrounding the fire pit" (https://eventmanagement.washu.edu/edison-family-courtyard/). Rudolph Courtyard is also at the DUC but is a small first-floor patio, so I read "DUC courtyard" as Edison |
| quadrangle | **Alias** "Quadrangle" → Brookings Quadrangle | Same place |
| buterfly | **Alias** "butterfly" → Elizabeth Danforth Butterfly Garden | Same place |
| rudolph | **Alias** "Rudolph" → Rudolph Courtyard | It is the only Rudolph outdoor answer |
| tisch commons (3), tisch common | **Reject** | Indoors, inside the DUC (see earlier pass) |
| duc (3), olin, simon, simon hall, hillman (2), 2nd floor hillman, goldberg, koenig, parkside, coffeestamp, risa commons, campus y, schnucks pavilion, schnuck pavillion, observatory, pub, subway | **Reject** | Buildings or cafés, not outdoor spaces. Bare "Hillman" is ambiguous: the terrace, Nussbaum Plaza and the Bird/Rain/Buder gardens are all at Hillman |
| village (2), village field (2), the village, village lawn, village courtyard | **Reject** | No named outdoor space at the Village turned up on Event Management, ORSEL or the map |
| sam fox courtyard, weil courtyard, bauer courtyard, somers courtyard, womens courtyard, knight garden, mcmillen court, mcmillan pavillion, mcmillian yard, tisch sculpture garden, brookings fountain, jane square, jane quad, hamock ring, the rings, greenway, swamp basketball vourts | **Reject** | No WashU source names these spaces |
| behund womens building | **Reject** | Means Women's Building Lawn, but "behind" isn't a name |
| south 40, frat row, east parking, east parkin, shuttle, shuttle parking, metros top, forsyth, brookibgs | **Reject** | Areas, roads, parking or a building, not named outdoor spaces |
| aborium | **Reject** | Typo of "arboretum" beyond tolerance |
| field (2), park, hill, court, backyard, trees, garden, courtyard, mud, und, baue, jac, kelly, kellys field, james (2) | **Reject** | Too vague, junk, or (Kelly Field) left out in the earlier pass |
| kuhner court, serenity garden, bauer lawn, meditation space | **Reject** | Decided in the earlier pass |

## professors: "Name a WashU professor."

| Typed | Verdict | Evidence |
|---|---|---|
| ilys mustapha, mustapha | **Add** "Ilyas Mustapha" (supersenior), alias "Mustapha" | "I am currently a Postdoctoral Lecturer at Washington University in St. Louis" (his own page, https://sites.google.com/view/ilyasmustapha/home). He teaches math as a lecturer. He isn't on math.washu.edu/people yet, so his own page is the only source |
| christopher king, chris king | **Add** "Chris King" (supersenior), alias "Christopher King" | "Chris King, Lecturer in College Writing … teaches the Citizen Scientist theme of College Writing" (https://artsci.washu.edu/node/16478) |
| lindsey stouffer, lindsey stouffet | **Reject** | No WashU faculty or staff page found |
| john | **Reject** | Junk |

## courses: "Name a famous or notoriously hard WashU course."

| Typed | Verdict | Evidence |
|---|---|---|
| intro to real analysis, intro to analysis | **Add** "Real Analysis" (senior), aliases "Intro to Real Analysis", "Intro to Analysis", "Real Analysis I", "Real Analysis II", "MATH 4101", "MATH 4102" | "MATH 4101 Real Analysis I", "MATH 4102 Real Analysis II" (https://bulletin.wustl.edu/undergrad/artsci/mathematics/). Calling it notoriously hard is my judgment; it is the classic proof-based gatekeeper course |
| differential equations, diffe | **Add** "Differential Equations" (senior), aliases "diff eq", "diffeq", "MATH 2500" | "MATH 2500 Differential Equations. Introduction to ordinary differential equations…" (same page). Required for engineering and physics |
| the american school, american school | **Add** "The American School" (supersenior), alias "EDUC 3010" | "EDUC 3010 The American School" (https://bulletin.wustl.edu/undergrad/artsci/education/). Two players named it. Judgment: it is a well-known Educational Studies course, not a hard one |
| dat120, dat12 | **Add** "Managerial Statistics" (senior), aliases "Managerial Statistics I/II", "DAT 1200", "DAT 1201", "DAT 120", "DAT 121" | The Bulletin's BSBA requirements list "DAT 1200 Managerial Statistics I" and "DAT 1201 Managerial Statistics II" (https://bulletin.wustl.edu/undergrad/business/requirements/). Olin calls "Managerial Statistics II course, DAT 121" "a required undergraduate course" (https://olin.washu.edu/about/news-and-media/news/2023/01/posters-on-display-highlight-students-use-of-rigorous-statistical-analysis-learned-in-class.php). "DAT 120" is **inferred** from that old-number pattern. "dat12" is still too short to match |
| physics, chem, chem lab | **Reject** | Too vague: "physics" fits both Physics I/II and Physics 197/198, and "chem" fits several chemistry courses |
| astrophysics | **Reject** | A major, not a known hard course |

## buildings: "Name a building on WashU's Danforth Campus."

| Typed | Verdict | Evidence |
|---|---|---|
| mildred kemper, mildred kepmper, mildred | **Alias** "Mildred Kemper" → Kemper Art Museum | Short form of "Mildred Lane Kemper Art Museum", which is already an alias. "mildred" now gets a suggestion |
| gaylord | **Alias** "Gaylord" → Gaylord Music Library | Short form |
| bayer labs | **Alias** "Bayer Labs" → Bayer Laboratory | Short form. The matcher doesn't singularize 4-letter words, so "labs" needs its own alias |
| brookings north | **Alias** "North Brookings" → Brookings Hall | The north wing of Brookings Hall: "North Brookings Hall, Room 155" (https://governmentrelations.wustl.edu/?p=32) |
| women | **Alias** "Women's" → Women's Building | The matcher drops both "womens" and "building" as filler, so the short form needs its own alias |
| skandalaris, skandalaris center | **Reject** | The Skandalaris Center is an office, not a building |
| parkside cafe | **Reject** | A café (a `dining` answer) |
| mcdonald, duncan, wilde, goldberg, weird | **Reject** | No such buildings. These are typos beyond tolerance (of McDonnell, Duncker, Goldfarb) or junk |
| mcculough | **Reject** | Decided in the earlier pass |

## alumni: "Name a famous WashU alum or former student."

Rule, as before: there must be evidence of attendance or a degree.

| Typed | Verdict | Evidence |
|---|---|---|
| marilyn vos savant (3), savant (2) | **Add** "Marilyn vos Savant" (senior), aliases "vos Savant", "Savant", "Marilyn Savant" | "Bored with college, vos Savant left Washington University after two years" (https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/marilyn-vos-savant). Wikipedia: she "studied philosophy at Washington University in St. Louis" (https://en.wikipedia.org/wiki/Marilyn_vos_Savant). The same encyclopedia standard was used for Condé Nast. No WashU page found |
| jerry kent | **Add** "Jerry Kent" (supersenior), alias "Jerald Kent" | "Jerry Kent, BSBA 1978, MBA 1979 … the founding and stewardship of Charter Communications" (https://olin.washu.edu/about/news-and-media/news/2024/07/alumnus-jerry-kent-legacy-entrepreneur-award.php) |
| glow recipe women | **Add** "Christine Chang" (supersenior) | "Christine Chang, BSBA 2004, cofounded her skin care company, Glow Recipe" (https://olin.washu.edu/about/news-and-media/news/2019/12/olin-alum-hits-it-big-with-global-skin-care-brand.php). Her co-founder Sarah Lee went to Ewha, not WashU. The typed phrase itself still won't match: brand names aren't aliases (same rule as "enterprise") |
| andy martin | **Alias** "Andy Martin" → Andrew Martin (the alumni entry; PhD) | Common nickname. Two bank entries are named Andrew Martin; `import.js` merges into the later one, which is the `alumni` entry |
| simone biles (5), biles (3), simone (2), skmone biles | **Reject** | Not a WashU student |
| olin (6), john olin (3), john m olin | **Reject** | John M. Olin was a donor (Cornell), not an alum |
| danforth (3), brookings, john b ervin, wrighton, arthur holly compton, elliot greenleaf, thomas eliot (2), thomas eliott | **Reject** | Chancellors, founders, deans or namesakes, not alumni. T. S. Eliot didn't attend |
| bauer (2) | **Reject** | Means Bauer Hall's donor; "Kristin Bauer" already matches the actress |
| enterprise, block founder, build a bear ceo, build a bea, build a bear lady, boxed water, boxed water hirl, hydrogen water | **Reject** | Company descriptions, not names. Build-A-Bear's founder did not attend WashU. Enterprise (Jack Taylor) and Block (Jim McKelvey) founders are already answers by name |
| matthew rosengart, matthe rosengart | **Reject** | Tulane BA, Boston College JD |
| bob skandaladis | **Reject** | Michigan State and Eastern Michigan; he is a donor, not an alum |
| paul mckee | **Reject** | Only Wikipedia says he has a WashU civil engineering degree. Under the earlier pass's rule, leave him out until a WashU page confirms it |
| judy kent, judith garlend | **Reject** | Judy Kent is Jerry Kent's wife and a donor; no evidence she attended |
| andy cohen, vlad tenev, vlad, harvey weinstein, will smith, trump, george washingto, mark twen, james mcdonnall, kevin hays | **Reject** | Did not attend WashU |
| chris king, christopher king | **Reject** here | A College Writing lecturer, added under `professors`; no evidence he is an alum |
| kummer, karl schaefer, goldfarb, spielman, tim spielman, angela hirbe | **Reject** | Faculty or building names, or not famous |
| tyler dinh (2), and about 120 more first names, friends' names and mash ("ben", "john", "tom", "idk", "me", "hi", …) | **Reject** | Junk / private individuals |
| gerty cori, barry commoner, barry commonor, alec basten, biol snyder, love larkin, larkin, larkin love | **Reject** | Decided in the earlier pass |

## Other questions

| Question | Typed | Verdict | Evidence |
|---|---|---|---|
| metrolink | depmar | **Alias** "Delmar" → Delmar Loop | The natural short name. The alias is shared with the `stlspots` tag on the same entry, which is also fine. The typo now matches |
| metrolink | university city | **Alias** "University City" → University City-Big Bend | Short form. "university" is filler, so the loose key is "city"; no other station uses it |
| metrolink | blue, red, shit | **Reject** | Line colours, or junk |
| performing | wusaucs | **Alias** "WUSauce" → WU Sauce | Run-together spelling; the typo now matches |
| acronyms | 2sa, twosa | **Add** "2SA" (supersenior), aliases "TwoSA", "Second-Year Student Associate", "Second Year Student Associate", "Sophomore Student Associate" | Page title "Second Year Student Associate (2SA) – Student Transitions & Engagement" (archived June 2025: https://web.archive.org/web/20250612124427/https://newstudents.washu.edu/about/work-with-us/second-year-student-associate/). **Caveat:** the live page now returns 404, so the program may have ended. Current juniors and seniors will still know the term |
| stlspots | jazz st louis | **Add** "Jazz St. Louis" (supersenior), alias "Jazz STL" | A jazz venue at "3536 Washington Ave, St. Louis, MO 63103" (https://jazzstl.org/) |
| wild | mustard | **Reject** | He opened, but didn't headline: Flo Rida headlined spring 2025 and "Mustard was one of two openers" (StudLife, https://www.studlife.com/scene/2025/04/30/wild-2025-in-photos) |
| loop | a taste of india | **Reject** | Only a 2018 Riverfront Times piece places it at 608 Eastgate; I couldn't confirm it is still open |
| loop | deltaco, tour le jo | **Reject** | No Del Taco on the Loop. "tour le jo" is a cut-off of TOUS les JOURS that the matcher can't place |
| stlfood | ribs, barbeco | **Reject** | Too vague: "St. Louis ribs" is accepted, but bare "pizza" and "ribs" aren't, by precedent |
| stlfood | balkan treatbox, balk | **Reject** | A restaurant, not a dish |
| neighborhoods | skinker | **Reject** | Ambiguous: Skinker DeBaliviere and Wydown Skinker are both answers |
| neighborhoods | mcpherson, mcpherosn, olive, florence | **Reject** | Streets, not neighbourhoods |
| dining | farmers fridge | **Reject** | A vending fridge inside Etta's; [campus-life.md](campus-life.md) keeps vending brands out |
| dining | mudf | **Reject** | Junk |
| halls | keonug, jeonug, liget, ruttelage, bomount | **Reject** | Typos of Koenig, Liggett, Rutledge and Beaumont, beyond tolerance |
| halls | wallace, wyatt, sofo, wiggy, nem | **Reject** | No such halls, or junk |
| communities | park | **Reject** | Park is a hall; the community is "Park & Mudd" |
| traditions | ast spring show | **Reject** | No source names an All Student Theatre spring show as a campus tradition |
| cardinals | james | **Reject** | Junk |

## Found along the way (not changed here)

- **Literal note in an alias.** In `data/bank/people.json`, Edwin G. Krebs has the alias `Edwin Krebs (not bare "Krebs")`. The earlier pass's note was copied in as alias text. The plain "Edwin Krebs" still matches through the name, but the alias should be just "Edwin Krebs".
- **Two Andrew Martin entries.** `people.json` has two entries named "Andrew Martin": one for `professors`, one for `alumni`. `import.js` merges by name, so only the later one, the alumni entry, can receive new aliases.
