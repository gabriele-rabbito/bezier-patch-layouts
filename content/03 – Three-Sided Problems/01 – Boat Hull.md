---
eyebrow: PATCH LAYOUT
title: Boat Hull
date: December 8, 2026
subtitle: The boat hull is a symmetric patch layout. Nearly half of it is formed by `PATCH α` (lateral surface) together with `PATCH γ/A` and `PATCH γ/B` (corner patches at the bow), all mirrored across the lengthwise symmetry plane, while `PATCH β`, a blend running from `PATCH α` to its mirrored counterpart, completes the layout.
preview: "[[boat-hull-overview-3.png]]"
---

>[!carousel]
>![[boat-hull-overview-1.png]]
>![[boat-hull-overview-2.png]]
>![[boat-hull-overview-3.png]]

---

![[boat-hull-view-1.png]]

==View 1== The lateral part of the boat hull is defined by four curves, as shown in `VIEW 1`: two longitudinal curves of degree 2, `CURVE A` (gunwale profile) and `CURVE B` (keel line), and two sections of degree 3, `CURVE C` (bow) and `CURVE D` (stern). The keel line lies on `SYMMETRY PLANE`, which divides the layout in half lengthwise. All four are joined end to end, except at the bow, where `CURVE A` overshoots the upper endpoint of `CURVE C` and continues until it touches its own symmetric counterpart on the plane.

---

![[boat-hull-view-2.png]]

==View 2== `VIEW 2` shows the gunwale profile, `CURVE A`, from above, with the section curves and the keel line omitted for clarity (see `VIEW 1`). It is of degree 2, the minimum required to obtain a curved shape that can never have an inflection point. With `P1` and `P3` fixed at the two ends, `P2` is left to describe the gunwale on its own: two `<arrow>`, one from each end, converge on it, the sign of a point that can be moved freely. **`CURVATURE GRAPH`** is smooth and nearly constant along the whole curve.

---

![[boat-hull-view-3.png]]

==View 3== `VIEW 3` presents the lateral side of the boat hull, seen slightly from above to better show its orientation, and focuses on the keel line, `CURVE B`. Like the gunwale profile in `VIEW 2`, it is of degree 2, the minimum required to achieve a curved shape. Its two end control points, `P4` and `P6`, are fixed, while `P5` is free to sculpt the curve. **`CURVATURE GRAPH`** is again smooth and nearly constant.

---

![[boat-hull-view-4.png]]

==View 4==  `VIEW 4`, a front view, highlights the shape of the two section curves. In `CURVE C`, `P7` and `P10` stay fixed, while `P8` is constrained to slide vertically and `P9` horizontally; `CURVE D` follows the same scheme, with `P11` and `P14` fixed, `P12` sliding vertically, and `P13` horizontally. The four inner points, each marked by `<arrow>`, are the ones used to sculpt the hull sections: on a curve, the arrow indicates a point to move and its sliding direction, so that the shape can be adjusted easily and with a clear logic. For both curves, degree 3 provides the best balance between this freedom and the need to set up the lateral patch to come, `PATCH α`, for tangency along both the gunwale and the keel line. Each **`CURVATURE GRAPH`** is smooth, with a single, clear peak.

---

![[boat-hull-view-5.png]]

==View 5== `PATCH α` forms the lateral surface of the boat hull and is constructed from `CURVE A`, `CURVE B`, `CURVE C`, and `CURVE D`, as shown in `VIEW 5`. It is a surface of degree 2 (U) by 3 (V), and its edges inherit the names of the curves that generate them: `EDGE A`, `EDGE B`, `EDGE C`, and `EDGE D`.

---

![[boat-hull-view-6.png]]

==View 6== `EXTRUSION A` is extruded upward from `CURVE A` (gunwale edge), while `EXTRUSION B` is extruded horizontally from the keel line toward the opposite half of the hull. These extrusions serve as matching guides for `PATCH α`, which is omitted for clarity in `VIEW 6`.

---

![[boat-hull-view-7.png]]

