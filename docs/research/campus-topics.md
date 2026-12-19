# Campus topics: all sports, acronyms, student organizations

Researched 2026-12-18 for three new questions: `allsports`, `acronyms` and `studentorgs`. Staged answers are in `staging/bank-campus.json`. Nothing in `src/prompts.json` was changed.

Conventions match [campus-life.md](campus-life.md):
- **Familiarity (fam)** runs from 1 (most undergrads would type it first) to 6 (deep cut). It is my judgment, not measured data. Tier mapping: 1 freshman, 2 sophomore, 3 junior, 4 senior, 5–6 supersenior. Exactly one gem per question.
- **Aliases** are either used by a source or are mechanical variants of the name (dropped words, "and" vs "&"). No alias collides with another answer in the same question; the build script checks this after normalizing case, punctuation and "&".

## Sources

- **[WB]** https://washubears.com/: the varsity team list in the site navigation, 18 teams (men's and women's).
- **[CS]** https://washubears.com/sports/2022/8/12/club-sports.aspx: WashU Rec Club Sports page. It says "The Club Sports program at WashU Recreation supports 40 wide-ranging clubs" and shows 40 club tiles. The page footer is © 2026, and it carries a "2024-2025 Year In Review".
- **[WUGO]** https://wugo.wustl.edu/: the official student group directory. It redirects to `wustl.presence.io`, and the full list is JSON at https://api.presence.io/wustl/v1/organizations (643 groups, including med school, grad and department groups). I read the JSON. Each group has categories (e.g. "Cultural", "Sports Club", "Sorority & Fraternity Chapters", "Student Union Recognized"), a description and a member count. The member counts guided the familiarity ratings. Its "Sports Club" category lists the same 40 clubs as [CS].
- **[SLCS]** https://www.studlife.com/category/sports/club-sports-sports: Student Life's club sports section. Includes "No. 11 Contra looks toward nationals" (Feb 2025), women's lacrosse, hockey, pickleball, figure skating ("Polar Bears"), water polo, equestrian and sailing.
- **[PS]** https://washubears.com/news/2026/4/30/recreation-washington-university-in-st-louis-club-sports-finds-postseason-success.aspx: spring 2026 club recap. It covers squash, volleyball, lacrosse, ultimate (B team "Contraband"), gymnastics, ice hockey, tennis, swim and table tennis.
- **[SQ]** https://www.studlife.com/sports/2026/03/02/squashing-their-competition-washu-womens-club-squash-wins-nationals: the women's club squash team "helped lead WashU women's club squash to a national championship" at the CSA Epps Cup (Mar 2026).
- **[ABC]** https://www.studlife.com/special-issues/2026/08/22/washu-abcs-a-guide-to-campus-acronyms: Student Life, "WashU ABCs: A guide to campus acronyms" (Aug 22, 2026). Defines BD, Paws, CCPS, CDI, CS40, DUC ("pronounced 'duck'"), Berg (Cafe Bergson), EST, FYP, PLTL, RPM, RSVP, SARAH, SPB, SU, StudLife, WUPD and WUSA.
- **[DICT]** https://students.washu.edu/student-success-dictionary/: the Division of Student Success's "common terms" glossary (© 2026), with about 95 entries. Among them: BD, DUC, FOF, FH, IM, LNYF, Sumers, Swamp, South 40, SU, StudLife, TFC, UAA, WBW, WILD, WUGO, WUSA, OISE, ORSEL, SBM and OSCCS.
- **[SL23]** https://www.studlife.com/special-issues/starting-line/starting-line-2023/2023/08/28/a-guide-to-washus-most-confusing-acronyms: the 2023 version. It adds AC = Athletic Center ("also called 'Sumers' or 'Rec Center'"), UAA "nerdy nine" and RCD. Used only for terms that a 2026 source also lists.
- **[SL7]** https://www.studlife.com/special-issues/2026/08/15/whats-happening-everything-to-do-at-washu: 2026 guide. It names the Asian American Association, the "Asian Multicultural Organization" and the 560 Music Center.
- Residential community nicknames come from each hall's "at a glance" block on reslife.washu.edu, which I fetched and searched myself. Umrath: "Umrath & Zetcher (UmZee)". Park: "Park Mudd (Pudd)". Koenig: "Liggett & Koenig (LK)". Lee: "Lee & Beaumont (LeeBeau)". Dardick: "Dardick & Nemerov (DarNem)". Hitzeman: "HIG". Dauten: "JKL". Danforth: "WGE – pronounced 'wig'ee'".

