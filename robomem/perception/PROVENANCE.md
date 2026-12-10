# Provenance: robomem/perception (and robomem/sim/cameras.py)

- Written on 2026-12-10 after 13:00 KST in this repository.
- Reference only (read, not copied): the pre-event prototype `prototype/perception_gdino.py`, `perception.py`
  and `perc_geom.py` on the Mac mini. Ideas taken from them: DINO prompt table and label matching, naming the two
  LIBERO cans by label colour, the 5 cm wrist gate, the view-ray push and the table-height correction, the
  OpenGL depth conversion and MuJoCo->OpenCV camera axes.
- New today: the `View` / `Detector` / `Perceiver` split, wrist can naming by exclusion, the open/closed gripper
  rule for the wrist camera, the looser shape test for half-hidden cans, `check_libero.py` and the tests.
- Models (downloaded before the event, Hugging Face cache): IDEA-Research/grounding-dino-tiny,
  facebook/sam2.1-hiera-small.
- Data reused: none. LIBERO scenes come from the installed LIBERO package.
