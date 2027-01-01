-- Disabled until explicit reviewed activation. Deterministic Klondike proof,
-- independent durable save, idempotent normal Arcade wallet settlement.
begin;
insert into elf_arcade_private.games(id,label,validator,min_ms,reward,active,ranked_enabled,score_unit,ranking)
 values('solitaire','Solitaire','solitaire-v1',60000,10,false,false,'points','desc');

-- The exact same 80 independently replay-proven deals as the native engine.
-- Bank cards are rank-preserving; a random legal suit permutation produces
-- a distinct solvable deal without changing rank or alternating-colour rules.
create function elf_arcade_private.solitaire_bank(p_seed int) returns int[] language sql immutable set search_path='' as $$
 select case p_seed
  when 5 then array[42,46,40,2,15,14,37,29,22,45,19,16,36,34,13,43,44,47,21,31,28,18,1,5,24,12,3,7,6,51,38,8,23,25,49,41,11,17,0,26,48,32,9,50,20,33,27,4,30,10,39,35]
  when 1 then array[24,44,23,10,43,31,50,41,6,29,35,22,40,34,11,3,49,33,8,14,4,27,45,38,30,7,21,16,12,1,36,37,25,47,2,17,39,9,15,5,20,19,42,18,51,28,13,46,48,26,0,32]
  when 2 then array[6,2,40,31,20,47,48,18,17,37,21,13,49,39,43,35,27,19,9,30,7,10,28,23,15,11,25,0,36,3,51,46,1,41,12,24,5,45,32,44,8,33,4,34,50,22,29,42,26,14,16,38]
  when 4 then array[26,51,9,19,33,2,36,21,12,18,50,45,38,28,24,5,6,41,1,35,47,46,0,39,8,13,37,7,22,10,14,31,30,25,17,40,44,20,34,42,15,32,29,27,43,3,23,49,4,11,16,48]
  when 6 then array[44,10,37,12,1,19,49,38,25,7,43,40,20,34,30,32,14,46,5,35,11,4,21,24,28,18,47,23,51,8,36,31,6,13,16,22,29,17,2,45,15,39,48,42,41,50,3,26,9,33,0,27]
  when 7 then array[23,9,50,17,45,8,26,16,40,33,47,29,39,2,51,43,15,11,49,22,36,12,38,1,46,14,42,28,4,5,27,37,32,35,18,41,13,7,20,30,6,44,31,24,10,21,19,25,34,48,3,0]
  when 8 then array[49,5,23,20,19,0,41,36,50,14,27,48,33,25,47,44,38,16,30,45,18,42,11,7,26,9,12,32,29,39,13,17,1,4,40,24,35,6,51,43,3,46,2,22,10,37,21,28,34,15,31,8]
  when 12 then array[18,51,35,22,21,8,25,36,4,39,48,2,16,15,40,17,42,5,49,37,26,45,23,30,41,10,50,6,12,11,34,9,47,33,27,19,43,44,20,13,38,1,31,24,28,32,0,7,46,29,3,14]
  when 13 then array[12,17,14,9,39,5,41,8,22,44,25,50,16,23,26,33,32,49,40,43,19,38,47,46,7,28,51,30,48,10,35,36,34,45,42,20,13,21,6,11,31,27,37,24,15,4,0,1,2,3,18,29]
  when 18 then array[40,49,0,31,35,10,2,15,12,47,1,21,11,34,13,44,17,14,4,50,39,22,43,19,28,27,45,5,46,7,37,36,41,29,24,33,3,42,18,8,51,16,23,6,48,32,25,38,9,26,30,20]
  when 19 then array[26,48,40,10,11,8,38,39,29,1,32,18,12,13,25,0,31,50,5,42,9,20,33,45,49,28,7,34,41,2,6,14,27,24,17,36,51,21,46,43,19,4,35,44,23,30,15,47,37,22,16,3]
  when 20 then array[37,17,30,47,15,43,0,16,27,48,44,12,50,49,40,13,1,31,2,22,23,5,32,45,36,28,24,25,26,51,46,3,35,4,42,34,7,8,21,11,6,10,41,18,38,33,9,20,14,29,19,39]
  when 22 then array[44,13,35,28,15,22,9,48,39,31,14,18,33,25,23,36,43,29,27,37,2,47,6,41,49,16,1,46,50,34,3,24,21,26,38,8,45,40,19,7,5,4,0,51,30,20,42,17,10,11,12,32]
  when 23 then array[7,35,44,48,9,34,12,2,27,45,33,46,28,41,39,18,13,22,19,24,16,20,11,40,43,51,32,5,30,25,6,37,21,47,1,26,17,49,38,50,8,29,0,36,42,23,10,15,14,31,3,4]
  when 24 then array[34,35,2,0,9,23,26,36,6,16,44,45,46,31,30,1,8,7,15,50,21,37,41,22,19,48,39,29,18,28,11,24,10,43,32,42,40,47,51,3,13,27,33,38,20,12,5,25,4,14,49,17]
  when 25 then array[44,0,22,11,9,33,48,29,35,16,38,17,23,12,5,3,18,39,25,45,27,43,32,2,34,7,46,40,26,24,51,37,30,15,47,8,41,49,6,21,1,50,10,14,20,19,4,13,36,28,42,31]
  when 28 then array[11,24,14,17,16,40,44,30,32,26,20,4,21,9,27,28,15,0,45,25,29,41,46,43,48,51,6,23,37,8,10,5,39,7,1,31,33,12,2,35,34,38,18,42,3,19,47,13,49,50,36,22]
  when 30 then array[26,16,5,32,31,49,14,24,2,39,29,27,1,37,12,47,3,35,50,18,13,33,4,11,22,42,48,10,25,0,36,9,6,46,43,23,38,30,28,41,17,34,15,45,19,40,20,7,8,21,51,44]
  when 31 then array[19,36,10,45,6,8,48,32,7,24,49,21,39,14,18,44,30,11,12,47,5,15,31,4,0,38,17,51,40,23,43,33,9,50,26,25,1,27,46,22,29,13,28,35,41,3,16,20,2,37,42,34]
  when 33 then array[42,40,48,36,43,45,11,25,8,35,18,6,3,5,1,24,50,22,17,30,14,19,27,10,46,29,51,15,16,47,7,44,39,2,4,20,23,32,49,9,33,13,41,34,26,12,38,21,0,31,37,28]
  when 34 then array[30,43,28,25,45,17,1,29,2,16,4,40,34,38,22,24,23,10,46,51,19,21,26,35,11,32,15,50,37,27,3,7,47,8,14,44,48,39,49,0,12,41,13,9,33,20,36,6,18,5,42,31]
  when 36 then array[15,13,18,29,50,11,19,17,1,35,42,28,45,22,16,20,41,27,34,25,46,37,24,51,0,5,23,6,47,9,4,38,31,10,30,44,32,2,36,3,14,21,8,33,43,26,40,39,7,12,48,49]
  when 37 then array[12,5,6,10,17,0,38,18,48,23,22,41,44,31,49,30,15,2,47,51,37,42,13,11,16,46,33,39,19,4,14,3,24,20,7,34,40,35,29,45,32,25,21,28,43,8,27,9,36,1,50,26]
  when 39 then array[35,17,23,15,6,44,9,11,5,7,24,19,2,45,4,14,8,43,31,29,22,48,37,26,47,16,25,34,36,30,49,46,39,51,21,18,13,10,20,42,32,50,33,41,12,0,28,40,1,27,38,3]
  when 44 then array[41,12,1,3,35,27,19,37,46,29,33,48,20,7,34,22,36,18,6,50,49,5,13,25,45,47,51,9,2,28,10,15,44,17,21,14,40,31,42,38,0,11,32,26,16,24,23,30,39,4,8,43]
  when 45 then array[41,5,15,23,17,14,21,16,38,31,2,30,10,33,49,34,40,48,0,6,19,25,3,11,45,36,7,9,42,43,26,12,29,8,28,50,35,20,4,13,37,27,44,24,32,51,47,22,18,39,46,1]
  when 49 then array[1,36,45,21,40,47,16,25,39,2,42,18,33,43,12,26,4,11,3,17,48,44,32,6,8,34,23,15,50,35,29,20,41,10,14,37,31,13,46,22,27,28,7,0,49,51,9,24,5,38,30,19]
  when 50 then array[13,33,34,44,18,27,25,17,0,22,15,8,51,24,37,42,23,40,2,31,20,6,43,32,4,35,30,19,26,38,12,14,41,21,47,49,29,1,36,46,50,10,9,39,11,7,45,48,3,16,5,28]
  when 52 then array[7,45,32,12,51,19,29,8,2,1,47,15,10,49,46,16,36,17,4,42,22,9,14,6,18,23,39,41,43,33,34,30,38,5,20,37,28,50,44,31,25,48,27,35,13,3,24,26,40,21,0,11]
  when 54 then array[34,30,19,12,5,0,20,38,49,31,22,27,35,1,2,51,46,11,41,17,26,8,42,6,10,3,37,48,29,9,36,47,28,21,23,39,44,7,15,45,40,4,18,43,50,25,32,14,24,16,33,13]
  when 58 then array[22,20,45,48,7,36,31,50,43,29,3,1,4,46,15,49,24,9,10,17,19,8,13,51,42,11,44,39,26,14,32,30,16,38,28,2,37,12,5,6,27,47,18,34,40,21,23,41,0,35,33,25]
  when 63 then array[43,42,3,26,7,32,16,5,33,25,47,24,15,21,36,10,28,18,34,11,9,49,22,38,23,45,1,31,46,6,37,30,40,50,27,20,51,17,35,41,0,48,8,44,29,13,39,19,2,14,4,12]
  when 66 then array[8,46,43,47,51,20,17,18,39,16,25,29,12,15,14,9,19,45,26,27,3,34,10,6,42,1,32,36,22,33,4,5,30,21,37,48,31,13,23,38,41,44,49,24,50,2,40,28,35,11,0,7]
  when 67 then array[39,26,1,16,8,20,46,18,37,9,41,12,27,40,36,5,4,3,45,49,43,42,0,31,50,48,29,33,47,34,38,19,44,10,2,24,13,7,11,32,14,25,6,30,17,23,35,15,22,28,21,51]
  when 68 then array[3,7,11,4,50,15,39,17,36,5,2,10,51,38,1,9,28,42,29,43,16,45,41,25,33,35,26,34,30,23,12,22,37,8,40,13,48,27,21,20,0,31,46,32,44,19,24,49,47,6,14,18]
  when 73 then array[31,15,27,30,4,0,25,19,34,7,3,32,40,6,33,11,28,26,48,39,20,50,17,12,37,35,23,51,24,8,36,29,43,46,47,1,14,22,16,18,21,44,13,41,5,10,2,42,9,49,45,38]
  when 74 then array[30,4,48,1,27,12,33,22,18,14,44,51,26,25,41,0,46,23,13,17,19,34,6,10,32,37,8,47,42,45,5,20,11,21,31,38,2,39,9,16,43,28,50,35,3,40,15,29,24,49,36,7]
  when 76 then array[34,51,41,21,35,28,6,8,14,27,2,30,48,29,4,16,0,19,49,38,44,7,5,12,45,22,17,37,1,25,11,43,10,39,50,33,20,31,32,3,18,47,13,15,42,26,24,46,9,40,36,23]
  when 78 then array[28,49,51,0,10,23,37,43,1,4,46,40,17,38,7,3,34,31,13,6,29,39,33,25,32,42,8,20,5,18,35,50,24,41,9,22,11,26,48,16,2,14,36,44,21,12,45,47,30,19,15,27]
  when 82 then array[20,28,43,36,8,44,1,33,22,23,41,12,6,37,2,35,49,51,11,4,25,34,0,14,10,40,19,32,9,45,16,30,5,3,29,13,47,7,48,21,38,18,27,15,46,50,17,24,31,26,42,39]
  when 83 then array[0,7,11,50,10,8,47,38,26,3,45,42,27,12,31,46,22,1,35,51,48,23,16,40,19,4,30,43,37,24,33,6,14,44,20,25,29,2,18,41,34,21,39,5,15,9,17,32,49,28,13,36]
  when 88 then array[26,14,24,51,50,41,29,11,42,10,20,1,13,31,6,49,21,27,32,36,37,39,48,5,44,25,33,45,46,2,30,3,7,0,35,40,22,28,47,15,38,4,12,9,16,23,8,17,18,19,34,43]
  when 90 then array[46,43,21,6,29,1,15,50,7,3,33,22,30,26,49,20,45,25,24,11,27,40,9,48,4,31,19,42,14,18,41,51,5,28,34,44,38,47,35,12,39,16,8,37,0,23,32,36,17,13,10,2]
  when 94 then array[38,34,41,18,13,50,14,2,33,22,15,51,37,9,19,39,31,44,40,36,27,1,46,48,29,24,12,20,25,6,3,28,4,7,32,10,8,42,0,23,47,17,45,21,26,16,35,49,30,43,5,11]
  when 95 then array[24,50,23,8,20,10,37,25,16,17,0,7,4,9,26,40,11,18,2,22,6,27,5,28,29,46,30,44,42,33,3,19,43,21,41,49,1,36,12,38,48,39,32,51,15,34,45,13,47,14,35,31]
  when 98 then array[25,9,20,6,10,43,4,47,41,46,29,42,11,27,13,38,19,31,48,23,40,34,22,35,44,37,14,36,50,15,39,12,49,5,28,21,33,17,32,8,2,45,1,18,51,30,24,3,7,16,0,26]
  when 100 then array[48,24,28,15,27,19,22,12,45,8,38,37,50,39,29,2,11,25,33,14,31,42,36,20,4,46,18,30,3,41,34,44,6,40,17,1,35,13,9,5,7,47,21,51,23,0,32,49,43,26,16,10]
  when 103 then array[29,34,13,5,18,42,31,46,16,36,7,28,39,11,0,33,24,38,35,25,45,10,30,41,23,40,4,12,17,47,50,27,19,26,22,37,2,51,20,8,3,44,49,32,1,21,9,15,43,6,48,14]
  when 104 then array[26,43,3,18,7,30,10,38,44,6,13,42,28,27,46,49,23,35,50,16,24,9,45,15,4,41,29,17,5,32,0,37,19,12,33,14,34,21,47,31,25,40,2,8,22,39,1,20,11,36,48,51]
  when 110 then array[43,15,42,5,10,29,46,8,13,7,36,0,30,1,3,34,31,4,40,18,50,24,32,26,25,44,16,12,20,19,22,23,21,49,9,14,27,48,45,47,38,51,28,35,2,33,17,11,37,41,39,6]
  when 111 then array[50,46,48,37,22,9,0,45,25,32,38,14,39,34,28,4,41,8,10,24,43,49,16,15,13,44,33,36,1,17,2,42,27,30,6,26,12,3,31,20,11,29,21,7,19,18,35,47,23,5,40,51]
  when 112 then array[23,36,26,49,39,30,45,16,44,5,37,25,0,32,2,11,1,24,40,48,43,51,10,18,20,28,3,21,47,22,38,50,13,35,46,6,14,8,9,19,12,4,41,29,42,17,33,7,15,27,34,31]
  when 114 then array[42,41,24,36,35,17,6,10,33,50,14,16,8,1,31,34,48,9,26,32,7,45,18,46,15,0,12,44,28,38,29,4,3,11,30,13,19,2,22,21,49,20,5,27,43,37,47,51,40,39,25,23]
  when 116 then array[47,51,30,11,43,13,19,3,34,38,23,36,14,15,42,10,22,12,4,31,46,20,2,24,39,6,0,33,17,37,50,26,8,40,41,25,5,9,29,7,18,48,28,21,27,32,1,45,35,16,44,49]
  when 117 then array[5,40,26,48,1,0,35,18,47,11,7,15,27,31,24,25,44,13,38,42,17,19,51,43,29,32,9,2,33,39,21,16,12,3,22,37,6,4,20,34,50,23,10,28,46,49,41,30,8,45,36,14]
  when 118 then array[14,30,23,46,16,22,29,33,1,20,38,11,27,37,47,49,34,18,25,36,26,24,8,21,48,31,41,15,45,4,5,50,44,42,39,19,35,40,9,28,51,12,2,13,10,32,6,7,43,0,17,3]
  when 121 then array[31,15,4,49,22,24,35,38,10,20,44,28,34,21,23,40,41,51,46,29,16,27,32,5,19,45,11,18,9,50,1,7,12,42,33,37,17,36,25,43,30,8,6,3,26,47,0,13,14,39,48,2]
  when 124 then array[44,4,23,38,30,9,43,49,31,11,2,12,8,45,35,34,37,48,21,5,17,19,33,36,50,29,22,40,46,3,28,26,20,27,0,10,16,47,25,7,1,42,15,6,41,51,14,24,32,18,13,39]
  when 125 then array[12,10,15,37,38,6,31,44,29,17,14,35,0,2,22,5,9,42,25,21,1,30,33,11,13,3,39,40,8,48,49,4,16,41,24,34,46,51,27,20,18,32,50,47,23,28,19,36,7,26,45,43]
  when 130 then array[37,5,31,48,49,13,45,35,12,39,46,0,30,47,20,29,36,9,24,44,32,7,42,8,40,43,18,14,26,17,28,23,38,22,4,25,51,21,6,2,15,41,1,27,16,34,11,19,3,33,50,10]
  when 132 then array[25,7,14,33,6,4,29,24,15,13,31,26,22,44,12,5,48,17,0,11,51,36,3,16,46,45,1,42,37,30,8,49,19,40,20,32,10,9,28,38,41,50,47,2,27,21,43,35,39,34,23,18]
  when 134 then array[43,16,31,19,48,41,4,37,44,9,51,18,25,8,50,45,3,12,11,7,2,30,21,42,38,49,22,27,17,24,28,1,10,13,35,23,26,47,15,14,33,29,20,46,5,6,39,0,40,36,34,32]
  when 135 then array[42,14,39,12,44,17,26,37,34,24,19,28,8,25,27,16,33,32,31,3,35,47,20,15,4,2,23,5,10,18,11,51,49,46,50,13,1,29,45,30,48,9,21,43,38,7,41,0,22,40,36,6]
  when 136 then array[46,13,3,7,22,48,5,43,9,4,24,11,21,12,51,23,32,2,6,1,49,50,30,38,35,17,42,28,47,26,16,31,15,44,8,14,29,41,18,33,39,36,27,0,40,10,34,45,20,25,37,19]
  when 137 then array[34,35,14,43,32,37,1,42,9,13,25,29,2,20,39,31,45,5,44,24,19,47,50,23,40,4,48,0,49,41,30,33,27,8,12,15,26,10,46,36,16,51,6,18,21,22,11,28,7,3,17,38]
  when 142 then array[9,41,45,23,37,7,48,47,19,14,3,4,17,50,12,46,16,15,26,5,20,49,44,27,0,51,25,13,43,6,1,18,22,24,11,34,8,29,36,2,42,38,35,32,31,28,10,40,39,21,30,33]
  when 144 then array[37,0,50,9,34,6,39,46,49,27,25,31,11,29,30,15,41,13,21,19,2,42,16,14,43,38,4,1,40,45,35,23,10,36,24,17,51,8,28,47,22,33,48,32,12,5,18,44,7,20,26,3]
  when 145 then array[26,44,22,11,14,5,49,38,43,29,0,28,48,25,13,8,24,18,15,34,10,9,7,12,4,2,37,46,6,27,39,32,45,35,16,17,19,1,41,33,36,50,3,21,51,20,42,23,47,40,30,31]
  when 147 then array[16,33,18,12,35,51,49,39,25,37,40,6,28,27,5,42,34,50,3,4,14,30,32,11,8,46,2,22,17,19,31,36,1,24,0,38,47,43,7,26,44,21,15,29,45,48,10,41,23,13,9,20]
  when 149 then array[29,11,8,32,46,34,4,18,17,45,37,35,38,30,0,3,21,1,26,13,14,27,31,15,48,39,7,40,20,5,12,28,36,33,9,2,47,23,10,50,49,16,25,6,42,19,44,22,43,41,51,24]
  when 151 then array[1,37,17,41,35,3,15,36,29,5,26,9,32,38,51,34,30,39,25,46,23,2,16,0,48,45,8,28,44,22,31,43,27,49,6,33,19,50,42,11,10,18,47,4,13,21,24,40,20,12,7,14]
  when 152 then array[1,17,39,4,29,18,26,10,16,50,34,15,23,12,21,2,43,5,47,51,31,9,33,48,0,38,40,36,45,35,37,3,28,44,11,30,49,24,22,13,6,46,14,41,42,19,32,27,8,20,7,25]
  when 160 then array[2,0,6,31,45,42,43,4,16,36,7,20,17,39,40,21,25,33,27,34,26,24,11,35,29,38,14,13,50,1,41,5,19,37,49,3,22,30,18,12,8,32,10,46,28,15,23,44,51,47,9,48]
  when 162 then array[39,21,32,40,27,33,10,1,4,41,29,47,26,25,36,8,35,28,16,49,50,48,34,31,22,0,44,24,45,3,38,13,6,15,18,42,17,9,30,37,7,19,12,2,20,51,14,5,23,11,46,43]
  when 163 then array[14,10,23,27,35,28,0,43,1,21,30,24,3,16,37,49,26,20,46,15,38,4,51,42,6,2,33,39,22,32,50,48,36,5,29,13,34,7,44,18,45,41,12,47,9,11,19,8,31,17,40,25]
  when 164 then array[34,38,26,32,51,31,19,17,11,18,50,42,33,9,1,5,36,46,41,25,47,43,35,40,14,2,10,44,4,48,39,23,3,20,24,22,27,0,37,8,7,16,13,21,6,30,45,28,29,15,49,12]
  when 166 then array[29,17,16,13,50,3,5,36,21,18,33,47,8,30,40,34,25,31,48,9,43,11,39,14,15,45,49,46,20,44,6,26,12,32,27,23,42,7,35,19,51,22,10,0,28,1,41,37,4,24,2,38]
  when 167 then array[19,31,29,26,35,7,32,15,36,14,24,9,28,18,21,46,41,20,0,8,47,43,25,23,2,16,42,40,30,44,1,12,51,49,34,37,4,27,45,39,38,17,6,10,22,5,11,3,33,13,50,48]
  when 168 then array[12,40,11,37,48,51,22,34,35,6,14,50,3,24,49,43,17,36,19,4,44,45,47,38,1,0,29,20,30,32,39,21,18,5,15,28,27,16,13,8,25,42,41,7,2,9,46,23,26,33,31,10]
  when 170 then array[16,30,12,21,9,6,19,3,36,11,34,23,7,33,35,47,42,15,50,2,17,24,0,13,22,40,5,14,41,20,25,4,49,32,48,10,37,44,26,43,45,31,1,18,29,39,28,38,46,8,27,51]  else null end