==View 7== `PATCH α` has the lowest degree in V (3) that allows two of its boundary regions to be tangent (**`G1`**) continuous, respectively along `EDGE A` (gunwale profile) and `EDGE B` (keel line), as shown in `VIEW 7`. The guide extrusions, `EXTRUSION A` and `EXTRUSION B`, make this continuity easy to achieve along the corresponding target edges. Though tangency along `EDGE A` is a deliberate stylistic choice rather than a strict requirement, the same continuity along the keel line is crucial for the symmetric halves of the boat hull to be inherently curvature (**`G2`**) continuous across their shared boundary once `PATCH α` is mirrored across `SYMMETRY PLANE` in `VIEW 8`. The control points marked by `<arrow>`, which satisfy tangency along the two edges, can be slid along their respective directions to sculpt the lateral portion of the hull while preserving this continuity.

---

![[boat-hull-view-8.png]]

==View 8== In `VIEW 8`, `PATCH α` is mirrored across `SYMMETRY PLANE`, preparing the start and end of a symmetric blend that runs from `PATCH α` to its mirrored counterpart, as shown in `VIEW 9`.

---

![[boat-hull-view-9.png]]

==View 9== `VIEW 9` shows a symmetric blend created from `EDGE C'` (upper portion of `EDGE C`) on `PATCH α` to the corresponding edge of its mirrored counterpart, `EDGE C' (MIRRORED)`. The new patch, `PATCH β`, meets both instances of `EDGE C'` with curvature (**`G2`**) continuity and is of degree 3 (U) by 5 (V). The control points marked by `<arrow>` are adjusted to sculpt the morphology of the bow while keeping this continuity along the edges within tolerance.

---

![[boat-hull-view-10.png]]

==View 10== The lower edge of `PATCH β` is named `EDGE E`. The aim is now to fill a three-sided hole in the bow, bounded by `EDGE E`, `EDGE C`, and its mirrored counterpart, `EDGE C (MIRRORED)`. Before the final patches can fill this region, some construction geometry is needed, starting with the key isocurves shown in `VIEW 10`. `ISOCURVE α-1` (degree 2) is extracted from `PATCH α` in the U direction, near the keel line, and `ISOCURVE β-1` (degree 3) from the center of `PATCH β`, also in the U direction: both serve as guides for the blend curves of `VIEW 11`, which will generate the final patch. `ISOCURVE α-2` (degree 3), taken from `PATCH α` in the V direction near the bow, will serve as a trimming curve that produces a natural edge on `PATCH α`, a cleaner basis for matching.

---

![[boat-hull-view-11.png]]

==View 11== `VIEW 11` introduces two blend curves. `CURVE F` connects to `ISOCURVE α-1` with flow (**`G3`**) continuity and to `EDGE C'` with curvature (**`G2`**) continuity, as its smooth **`CURVATURE GRAPH`** confirms, with a single clear peak toward the bow; it will serve both as a trimming curve for `PATCH α` and as a construction curve for `PATCH γ` (`VIEW 14`). `CURVE G`, similar to `CURVE F`, connects to `EDGE B` with flow (**`G3`**) continuity and to `ISOCURVE β-1` with curvature (**`G2`**) continuity, as its own **`CURVATURE GRAPH`** shows, and will also serve as a construction curve for `PATCH γ`. In both curves, `<arrow>` marks the control points responsible for the two levels of continuity. At this stage, `PATCH γ` is expected to need curvature (**`G2`**) continuity along the trimmed `EDGE F` (`VIEW 13`) and along `EDGE α-2`: setting up **`G3`** blend curves can help it meet this target in such a sensitive region, achieve a finer **`G0`** alignment along the trimmed edge, and ease the work of a patch that must satisfy continuity constraints along multiple boundaries.

---

![[boat-hull-view-12.png]]

==View 12== In `VIEW 12`, `CURVE F` and `ISOCURVE α-2` trim `PATCH α`, creating two new edges, each named after the curve that produces it. While `ISOCURVE α-2` yields a natural edge by definition, `CURVE F` generates a typical trimmed edge.

---

![[boat-hull-view-13.png]]

