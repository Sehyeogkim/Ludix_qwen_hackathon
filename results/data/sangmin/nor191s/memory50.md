# Robot memory: task 0 orchestrator runs (50 episodes, 8 finished; measured only)
Per failure type: recovery method recovered k/n (median seconds).

- grasp_miss (n=42): code_skills 29/42 (3.2s)
  worked x1: open_gripper() p = locate("alphabet_soup_1") print("soup", p) move_above("alphabet_soup_1", height=0.06, from_top=True, max_steps=40) move_t
  worked x1: open_gripper() s = locate("alphabet_soup_1") x, y = s["pos"][0], s["pos"][1] tz = top_z("alphabet_soup_1") move_to([x, y, 0.62], max_steps=4
- collision (n=32): code_skills 5/32 (7.2s)
  worked x2: open_gripper() move_to([-0.10, 0.00, 0.68], max_steps=40) t = locate("tomato_sauce_1") p = t["pos"] tz = t["top_z"] print("tomato", p, tz) m
  worked x1: open_gripper() loc = locate("tomato_sauce_1") print("sauce loc:", loc) grasp("tomato_sauce_1") print("sauce held:", check_grasp()) move_to([
- drop (n=6): code_skills 1/6 (3.1s)
  worked x1: open_gripper() s = locate('alphabet_soup_1') p = s['pos'] tz = s['top_z'] print('soup', p, tz) move_to([p[0], p[1], tz + 0.09], max_steps=60

Lessons:
- Lesson for task 00, grasp_miss on alphabet_soup_1: code_skills recovered 25/30, finished task 5/30. Advice: prefer code_skills (utility 0.61).
- Lesson for grasp_miss on alphabet_soup_1 (any task): code_skills recovered 25/30, finished task 5/30. Advice: prefer code_skills (utility 0.60).
- Lesson for task 00, collision on basket_1: code_skills recovered 1/26, finished task 1/26. Advice: prefer code_skills (utility 0.12).
- Lesson for collision on basket_1 (any task): code_skills recovered 1/26, finished task 1/26. Advice: prefer code_skills (utility 0.13).