$$;
create function elf_arcade_private.solitaire_challenge(a uuid,p_ts timestamptz) returns jsonb
language plpgsql volatile security definer set search_path='' as $$
declare seed int; m int[]; flip boolean;black int[];red int[];
begin
 -- Never repeat one of this player's last 12 base deals, including abandons.
 select n into seed from generate_series(1,500) n where elf_arcade_private.solitaire_bank(n) is not null and n not in
  (select (challenge->>'seed')::int from elf_arcade_private.attempts where player_id=a and game_id='solitaire' and validator='solitaire-v1' order by started_at desc,id limit 12)
 order by random() limit 1;
 if seed is null then raise exception 'Solitaire deal unavailable';end if;
 flip:=random()<.5;
 black:=case when random()<.5 then array[0,2] else array[2,0] end;
 red:=case when random()<.5 then array[1,3] else array[3,1] end;
 m:=case when flip then array[red[1],black[1],red[2],black[2]] else array[black[1],red[1],black[2],red[2]] end;
 return jsonb_build_object('version',1,'seed',seed,'suit_map',to_jsonb(m),'ranked_policy','matched-week-v1','ranked_week',elf_arcade_private.uk_week(p_ts)::text);
end $$;
create function elf_arcade_private.solitaire_initial(ch jsonb) returns jsonb language plpgsql immutable set search_path='' as $$
declare d int[];m int[];c int;col int;j int;offset_n int:=1;t jsonb:='[]';p jsonb;stock jsonb:='[]';
begin
 if ch->>'version' is distinct from '1' or not elf_arcade_private.valid_int(ch->'seed',1,500) or jsonb_typeof(ch->'suit_map') is distinct from 'array' or jsonb_array_length(ch->'suit_map')<>4 then return null;end if;
 for j in 0..3 loop if not elf_arcade_private.valid_int(ch->'suit_map'->j,0,3) then return null;end if;end loop;
 select array_agg(value::int order by ord) into m from jsonb_array_elements_text(ch->'suit_map') with ordinality a(value,ord);
 if (select count(distinct x) from unnest(m) x)<>4 or m[1]%2<>m[3]%2 or m[2]%2<>m[4]%2 or m[1]%2=m[2]%2 then return null;end if;
 d:=elf_arcade_private.solitaire_bank((ch->>'seed')::int);
 if d is null then return null;end if;
 for col in 0..6 loop
  p:='[]';for j in 0..col loop
   c:=d[offset_n];c:=13*m[c/13+1]+c%13;offset_n:=offset_n+1;
   p:=p||jsonb_build_array(jsonb_build_object('c',c,'up',j=col));
  end loop;t:=t||jsonb_build_array(p);
 end loop;
 for j in offset_n..52 loop c:=d[j];stock:=stock||to_jsonb(13*m[c/13+1]+c%13);end loop;
 return jsonb_build_object('seed',(ch->>'seed')::int,'moves',0,'stock',stock,'waste','[]'::jsonb,'foundations','[[],[],[],[]]'::jsonb,'tableau',t);