==View 13== As shown in `VIEW 13`, `EXTRUSION G` starts from `CURVE G` (`VIEW 12`) and extends horizontally toward the other half of the boat hull; its edge along `CURVE G` is `EDGE G`. Like `EXTRUSION A` and `EXTRUSION B` in `VIEW 6`, it serves as a guide extrusion, here to ensure that the final patches are tangent (**`G1`**) continuous across the symmetry plane, along `EDGE G`. `EDGE F` and `EDGE α-2`, the two new edges of `PATCH α`, take their names from the trimming curves.

---

![[boat-hull-view-14.png]]

==View 14== `PATCH γ` is constructed from `EDGE E'` (the half of `EDGE E` on one side of the symmetry plane), `EDGE F`, `EDGE G`, and `EDGE α-2`, as shown in `VIEW 14`; in some cases, `CURVE F` is used in place of the trimmed `EDGE F`, as it offers a cleaner parametrization. The patch is of degree 6 (U) by 5 (V). At this stage, the aim is tangency, to test what a single patch can achieve given the challenging continuity its boundaries require. `PATCH γ` is first matched to the natural edges and only then to the trimmed `EDGE F`, and it meets `EDGE E'`, `EDGE G`, and `EDGE α-2` with tangent (**`G1`**) continuity. Since the match with `EXTRUSION G` along `EDGE G` is tangent, the two patches into which `PATCH γ` will be divided (`VIEW 17`) are inherently curvature (**`G2`**) continuous with their symmetric counterparts across the symmetry plane once mirrored (`VIEW 20`). The control points marked by `<arrow>` can be slid to sculpt the form of `PATCH γ` and improve the overall flow of its points while keeping tangency along the edges within tolerance, whereas those marked by `<crossed-square>` satisfy continuity along two edges at once and are therefore best left in place.

---

![[boat-hull-view-15.png]]

==View 15== `VIEW 15`, a front view, shows the morphology of `PATCH γ` from another angle, with the same features and markings as `VIEW 14`.

---

![[boat-hull-view-16.png]]

==View 16== `VIEW 16`, a side view, offers one more angle on `PATCH γ`, keeping the features and markings of `VIEW 14` and `VIEW 15`.

---

![[boat-hull-view-17.png]]

==View 17== Since curvature (**`G2`**) continuity along the trimmed `EDGE F` requires two patches, `PATCH γ` is divided into `PATCH γ/A` and `PATCH γ/B`, with the same parametrization as the original, as shown in `VIEW 17`. Once both are properly matched to all the natural edges, the trimmed `EDGE F`, which used the earlier `CURVE F` as trim input, is redefined with the two corresponding new edges of `PATCH γ/A` and `PATCH γ/B`, named `EDGE I` and `EDGE J` respectively; the edge dividing the two patches is named `EDGE H`. At this stage, tangent (**`G1`**) continuity proves sufficient along `EDGE E'` and `EDGE α-2`, where reflections flow smoothly, without kinks, while curvature (**`G2`**) continuity is crucial along the trimmed edge for the reflection to run smooth and uninterrupted across it (`VIEW 18`). Because of their shared origin, the two patches easily achieve curvature (**`G2`**) continuity across `EDGE H`. The control points marked by `<arrow>` can be slid to improve the overall flow of points while helping keep continuity within the set tolerance, whereas those marked by `<crossed-square>` are riskier to move, being bound by multiple continuity constraints.

---

![[boat-hull-view-18.png]]

==View 18== `VIEW 18` presents `PATCH γ/A` and `PATCH γ/B` from the front, with the same features and markings as `VIEW 17`.

---

![[boat-hull-view-19.png]]

==View 19== `VIEW 19` turns to a side view of `PATCH γ/A` and `PATCH γ/B`, again with the features and markings of `VIEW 17` and `VIEW 18`.

---

![[boat-hull-view-20.png]]

==View 20== In `VIEW 20`, `PATCH α`, `PATCH γ/A`, and `PATCH γ/B` are mirrored across `SYMMETRY PLANE`, completing the patch layout.