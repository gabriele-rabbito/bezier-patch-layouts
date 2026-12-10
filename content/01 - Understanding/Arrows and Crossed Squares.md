---
eyebrow: READING IMAGES
date: December 7, 2026
title: Arrows and <br> Crossed Squares
subtitle: Refining a control point cage means balancing the flow of its points against the continuity along its edges. This article introduces arrows and crossed squares, the two symbols the diagrams use to keep that balance in check, and explains how to read them on patches, blend curves, and plain curves.
tags:
  - stickers
preview: "[[arrow-crossed-square.png]]"
---

![[arrow-crossed-square.png]]

==Overview== Once a patch has been matched to its neighbors, its control point cage often requires further refinement: the rows of points closest to the boundaries may lose the regular progression that the rules of Digital Sculpting place among the most important qualities of a surface model. Any adjustment of these points, however, risks compromising the achieved continuity, since their positions are what defines, visually and numerically, the quality of the transitions between patches. Refining the control cage is therefore a matter of balance between the flow of the control points and the continuity along the edges of a patch. Two symbols, arrows (`<arrow>`) and crossed squares (`<crossed-square>`), are shown in some diagrams to describe a technique for keeping this balance under control.

---

==Patches== In patches, arrows mark the control points that satisfy a given level of geometric continuity along one boundary, together with their preferred sliding direction. The arrow (`<arrow>`) of a G1 point starts on the reference edge and follows the first control point segment up to the G1 point; the arrow of a G2 point starts at the corresponding G1 point and follows the second segment up to the G2 point; the arrow of a G3 point continues the same chain along the third segment. Each arrow (`<arrow>`) therefore lies on a segment of the control cage, points away from the boundary it refers to, and stops at the control point it is paired with.

For limited displacements, sliding a control point along its arrow (`<arrow>`) is an efficient way to improve the overall flow of the surrounding points while keeping continuity within a set tolerance. When control points do not follow a smooth progression, employing this method evens out their spacing, making the control cage more regular. This is, however, a practical technique rather than an exact rule, one that gives priority to the flow of the control points over the preservation of a numerically perfect continuity across the boundaries.

It is worth noting that sliding directions are not independent of each other: while G1 arrows start directly from the reference boundary, the G2 and G3 arrows (`<arrow>`) start at the preceding control point within the chain. In this dependency chain, sliding a G1 point changes the direction of the second segment and, with it, the sliding direction of the corresponding G2 point, just as sliding a G2 point redirects the arrow (`<arrow>`) of the G3 point.

---

==Curves== In blend curves, arrows (`<arrow>`) are not used to suggest a control point modeling technique but simply to identify the control points responsible for given levels of continuity. In the diagrams, they are usually paired with a curvature graph that makes the continuity met at the endpoints more explicit.

In plain curves, arrows (`<arrow>`) indicate the control points meant to be moved, together with their preferred sliding direction, offering an easy and logical way to sculpt the shape of the curve.

---

==Crossed Squares== Near the corners of a patch, some control points need to satisfy certain continuity levels along two edges at once. Since they are unavoidably shared between two sets of constrained rows, moving them may heavily affect the matching quality along both boundaries, making their adjustment risky. In the diagrams, such points are therefore marked by crossed squares (`<crossed-square>`), which identify this specific case. Because of their nature, they often serve as a starting reference that suggests the natural flow that the other, less constrained control points should follow. Although they are best left in place once matches are completed, breaking this rule is acceptable if it delivers a noticeably improved control point flow.