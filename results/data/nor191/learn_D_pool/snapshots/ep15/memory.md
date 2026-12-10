# Robot memory: task 0 orchestrator runs (15 episodes, 11 finished; measured only)
Per failure type: recovery method recovered k/n (median seconds).

- grasp_miss (n=14): code_skills 9/10 (3.4s); vla+code_skills 2/3 (4.8s); vla 0/1
  worked x1: open_gripper() s = locate('alphabet_soup_1') print('soup', s) x, y = s['pos'][0], s['pos'][1] tz = top_z('alphabet_soup_1') gz = tz - 0.033 
  worked x1: print('detect sauce', detect('tomato sauce can')) print('locate sauce', locate('tomato_sauce_1')) print('locate basket', locate('basket_1'))
- collision (n=4): code_skills 3/3 (5.3s); vla+code_skills 1/1 (14.4s)
  worked x1: d_soup = detect('alphabet soup can') d_sauce = detect('tomato sauce can') print('detect soup', d_soup) print('detect sauce', d_sauce) soup =
  worked x1: open_gripper() grasp("tomato_sauce_1") if check_grasp("tomato_sauce_1"): place_in("basket_1", height=0.12) move_above("basket_1", height=0.1
- drop (n=2): code_skills 1/2 (6.0s)
  worked x1: s = locate('alphabet_soup_1') print('soup locate', s) q = locate_px(96, 205, cam='front') print('soup px', q) x, y = s['pos'][0], s['pos'][1

Lessons:
- Lesson for task 00, grasp_miss on alphabet_soup_1: code_skills recovered 7/7, finished task 6/7. Advice: prefer code_skills (utility 0.89).
- Lesson for grasp_miss on alphabet_soup_1 (any task): code_skills recovered 7/7, finished task 6/7. Advice: prefer code_skills (utility 0.86).