---

## 1. "Name a sport played at WashU, varsity or club." (`allsports`)

**Varsity** [WB]: baseball, basketball, cross country, football, soccer, swimming & diving, tennis and track & field for men; basketball, cross country, golf, soccer, softball, swimming & diving, tennis, track & field and volleyball for women.

**Club sports** [CS, WUGO], all 40: archery, badminton, baseball, Brazilian jiu-jitsu, equestrian, esports & gaming, fencing, field hockey, figure skating, golf, gymnastics, ice hockey, men's and women's basketball, lacrosse, soccer, squash, ultimate, volleyball and water polo, men's rugby, pickleball, powerlifting, rock climbing, rowing, running, sailing, softball, swim, table tennis, tae kwon do, tennis, triathlon and wrestling.

**Recreation-category student groups** in WUGO that play a sport but are not WashU Rec club sports: Ski Club, WashU Roundnet Club, WashU Cricket, Bowling Club, WashU Curling Club, Kendo Club, Kenpo Karate-Do Club and Belegarth Medieval Combat Society ("full-contact medieval combat … the sport"). I added them as rare answers because the prompt says "played at WashU". Drop them if you want strictly varsity + club.

Merging decisions:
- One entry per sport. Basketball, soccer, volleyball, tennis, baseball, softball, golf and swimming exist as both varsity and club, so "club soccer" and similar are aliases.
- Ultimate: the men's team is **Contra** [SLCS, PS] and the women's team is **WUWU** ("WashU Women's Ultimate", in its WUGO description). Both are aliases.
- Running Club is its own entry. "Track" and "XC" stay with the varsity entries.
- **Not added:** women's rugby, quidditch/quadball and a League of Legends team are not in the 40-club list or WUGO. Esports is a club ("Sports Club - Esports and Gaming"), so "esports" and "gaming" are accepted, but I did not verify game-specific teams. Dance Team (WU Dance Team, Recreation category) belongs to the performing question, not here.

### Gem
- **Gem: Squash.** The women's club team won the national championship (CSA Epps Cup) in March 2026 [SQ], and the men's club also exists. Insiders who read Student Life will smile; tourists won't think of it.
- **Runner-up: Ultimate Frisbee.** Hugely popular and fun to land, but probably too common (sophomore) to be the gem.

---

## 2. "Name a WashU acronym or nickname students use." (`acronyms`)

Name = the acronym or nickname. Aliases = the expansion, so typing either one scores. Every term is in a 2026 source: [ABC], [DICT], a 2026 Student Life article or a live official page. [SL23] only backs up terms that a 2026 source also has.

Notes:
- **Sumers** takes "AC", "Athletic Center" and "Rec Center" as aliases [SL23, DICT].
- **Habif**: the health center site, studenthealthcenter.washu.edu, brands its services "Habif Medical Services". [DICT] calls it "SHC – Student Health Center". Both are accepted as one entry.
- **ResLife** rests on the official domain reslife.washu.edu, which matches the department name "Residential Life". No page I fetched spells "ResLife" in body text, so it is rated junior with that caveat.
- **ArtSci** is used in Student Life's "Fall 2026 Student Union and ArtSci Council election guide".
- **PNP** is the program's own name and domain (pnp.washu.edu).
- **The 560** (560 Music Center): nickname confirmed in a 2018 Student Life piece. SL7 (2026) still names the 560 Music Center as a venue.
- **WUSTL** takes "WashU" and "Wash U" as aliases. That way a player who types the school name is not rejected.
- **Not added (could not verify):** "BDS", "FFG", "SWAP" and "Hilltop". Hilltop Campus was renamed Danforth Campus in 2006 (source.washu.edu), so it is historical. "The 40" is accepted only as an alias of South 40, not as its own answer. CCxN, DxD, MPACT and similar are in [DICT] but are staff jargon that students would almost never type, so I left them out. IPH and WUWU have no 2026 acronym source; WUWU is an alias in `allsports` instead.
- Overlaps with other questions are intentional: WILD and LNYF are also in `traditions`, WGE/UmZee/Pudd are aliases in `communities`, and BD is in `dining`. These are separate questions, so no collision.

