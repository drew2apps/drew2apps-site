// Papers with a page of their own at /papers/<slug>/, so Google Scholar can read them (it does not index Zenodo).
// The abstract is the one printed in the PDF. Each PDF is in papers/<slug>/. All are CC BY 4.0 (Saturn’s Zenodo record is MIT).
export const PAPERS = [
 {
  "slug": "how-many-pours-does-a-knot-need",
  "title": "How many pours does a knot need?",
  "date": "2026/12/23",
  "toy": "shell",
  "url": "https://doi.org/10.5281/zenodo.25586624",
  "doi": "10.5281/zenodo.25586624",
  "code": "https://github.com/drew2apps/pouring-knots",
  "keywords": [
   "knots",
   "bridge number",
   "thin position",
   "trunk of a knot",
   "knot diagrams",
   "Lean 4"
  ],
  "abstract": "A thread of honey that falls on a plate always lands on top of what is already there. In one pour it can never form a knot. We ask how many pours, laid one on top of another and joined at their ends, are needed to lay down a given closed knot <i>K</i>, and call the least number <i>p</i>(<i>K</i>). We show that <i>p</i>(<i>K</i>) is the least value of 2<i>M</i>−<i>r</i> over all positions of <i>K</i> in space, where <i>M</i> is the number of local maxima of the height and <i>r</i> counts those thick levels that are crossed by a strand going straight from a minimum to a maximum. If <i>K</i> is not trivial and has bridge number <i>b</i>, then <i>b</i>+1 ≤ <i>p</i>(<i>K</i>) ≤ 2<i>b</i>−1, and we determine when <i>p</i>(<i>K</i>) = <i>b</i>+1. We also show <i>p</i>(<i>K</i>) ≥ trunk(<i>K</i>)−1, where trunk(<i>K</i>) is Ozawa’s invariant. It follows that <i>p</i>(<i>K</i>) = 2<i>b</i>−1 for meridionally small knots, among them all torus knots, while pretzel knots with <i>b</i> ≥ 3 columns, each with at least two crossings, need only <i>b</i>+2 pours. The formula, the bounds in terms of <i>b</i> and the bound from the trunk have been checked in Lean, for pours described as curves in space."
 },
 {
  "slug": "how-steep-can-a-knotted-cone-be",
  "title": "How steep can a knotted cone be?",
  "date": "2026/12/23",
  "toy": "shell",
  "url": "https://doi.org/10.5281/zenodo.25583270",
  "doi": "10.5281/zenodo.25583270",
  "code": "https://github.com/drew2apps/knotted-cones",
  "keywords": [
   "knots",
   "ropelength",
   "tapered tubes",
   "quadrisecants",
   "Lean 4"
  ],
  "abstract": "A tapered tube, such as a shell, a horn or a soft robot arm, is thin at one end and thick at the other. We ask how fast it can widen and still be tied in a knot with both ends sticking out. Let the tube have width <i>ks</i> at arc length <i>s</i>, let its radius of curvature be at least half its width, and let it not pass through itself. We prove that if it is tied in a knot whose second Conway coefficient is not zero, then <i>e</i><sup>π<i>k</i>/2</sup> is less than the real root of <i>x</i><sup>3</sup> = <i>x</i>+1, so <i>k</i> &lt; 0.17902, however long the tube is. Here a tube is the body swept out by balls of diameter <i>ks</i>, a cone of opening angle less than 10.28° when it is straight. For a solid cone with flat round cross-sections and rounded ends we deduce the bound 11.36°. For tubes of finite length the bounds are smaller, and explicit. The same argument shows that a rope of constant width, tied in such a knot with exposed ends, is at least 3π+1 times as long as it is wide. The proof combines a theorem of Budney, Conant, Scannell and Sinha, by which such a knot meets some straight line in four points in the order 3,1,4,2, with an estimate for the half-turns that these points force. For arcs that can be deformed to a standard trefoil or figure-eight arc with their ends in view we give a second, self-contained proof that the line exists, and for these arcs the bounds have been checked by the Lean proof assistant. In the other direction, a computation in exact arithmetic exhibits an embedded cone with <i>k</i> = 0.1605, about 9.2° in either sense, tied in a trefoil. A version of the inequalities holds for tubes of any width profile."
 },
 {
  "slug": "edge-ratios-magic-squares-of-squares",
  "title": "Edge ratios of 3×3 magic squares of squares: an infinite family and a positive proportion excluded",
  "date": "2026/12/07",
  "toy": "magic",
  "url": "https://aixiv.online/abs/2612.02330",
  "doi": "",
  "code": "https://github.com/drew2apps/magic-square-of-squares-lean",
  "keywords": [
   "magic square of squares",
   "elliptic curves",
   "Selmer group",
   "Cassels–Tate pairing"
  ],
  "abstract": "Let <i>m</i> &gt; <i>n</i> ≥ 1 be coprime integers. A 3×3 magic square of squares whose edge ratio is <i>m</i>:<i>n</i> gives a rational point on a 2-covering of an elliptic curve <i>E</i>′ = <i>E</i>′<sub><i>m</i>,<i>n</i></sub> whose 2-descent class is fixed by the ratio alone: it is the forced class <i>c</i> = (1,2<i>b</i>,2<i>b</i>), <i>b</i> = <i>m</i><sup>2</sup>+<i>n</i><sup>2</sup>. We prove that <i>c</i> lies in the 2-Selmer group of <i>E</i>′ exactly when every prime <i>p</i> ≡ 5 (mod 8) divides <i>b</i> to an even power and a 2-adic condition holds. On the family of ratios with <i>m</i>,<i>n</i> odd, every prime factor of <i>N</i> = <i>b</i>/2 congruent to 1 modulo 8 and <i>N</i> not a square, the Cassels–Tate pairing of <i>c</i> with an explicit second Selmer class, computed by Cassels’ formula with tangent planes, is a product of quartic residue symbols and equals (−1)<sup><i>s</i>/4</sup>, where <i>s</i> is the even one of (<i>m</i>±<i>n</i>)/2. When <i>s</i> ≡ 4 (mod 8), neither <i>m</i>:<i>n</i> nor its partner ratio is the edge ratio of a magic square of squares. From one Gaussian prime whose norm has 155 digits we build an explicit infinite set of ratios that pass a fixed finite set of congruence tests and are excluded in this way. Two further sign laws and a Selberg–Delange count over <b>Z</b>[<i>i</i>], in the form of Loughran and Matthiesen, show that, ordered by <i>N</i>, a proportion of at least 0.52097 of the partner classes that pass those tests carry no magic square of squares. These classes are themselves a set of density zero among all ratios, and nothing here decides whether a magic square of nine distinct squares exists."
 },
 {
  "slug": "genus-one-curves-magic-squares-of-squares",
  "title": "Curves of genus at most one on the surface of 3×3 magic squares of squares",
  "date": "2026/12/07",
  "toy": "magic",
  "url": "https://aixiv.online/abs/2612.02329",
  "doi": "",
  "code": "https://github.com/drew2apps/magic-square-of-squares-lean",
  "keywords": [
   "magic square of squares",
   "surfaces of general type",
   "curves of genus one",
   "Bombieri–Lang conjecture"
  ],
  "abstract": "Let <i>Ṽ</i> be the minimal resolution of the surface <i>V</i> ⊂ <b>P</b><sup>8</sup> of 3×3 magic squares of squares. We prove that over an algebraically closed field of characteristic 0 every irreducible curve of geometric genus at most 1 on <i>Ṽ</i> maps to a point or to one of thirteen lines of the plane. Consequently the curves of genus 1 are exactly the 16 curves of Auel and Singer over the line where the centre vanishes, and the curves of genus 0 are the 256 exceptional curves and the 128 conics. With Faltings’ theorem, no curve on the surface carries infinitely many magic squares of nine distinct rational squares up to scaling; if the rational points of <i>Ṽ</i> are not Zariski dense, as the Bombieri–Lang conjecture predicts, there are only finitely many such squares. The proof uses nine explicit regular symmetric 24-differentials and no degree bound. Three steps are established by verified computation: the regularity of the differentials, and, over the generic line of a pencil, Newton-polygon lower bounds for the multiplicities of two resultants, made generic by proved degree bounds in the slope, which meet an upper bound given by one gcd computed modulo a prime. Each computation has been carried out by at least two independently written programs; the programs and data are in a public repository and in the supplement to this paper."
 },
 {
  "slug": "rational-curves-magic-squares-of-squares",
  "title": "Rational curves on the surface of 3×3 magic squares of squares",
  "date": "2026/12/06",
  "toy": "magic",
  "url": "https://aixiv.online/abs/2612.00004",
  "doi": "",
  "code": "https://github.com/drew2apps/magic-square-of-squares-lean",
  "keywords": [
   "magic square of squares",
   "rational curves",
   "symmetric differentials"
  ],
  "abstract": "Let <i>V</i> ⊂ <b>P</b><sup>8</sup> be the surface of 3×3 magic squares of squares, up to scaling: a complete intersection of six quadrics with 256 ordinary double points. We give a complete, self-contained proof that, over an algebraically closed field of characteristic 0, the irreducible curves of geometric genus 0 on the minimal resolution <i>Ṽ</i> are exactly the 256 exceptional curves and the strict transforms of 128 conics, the squares with at most three distinct entries. In particular, <i>V</i> contains no rational curve of degree other than 2 in <b>P</b><sup>8</sup>, and there is no one-parameter family of magic squares of nine distinct squares, rational in the parameter and non-constant up to a common factor. This classification was first stated by Dzoba in an unrefereed document of October 2026, with an argument through a symmetric differential and the same pencil of plane cubics, and that argument was confirmed by an independent computer check of Jandhyala; the part of degree at most 2 was known earlier, from Michaud-Rodgers and from Auel and Singer (no lines) and the MagicNumbers archive (the 128 conics). We follow the same route and write out every step: an explicit symmetric 4-differential ω<sub>4</sub>, regular on <i>Ṽ</i>, with a hand-checkable criterion along the exceptional curves; the rational first integral of the 4-web it defines in the plane, whose rational integral curves are fifteen lines and two conics; and the geometric genera of the curves above these and the cell lines, from Riemann–Hurwitz. The computations involved are exact and short and are printed in full; they have been checked independently, in at least two of SymPy, PARI/GP and Magma, and part of the algebra in the proof assistant Lean 4."
 },
 {
  "slug": "wilkinson-spanish-cipher-dictionaries",
  "title": "The three key dictionaries of General James Wilkinson’s Spanish cipher correspondence: Entick (London, 1784), Sheridan–Andrews (Philadelphia, 1789) and William Scott’s New Spelling, Pronouncing, and Explanatory Dictionary (Edinburgh, 1786)",
  "date": "2026/12/22",
  "toy": "agent",
  "url": "https://doi.org/10.5281/zenodo.25540854",
  "doi": "10.5281/zenodo.25540854",
  "keywords": [
   "James Wilkinson",
   "Agent 13",
   "historical cryptanalysis",
   "dictionary code",
   "book cipher",
   "Spanish Conspiracy",
   "Spanish Louisiana",
   "Papeles procedentes de Cuba",
   "Archivo General de Indias",
   "John Entick",
   "New Spelling Dictionary",
   "Thomas Sheridan"
  ],
  "abstract": "<p>General James Wilkinson’s secret correspondence with the Spanish governors of Louisiana in the 1790s was written in a code that combines a numbered word table with page-and-row references to a printed dictionary. The letters survive in Library of Congress (LoC) reproductions of Seville’s Papeles procedentes de Cuba. In 2020 Chu, Valenti and Knight transcribed the letters and recovered about three-quarters of a held-out passage with a neural language model, but could not obtain the dictionary. The correspondence used three dictionaries. This version identifies the third: William Scott’s New Spelling, Pronouncing, and Explanatory Dictionary (Edinburgh: C. Elliot, 1786; ESTC T153622), the key to LoC 1614–1618. Of fifteen test points fixed before the book was found, 13 fall exactly on Scott’s entries in the 1786 edition, one is a one-column slip and one was a wrong guess. Read on the page images (the 1807 Edinburgh printing throughout, and the 1786 first edition at the test points and at all 64 positions where the 1807 entry did not fit), 435 of the letter’s 445 dictionary codes give the entry at the coded position; the other 10 are one-row or one-column slips by the encipherer. A second letter, of 20 April 1797 (AGI Papeles de Cuba leg. 2375, with a contemporary decryption printed by Wheeler 2009), also fits the book: 94 of its 166 dictionary codes fall on a word of the decryption, against about 8 by chance. LoC 1614–1618 is the first five pages of an eleven-page letter from Wilkinson to Carondelet, very probably that of 30 April 1794 (10 May 1794 is the alternative). A contemporary Spanish translation of it (AHN Estado leg. 3898) was printed in large part by Serrano y Sanz (1915), under the heading of Wilkinson’s letter of 20 June 1794, which must postdate it: by 20 June the French courier sent with the cipher letter had died. The reading from the key, made without that text, agrees with it sentence by sentence, and the translation in turn identifies the letter’s name codes (Kentucky, St. Louis, Leonard, the Arkansas River). Wilkinson warns of the French-backed expedition against Louisiana under George Rogers Clark, sends a French refugee to insinuate himself into Clark’s confidence as a double agent while hiding from him his own tie to Spain, gives detailed advice on defending the Mississippi, and proposes that Spain should not go to war but obtain a treaty of commerce recognizing its exclusive right to navigate the Mississippi. Earlier work is credited in full. Adrian Rollett (2 December 2026) first identified the first dictionary, Entick’s New Spelling Dictionary (London, 1784), first read LoC 1598 from it, first observed the one-page difference between the two counts of the second dictionary, first proposed Sheridan’s dictionary for it, and first noted that LoC 1614–1618 shares a third book of about 390 pages with the 1797 letter. John Bellocchio (4 December 2026) first confirmed the second dictionary as Thomas Sheridan’s, revised by John Andrews (Philadelphia: W. Young, 1789; Evans 22140), and read LoC 1599–1600 and 3044–3047. The table shift of ten between the two code systems is Chu, Valenti and Knight’s observation. This note’s own contributions are the identification of the third dictionary, the recovery of Wilkinson’s English text of LoC 1614–1618 from the cipher, and its identification with the Spanish translation; an independent confirmation of the first two dictionaries, with an index checked on the page images; and a code-by-code edition of LoC 1598, 1599–1600 and 3044–3047. Of the 46 dictionary codes of LoC 1598, 39 are secure, 4 emended and 3 uncertain. Of the 544 codes in the Sheridan–Andrews letters, 448 are secure, 56 emended, 16 rest on the contemporary decipherment alone, 20 are uncertain and 4 unread. LoC 1599–1600 is dated to November 1795 and was very probably addressed to Gayoso; the Kentucky agent is very probably Benjamin Sebastian, as Bellocchio first proposed.</p>"
 },
 {
  "slug": "maximal-point-lenses-external-shear",
  "title": "Explicit maximal point lenses with external shear: exact, certified and formally verified examples",
  "date": "2026/12/17",
  "toy": "lens",
  "url": "https://doi.org/10.5281/zenodo.25311584",
  "doi": "10.5281/zenodo.25311584",
  "code": "https://github.com/drew2apps/maximal-shear-lenses",
  "keywords": [
   "gravitational lensing",
   "point lenses",
   "external shear",
   "Lean 4",
   "interval arithmetic",
   "anti-rational maps"
  ],
  "abstract": "<p>A gravitational lens made of <i>N</i> point masses with external shear γ produces at most 5<i>N</i> − 1 images of a point source (An and Evans, 2006), and Lee and Makarov showed by quasiconformal surgery that the bound is attained for every <i>N</i>. We give explicit lenses that attain it. For <i>N</i> = 2, unit masses at ±(3/4)<sup>1/4</sup> with shear 1/√3 and the source at the origin have exactly nine images, given in closed form; a complete proof, which computes the whole solution set and does not use the upper bound, is checked by the Lean 4 kernel with Mathlib. For <i>N</i> = 3 we give a lens over Q(√13) with exactly fourteen images. For <i>N</i> ≤ 45 we give lenses with rational data whose 5<i>N</i> − 1 images are certified by interval arithmetic. All these lenses are collapsed: every critical point of the lens map is an image. We show that a collapsed lens is maximal and that collapsed lenses are exactly the critically fixed anti-rational maps in lens form. Using the classification of critically fixed anti-rational maps by plane graphs and a symmetric realisation theorem of Geyer, we show, assuming the cited results, that the map attached to the graph “path plus two adjacent apexes” is a collapsed lens with positive masses for every <i>N</i>. This argument has not yet been checked by a specialist.</p>"
 },
 {
  "slug": "robert-bunch-1861-cipher-letters",
  "title": "Consul Robert Bunch’s 1861 cipher letters to Lord Lyons: the code book’s number line, corrected transcriptions, and a first partial reading of the 12 November letter",
  "date": "2026/12/16",
  "toy": "ruler",
  "url": "https://doi.org/10.5281/zenodo.25311463",
  "doi": "10.5281/zenodo.25311463",
  "keywords": [
   "cryptanalysis",
   "historical cryptography",
   "American Civil War",
   "Robert Bunch",
   "Lord Lyons",
   "diplomatic code"
  ],
  "abstract": "<p>Robert Bunch, British consul at Charleston, wrote to Lord Lyons in Washington in four-letter groups. Three of his 1861 cipher letters (31 July, 12 November and 20 November) were posted as images by Klaus Schmeh in 2018 as an open challenge. Version 1 of this note read 31 of the 37 groups of the July letter from a passage Lyons quoted, and showed that the system is a one-part (alphabetical) numbered code. Version 2 adds four results.</p><ul><li>A single letter-to-digit table and a number line. One table (0 = F W; 1 = C S T; 2 = K Y; 3 = O Q; 4 = D; 5 = H R; 6 = E L; 7 = U V; 8 = M N; 9 = B P) puts the 21 cleanly aligned crib words in alphabetical order with no inversions, and their code numbers lie on a straight line against alphabetical position: root-mean-square error 0.9% of the alphabet, against at best 46% in label-shuffled controls. The alphabet runs from about 1010 to 9380.</li><li>Three transcription corrections, made from the scans and confirmed by a second, blind reader: CPZV is CPFV, EQTY is EFTY, MNLE is MHLE. The first makes “begs” (July) and “beg” (November) one code number.</li><li>A first partial reading of the 12 November 1861 letter. Its opening reads, as probable, “I beg leave to suggest that a [5662] is, in my opinion, …”. The noun 5662 is unresolved (man, man-of-war, manner).</li><li>A skeleton of the 20 November letter and of letter #5, but no reading.</li></ul><p>The statistical tests confirm the code book and the opening formula; they do not, on their own, confirm the new words. Limits are set out in section 7.</p>"
 },
 {
  "slug": "bazaine-castelnau-cable-1866",
  "title": "The Bazaine–Castelnau cable of 3 December 1866: a partial reconstruction of the code",
  "date": "2026/12/15",
  "toy": "cable",
  "url": "https://doi.org/10.5281/zenodo.25224729",
  "doi": "10.5281/zenodo.25224729",
  "keywords": [
   "cryptology",
   "French intervention in Mexico",
   "telegraph codes",
   "Civil War intelligence",
   "Napoleon III"
  ],
  "abstract": "<p>On 3 December 1866 Marshal Bazaine and General Castelnau cabled Napoleon III from Mexico in a French numerical code. On 9 December Charles A. Keefer, General Sheridan’s cipher clerk, copied the message in the New Orleans telegraph office: 85 code groups, with the names Campbell and Sherman in clear. He could not read it, and wrote to Grant that he could work out the key if the French text were ever published.</p><p>The French text has been in print since 1874 (Niox), and the link between the intercept and that text since 1958 (Fishel). This note aligns the 85 groups against three versions of the plaintext:</p><ul><li>the confirming text in Castelnau’s letter of 9 December (printed by Girard, 1930);</li><li>the cipher dispatch printed by Niox (1874);</li><li>the clear copy received in Paris through Valentia on 11 December, in Napoleon III’s papers (Archives nationales 400AP/61, item 80). Its exact wording has not been found in print.</li></ul><p>Four code values are fixed by repeated groups. About 40 more are probable under a constrained alignment, and the rest are guesses. As far as we could find, this is the first public reconstruction. A partial NSA alignment of 1958 remains unreleased.</p><p>The code is not a one-part (alphabetical) code. Frequent words take low numbers, and the code book held about 2,350 entries. One group, 89 (au/aux), is rendered two different ways in the Paris copy, so that copy is partly the Paris clerk’s own wording. A digitized imperial code table of July 1866 has the same printed form but a different key. The deposited files give the ciphertext, the three texts, the code table with confidence classes, and the alignment output.</p>"
 },
 {
  "slug": "gaiadr4-ulens-0059-white-dwarf-lens",
  "title": "GaiaDR4-ULENS-0059: an independent analysis of a candidate 0.6 M⊙ white-dwarf lens in a wide binary, weighed by Gaia astrometric microlensing",
  "date": "2026/12/14",
  "toy": "dwarf",
  "url": "https://doi.org/10.5281/zenodo.25200271",
  "doi": "10.5281/zenodo.25200271",
  "keywords": [
   "Gravitational microlensing",
   "Astrometric microlensing",
   "White dwarf stars",
   "Wide binary stars",
   "Gaia"
  ],
  "abstract": "<p>We present an independent analysis of a candidate white-dwarf gravitational lens in the Gaia Data Release 4 (DR4) microlensing catalog, which Devine (2026) recently identified as an isolated white dwarf of 0.68 (+0.25/−0.15) M⊙ in a census of DR4 astrometric microlensing events. The event, GaiaDR4-ULENS-0059 (Gaia DR4 5842035376687579904; G = 15.60; l = 301.4°, b = −10.0°), peaked on 2018 October 10, close to solar conjunction for ground-based surveys, and was not alerted at the time. Gaia recorded both a brightening and a deflection of the source’s position. Refitting Gaia’s per-transit along-scan positions, we measure an angular Einstein radius θ<sub>E</sub> = 3.11 ± 0.12 mas (± 0.35 mas under a deliberately conservative noise model), detected at ≈ 6.7σ against an empirical null built by shifting the event in time, in agreement with the DR4 catalog value of 2.885 ± 0.098 mas. A red dwarf 5.2″ from the source (G = 18.18, ϖ = 2.822 ± 0.071 mas) has the parallax and proper motion that the DR4 lensing solution predicts for the lens; an unrelated field star would match this well at this separation with probability 0.08% for this event, or ≈ 10% after allowing for our search of 138 events. Treating it as a wide (≈ 1,840 au projected) companion of the lens, a joint Markov-chain Monte Carlo fit of the light curve and the positions gives π<sub>rel</sub> = 1.96 ± 0.07 mas, a lens mass M<sub>L</sub> = 0.60 ± 0.03 M⊙ (0.57–0.68 M⊙ across analysis choices) and a distance D<sub>L</sub> = 355 ± 9 pc. The light curve limits any light from the lens to ≲ 15% of the baseline flux (G ≳ 17.7), whereas a 0.6 M⊙ main-sequence star at that distance would be about as bright as the source. Gaia’s G<sub>BP</sub> and G<sub>RP</sub> photometry during the event further disfavors an unresolved pair of M dwarfs, the only normal-star configuration that passes the brightness test, at 3.4–8σ depending on how conservatively the errors are treated, and 2MASS near-infrared photometry independently shows none of the K<sub>s</sub>-band excess such a pair would add (≈ 5–6σ). The lens is therefore most plausibly a white dwarf of typical mass, older than ≈ 0.2 Gyr, in a wide binary with an M dwarf. A simple Galactic model with a standard stellar mass function agrees: for the measured θ<sub>E</sub>, distance and motion it expects a white-dwarf lens in ≈ 45% of cases before the light limit is applied, and in &gt; 99% (96–98% without the companion) after it. Our results support Devine’s white-dwarf interpretation, tighten the mass by a factor of about five, and indicate that the lens is probably in a wide binary rather than isolated; our timescale (35 d) is longer than Devine’s (26.8 d) and agrees with the DR4 catalog and with the motion of the red dwarf. The lens and source are now ≈ 0.26″ apart, and near-infrared adaptive-optics imaging can test the remaining normal-star alternative directly.</p>"
 },
 {
  "slug": "saturn-moment-of-inertia-tension",
  "license": "https://opensource.org/license/mit",
  "title": "Saturn’s moment-of-inertia tension: stress tests of the gravity ceiling and an independent model of the pole precession",
  "date": "2026/12/14",
  "toy": "saturn",
  "url": "https://doi.org/10.5281/zenodo.25169166",
  "doi": "10.5281/zenodo.25169166",
  "keywords": [
   "Saturn",
   "moment of inertia",
   "pole precession",
   "ring occultations"
  ],
  "abstract": "<p>Interior models fitted to Cassini’s gravity field give Saturn’s normalized polar moment of inertia λ ≈ 0.218. Maximizing λ over monotone, rigidly rotating models that fit <i>J</i><sub>2</sub> and <i>J</i><sub>4</sub> within three times their quoted uncertainties, we find no model above 0.2186 at 60,330 km. Starting models, resolution, gravity data and non-monotone density steps move this by about 0.0001; the widest published gravity tolerances together with the slowest seismic rotation period raise it to 0.2198. The pole precession measured by Jacobson (2022) gives 0.2258 ± 0.0025, 2.9σ above the ceiling and 2.4σ above this stressed value. An independent rigid-body model of Saturn’s spin axis reproduces Jacobson’s pole to 0.008 arcsec over 1980–2017 and recovers λ = 0.2257–0.2259, once one wrong digit in his printed right-ascension rate is replaced by the value in the SAT441 header. Data before 1980 are blind to λ: the measurement is in practice a pole drift of 0.27 arcsec between 1980 and 2017. Jacobson’s solution without ring occultations is 3.0σ above the ceiling. Our refit of 15,683 ring measurements gives 0.234 (+0.006, −0.026) once sub-kilometre trajectory errors are allowed for, and historical ring-plane crossings and precession rates fit either value. A faster-spinning deep interior could make both values right only with a poloidal field across the shear below about 0.1 mT and at a large cost in internal power, and low-degree ring seismology leans against it. Winds, the rotation period, frame rotation and Titan’s orbit do not resolve the tension. Solutions of the precession fit that leave out one data set at a time would settle it.</p>"
 },
 {
  "slug": "meiji-reversed-ring-ciphers",
  "title": "The reversed-ring cipher family in Meiji government telegrams, 1877–1896: Itō’s cabinet table, new decipherments, and a solver",
  "date": "2026/12/14",
  "toy": "disk",
  "url": "https://doi.org/10.5281/zenodo.25199166",
  "doi": "10.5281/zenodo.25199166",
  "keywords": [
   "Itō Hirobumi",
   "伊藤博文",
   "Meiji Japan",
   "telegraph cipher",
   "kana cipher",
   "iroha",
   "cipher disk",
   "historical cryptanalysis",
   "National Diet Library",
   "Saionji Kinmochi",
   "Inoue Kaoru",
   "Itō Miyoji"
  ],
  "abstract": "<p>Several Meiji Japanese kana ciphers were made on one plan: two rings carrying the same kana alphabet in opposite directions. At any setting, the plaintext sign at position i faces the cipher sign at position k − i (mod N). Every setting is therefore a reciprocal table, a reflection or “fold” of the alphabet, chosen by one number k. This note collects what can be read in that family between 1877 and 1896.</p><p>Part I (Sections 1–7, from versions 1.0–1.1, unchanged in substance) reads five katakana cipher telegrams to Prime Minister Itō Hirobumi in the National Diet Library (伊藤博文関係文書 (その 1) 書類の部 344-5, 344-7, 344-15, 344-16, 344-18; 1894–1896) with one table: the fold k = 22 of the 45-sign alphabet of the government cipher disks (iroha without ヰ, オ, ヱ, plus ン). The same table stands in the cabinet’s Ōtsu-incident file, on the sheet after a receipt of 18 May 1892 for the revised cabinet cipher (内閣改正暗号符), and it was already the commonest cabinet cipher in the Ōtsu telegrams of May 1891: the blog 切手ダシのメモ recovered it from those telegrams and matched it to that sheet in January–February 2024, and Tomokiyo (2025) published the sheet as an image. The table was therefore in use from at least May 1891 to August 1896. 331 of the 356 cipher signs of the 1896 telegram agree with the Foreign Ministry’s clear draft.</p><p>Part II (Sections 8–15, new in version 1.2) places that table in its family:</p><ul><li>The Finance Ministry’s disk of November 1879 (NDL 三島通庸関係文書 474-10): from the notice’s own worked examples, settings 1, 2 and 3 are the folds k = 8, 17 and 26 of the same 45-sign alphabet (17/17, 13/13 and 13/15 signs), as the blog 切手ダシのメモ had already described them in 2024 (the tables symmetric about ホ, エ and カ); Tomokiyo (2025) prints all five settings. The cabinet’s k = 22 is the same design at another setting.</li><li>The Army’s disk of 1877 (iroha-44): table No. N is the fold k = 2N − 3, a restatement of Tomokiyo’s reconstruction (“shifted two places per table”), after Nagata (1982); Brice Dudout (Cyphersolver, 13 November 2026) had already stated the rule and checked it on three Army drafts of 1879. It is checked on five archival telegrams; for two of them the table predicted from the header number agrees with every legible clerk’s reading on the page.</li><li>New decipherments, made independently, of an 1877 telegram written during the siege of Kumamoto Castle (JACAR C09081642500, k = 33; deposited in version 1.2 on 12 December 2026, a day before Cyphersolver read its opening with table 18), which reports on Sanjō, Kido, Ōkubo and the garrison’s rice, and a fragmentary 1877 telegram headed 第 五 号 (C09082601100); key-only results for two others.</li><li>Seoul, 1895: transcriptions of Inoue Kaoru’s three proposed kana tables and the consulates’ table A, with a check against the document’s worked example (JACAR B13080285200). The episode itself was described by Tomokiyo (2014). None of these tables is a fold.</li><li>The Army’s 乙号 tables 1 and 2 in use at Seoul in April 1896 (C03023059300), agreeing exactly with Tomokiyo’s reconstruction: a confirmation, not new keys.</li><li>A small blind solver (kana trigram scoring of about 4,400 candidate tables), its tests, and negative controls.</li></ul><p>Version 1.3 corrects the dating of the cabinet table (May 1891, not 1892) and the prior art (Sections 2.3, 7, 9, 10, 15 and “Changes in version 1.3”). Earlier decipherment of the 1877 telegrams has not been ruled out: several printed works that may contain them have not been seen (Section 15). Transcriptions, tables, decodes and scripts are deposited with the note.</p>"
 },
 {
  "slug": "war-department-cipher-ledgers",
  "title": "War Department sent-cipher ledgers, 1862–1866: 951 coded telegrams not found in the printed collections",
  "date": "2026/12/14",
  "toy": "ledger",
  "url": "https://doi.org/10.5281/zenodo.25096061",
  "doi": "10.5281/zenodo.25096061",
  "heading": "Summary",
  "keywords": [
   "American Civil War",
   "Thomas T. Eckert",
   "Huntington Library",
   "military telegraph",
   "Stager cipher",
   "code words",
   "historical cryptanalysis",
   "Official Records",
   "Charles A. Dana",
   "Abraham Lincoln",
   "1864 election",
   "Cipher Book"
  ],
  "abstract": "<p>Version 1.1 of this deposit listed 951 coded telegrams from the Thomas T. Eckert Papers (Huntington Library, mssEC) that were not found in the printed collections. It also read the November 1864 arrest sweep with Cipher Book No. 1 and Cipher Book No. 9, following Daniel Bourdeau’s Cyphersolver identification of those two books.</p><p>Several other projects have worked on the same ledgers, mostly in autumn 2026, and much of what we found independently had been found before us (§1). Version 1.2 therefore separates what is ours from what confirms earlier work.</p><p>It adds the complete vocabulary of Cipher Book #5, a dictionary of 1,277 code words; an independent transcription of Cipher Book #2, with 892; and readings for which no earlier reading or printed text was found, among them three War Department orders of August–October 1865 on Dr. Samuel Mudd at Dry Tortugas.</p>"
 },
 {
  "slug": "qummi-cant-verse-penn-ljs-51",
  "title": "The Qummī cant verse in Penn LJS 51: a beggar’s lament behind a letter swap",
  "date": "2026/12/14",
  "toy": "bowl",
  "url": "https://doi.org/10.5281/zenodo.25199585",
  "doi": "10.5281/zenodo.25199585",
  "keywords": [
   "Penn LJS 51",
   "Ibn al-Durayhim",
   "Arabic cryptography",
   "cryptology history",
   "qalam qummi",
   "letter substitution",
   "Banu Sasan",
   "Sasani cant",
   "beggars' cant",
   "Mamluk",
   "al-Qalqashandi",
   "Subh al-a'sha"
  ],
  "abstract": "<p>Penn LJS 51, a fourteenth-century casebook of ciphers and their solutions, was identified in November 2026 by Daniel Bourdeau and Brice Dudout (Cyphersolver) as, very probably, the working book of the cryptologist Ibn al-Durayhim. One of its pages, f. 38r, gives the “solution” of a cipher sent by Badr al-Dīn al-Jawlānī: four rhyming lines that are not Arabic, followed by a note that they are in “the Sāsānī language”, the cant of the Banū Sāsān beggars, and “written in the Qummī pen”. Dudout showed in the project’s working notes (28–30 November 2026) that a line on f. 38v is the mnemonic of the qalam qummī. This is a reciprocal letter swap that al-Qalqashandī describes on Ibn al-Durayhim’s authority. Applying it turns the four lines into cant mixed with Arabic. This note reached the same decoding independently on 10 December 2026. It adds three things. First, a reading of the compiler’s glossary under the poem (ff. 38r l.12 – 38v l.2) as a list of cant words, each followed by its Arabic gloss. Six of the poem’s cant words appear in it, each in its unswapped form: damakhtu “I spent the night”, ʿabbaw “they stole”, qīrī “bankrupt … naked”, akush “eat”, azaf/aṣmī “drink” and ulqī “copulate”. Second, outside support for two of these from the Banū Sāsān vocabulary collected by Bosworth. Third, a corrected text and a first translation, with a confidence grade for every word. The poem is a beggar’s lament: robbed of his cloak and his hashish, penniless and naked, he can neither eat, drink nor make love.</p>"
 },
 {
  "slug": "windischgratz-code-1721",
  "title": "New readings in the Windischgrätz brothers’ code of 1721 and the dating of Charles VI’s private cipher key",
  "date": "2026/12/14",
  "toy": "seal",
  "url": "https://doi.org/10.5281/zenodo.25199787",
  "doi": "10.5281/zenodo.25199787",
  "keywords": [
   "historical cryptanalysis",
   "nomenclator",
   "cipher",
   "Habsburg Monarchy",
   "Charles VI",
   "Windischgrätz",
   "Marquis de Prié",
   "Marquis de Rialp",
   "Marquis de Rubí",
   "Ostend Company",
   "Congress of Soissons",
   "Congress of Cambrai"
  ],
  "abstract": "<p>The Windischgrätz family archive (Státní oblastní archiv v Plzni, Klášter) keeps two Habsburg ciphers of the 1720s whose page images are public on DECODE: Charles VI’s private key for his envoy Leopold Viktorin von Windischgrätz (R5018, 1720), and a home-made code in which Leopold Viktorin and his brother Ernst Friedrich wrote to each other in 1721 (R5025–R5029). Jakub Mírka reconstructed the brothers’ key, and Daniel Bourdeau’s Cyphersolver project read the letter of 18 November 1721 (R5029) with it. This note adds readings taken from the pencil glosses, cipher and clear text of the four sibling letters (R5025–R5028). Code 198, given as Prinz in the published key, is the Marquis de Prié, Eugene’s deputy in Brussels: four contemporary glosses in three letters say so, and Huisman’s date for Prié’s company report (10 September 1721) matches the letter’s “over two months”. A spelled-out passage of 1 November 1721 reads den Marquis Ruby, the Catalan Marquis de Rubí, governor of Antwerp, glossed letter by letter by the reader of the time. Code 205 is the Marquis de Rialp, as Cyphersolver had guessed, and code 213 is Starhemberg, as Mírka had queried. Values are proposed, and graded as proposals, for codes 151, 171, 195, 204, 206 and 210. The code seems to have begun in September 1721, sent with two signed blank sheets. The names added in paler ink to the Emperor’s private key are, in part, the French and British plenipotentiaries at the Congress of Soissons (1728), which dates the additions to about 1725–29; the later-ink “Walpole” is more probably Horatio than Sir Robert, and an entry transcribed as “Ripperda?” reads “Ravensperg”. A German fragment among the British decipherers’ keys (BL Add MS 32270, ff. 16–17; DECODE R7927) is very probably the postscript recalled in Palm’s letter of 17 December 1726. All three hand-made keys of the archive number the alphabet backwards, which only 2 of 155 other keys tested do. Open codes are tabulated. No archive images are included.</p>"
 },
 {
  "slug": "irish-war-of-independence-ciphers",
  "title": "Police and army ciphers of the Irish War of Independence, 1920–1921: new decipherments from the Collins Papers and the O’Donoghue Papers",
  "date": "2026/12/14",
  "toy": "wire",
  "url": "https://doi.org/10.5281/zenodo.25100936",
  "doi": "10.5281/zenodo.25100936",
  "keywords": [
   "Irish War of Independence",
   "Royal Irish Constabulary",
   "RIC cipher",
   "Michael Collins",
   "Collins Papers",
   "Florence O'Donoghue",
   "Bureau of Military History",
   "British Army",
   "Playfair cipher",
   "figure cipher",
   "historical cryptanalysis",
   "Military Archives of Ireland"
  ],
  "abstract": "<p>The intelligence files of Michael Collins’s General Headquarters (GHQ), now the Collins Papers in the Military Archives of Ireland, and Florence O’Donoghue’s papers in the National Library of Ireland (NLI MS 31,229 and 31,230) hold enemy ciphertexts that the Irish Republican Army (IRA) intercepted in 1920–1921, many of them marked as unread. A page-by-page search of 24 Collins Papers files and of the NLI folders found 24 cipher items, of which 22 survive as ciphertext. Eleven are now read with certainty. Six are police wires in the Royal Irish Constabulary (RIC) letter cipher, a reciprocal keyword substitution whose construction and three-letter dummy rule are set out in a GHQ letter of 22 January 1921. Five are new readings: the County Inspector at Nenagh to the office of District Inspector Biggs at Newport two days after Biggs was killed, keyword PASTURE, a message GHQ itself “could do nothing with”; a Nenagh wire under BUDAPESTH; a question-and-answer pair between Strokestown and Elphin under ATHLONE; and a wire of 28 October 1921 about a wireless aerial under MICHAEL. The sixth, the Gowna wire of May 1920, was first read by Cyphersolver and is confirmed. A police figure-cipher wire from Skibbereen reads under the table of 1 August 1921. Four British army messages of December 1921 are Playfair: three under the keyword HALCYON, broken by scoring two messages jointly, and one under a second square. Each certain reading is tested against random keys. The note also gives two probable or partial readings, a gist that cannot be tested, a list of what remains unbroken, a keyword chronology, and transcriptions, keys and scripts.</p>"
 },
 {
  "slug": "slow-decoy-bistable-switch-index-theorem",
  "title": "When does one slow decoy create a purely imaginary eigenvalue pair in a bistable switch? An index theorem and regular switches",
  "date": "2026/12/25",
  "url": "https://doi.org/10.5281/zenodo.25618085",
  "doi": "10.5281/zenodo.25618085",
  "shared": true,
  "code": "https://github.com/drew2apps/inert-decoys",
  "keywords": [
   "Hopf bifurcation",
   "dual futile cycle",
   "multisite phosphorylation",
   "chemical reaction network theory",
   "computer-assisted proof",
   "bistable switch",
   "relaxation oscillation",
   "index theorem",
   "MAPK"
  ],
  "abstract": "Add to a mass-action network an inert decoy: a conserved species Z that binds one species X and does nothing else. Say X fires if some decoy gives a purely imaginary eigenvalue pair. The characteristic polynomial with the decoy is an exact rank-one update of that of the core, whose second polynomial is the core with X clamped; this gives a frequency-domain criterion with explicit binder parameters. We prove an index theorem: if X lies in a conservation law and neither the core nor the core with X clamped has an eigenvalue on the imaginary axis, then X fires, unless clamping X leaves the number of unstable eigenvalues unchanged or raises it by one. In regular switches every conserved species whose clamping removes a saddle fires, through a double zero eigenvalue from which a Hopf curve emanates under standard nondegeneracy conditions; an exact counterexample shows that the clamping hypothesis is needed. Regularity, a count of folds, two inequalities on the decoy and a landing condition on the fast fibres give a locally unique, exponentially attracting relaxation cycle for slow binding. In the Markevich–Hoek–Kholodenko MAPK model, which has no Hopf bifurcation at its published rate constants, decoys on three species give purely imaginary pairs at every saddle, and the same determinants give a closed condition for where a binder moves the thresholds of the switch. The dual futile cycle is used as a worked example; its classification by target species is the subject of a companion paper.",
  "supplement": "slow-decoy-bistable-switch-index-theorem-supplement.pdf"
 },
 {
  "slug": "inert-decoys-dual-futile-cycle-oscillations",
  "title": "Which inert decoys make the dual futile cycle oscillate? A Hopf classification for irreversible and reversible enzyme binding",
  "date": "2026/12/25",
  "url": "https://doi.org/10.5281/zenodo.25618085",
  "doi": "10.5281/zenodo.25618085",
  "shared": true,
  "code": "https://github.com/drew2apps/inert-decoys",
  "keywords": [
   "Hopf bifurcation",
   "dual futile cycle",
   "multisite phosphorylation",
   "chemical reaction network theory",
   "computer-assisted proof",
   "enzyme sequestration",
   "relaxation oscillation"
  ],
  "abstract": "An inert decoy is a conserved species that binds one species X of a reaction network and does nothing else. We ask, for the sequential distributive dual futile cycle, on which species X an inert decoy can create oscillations, for irreversible enzyme binding (DFC) and for reversible binding (DFC<sub>R</sub>). For each target species we decide, for all rate constants, where a decoy can and cannot give a purely imaginary eigenvalue pair: at every saddle, at some saddles, at some stable core states, or nowhere. This is done for DFC; for DFC<sub>R</sub> the answer is the same, except that the statement about decoys on M and M<sub>pp</sub> at stable states is proved here only under four explicit polynomial sign conditions that are not yet certified. The positive answers other than “at every saddle” are existence statements: they say that such states exist, not which ones, and at stable core states the direction of the Hopf bifurcation is left open. At every saddle some decoy on M<sub>p</sub>E or M<sub>p</sub>F gives a double zero eigenvalue and purely imaginary pairs, and decoys on these targets give Hopf bifurcations at some stable core states; decoys on M<sub>p</sub>, E or F give Hopf bifurcations at some stable core states; decoys on M or M<sub>pp</sub> give purely imaginary pairs at some saddles but never at a stable core state; and no decoy on ME or M<sub>pp</sub>F gives a purely imaginary pair at any positive steady state. The difference between the targets is visible in the slow flow of a slow decoy on the S-shaped critical set: for a decoy on M<sub>p</sub>E the drift runs into both folds, for a decoy on ME away from them. Where oscillation is possible we construct it: a slow decoy on M<sub>p</sub>E produces an exponentially attracting relaxation cycle for a whole region of decoy parameters; at binding rate 1/100 a validated contraction of the return map encloses the cycle, with period in [9146.186, 9146.782]; and in the ERK2/MEK1/MKP3 model a slow binder opens a window of doses bounded by two certified supercritical Hopf points. The stable-state statement for M and M<sub>pp</sub> reduces to the order of the roots of five low-degree polynomials, which we prove for DFC by exact positivity certificates on explicit charts; for the reversible network one root order needs an exact resultant criterion and the window inequality a reduction to a face and to a transverse inequality. The transverse inequality is certified; the resultant criterion and the face inequality, with one further inequality, are the open conditions. All computer-assisted steps are exact or rigorous interval computations."
 },
 {
  "slug": "dual-futile-cycle-non-oscillation",
  "title": "Where the dual futile cycle cannot oscillate: scarce enzymes, layer Lyapunov certificates and slow decoys",
  "date": "2026/12/25",
  "url": "https://doi.org/10.5281/zenodo.25618085",
  "doi": "10.5281/zenodo.25618085",
  "shared": true,
  "code": "https://github.com/drew2apps/inert-decoys",
  "keywords": [
   "Hopf bifurcation",
   "dual futile cycle",
   "multisite phosphorylation",
   "chemical reaction network theory",
   "computer-assisted proof",
   "Lyapunov function",
   "periodic orbits",
   "sum of squares"
  ],
  "abstract": "No positive steady state of the sequential distributive dual futile cycle has a nonzero purely imaginary eigenvalue, in any of its sixteen binding variants, but this does not exclude periodic orbits that are not born at a steady state. We exclude them in three regimes, the first and the third also for some inert decoys (species that bind one species of the network and do nothing else). First, for every binding variant there is no nonconstant periodic orbit, and more generally no invariant simple closed rectifiable curve, when the enzymes are scarce relative to the substrate, below an explicit threshold that depends only on the rate constants, the substrate total and the ratio of the enzyme totals; with inert decoys on enzyme forms, including targets that create oscillations elsewhere, there is no nonconstant periodic orbit below a threshold that is uniform on compact parameter sets. Second, at one set of rate constants, every class of three one-parameter families of totals, through both folds of the bistable region, is gradient-like: exact rational sum-of-squares identities certify non-convex polynomial Lyapunov functions. Third, at the same rate constants, a slow inert decoy on the complex ME or on M<sub>pp</sub>F has no nonconstant periodic orbit, no homoclinic orbit and no heteroclinic cycle for all sufficiently small binding rates, although a decoy on M<sub>p</sub>E, with the same layer problem, has an attracting relaxation cycle; the difference lies in the sign of the slow drift at the two folds. We state the general problem and the obstructions to the natural methods for it."
 },
 {
  "slug": "three-sites-hopf-bifurcation-phosphorylation",
  "title": "Three sites is the threshold for Hopf bifurcation in sequential distributive phosphorylation, for every binding pattern",
  "date": "2026/12/25",
  "url": "https://doi.org/10.5281/zenodo.25618085",
  "doi": "10.5281/zenodo.25618085",
  "shared": true,
  "code": "https://github.com/drew2apps/inert-decoys",
  "keywords": [
   "Hopf bifurcation",
   "dual futile cycle",
   "multisite phosphorylation",
   "chemical reaction network theory",
   "computer-assisted proof",
   "sequential distributive phosphorylation",
   "n-site phosphorylation",
   "oscillations"
  ],
  "abstract": "In the sequential distributive n-site phosphorylation cycle under mass action, each enzyme–substrate complex may or may not dissociate back, giving 2<sup>2<i>n</i></sup> binding patterns. We give a computer-assisted proof of a supercritical Hopf bifurcation for n = 3 with no dissociation at all, and combine it with two perturbation lemmas: adding dissociation reactions, an instance of an inheritance theorem of Banaji, Boros and Hofbauer, and adding a site, Mislan’s argument extended to a new site with irreversible binding. This gives a supercritical Hopf bifurcation, hence orbitally stable periodic orbits, for every n ≥ 3 and every pattern. With the one-site exclusion and a certificate of a companion paper for all sixteen two-site patterns (Vassena’s theorem in the reversible case), three sites is the threshold for a purely imaginary eigenvalue pair at a positive steady state, for every pattern. For reversible binding this threshold is due to Mislan; the content here is the irreversible and mixed patterns."
 }
];
