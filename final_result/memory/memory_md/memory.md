# Robot memory: task 0 orchestrator runs (1000 episodes, 391 finished; measured only)
Per failure type: recovery method recovered k/n (median seconds).

- collision (n=936): code_skills 496/681 (5.8s); vla 116/234 (5.9s); vla+code_skills 12/15 (6.5s); none 6/6 (3.4s)
  worked x63: place_in("basket", height=0.10)
  worked x62: grasp("alphabet_soup_1") place_in("basket_1")
- grasp_miss (n=667): code_skills 365/506 (4.8s); vla 43/153 (5.3s); vla+code_skills 0/7; none 1/1 (6.1s)
  worked x59: grasp("alphabet soup") place_in("basket", height=0.10)
  worked x57: grasp("alphabet_soup_1") place_in("basket_1")
- drop (n=95): vla 0/57; code_skills 9/34 (4.2s); none 2/2 (1.7s); vla+code_skills 1/2 (4.0s)
  worked x2: grasp("alphabet soup") place_in("basket", height=0.10) grasp("tomato sauce") place_in("basket", height=0.10)
  worked x1: place_in("basket", height=0.10)
- stall (n=13): vla 0/8; code_skills 4/5 (7.7s)
  worked x1: move_to([0.0045, 0.2518, 0.68], max_steps=35) open_gripper()
  worked x1: grasp("tomato sauce") place_in("basket", height=0.06)

Lessons:
- Lesson for task 00, collision on alphabet_soup_1: code_skills recovered 441/471, finished task 178/471; vla+code_skills recovered 10/10, finished task 2/10; vla recovered 96/127, finished task 37/127. Advice: prefer code_skills (utility 0.72), avoid vla (utility 0.58).
- Lesson for collision on alphabet_soup_1 (any task): code_skills recovered 441/471, finished task 178/471; vla+code_skills recovered 10/10, finished task 2/10; vla recovered 96/127, finished task 37/127. Advice: prefer code_skills (utility 0.72), avoid vla (utility 0.57).
- Lesson for task 00, grasp_miss on alphabet_soup_1: code_skills recovered 293/341, finished task 127/341; vla recovered 6/37, finished task 3/37. Advice: prefer code_skills (utility 0.68), avoid vla (utility 0.16).
- Lesson for grasp_miss on alphabet_soup_1 (any task): code_skills recovered 293/341, finished task 127/341; vla recovered 6/37, finished task 3/37. Advice: prefer code_skills (utility 0.68), avoid vla (utility 0.17).
- Lesson for task 00, grasp_miss on tomato_sauce_1: code_skills recovered 70/161, finished task 48/161; vla recovered 37/113, finished task 18/113; vla+code_skills recovered 0/4, finished task 0/4. Advice: prefer code_skills (utility 0.40), avoid vla+code_skills (utility 0.05).
- Lesson for grasp_miss on tomato_sauce_1 (any task): code_skills recovered 70/161, finished task 48/161; vla recovered 37/113, finished task 18/113; vla+code_skills recovered 0/4, finished task 0/4. Advice: prefer code_skills (utility 0.40), avoid vla+code_skills (utility 0.09).
- Lesson for task 00, collision on basket_1: none recovered 4/4, finished task 4/4; code_skills recovered 15/135, finished task 14/135; vla recovered 3/63, finished task 0/63. Advice: prefer code_skills (utility 0.17), avoid vla (utility 0.09).