### Gem
- **Gem: Berg (Cafe Bergson).** Student Life's 2026 acronym guide singles it out as the nickname for the DUC café [ABC]. It's a real insider term that freshmen pick up within weeks but outsiders would never guess.
- **Runner-up: Pudd.** But it is already the runner-up gem in `communities`, and WGE is that question's gem.

---

## 3. "Name a WashU student organization." (`studentorgs`)

Everything below is listed in WUGO as an undergraduate or Student Union recognized group, unless a different source is noted. Student Life is independent and not in WUGO, so it comes from [ABC] and The Source. The Congress of the South 40 comes from [ABC]. Familiarity used WUGO member counts as a rough guide; for example, Chabad Board has 561 members, Ashoka 540, Campus Y 389 and ALAS 333.

Notes:
- **Black Student Union / BSU:** WashU's group is the **Association of Black Students (ABS)**. "Black Student Union" and "BSU" are accepted as aliases because players will type them. They are not the official name.
- **Asian Multicultural Collective:** WUGO lists it under that name, but its description says "Asian Multicultural Council", and SL7 says "Asian Multicultural Organization". All three are aliases.
- **Model UN** is run by the International Relations Council: "WUIRC, home to the university's competitive Model United Nations team".
- **Burning Kumquat** is still an active group with 87 members in WUGO. Its South 40 garden site is closing for dorm construction; the club is working with Ibby's and Sodexo and is pushing for a new site (Student Life, Apr 30, 2026, [X18]).
- **Greek life:** I included only chapters WUGO lists as current: 21 chapters plus IFC and Panhellenic. The NPHC chapters and Alpha Psi Lambda are small or city-wide, so they are rated 6.
- **Not added:** Dance Marathon (no 2025–26 evidence; see campus-life.md) and Bauhaus (ended in 2014). College Republicans is not in WUGO. Habitat for Humanity *is* listed and is included.
- **Count is 99, above the requested 40–80.** I kept the extra Greek chapters and smaller clubs because missing a real typed answer is worse than a long list. If you trim, cut from the supersenior Greek rows first.
- **Recommendation:** the 13 a cappella groups and the ~17 performing groups in `prompts.json` are also student organizations, and all of them appear in WUGO's "Performing Arts" category. When merging, consider tagging those existing answers for `studentorgs` too, at their current tier +1. Otherwise a player who types "Pikers" here will be rejected. I did not add them to this staging file to avoid duplicate entries.

### Gem
- **Gem: Burning Kumquat.** The student-run organic farm on the South 40 since 2007 has a great name, was in the 2026 news over losing its garden site, and is beloved by the people who know it.
- **Runner-up: Uncle Joe's.** The peer-counseling group with a famous late-night office. Everyone has seen the name and few think to type it.

---

## Answer tables

Source ids are listed above; X ids are at the bottom. Two sources come from [campus-life.md](campus-life.md) and were not re-fetched for this pass: The Source's Student Life and KWUR features (X16, X17).

### Table: `allsports`

