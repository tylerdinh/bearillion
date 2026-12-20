# Narrowing broad questions, 2026-12-20

Broad prompts can never be banked completely, so players who type real answers score zero. These were retired (Past days still play them) and replaced from 2026-12-21 by prompts with a closed list behind them. Each answer cites its source in the bank.

| Retired | Replaced by |
|---|---|
| `studentorgs` | greek, cultural (and 19 more groups in `performing`) |
| `acronyms` | nicknames, acronymoffices |
| `stlpeople` | stlwalkoffame, stlrappers |
| `stlspots` | stlteams, stlmuseums |
| `courses` | ampersand |
| `professors` | chem-profs, cse-profs |

## New questions

- **`greek`**: Name a WashU fraternity or sorority. 34 answers. Universe: see sources. Bearilliant: Alpha Delta Phi.
- **`cultural`**: Name a WashU cultural or identity student organization. 46 answers. Universe: see sources. Bearilliant: YoWU.
- **`nicknames`**: Name a WashU campus spot by its nickname or acronym. 28 answers. Universe: see sources. Bearilliant: Berg.
- **`acronymoffices`**: Name a WashU office, service or student-run group known by its acronym. 33 answers. Universe: see sources. Bearilliant: SARAH.
- **`ampersand`**: Name a WashU Ampersand program. 23 answers. Universe: A&S First-Year Programs' official Ampersand page: the 18 programs offered in 2026-27 plus the 5 it lists as 'Past Ampersand Programs' (run in alternating/select years). Cross-checked against bulletin 'A&S Integrations: Ampersand Programs' (lists course numbers) and the bulletin Ampersand overview. https://artsci.washu.edu/academics/first-year-programs/ampersand-programs. Bearilliant: Pathfinder Fellows in Environmental Leadership (Everyone knows Phage Hunters and MBB; Pathfinder is the multi-year cohort famous among insiders (Madagascar trip, 'Sense of Place' fieldwork) that enough players will remember.).
- **`chem-profs`**: Name a WashU chemistry professor. 56 answers. Universe: Everyone under 'Faculty' (cat=88, 40 people incl. lecturers, affiliated/adjunct appointees and Chancellor Emeritus Wrighton) plus 'Emeriti' (cat=94, 16 people) in the Department of Chemistry's official people directory, chemistry.washu.edu/people, scraped 2026-12-20.. Bearilliant: Mark S. Wrighton (The former chancellor (Wrighton Hall is the chem building) is still listed as a chemistry professor; a lateral answer that rewards insiders and that some players will think of once the prompt is scoped to chemistry.).
- **`cse-profs`**: Name a WashU computer science professor. 49 answers. Universe: Every person in the Computer Science & Engineering faculty directory, cse.washu.edu/faculty-research/directory.html (47 current incl. lecturers and Dean Bobick, plus 2 emeriti), scraped 2026-12-20.. Bearilliant: Dennis Cosgrove (Long-time intro-sequence (CSE 131/231) professor of practice and 2024 Emerson Excellence in Teaching Award winner (engineering.washu.edu/faculty/Dennis-Cosgrove.html): a beloved insider name CS students will type, but not the very first name.).
- **`stlwalkoffame`**: Name someone on the St. Louis Walk of Fame. 174 answers. Universe: The official inductee list of the St. Louis Walk of Fame on the Delmar Loop, 1989-2024 classes, 170 stars (Isley Brothers is in the by-field and by-year lists but missing from the alphabetical one), https://stlouiswalkoffame.org/lists-of-inductees/ . The site's homepage says the induction process is on pause with no new nominations for 1-2 years, so the list is currently frozen. Joint stars are split into separate answers (Carl/Gerty Cori, Masters/Johnson, Dred/Harriet Scott, Michael/Leon Spinks), with the joint name as an alias.. Bearilliant: William Danforth (The WashU chancellor the campus is named for has his own star on the Loop. Students who walk Delmar weekly will reach for him, and it rewards the WashU insider over the generic St. Louis fan. Note John Danforth (his brother, the senator) is also inducted; the bare alias 'Danforth' is given to William.).
- **`stlrappers`**: Name a rapper from St. Louis. 31 answers. Universe: Wikipedia's Category:Rappers from St. Louis (24 people; the genre page 'St. Louis Bounce' is excluded), plus the St. Lunatics and its members from the St. Lunatics article, Metro Boomin (Wikipedia: born and raised in St. Louis; a producer, not a rapper, but has lead-artist albums and players will type him), and two names from Revolt's '10 St. Louis rappers' list (Tef Poe, Da Hol' 9).. Bearilliant: Smino (The St. Louis rapper college students actually stream; a real 'oh nice' answer after Nelly, Sexyy Red and Chingy, and far less obvious than Metro Boomin.).
- **`stlteams`**: Name a St. Louis pro sports team, past or present. 43 answers. Universe: Every team in the 'current' and 'former' professional team tables on Wikipedia's Sports in St. Louis (https://en.wikipedia.org/wiki/Sports_in_St._Louis). Multi-name franchises are folded into one answer with aliases.. Bearilliant: St. Louis Hawks (The Atlanta Hawks were ours (Bob Pettit, the 1958 NBA title). NBA fans know it, most players won't think of it, and it gives the 'St. Louis has no NBA team' crowd something to find.).
- **`stlmuseums`**: Name a St. Louis museum outside Forest Park. 55 answers. Universe: Wikipedia's List of museums in St. Louis (https://en.wikipedia.org/wiki/List_of_museums_in_St._Louis) minus the Forest Park entries (Saint Louis Art Museum, Missouri History Museum, St. Louis Science Center, HealthWorks! Kids' Museum), plus the St. Louis County rows of the List of museums in Missouri (https://en.wikipedia.org/wiki/List_of_museums_in_Missouri). Closed or relocated entries are dropped (see unverified).. Bearilliant: Mildred Lane Kemper Art Museum (It sits on Danforth Campus and is free, so WashU students walk past it every day. Few people outside WashU would name it, so it's the insider answer.).

## Notes

- Walk of Fame inductees Robert S. Brookings, William Greenleaf Eliot and Dwight Davis have their own entries, separate from the residential colleges and tennis center named after them.
- Kappa Sigma is accepted for `greek` although the chapter is suspended, since players will type it.
- 12-21 was re-planned even though the scheduler normally locks tomorrow, so the narrowed questions start a day sooner. `nicknames` and `dining` were swapped between 12-21 and 12-22 so the two acronym questions don't share a day.
- Rejected ideas and remaining doubts are in each agent's proposal: Nobel laureates and chancellors (history quizzes), pre-med requirements (no closed list), music venues and breweries (no authoritative list).

## Quality fixes, same day

A review against "What makes a good question" found four problems, fixed before any of these questions went live:

- `acronymoffices` invited any "student-run group known by its acronym" but accepted only 33 answers, so CSA, KSA, MSA, SWE and the like scored zero. Every student org in the bank with an acronym alias now answers it (110 more, from the WUGO directory already cited on each entry). Orgs whose acronym was already a separate answer (SU, SPB, CS40, EST) were skipped to keep those keys unambiguous.
- `nicknames` showed full names (Olin Business School, Brookings Quadrangle, Village House) as the accepted nickname. Olin, Brookings Quad and the Village are now their own entries.
- `greek` had no Freshman or Sophomore answers; the 15 social chapters are now Sophomore. The gem moved from Alpha Delta Phi (the newest chapter, which nobody would reach for) to Alpha Phi Omega, the co-ed service fraternity insiders know.
- `cultural`'s gem moved from YoWU (a 27-member yo-yo club) to Black Anthology.