end $$;
create function elf_arcade_private.solitaire_won(s jsonb) returns boolean language sql immutable set search_path='' as $$
 select coalesce(jsonb_typeof(s->'foundations')='array' and jsonb_array_length(s->'foundations')=4 and not exists(select 1 from jsonb_array_elements(s->'foundations') p where jsonb_array_length(p)<>13),false)
$$;
create function elf_arcade_private.solitaire_stack(lower_card int,upper_card int) returns boolean language sql immutable set search_path='' as $$
 select lower_card%13+1=upper_card%13 and (lower_card/13)%2<>(upper_card/13)%2
$$;
-- One legal action, exact draw-one stock/lift/move rules. State is only
-- issued by solitaire_initial or a previously verified step, never a caller.
create function elf_arcade_private.solitaire_step(s jsonb,a jsonb) returns jsonb language plpgsql immutable set search_path='' as $$
declare k text;dst text;fc int;fi int;tc int;len int;i int;c int;previous int;run int[]:='{}';src jsonb;target jsonb;p jsonb;newrun jsonb:='[]';w jsonb;st jsonb;
begin
 if jsonb_typeof(a) is distinct from 'array' then return null;end if;
 if jsonb_array_length(a)<1 or jsonb_typeof(a->0) is distinct from 'string' then return null;end if;
 k:=a->>0;
 if k='d' then
  if jsonb_array_length(a)<>1 then return null;end if;
  st:=s->'stock';w:=s->'waste';
  if jsonb_array_length(st)>0 then c:=(st->>-1)::int;st:=st-(-1);w:=w||to_jsonb(c);
  elsif jsonb_array_length(w)>0 then select jsonb_agg(value order by ord desc) into st from jsonb_array_elements(w) with ordinality q(value,ord);w:='[]';
  else return null;end if;
  return s||jsonb_build_object('stock',st,'waste',w,'moves',(s->>'moves')::int+1);
 end if;
 if jsonb_array_length(a)<>5 or k not in ('w','t','f') or jsonb_typeof(a->3) is distinct from 'string' then return null;end if;
 dst:=a->>3;if dst not in ('t','f') then return null;end if;
 if not elf_arcade_private.valid_int(a->1,0,6) or not elf_arcade_private.valid_int(a->2,0,51) or not elf_arcade_private.valid_int(a->4,0,6) then return null;end if;
 fc:=(a->>1)::int;fi:=(a->>2)::int;tc:=(a->>4)::int;
 if (k='w' and (fc<>0 or fi<>0)) or (k='f' and (fc>3 or fi<>0)) or (dst='f' and tc>3) or (k=dst and fc=tc) then return null;end if;
 if k='w' then src:=s->'waste';if jsonb_array_length(src)=0 then return null;end if;run:=array[(src->>-1)::int];
 elsif k='f' then src:=s->'foundations'->fc;if jsonb_array_length(src)=0 then return null;end if;run:=array[(src->>-1)::int];
 else
  src:=s->'tableau'->fc;len:=jsonb_array_length(src);if fi>=len then return null;end if;
  previous:=null;
  for i in fi..len-1 loop
   p:=src->i;if not (p->>'up')::boolean then return null;end if;c:=(p->>'c')::int;
   if previous is not null and not elf_arcade_private.solitaire_stack(c,previous) then return null;end if;
   run:=array_append(run,c);previous:=c;
  end loop;
 end if;
 c:=run[1];if dst='f' then
  target:=s->'foundations'->tc;
  if cardinality(run)<>1 or c/13<>tc or c%13<>jsonb_array_length(target) then return null;end if;
 else
  target:=s->'tableau'->tc;
  if jsonb_array_length(target)=0 then if c%13<>12 then return null;end if;
  elsif not (target->-1->>'up')::boolean or not elf_arcade_private.solitaire_stack(c,(target->-1->>'c')::int) then return null;end if;
 end if;
 if k='w' then s:=jsonb_set(s,'{waste}',src-(-1));
 elsif k='f' then s:=jsonb_set(s,array['foundations',fc::text],src-(-1));
 else
  select coalesce(jsonb_agg(value order by ord),'[]') into src from jsonb_array_elements(src) with ordinality q(value,ord) where ord<=fi;
  if jsonb_array_length(src)>0 and not (src->-1->>'up')::boolean then src:=jsonb_set(src,array[(jsonb_array_length(src)-1)::text,'up'],'true');end if;
  s:=jsonb_set(s,array['tableau',fc::text],src);
 end if;
 if dst='f' then s:=jsonb_set(s,array['foundations',tc::text],target||to_jsonb(c));
 else
  foreach c in array run loop newrun:=newrun||jsonb_build_array(jsonb_build_object('c',c,'up',true));end loop;
  s:=jsonb_set(s,array['tableau',tc::text],target||newrun);
 end if;
 return jsonb_set(s,'{moves}',to_jsonb((s->>'moves')::int+1));