| Name | Aliases | Tier (fam) | Sources |
|---|---|---|---|
| Basketball | hoops, club basketball | freshman (1) | WB, CS, WUGO |
| Soccer | club soccer | freshman (1) | WB, CS, WUGO |
| Football |  | freshman (1) | WB |
| Volleyball | club volleyball | sophomore (2) | WB, CS, WUGO |
| Tennis | club tennis | sophomore (2) | WB, CS, WUGO |
| Baseball | club baseball | sophomore (2) | WB, CS, WUGO |
| Swimming & Diving | swimming, swim, diving, swim and dive, club swim | sophomore (2) | WB, CS, WUGO |
| Track & Field | track, track and field, indoor track, outdoor track | sophomore (2) | WB |
| Softball | club softball | junior (3) | WB, CS, WUGO |
| Cross Country | xc, crosscountry | junior (3) | WB |
| Golf | women's golf, club golf | junior (3) | WB, CS, WUGO |
| Ultimate Frisbee | ultimate, frisbee, contra, wuwu, club ultimate | sophomore (2) | CS, WUGO, SLCS, PS |
| Rowing | crew | junior (3) | CS, WUGO |
| Rock Climbing | climbing, bouldering | junior (3) | CS, WUGO |
| Ice Hockey | hockey | junior (3) | CS, WUGO, SLCS |
| Lacrosse | lax | junior (3) | CS, WUGO, SLCS |
| Pickleball |  | junior (3) | CS, WUGO, SLCS |
| Running | running club | junior (3) | CS, WUGO |
| Squash | club squash | bearillion (gem) | CS, WUGO, SQ |
| Rugby | club rugby | senior (4) | CS, WUGO |
| Water Polo | polo | senior (4) | CS, WUGO, SLCS |
| Fencing |  | senior (4) | CS, WUGO |
| Equestrian | horseback riding, riding, horse riding | senior (4) | CS, WUGO, SLCS |
| Sailing |  | senior (4) | CS, WUGO, SLCS |
| Esports | e-sports, gaming, video games | senior (4) | CS, WUGO |
| Field Hockey |  | senior (4) | CS, WUGO |
| Gymnastics |  | senior (4) | CS, WUGO, PS |
| Figure Skating | skating, ice skating | senior (4) | CS, WUGO, SLCS |
| Table Tennis | ping pong, pingpong | senior (4) | CS, WUGO, PS |
| Badminton |  | senior (4) | CS, WUGO |
| Archery |  | senior (4) | CS, WUGO |
| Skiing | ski, ski club | senior (4) | WUGO |
| Roundnet | spikeball | senior (4) | WUGO |
| Brazilian Jiu-Jitsu | jiu jitsu, jiujitsu, bjj | supersenior (5–6) | CS, WUGO |
| Taekwondo | tae kwon do, tkd | supersenior (5–6) | CS, WUGO |
| Powerlifting | weightlifting, lifting | supersenior (5–6) | CS, WUGO |
| Triathlon | tri | supersenior (5–6) | CS, WUGO |
| Wrestling | club wrestling | supersenior (5–6) | CS, WUGO |
| Cricket |  | supersenior (5–6) | WUGO |
| Bowling |  | supersenior (5–6) | WUGO |
| Curling |  | supersenior (5–6) | WUGO |
| Kendo |  | supersenior (5–6) | WUGO |
| Karate | kenpo, kenpo karate | supersenior (5–6) | WUGO |
| Belegarth | medieval combat | supersenior (5–6) | WUGO |

### Table: `acronyms`

