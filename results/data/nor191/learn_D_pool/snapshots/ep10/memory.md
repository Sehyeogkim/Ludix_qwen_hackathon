# Robot memory: task 0 orchestrator runs (10 episodes, 6 finished; measured only)
Per failure type: recovery method recovered k/n (median seconds).

- grasp_miss (n=9): code_skills 5/6 (3.4s); vla+code_skills 1/2 (6.5s); vla 0/1
  worked x1: open_gripper() s = locate('alphabet_soup_1') print('soup', s) x, y = s['pos'][0], s['pos'][1] tz = top_z('alphabet_soup_1') gz = tz - 0.033 
  worked x1: print('detect sauce', detect('tomato sauce can')) print('locate sauce', locate('tomato_sauce_1')) print('locate basket', locate('basket_1'))
- collision (n=3): code_skills 2/2 (3.8s); vla+code_skills 1/1 (14.4s)
  worked x1: d_soup = detect('alphabet soup can') d_sauce = detect('tomato sauce can') print('detect soup', d_soup) print('detect sauce', d_sauce) soup =
  worked x1: open_gripper() grasp("tomato_sauce_1") if check_grasp("tomato_sauce_1"): place_in("basket_1", height=0.12) move_above("basket_1", height=0.1
- drop (n=2): code_skills 1/2 (6.0s)
  worked x1: s = locate('alphabet_soup_1') print('soup locate', s) q = locate_px(96, 205, cam='front') print('soup px', q) x, y = s['pos'][0], s['pos'][1

Lessons:
