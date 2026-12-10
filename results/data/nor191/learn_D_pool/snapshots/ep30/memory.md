# Robot memory: task 0 orchestrator runs (30 episodes, 20 finished; measured only)
Per failure type: recovery method recovered k/n (median seconds).

- grasp_miss (n=24): code_skills 16/19 (4.5s); vla+code_skills 2/3 (4.8s); vla 0/2
  worked x1: open_gripper() s = locate('alphabet_soup_1') print('soup', s) x, y = s['pos'][0], s['pos'][1] tz = top_z('alphabet_soup_1') gz = tz - 0.033 
  worked x1: print('detect sauce', detect('tomato sauce can')) print('locate sauce', locate('tomato_sauce_1')) print('locate basket', locate('basket_1'))
- drop (n=6): code_skills 2/5 (6.2s); vla 0/1
  worked x1: s = locate('alphabet_soup_1') print('soup locate', s) q = locate_px(96, 205, cam='front') print('soup px', q) x, y = s['pos'][0], s['pos'][1
  worked x1: open_gripper() move_to([-0.05, 0.05, 0.66], max_steps=50) s = locate('alphabet_soup_1') print('soup locate', s) q = locate_px(96, 195, cam='
- collision (n=5): code_skills 4/4 (5.9s); vla+code_skills 1/1 (14.4s)
  worked x1: d_soup = detect('alphabet soup can') d_sauce = detect('tomato sauce can') print('detect soup', d_soup) print('detect sauce', d_sauce) soup =
  worked x1: open_gripper() grasp("tomato_sauce_1") if check_grasp("tomato_sauce_1"): place_in("basket_1", height=0.12) move_above("basket_1", height=0.1

Lessons:
- Lesson for task 00, grasp_miss on alphabet_soup_1: code_skills recovered 12/12, finished task 11/12. Advice: prefer code_skills (utility 0.91).
- Lesson for grasp_miss on alphabet_soup_1 (any task): code_skills recovered 12/12, finished task 11/12. Advice: prefer code_skills (utility 0.87).