| Name | Aliases | Tier (fam) | Sources |
|---|---|---|---|
| BD | Bear's Den, Bears Den | freshman (1) | ABC, DICT, SL23 |
| DUC | Danforth University Center, duck | freshman (1) | ABC, DICT, SL23 |
| WILD | Walk In Lay Down | freshman (1) | DICT, SL23 |
| WUSTL | Washington University in St. Louis, WashU, Wash U | freshman (1) | DICT |
| South 40 | the 40, S40 | freshman (1) | DICT |
| SU | Student Union | sophomore (2) | ABC, DICT, SL23 |
| StudLife | Student Life, Stud Life | sophomore (2) | ABC, DICT |
| Swamp | the Swamp | sophomore (2) | DICT |
| Paws | Paws & Go, Paws and Go | sophomore (2) | ABC, SL23 |
| RA | Resident Advisor, Residential Advisor | sophomore (2) | DICT, SL23 |
| UmZee | Umrath & Zetcher, Umrath and Zetcher | sophomore (2) | X1 |
| Pudd | Park Mudd, Park & Mudd | sophomore (2) | X2 |
| WGE | William Greenleaf Eliot, wig-ee, wigee | sophomore (2) | X3 |
| LNYF | Lunar New Year Festival | sophomore (2) | DICT |
| Tisch | Tisch Commons | junior (3) | ABC, SL23 |
| Berg | Cafe Bergson, Bergson | bearillion (gem) | ABC |
| Sumers | Sumers Recreation Center, AC, Athletic Center, Rec Center | junior (3) | DICT, SL23 |
| CS40 | Congress of the South 40 | junior (3) | ABC, SL23 |
| SPB | Social Programming Board | junior (3) | ABC, X4 |
| WUPD | Washington University Police Department, WashU Police | junior (3) | ABC, X5 |
| PLTL | Peer-Led Team Learning, Peer Led Team Learning | junior (3) | ABC, SL23 |
| WUSA | WashU Student Associate, Washington University Student Associate | junior (3) | ABC, DICT, SL23 |
| HIG | Hitzeman, Hurd & Myers, Hitzeman Hurd Myers | junior (3) | X6 |
| JKL |  | junior (3) | X7 |
| LK | Liggett & Koenig, Liggett Koenig | junior (3) | X8 |
| LeeBeau | Lee & Beaumont, Lee Beaumont | junior (3) | X9 |
| DarNem | Dardick & Nemerov, Dardick Nemerov | junior (3) | X10 |
| ResLife | Residential Life | junior (3) | X11 |
| ArtSci | Arts & Sciences, Arts and Sciences | junior (3) | X12 |
| Habif | Habif Health and Wellness Center, SHC, Student Health Center | junior (3) | X13, DICT |
| UAA | University Athletic Association, nerdy nine | senior (4) | DICT, SL23 |
| EST | Emergency Support Team | senior (4) | ABC, DICT, SL23 |
| CCPS | Center for Counseling & Psychological Services, Center for Counseling and Psychological Services | senior (4) | ABC, DICT |
| CDI | Center for Diversity & Inclusion, Center for Diversity and Inclusion | senior (4) | ABC, DICT, SL23 |
| RSVP | Relationship & Sexual Violence Prevention Center, RSVP Center | senior (4) | ABC, DICT, SL23 |
| SARAH | Sexual Assault & Rape Anonymous Helpline, Sexual Assault and Rape Anonymous Helpline | senior (4) | ABC, DICT, SL23 |
| FYP | First-Year Programs, First Year Programs | senior (4) | ABC |
| RPM | Residential Peer Mentoring | senior (4) | ABC |
| RCD | Residential Community Director, Residential College Director | senior (4) | DICT, SL23 |
| WUGO | Washington University Group Organizer, Presence | senior (4) | DICT, SL23 |
| FOF | Francis Olympic Field, Francis Field | senior (4) | DICT |
| IM | Intramural Sports, intramurals, IMs | senior (4) | DICT |
| PNP | Philosophy-Neuroscience-Psychology, Philosophy Neuroscience Psychology | senior (4) | X14 |
| CCE | Center for Career Engagement | senior (4) | DICT |
| The 560 | 560, 560 Music Center, 560 Music Building | supersenior (5–6) | SL7, X15 |
| WBW | Well-being Wednesdays, Wellbeing Wednesdays | supersenior (5–6) | DICT |
| FH | Field House | supersenior (5–6) | DICT |
| TFC | Taylor Family Center | supersenior (5–6) | DICT |
| OISE | Office for International Student Engagement | supersenior (5–6) | DICT |
| ORSEL | Office for Religious, Spiritual & Ethical Life | supersenior (5–6) | DICT |
| LIVE | Leaders in Interpersonal Violence Education | supersenior (5–6) | DICT, WUGO |
| SBM | Stand By Me | supersenior (5–6) | DICT |
| OSCCS | Office of Student Conduct & Community Standards | supersenior (5–6) | DICT |

### Table: `studentorgs`

