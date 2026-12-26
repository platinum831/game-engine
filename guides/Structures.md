# Phase 2 · Frame Lab structures and collision tests

## Fatigue
Select a beam in Frame Lab. Fatigue cycles sets an approximate life at yield strain (default 80, zero disables). Each unloading or reversal after exceeding half the yield strain consumes a cubic share of life. Springs are exempt. At full fatigue the beam fails. Inspect a beam during Play for fatigue and failure cause. These are gameplay approximations, not calibrated engineering predictions.

## Reinforced sections
Extra section layers adds parallel load paths on the selected beam. Two extra layers triple the axial stiffness and load at a given strain. Damping scales with the square root of area. Adjust node masses yourself to account for reinforcement.

## Progressive collapse
Crush beams lose stiffness as they permanently shorten. Peak softening is reached at 45% permanent shortening. The default maximum loss is 65%. Zero disables this effect. Unloading does not restore lost stiffness during a run.