end $$;
-- Strict wall-clock-free reconstruction. Undo itself is an appended input,
-- never an editable previous trace. Identical to native history limit.
create function elf_arcade_private.solitaire_replay(ch jsonb,t jsonb) returns jsonb language plpgsql immutable set search_path='' as $$
declare s jsonb:=elf_arcade_private.solitaire_initial(ch);next_s jsonb;a jsonb;h jsonb[]:='{}';n int;
begin
 if s is null or t is null or jsonb_typeof(t) is distinct from 'array' then return null;end if;
 if jsonb_array_length(t)>4096 or octet_length(t::text)>153600 then return null;end if;
 for a in select value from jsonb_array_elements(t) loop
  if elf_arcade_private.solitaire_won(s) then return null;end if;
  if a='["u"]'::jsonb then
   n:=cardinality(h);if n=0 then return null;end if;s:=h[n];h:=h[1:n-1];
  else
   next_s:=elf_arcade_private.solitaire_step(s,a);if next_s is null then return null;end if;
   h:=array_append(h,s);if cardinality(h)>120 then h:=h[2:121];end if;s:=next_s;
  end if;
 end loop;
 return s;
end $$;
-- Actor, durable run, legal trace, saved-prefix and timing all verified inside
-- the existing public finish lock. Settled receipts are returned exactly
-- once by the common wallet policy (including January/featured currency).
create function elf_arcade_private.solitaire_finish(r elf_arcade_private.attempts,p_trace jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();sid uuid:=elf_arcade_private.run_session(a);ts timestamptz:=clock_timestamp();g elf_arcade_private.games;s elf_arcade_private.run_saves;proof jsonb;elapsed int;
begin
 if r.player_id<>a or r.game_id<>'solitaire' or r.validator<>'solitaire-v1' then raise exception 'Attempt unavailable' using errcode='42501';end if;
 if r.status='finished' then return elf_arcade_private.finish_receipt(r);end if;
 if r.status<>'active' then return jsonb_build_object('attempt_id',r.id,'status',r.status);end if;
 if r.expires_at<=ts or not elf_arcade_private.is_open() then update elf_arcade_private.attempts set status='expired' where id=r.id;return jsonb_build_object('attempt_id',r.id,'status','expired');end if;
 select * into g from elf_arcade_private.games where id='solitaire' and elf_arcade_private.game_ranked(games) and validator=r.validator;
 if not found or not elf_admin_private.elfington_ammo_enabled() then raise exception 'Ranked game unavailable';end if;
 select * into s from elf_arcade_private.run_saves where attempt_id=r.id for update;
 if not found or s.lease_session is distinct from sid then raise exception 'Resume your saved game first' using errcode='42501';end if;
 proof:=elf_arcade_private.solitaire_replay(r.challenge,p_trace);
 if proof is null or not elf_arcade_private.solitaire_won(proof) or (s.checkpoint is not null and not coalesce(elf_arcade_private.run_array_prefix(s.checkpoint->'trace',p_trace),false)) then
  update elf_arcade_private.attempts set failures=least(8,failures+1),status=case when failures>=7 then 'invalid' else 'active' end where id=r.id returning * into r;
  return jsonb_build_object('attempt_id',r.id,'status','invalid_trace','retryable',r.status='active','reason','A legal complete deal is required.');
 end if;
 elapsed:=elf_arcade_private.active_ms_between(r.id,r.started_at,ts);
 if elapsed<g.min_ms then return jsonb_build_object('attempt_id',r.id,'status','too_early','retryable',true,'retry_after_ms',g.min_ms-elapsed);end if;
 -- Fixed 100 verified reward points; no speed incentive or client score.
 r:=elf_arcade_private.complete_ranked(r,100,p_trace,ts,true);
 return elf_arcade_private.finish_receipt(r);
end $$;

-- Compose with any earlier game-specific migration by copying the exact
-- immediately preceding definition, preserving the public function OID.
do $compose$
begin
 execute replace(pg_get_functiondef('elf_arcade_private.indexed_game(text)'::regprocedure),'FUNCTION elf_arcade_private.indexed_game(','FUNCTION elf_arcade_private.solitaire_previous_indexed_game(');
 execute replace(pg_get_functiondef('elf_arcade_private.score_policy(text,text)'::regprocedure),'FUNCTION elf_arcade_private.score_policy(','FUNCTION elf_arcade_private.solitaire_previous_score_policy(');
 execute replace(pg_get_functiondef('elf_arcade_private.validate(text,jsonb,jsonb)'::regprocedure),'FUNCTION elf_arcade_private.validate(','FUNCTION elf_arcade_private.solitaire_previous_validate(');
 execute replace(pg_get_functiondef('elf_arcade_private.arcade_game_stat(elf_arcade_private.attempts)'::regprocedure),'FUNCTION elf_arcade_private.arcade_game_stat(','FUNCTION elf_arcade_private.solitaire_previous_game_stat(');
end $compose$;
create or replace function elf_arcade_private.indexed_game(v text) returns boolean language sql immutable set search_path='' as $$
 select case when v='solitaire-v1' then false else elf_arcade_private.solitaire_previous_indexed_game(v) end
$$;
create or replace function elf_arcade_private.score_policy(p_game text,p_validator text) returns jsonb language sql immutable set search_path='' as $$
 select case when p_game='solitaire' and p_validator='solitaire-v1' then jsonb_build_object('version','score-v3','mode','score','score_step',10,'points_basis','native','benchmark',null,'points_scale',null,'summary','1 Ticket per 10 points.','points_description','Complete all four foundations to earn 100 points.') else elf_arcade_private.solitaire_previous_score_policy(p_game,p_validator) end
$$;
create or replace function elf_arcade_private.validate(v text,c jsonb,t jsonb) returns boolean language sql immutable set search_path='' as $$
 select case when v='solitaire-v1' then elf_arcade_private.solitaire_won(elf_arcade_private.solitaire_replay(c,t)) else elf_arcade_private.solitaire_previous_validate(v,c,t) end
$$;
create or replace function elf_arcade_private.arcade_game_stat(r elf_arcade_private.attempts) returns jsonb language sql stable set search_path='' as $$
 select case when r.game_id='solitaire' and r.validator='solitaire-v1' and r.status='finished' then jsonb_build_object('unit','moves','value',jsonb_array_length(r.trace)-2*(select count(*)::int from jsonb_array_elements(r.trace) a where a='["u"]'::jsonb)) else elf_arcade_private.solitaire_previous_game_stat(r) end
$$;
do $patch$
declare f text; old text; new text; spec record;
begin
 for spec in select * from (values
 ('elf_arcade_private.fixed_level_challenge(uuid,text,text,timestamptz,bigint)',
  $o$if not elf_arcade_private.indexed_game(p_validator) then$o$,
  $n$if p_validator='solitaire-v1' then if p_game<>'solitaire' or p_level is not null then raise exception 'This cabinet has no selectable levels';end if;return query select elf_arcade_private.solitaire_challenge(a,p_ts),null::jsonb;return;end if;
 if not elf_arcade_private.indexed_game(p_validator) then$n$),
 ('public.elf_arcade_finish(uuid,jsonb)',
  $o$if r.status='finished' then return elf_arcade_private.finish_receipt(r);end if;$o$,
  $n$if r.game_id='solitaire' and r.validator='solitaire-v1' then return elf_arcade_private.solitaire_finish(r,p_trace);end if;
 if r.status='finished' then return elf_arcade_private.finish_receipt(r);end if;$n$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',
  $o$||elf_resolution_private.receipt(r.id)$o$,
  $n$||case when r.game_id='solitaire' and r.validator='solitaire-v1' then jsonb_build_object('solitaire_win',true) else '{}'::jsonb end||elf_resolution_private.receipt(r.id)$n$),
 ('public.elf_arcade_run_open(uuid,uuid)',
  $o$if r.game_id not in ('mahjong',$o$,
  $n$if r.game_id not in ('solitaire','mahjong',$n$),
 ('elf_arcade_private.run_monotone(elf_arcade_private.attempts,jsonb,jsonb)',
  $o$if a is null or b is null then return true;end if;$o$,
  $n$if r.game_id='solitaire' and r.validator='solitaire-v1' then
   if b is null then return true;end if;
   if jsonb_typeof(b->'trace') is distinct from 'array' or (a is not null and not coalesce(elf_arcade_private.run_array_prefix(a->'trace',b->'trace'),false)) then return false;end if;
   if a is not null and a->'trace'=b->'trace' then return true;end if;
   return elf_arcade_private.solitaire_replay(r.challenge,b->'trace') is not null;
 end if;
 if a is null or b is null then return true;end if;$n$)
 ) p(sig,needle,replacement) loop
  f:=pg_get_functiondef(spec.sig::regprocedure);
  if length(f)-length(replace(f,spec.needle,''))<>length(spec.needle) then raise exception 'Solitaire prerequisite mismatch: %',spec.sig;end if;
  execute replace(f,spec.needle,spec.replacement);
 end loop;
end $patch$;

revoke all on function elf_arcade_private.solitaire_bank(int),elf_arcade_private.solitaire_challenge(uuid,timestamptz),elf_arcade_private.solitaire_initial(jsonb),elf_arcade_private.solitaire_won(jsonb),elf_arcade_private.solitaire_stack(int,int),elf_arcade_private.solitaire_step(jsonb,jsonb),elf_arcade_private.solitaire_replay(jsonb,jsonb),elf_arcade_private.solitaire_finish(elf_arcade_private.attempts,jsonb),elf_arcade_private.solitaire_previous_indexed_game(text),elf_arcade_private.solitaire_previous_score_policy(text,text),elf_arcade_private.solitaire_previous_validate(text,jsonb,jsonb),elf_arcade_private.solitaire_previous_game_stat(elf_arcade_private.attempts) from public,anon,authenticated,service_role;
commit;