| Name | Aliases | Tier (fam) | Sources |
|---|---|---|---|
| Student Union | SU | freshman (1) | WUGO, ABC |
| Student Life | StudLife, Stud Life | freshman (1) | ABC, X16 |
| KWUR | KWUR 90.3, KWUR 90.3 FM | sophomore (2) | WUGO, X17 |
| Social Programming Board | SPB | sophomore (2) | WUGO, ABC, X4 |
| ThurtenE | Thurtene, ThurtenE Junior Honorary, Thurtene Honorary | sophomore (2) | WUGO |
| Congress of the South 40 | CS40 | sophomore (2) | ABC |
| Campus Y | the Y | sophomore (2) | WUGO |
| Ashoka |  | sophomore (2) | WUGO |
| Association of Latin American Students | ALAS | sophomore (2) | WUGO |
| Association of Black Students | ABS, Black Student Union, BSU | sophomore (2) | WUGO |
| Hillel | WashU Hillel, Hillel Leadership Council, HLC | sophomore (2) | WUGO |
| Chabad | Chabad Board, Chabad House | sophomore (2) | WUGO |
| Emergency Support Team | EST | junior (3) | WUGO, ABC |
| Uncle Joe's | Uncle Joe's Peer Counseling, Uncle Joes | junior (3) | WUGO |
| Burning Kumquat | BK, the Kumquat | bearillion (gem) | WUGO, X18 |
| Ursa's Nite Life | Ursa's Night Life, Ursas Nite Life | senior (4) | WUGO |
| Chinese Student Association | CSA | junior (3) | WUGO |
| Korean Students Association | KSA, Korean Student Association | junior (3) | WUGO |
| Vietnamese Student Association | VSA | junior (3) | WUGO |
| African Students Association | ASA, African Student Association | junior (3) | WUGO |
| Asian American Association | AAA | junior (3) | WUGO, SL7 |
| Lunar New Year Festival | LNYF | junior (3) | WUGO |
| Black Anthology |  | junior (3) | WUGO |
| WashU Carnaval | Carnaval | junior (3) | WUGO |
| Muslim Student Association | MSA | junior (3) | WUGO |
| Pre-Med Society | Premed Society | junior (3) | WUGO |
| Outing Club | WUOC | junior (3) | WUGO |
| Asian Multicultural Collective | Asian Multicultural Council, Asian Multicultural Organization, AMC | senior (4) | WUGO, SL7 |
| Caribbean American Student Association | CASA | senior (4) | WUGO |
| Philippine United Student Organization | PUSO | senior (4) | WUGO |
| Jewish Student Association | JSA | senior (4) | WUGO |
| Catholic Student Union | CSU | senior (4) | WUGO |
| Pride Alliance |  | senior (4) | WUGO |
| QuestBridge Scholars Network | QuestBridge | senior (4) | WUGO |
| International Relations Council | IRC, WUIRC, Model UN, MUN | senior (4) | WUGO |
| Debate Team | WashU Debate, Debate | senior (4) | WUGO |
| Mock Trial | WU Mock Trial | senior (4) | WUGO |
| Society of Women Engineers | SWE | senior (4) | WUGO |
| Engineers Without Borders | EWB | senior (4) | WUGO |
| Habitat for Humanity | Habitat | senior (4) | WUGO |
| Alpha Phi Omega | APO | senior (4) | WUGO |
| Kesem | Camp Kesem | senior (4) | WUGO |
| Ski Club |  | senior (4) | WUGO |
| Active Minds |  | senior (4) | WUGO |
| Armour Magazine | Armour | senior (4) | WUGO |
| WU Political Review | WUPR, Political Review | senior (4) | WUGO |
| WUTV | WashU TV | senior (4) | WUGO |
| College Democrats | College Dems | senior (4) | WUGO |
| Alpha Kappa Psi | AKPsi | senior (4) | WUGO |
| Interfraternity Council | IFC | senior (4) | WUGO |
| Women's Panhellenic Association | Panhel, Panhellenic | senior (4) | WUGO |
| Alpha Epsilon Pi | AEPi | senior (4) | WUGO |
| Lock & Chain | Lock and Chain | supersenior (5–6) | WUGO |
| Minority Association of Premedical Students | MAPS | supersenior (5–6) | WUGO |
| Japanese Student Organization | JSO | supersenior (5–6) | WUGO |
| Middle Eastern and North African Association | MENA | supersenior (5–6) | WUGO |
| Taiwanese Students Organization | TSO | supersenior (5–6) | WUGO |
| Hindu Students' Association | HSA, Hindu Students Association | supersenior (5–6) | WUGO |
| Asian Christian Fellowship | ACF | supersenior (5–6) | WUGO |
| Reformed University Fellowship | RUF | supersenior (5–6) | WUGO |
| Quiz Bowl | WashU Quiz Bowl | supersenior (5–6) | WUGO |
| WashU Racing |  | supersenior (5–6) | WUGO |
| WURocketry | Rocketry, WU Rocketry | supersenior (5–6) | WUGO |
| Design-Build-Fly | DBF, WU Design-Build-Fly | supersenior (5–6) | WUGO |
| Hack WashU | HackWashU | supersenior (5–6) | WUGO |
| Robotics Club | WashU Robotics | supersenior (5–6) | WUGO |
| Chess Club |  | supersenior (5–6) | WUGO |
| Poker Club |  | supersenior (5–6) | WUGO |
| Pottery Paws |  | supersenior (5–6) | WUGO |
| CARD/BOARD | Cardboard, Board game club | supersenior (5–6) | WUGO |
| Natural 20 | Nat 20 | supersenior (5–6) | WUGO |
| TAMID | TAMID Group | supersenior (5–6) | WUGO |
| Delta Sigma Pi | DSP, DSig | supersenior (5–6) | WUGO |
| Circle K | Circle K International | supersenior (5–6) | WUGO |
| Relay For Life |  | supersenior (5–6) | WUGO |
| Best Buddies |  | supersenior (5–6) | WUGO |
| Partners in East St. Louis |  | supersenior (5–6) | WUGO |
| Books and Basketball |  | supersenior (5–6) | WUGO |
| WU Children's Project |  | supersenior (5–6) | WUGO |
| Sigma Chi |  | supersenior (5–6) | WUGO |
| Beta Theta Pi | Beta | supersenior (5–6) | WUGO |
| Sigma Nu |  | supersenior (5–6) | WUGO |
| Sigma Phi Epsilon | SigEp, Sig Ep | supersenior (5–6) | WUGO |
| Tau Kappa Epsilon | TKE | supersenior (5–6) | WUGO |
| Theta Xi |  | supersenior (5–6) | WUGO |
| Zeta Beta Tau | ZBT | supersenior (5–6) | WUGO |
| Sigma Alpha Epsilon | SAE | supersenior (5–6) | WUGO |
| Chi Omega |  | supersenior (5–6) | WUGO |
| Kappa Kappa Gamma | KKG | supersenior (5–6) | WUGO |
| Kappa Delta | KD | supersenior (5–6) | WUGO |
| Alpha Phi |  | supersenior (5–6) | WUGO |
| Gamma Phi Beta | Gamma Phi | supersenior (5–6) | WUGO |
| Alpha Epsilon Phi | AEPhi | supersenior (5–6) | WUGO |
| Alpha Psi Lambda |  | supersenior (5–6) | WUGO |
| Alpha Kappa Alpha | AKA | supersenior (5–6) | WUGO |
| Alpha Phi Alpha |  | supersenior (5–6) | WUGO |
| Delta Sigma Theta |  | supersenior (5–6) | WUGO |
| Zeta Phi Beta |  | supersenior (5–6) | WUGO |
| Phi Beta Sigma |  | supersenior (5–6) | WUGO |

