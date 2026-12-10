# Failed D episodes: memory in, plan out (D_k300 vs C)

## job 1 (D_j001_i12): D FAIL, C FAIL on the same job
- anomaly 1: query: gripper closed fully on nothing at the alphabet soup but it did not lift; alphabet soup 6cm below of gripper; phase grasp
  - cards (method counts): {'code_skills': 3, 'vla': 2}; ids: _i33_t00_j0721_i33_e00, _i06_t00_j0559_i06_e00, _i20_t00_j0581_i20_e00, _i33_t00_j0532_i33_e08, _i37_t00_j0958_i37_e00
  - advice: Use the code_skills recovery pattern, as evidenced by memories [orchCVimg_t00_i33_t00_j0721_i33_e00], [orchCVimg_t00_i06_t00_j0559_i06_e00], and [orchCVimg_t00_i20_t00_j0581_i20_e00] which achieved success with a utility score of 0.90. This approach is superio
  - plan skills: ['place_in', 'move_to', 'locate', 'vla', 'open_gripper', 'close_gripper']; cited: 3; result: detect_failure:grasp_miss
- anomaly 2: query: gripper closed fully on nothing at the alphabet soup but it did not lift; alphabet soup 5cm below of gripper; phase grasp
  - cards (method counts): {'code_skills': 3, 'vla': 2}; ids: _i05_t00_j0929_i05_e00, _i05_t00_j0200_i05_e00, _i20_t00_j0581_i20_e00, _i37_t00_j0958_i37_e00, _i33_t00_j0532_i33_e08
  - advice: Use the code_skills recovery pattern to reposition and retry the grasp, as this approach achieved a high utility of 0.90 in similar scenarios where fingers touched the object but failed to lift (memory ids: orchCVimg_t00_i05_t00_j0929_i05_e00, orchCVimg_t00_i0
  - plan skills: ['grasp', 'place_in', 'move_to', 'locate', 'open_gripper', 'close_gripper']; cited: 2; result: blocked
- anomaly 3: query: robot stopped moving with gripper open near the tomato sauce; tomato sauce 53cm right, 19cm below of gripper; phase stall
  - cards (method counts): {None: 2, 'observed': 3}; ids: _i45_t00_j0745_i45_r01, _i45_t00_j0247_i45_r01, _i21_t00_j0270_i21_e01, _i21_t00_j0924_i21_e02, _i45_t00_j0659_i45_e01
  - advice: Use the explicit repositioning pattern from [orchCVimg_t00_i45_t00_j0247_i45_r01] because it successfully resolved a similar stall by commanding `move_to` followed by `open_gripper`. This approach is preferred over passive observation as it actively corrects t
  - plan skills: ['grasp', 'move_to', 'locate', 'vla', 'open_gripper']; cited: 2; result: blocked
- anomaly 4: query: tomato sauce was knocked over by the arm or another object without being grasped; phase place
  - cards (method counts): {'vla': 1, 'code_skills': 4}; ids: _i15_t00_j0294_i15_e03, _i15_t00_j0364_i15_e03, _i01_t00_j0360_i01_e03, _i18_t00_j0657_i18_e03, _i30_t00_j0991_i30_e05
  - advice: Use the code_skills recovery pattern, as it successfully resolved the knocked-over can in four out of five recorded instances by adjusting position after bumping. Cite memory IDs orchCVimg_t00_i15_t00_j0364_i15_e03, orchCVimg_t00_i01_t00_j0360_i01_e03, orchCVi
  - plan skills: ['place_in', 'move_above', 'move_to', 'locate', 'vla', 'open_gripper', 'close_gripper']; cited: 4; result: detect_failure:grasp_miss
- C on the same job: 4 anomaly attempts, skills Counter({'place_in': 4, 'move_to': 4, 'open_gripper': 4, 'grasp': 3, 'locate': 3, 'close_gripper': 3, 'locate_px': 1}), results Counter({'blocked': 3, 'detect_failure:drop': 1})

## job 6 (D_j006_i28): D FAIL, C FAIL on the same job
- anomaly 1: query: gripper closed fully on nothing at the tomato sauce but it did not lift; tomato sauce 6cm ahead, 11cm right, 19cm below of gripper; phase grasp
  - cards (method counts): {'vla': 3, 'code_skills': 2}; ids: _i20_t00_j0940_i20_e02, _i11_t00_j0814_i11_e01, _i24_t00_j0782_i24_e01, _i26_t00_j0836_i26_e01, _i26_t00_j0425_i26_e01
  - advice: Use the vla recovery pattern, as demonstrated in memory orchCVimg_t00_i26_t00_j0836_i26_e01 and orchCVimg_t00_i26_t00_j0425_i26_e01 which successfully recovered from similar empty grasps. These memories show high utility scores (0.90) when applying vla after a
  - plan skills: ['grasp', 'place_in', 'move_to', 'locate_px', 'vla', 'open_gripper', 'close_gripper']; cited: 2; result: detect_failure:grasp_miss
- anomaly 2: query: gripper closed fully on nothing at the tomato sauce but it did not lift; tomato sauce 3cm behind, 3cm below of gripper; phase grasp
  - cards (method counts): {'code_skills': 4, 'vla': 1}; ids: _i15_t00_j0713_i15_e03, _i33_t00_j0302_i33_e03, _i33_t00_j0615_i33_e03, _i48_t00_j0815_i48_e03, _i15_t00_j0294_i15_e04
  - advice: Use the `code_skills` recovery pattern to re-approach and close the gripper, as this method successfully recovered from identical "closed on nothing" grasp failures in memories [orchCVimg_t00_i15_t00_j0713_i15_e03], [orchCVimg_t00_i33_t00_j0302_i33_e03], and o
  - plan skills: ['place_in', 'move_to', 'locate_px', 'vla', 'open_gripper', 'close_gripper']; cited: 2; result: detect_failure:drop
- C on the same job: 4 anomaly attempts, skills Counter({'move_to': 4, 'locate_px': 4, 'locate': 4, 'detect': 4, 'open_gripper': 4, 'close_gripper': 4, 'place_in': 2, 'grasp': 2, 'move_above': 1}), results Counter({'detect_failure:grasp_miss': 2, 'subgoal_not_reached': 1, 'blocked': 1})

## job 7 (D_j007_i29): D FAIL, C FAIL on the same job
- anomaly 1: query: robot stopped moving with gripper open near the tomato sauce; tomato sauce 3cm behind, 41cm right, 22cm below of gripper; phase stall
  - cards (method counts): {None: 2, 'observed': 3}; ids: _i45_t00_j0745_i45_r01, _i45_t00_j0247_i45_r01, _i21_t00_j0400_i21_e01, _i21_t00_j0924_i21_e02, _i45_t00_j0659_i45_e01
  - advice: Use the `move_to` and `open_gripper` recovery pattern from [orchCVimg_t00_i45_t00_j0247_i45_r01] because it successfully resolved a similar stall with an open gripper near the target. This approach is preferred over direct grasping attempts seen in other memor
  - plan skills: ['grasp', 'move_to', 'locate_px', 'locate', 'detect', 'open_gripper', 'close_gripper']; cited: 2; result: detect_failure:drop
- anomaly 2: query: tomato sauce slipped out of the closed gripper while carrying and fell; tomato sauce 2cm behind, 40cm right, 21cm below of gripper when it fell; phase transport
  - cards (method counts): {None: 2, 'code_skills': 3}; ids: _i20_t00_j0154_i20_r02, _i41_t00_j0374_i41_r01, _i11_t00_j0682_i11_e01, _i24_t00_j0709_i24_e01, _i33_t00_j0386_i33_e05
  - advice: Adopt the recovery pattern of moving to a position behind and slightly lateral to the dropped object before re-grasping, as demonstrated in high-utility memories [orchCVimg_t00_i24_t00_j0709_i24_e01] and [orchCVimg_t00_i33_t00_j0386_i33_e05]. This approach is 
  - plan skills: ['move_to', 'locate_px', 'locate', 'open_gripper', 'close_gripper']; cited: 2; result: detect_failure:drop
- C on the same job: 2 anomaly attempts, skills Counter({'grasp': 2, 'place_in': 2, 'move_above': 2, 'open_gripper': 2, 'move_to': 1, 'locate_px': 1, 'close_gripper': 1, 'locate': 1}), results Counter({'detect_failure:grasp_miss': 1, 'blocked': 1})

## job 9 (D_j009_i36): D FAIL, C OK on the same job
- anomaly 1: query: alphabet soup was knocked over by the arm or another object without being grasped; phase place
  - cards (method counts): {None: 1, 'code_skills': 3, 'vla': 1}; ids: _i05_t00_j0491_i05_r00, _i14_t00_j0589_i14_e03, _i20_t00_j0940_i20_e03, _i05_t00_j0558_i05_e02, _i05_t00_j0060_i05_e03
  - advice: Use the code_skills recovery pattern to reposition the object by moving it below toward the target, as demonstrated in memories orchCVimg_t00_i05_t00_j0558_i05_e02 and orchCVimg_t00_i05_t00_j0060_i05_e03 which achieved high utility through successful task comp
  - plan skills: ['place_in', 'move_above', 'move_to', 'locate', 'vla', 'open_gripper', 'close_gripper']; cited: 3; result: ok
- anomaly 2: query: robot stopped moving with gripper open near the tomato sauce; tomato sauce 2cm ahead, 23cm right, 28cm below of gripper; phase stall
  - cards (method counts): {None: 2, 'observed': 3}; ids: _i45_t00_j0745_i45_r01, _i45_t00_j0247_i45_r01, _i21_t00_j0924_i21_e02, _i21_t00_j0270_i21_e01, _i45_t00_j0659_i45_e01
  - advice: Use the recovery pattern of issuing a small corrective move followed by an explicit grasp command, as demonstrated in memories [orchCVimg_t00_i45_t00_j0745_i45_r01] and [orchCVimg_t00_i21_t00_j0924_i21_e02]. This approach successfully resolved similar stalls w
  - plan skills: ['grasp', 'move_to', 'locate', 'open_gripper', 'close_gripper']; cited: 2; result: detect_failure:grasp_miss
- anomaly 3: query: gripper closed fully on nothing at the tomato sauce but it did not lift; tomato sauce 2cm below of gripper; phase grasp
  - cards (method counts): {'vla': 3, 'code_skills': 2}; ids: _i20_t00_j0940_i20_e02, _i24_t00_j0279_i24_e02, _i41_t00_j0327_i41_e02, _i02_t00_j0728_i02_e02, _i15_t00_j0294_i15_e04
  - advice: Use the VLA recovery pattern as demonstrated in memories [orchCVimg_t00_i20_t00_j0940_i20_e02], [orchCVimg_t00_i02_t00_j0728_i02_e02], and [orchCVimg_t00_i15_t00_j0294_i15_e04], which successfully recovered from similar empty grasps. This approach is preferred
  - plan skills: ['move_to', 'vla', 'open_gripper']; cited: 3; result: detect_failure:grasp_miss
- C on the same job: 2 anomaly attempts, skills Counter({'move_to': 2, 'locate': 2, 'open_gripper': 2, 'close_gripper': 2, 'grasp': 1, 'place_in': 1}), results Counter({'subgoal_not_reached': 1, 'goal_reached': 1})

## job 11 (D_j011_i44): D FAIL, C FAIL on the same job
- anomaly 1: query: gripper closed fully on nothing at the alphabet soup but it did not lift; alphabet soup 6cm below of gripper; phase grasp
  - cards (method counts): {'code_skills': 3, 'vla': 2}; ids: _i33_t00_j0721_i33_e00, _i06_t00_j0559_i06_e00, _i20_t00_j0581_i20_e00, _i33_t00_j0532_i33_e08, _i37_t00_j0958_i37_e00
  - advice: Use the `code_skills` recovery pattern by closing again, as demonstrated in high-utility memories [orchCVimg_t00_i33_t00_j0721_i33_e00], [orchCVimg_t00_i06_t00_j0559_i06_e00], and [orchCVimg_t00_i20_t00_j0581_i20_e00] where this approach successfully recovered
  - plan skills: ['place_in', 'move_to', 'locate', 'vla', 'open_gripper', 'close_gripper']; cited: 3; result: detect_failure:drop
- anomaly 2: query: alphabet soup slipped out of the closed gripper while carrying and fell; alphabet soup 18cm below of gripper when it fell; phase transport
  - cards (method counts): {None: 2, 'code_skills': 3}; ids: _i18_t00_j0598_i18_r00, _i30_t00_j0597_i30_e00, _i30_t00_j0475_i30_e00, _i30_t00_j0588_i30_e05, _i18_t00_j0089_i18_r00
  - advice: Use the `code_skills` recovery pattern that re-closes the gripper after the drop, as demonstrated in memories `orchCVimg_t00_i30_t00_j0597_i30_e00` and `orchCVimg_t00_i30_t00_j0475_i30_e00`. This approach successfully recovers from mid-task transport failures 
  - plan skills: ['grasp', 'move_above', 'move_to', 'locate', 'vla', 'open_gripper']; cited: 2; result: blocked
- anomaly 3: query: tomato sauce was knocked over by the arm or another object without being grasped; phase place
  - cards (method counts): {'vla': 1, 'code_skills': 4}; ids: _i15_t00_j0294_i15_e03, _i15_t00_j0364_i15_e03, _i01_t00_j0360_i01_e03, _i18_t00_j0657_i18_e03, _i30_t00_j0991_i30_e05
  - advice: Use the code_skills recovery pattern to re-approach and grasp the can, as three memory entries (orchCVimg_t00_i15_t00_j0364_i15_e03, orchCVimg_t00_i01_t00_j0360_i01_e03, orchCVimg_t00_i18_t00_j0657_i18_e03) show this method successfully recovered from similar 
  - plan skills: ['place_in', 'move_above', 'move_to', 'locate', 'vla', 'open_gripper', 'close_gripper']; cited: 3; result: subgoal_not_reached
- anomaly 4: query: robot stopped moving with gripper open near the tomato sauce; tomato sauce 9cm behind, 21cm right, 21cm below of gripper; phase stall
  - cards (method counts): {None: 2, 'observed': 3}; ids: _i45_t00_j0745_i45_r01, _i45_t00_j0247_i45_r01, _i21_t00_j0694_i21_e01, _i21_t00_j0924_i21_e02, _i45_t00_j0659_i45_e01
  - advice: Use the recovery pattern from [orchCVimg_t00_i21_t00_j0694_i21_e01] and [orchCVimg_t00_i21_t00_j0924_i21_e02], which successfully resolved stalls by moving the gripper behind and below to re-approach the object. These memories show that despite similar spatial
  - plan skills: ['grasp', 'move_to', 'locate_px', 'locate', 'open_gripper', 'close_gripper']; cited: 2; result: detect_failure:grasp_miss
- C on the same job: 3 anomaly attempts, skills Counter({'open_gripper': 3, 'grasp': 2, 'place_in': 2, 'move_to': 2, 'locate': 2, 'close_gripper': 2, 'move_above': 1}), results Counter({'subgoal_not_reached': 1, 'blocked': 1, 'step_limit': 1})

## job 15 (D_j015_i03): D FAIL, C FAIL on the same job
- anomaly 1: query: gripper closed fully on nothing at the alphabet soup but it did not lift; alphabet soup 7cm below of gripper; phase grasp
  - cards (method counts): {'code_skills': 3, 'vla': 2}; ids: _i33_t00_j0721_i33_e00, _i06_t00_j0559_i06_e00, _i20_t00_j0581_i20_e00, _i37_t00_j0958_i37_e00, _i33_t00_j0532_i33_e08
  - advice: Use the code_skills recovery pattern to re-approach and close the gripper, as it achieved a 0.90 utility score in memories orchCVimg_t00_i33_t00_j0721_i33_e00, orchCVimg_t00_i06_t00_j0559_i06_e00, and orchCVimg_t00_i20_t00_j0581_i20_e00. This approach is prefe
  - plan skills: ['place_in', 'move_to', 'locate', 'open_gripper', 'close_gripper']; cited: 3; result: ok
- anomaly 2: query: robot stopped moving with gripper open near the tomato sauce; tomato sauce 4cm ahead, 22cm right, 27cm below of gripper; phase stall
  - cards (method counts): {None: 2, 'observed': 3}; ids: _i45_t00_j0745_i45_r01, _i45_t00_j0247_i45_r01, _i21_t00_j0270_i21_e01, _i21_t00_j0924_i21_e02, _i45_t00_j0659_i45_e01
  - advice: Use the recovery pattern of executing `move_to([0.0045, 0.2518, 0.68], max_steps=35)` followed by `open_gripper()` as demonstrated in memory [orchCVimg_t00_i45_t00_j0247_i45_r01]. This approach successfully resolved a similar stall where the robot was stationa
  - plan skills: ['move_to', 'locate_px', 'locate', 'open_gripper', 'close_gripper']; cited: 2; result: detect_failure:grasp_miss
- anomaly 3: query: gripper closed fully on nothing at the tomato sauce but it did not lift; tomato sauce 3cm below of gripper; phase grasp
  - cards (method counts): {'code_skills': 4, 'vla': 1}; ids: _i15_t00_j0713_i15_e03, _i33_t00_j0302_i33_e03, _i43_t00_j0516_i43_e03, _i48_t00_j0815_i48_e03, _i20_t00_j0940_i20_e02
  - advice: Use the `code_skills` recovery pattern to re-approach and close, as it consistently yielded successful outcomes in memories [orchCVimg_t00_i15_t00_j0713_i15_e03], [orchCVimg_t00_i33_t00_j0302_i33_e03], and [orchCVimg_t00_i43_t00_j0516_i43_e03]. This approach i
  - plan skills: ['grasp', 'place_in', 'move_to', 'locate', 'open_gripper']; cited: 3; result: step_limit
- C on the same job: 3 anomaly attempts, skills Counter({'open_gripper': 3, 'grasp': 2, 'place_in': 2, 'move_above': 2, 'move_to': 2, 'locate': 2, 'close_gripper': 2, 'locate_px': 1}), results Counter({'blocked': 2, 'ok': 1})

## job 16 (D_j016_i12): D FAIL, C FAIL on the same job
- anomaly 1: query: gripper closed fully on nothing at the alphabet soup but it did not lift; alphabet soup 1cm left, 6cm below of gripper; phase grasp
  - cards (method counts): {'code_skills': 3, 'vla': 2}; ids: _i33_t00_j0721_i33_e00, _i06_t00_j0275_i06_e00, _i20_t00_j0581_i20_e00, _i33_t00_j0532_i33_e08, _i37_t00_j0958_i37_e00
  - advice: Use the code_skills recovery pattern to reposition and close again, as this approach successfully recovered from similar mid-task grasp failures in high-utility memories [orchCVimg_t00_i33_t00_j0721_i33_e00], [orchCVimg_t00_i06_t00_j0275_i06_e00], and [orchCVi
  - plan skills: ['place_in', 'move_to', 'locate_px', 'locate', 'detect', 'open_gripper', 'close_gripper']; cited: 3; result: blocked
- anomaly 2: query: alphabet soup was knocked over by the arm or another object without being grasped; phase place
  - cards (method counts): {None: 1, 'code_skills': 3, 'vla': 1}; ids: _i05_t00_j0491_i05_r00, _i14_t00_j0589_i14_e03, _i20_t00_j0940_i20_e03, _i05_t00_j0558_i05_e02, _i05_t00_j0060_i05_e03
  - advice: Use the `code_skills` recovery pattern to reposition the arm below the displaced can, as demonstrated in memories [orchCVimg_t00_i05_t00_j0558_i05_e02] and [orchCVimg_t00_i05_t00_j0060_i05_e03] which successfully recovered from similar approach-phase knockover
  - plan skills: ['move_to', 'locate', 'vla', 'open_gripper']; cited: 2; result: detect_failure:grasp_miss
- anomaly 3: query: robot stopped moving with gripper open near the tomato sauce; tomato sauce 7cm behind, 1cm right, 11cm below of gripper; phase stall
  - cards (method counts): {None: 2, 'observed': 3}; ids: _i45_t00_j0745_i45_r01, _i45_t00_j0247_i45_r01, _i21_t00_j0270_i21_e01, _i21_t00_j0924_i21_e02, _i45_t00_j0659_i45_e01
  - advice: Use the recovery pattern of issuing `move_to` with specific coordinates and opening the gripper, as demonstrated in memory [orchCVimg_t00_i45_t00_j0247_i45_r01] which successfully resolved a similar stall near the tomato sauce. This approach is preferred over 
  - plan skills: ['move_to', 'locate', 'close_gripper']; cited: 1; result: step_limit
- C on the same job: 4 anomaly attempts, skills Counter({'move_to': 4, 'open_gripper': 4, 'locate': 3, 'close_gripper': 3, 'place_in': 2, 'locate_px': 1, 'grasp': 1}), results Counter({'detect_failure:drop': 1, 'ok': 1, 'blocked': 1, 'step_limit': 1})

## job 18 (D_j018_i19): D FAIL, C FAIL on the same job
- anomaly 1: query: alphabet soup was knocked over by the arm or another object without being grasped; phase place
  - cards (method counts): {None: 1, 'code_skills': 3, 'vla': 1}; ids: _i05_t00_j0491_i05_r00, _i14_t00_j0589_i14_e03, _i20_t00_j0940_i20_e03, _i05_t00_j0558_i05_e02, _i05_t00_j0060_i05_e03
  - advice: Use the code_skills recovery pattern, as evidenced by memories [orchCVimg_t00_i14_t00_j0589_i14_e03], [orchCVimg_t00_i05_t00_j0558_i05_e02], and [orchCVimg_t00_i05_t00_j0060_i05_e03] which show successful task completion after this specific failure. This appro
  - plan skills: ['place_in', 'move_above', 'move_to', 'locate', 'vla', 'open_gripper', 'close_gripper']; cited: 3; result: ok
- anomaly 2: query: robot stopped moving with gripper open near the tomato sauce; tomato sauce 52cm right, 19cm below of gripper; phase stall
  - cards (method counts): {None: 2, 'observed': 3}; ids: _i45_t00_j0745_i45_r01, _i45_t00_j0247_i45_r01, _i21_t00_j0270_i21_e01, _i21_t00_j0924_i21_e02, _i45_t00_j0659_i45_e01
  - advice: Use the `move_to` and `open_gripper` recovery pattern from memory [orchCVimg_t00_i45_t00_j0247_i45_r01] because it successfully resolved a similar stall where the gripper was open near the tomato sauce. This approach is preferred over direct grasping attempts 
  - plan skills: ['move_above', 'vla', 'open_gripper']; cited: 2; result: detect_failure:grasp_miss
- anomaly 3: query: gripper closed fully on nothing at the tomato sauce but it did not lift; tomato sauce 5cm ahead, 49cm right, 11cm below of gripper; phase grasp
  - cards (method counts): {'code_skills': 3, 'vla': 2}; ids: _i24_t00_j0782_i24_e01, _i20_t00_j0940_i20_e02, _i18_t00_j0031_i18_e03, _i48_t00_j0815_i48_e03, _i26_t00_j0836_i26_e01
  - advice: Use the code_skills recovery pattern, as it successfully resolved identical empty-grasp failures in memories [orchCVimg_t00_i24_t00_j0782_i24_e01], [orchCVimg_t00_i18_t00_j0031_i18_e03], and [orchCVimg_t00_i48_t00_j0815_i48_e03]. This approach is preferred bec
  - plan skills: ['place_in', 'move_to', 'locate_px', 'open_gripper', 'close_gripper']; cited: 3; result: blocked
- C on the same job: 3 anomaly attempts, skills Counter({'move_to': 3, 'open_gripper': 3, 'close_gripper': 3, 'place_in': 2, 'locate': 2, 'grasp': 1, 'locate_px': 1}), results Counter({'ok': 1, 'blocked': 1, 'detect_failure:grasp_miss': 1})

## job 19 (D_j019_i22): D FAIL, C FAIL on the same job
- anomaly 1: query: gripper closed fully on nothing at the alphabet soup but it did not lift; alphabet soup 7cm below of gripper; phase grasp
  - cards (method counts): {'code_skills': 3, 'vla': 2}; ids: _i33_t00_j0721_i33_e00, _i06_t00_j0559_i06_e00, _i20_t00_j0581_i20_e00, _i37_t00_j0958_i37_e00, _i33_t00_j0532_i33_e08
  - advice: Use the code_skills recovery pattern, as demonstrated by memories orchCVimg_t00_i33_t00_j0721_i33_e00 and orchCVimg_t00_i06_t00_j0559_i06_e00 which achieved a 0.90 utility score through successful re-grasping. This approach is superior to vla-based recovery be
  - plan skills: ['place_in', 'move_above', 'move_to', 'locate', 'open_gripper', 'close_gripper']; cited: 2; result: ok
- anomaly 2: query: robot stopped moving with gripper open near the tomato sauce; tomato sauce 2cm right, 4cm below of gripper; phase stall
  - cards (method counts): {None: 2, 'observed': 3}; ids: _i45_t00_j0745_i45_r01, _i45_t00_j0247_i45_r01, _i21_t00_j0270_i21_e01, _i21_t00_j0924_i21_e02, _i45_t00_j0659_i45_e01
  - advice: Use the direct grasp-and-place pattern from [orchCVimg_t00_i45_t00_j0745_i45_r01] because it successfully recovered from a similar stall near the tomato sauce with high utility. This approach is preferred over generic movement commands as it explicitly targets
  - plan skills: ['grasp', 'move_to', 'locate', 'open_gripper', 'close_gripper']; cited: 1; result: detect_failure:grasp_miss
- anomaly 3: query: gripper closed fully on nothing at the tomato sauce but it did not lift; tomato sauce 1cm left, 2cm below of gripper; phase grasp
  - cards (method counts): {'vla': 2, 'code_skills': 3}; ids: _i20_t00_j0940_i20_e02, _i24_t00_j0279_i24_e02, _i41_t00_j0327_i41_e02, _i02_t00_j0728_i02_e02, _i15_t00_j0713_i15_e03
  - advice: Use the code_skills recovery pattern, as demonstrated in memories [orchCVimg_t00_i24_t00_j0279_i24_e02], [orchCVimg_t00_i41_t00_j0327_i41_e02], and [orchCVimg_t00_i15_t00_j0713_i15_e03] which successfully recovered from similar grasp failures. This approach is
  - plan skills: ['grasp', 'place_in', 'move_above', 'move_to', 'locate', 'open_gripper', 'close_gripper']; cited: 3; result: blocked
- C on the same job: 3 anomaly attempts, skills Counter({'move_to': 3, 'locate': 3, 'open_gripper': 3, 'close_gripper': 3, 'grasp': 2, 'place_in': 2, 'locate_px': 1}), results Counter({'blocked': 2, 'ok': 1})

## Recovery attempts by skill used (all episodes, anomaly calls only)

| skill | D used | D ok | C used | C ok |
|---|---|---|---|---|
| grasp | 12 | 1 | 27 | 5 |
| place_in | 26 | 12 | 38 | 8 |
| move_above | 13 | 7 | 10 | 3 |
| move_to | 38 | 13 | 52 | 12 |
| locate_px | 11 | 2 | 22 | 5 |
| locate | 33 | 12 | 42 | 12 |
| detect | 2 | 0 | 8 | 1 |
| vla | 19 | 6 | 1 | 0 |
| open_gripper | 38 | 13 | 55 | 12 |
| close_gripper | 33 | 13 | 46 | 12 |
