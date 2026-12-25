// Papers with a page of their own at /papers/<slug>/, so Google Scholar can read them (it does not index Zenodo).
// The abstract is the one printed in the PDF. Each PDF is in papers/<slug>/. All five are CC BY 4.0.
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
 }
];