## Other sources (X ids)

- **[X1]** https://reslife.washu.edu/umrath-house/
- **[X2]** https://reslife.washu.edu/park-house/
- **[X3]** https://reslife.washu.edu/danforth-house/
- **[X4]** https://www.studlife.com/news/2026/04/23/su-fy27-budget-increases-overall-student-group-funding-cuts-major-programming
- **[X5]** https://www.studlife.com/news/2026/09/30/wupd-escorts-trespassing-individual-off-danforth-campus
- **[X6]** https://reslife.washu.edu/hitzeman-hall/
- **[X7]** https://reslife.washu.edu/dauten-hall/
- **[X8]** https://reslife.washu.edu/koenig-house/
- **[X9]** https://reslife.washu.edu/lee-hall/
- **[X10]** https://reslife.washu.edu/dardick-house/
- **[X11]** https://reslife.washu.edu/
- **[X12]** https://www.studlife.com/news/2026/11/19/133725
- **[X13]** https://studenthealthcenter.washu.edu/
- **[X14]** https://pnp.washu.edu/
- **[X15]** https://www.studlife.com/scene/2018/02/18/your-favorite-obscure-and-ridiculous-acronym-for-something-at-wash-u
- **[X16]** https://source.washu.edu/2026/09/above-the-fold/
- **[X17]** https://source.washu.edu/2026/03/whats-the-frequency-kwur/
- **[X18]** https://www.studlife.com/news/2026/04/30/new-housing-project-to-close-the-current-burning-kumquat-garden
