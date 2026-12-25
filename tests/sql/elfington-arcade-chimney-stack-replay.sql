\set ON_ERROR_STOP on
update elf_arcade_private.games set ranked_enabled=true where id in ('chimney-drop-in','present-stack');
insert into auth.users(id) values('00000000-0000-0000-0000-000000000009');
insert into auth.sessions values('10000000-0000-0000-0000-000000000009','00000000-0000-0000-0000-000000000009',now()+interval '1 day');
insert into public.profiles values('00000000-0000-0000-0000-000000000009','Test I');
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000009',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000009',false);

set role authenticated;
insert into public.test_arcade_scratch values('chimney-replay',public.elf_arcade_start('chimney-drop-in','f1000000-0000-0000-0000-000000000001'));
reset role;
update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '121 seconds',challenge=jsonb_set(challenge,'{seed}','1'::jsonb) where request_id='f1000000-0000-0000-0000-000000000001';
insert into public.test_arcade_scratch values('chimney-trace',$proof${"ticks":2650,"actions":[[0,0,1677],[6,0,1662],[12,0,1647],[18,0,1631],[24,0,1617],[30,0,1605],[36,0,1596],[42,0,1591],[48,0,1592],[54,0,1603],[60,0,1623],[66,0,1650],[72,0,1681],[78,0,1715],[84,0,1750],[90,0,1783],[96,0,1812],[102,0,1835],[108,0,1850],[114,0,1854],[120,0,1855],[126,0,1858],[132,0,1863],[138,0,1868],[144,0,1874],[150,0,1880],[156,0,1885],[162,0,1890],[168,0,1894],[174,0,1897],[180,0,1898],[186,0,1897],[192,0,1896],[198,0,1894],[204,0,1892],[210,0,1890],[216,0,1888],[222,0,1886],[228,0,1884],[234,0,1883],[240,0,1882],[252,0,1880],[258,0,2513],[318,0,1840],[324,0,1800],[384,0,1799],[444,0,1773],[450,0,1733],[504,0,2443],[552,0,1846],[558,0,1871],[564,0,1895],[570,0,1914],[576,0,1923],[582,0,1645],[624,0,1634],[630,0,1656],[636,0,1684],[642,0,2418],[678,0,1786],[684,0,1798],[690,0,1805],[696,0,1825],[732,0,1822],[738,0,1786],[744,0,1726],[750,0,1658],[756,0,1711],[792,0,2586],[822,0,1876],[828,0,1855],[834,0,1847],[840,0,1364],[870,0,2042],[876,0,2011],[882,0,2422],[918,0,937],[948,0,1570],[972,0,1651],[978,0,1855],[1008,0,1761],[1014,0,1683],[1020,0,1634],[1026,0,1638],[1032,0,1691],[1038,0,1768],[1044,0,1842],[1050,0,1342],[1080,0,2008],[1086,0,1230],[1116,0,1862],[1122,0,1877],[1128,0,1897],[1134,0,1767],[1164,0,1661],[1170,0,1610],[1176,0,1619],[1182,0,2496],[1212,0,1840],[1218,0,1839],[1224,0,1838],[1230,0,1313],[1260,0,1860],[1284,0,1793],[1290,0,1772],[1296,0,1759],[1302,0,1716],[1308,0,2240],[1338,0,1579],[1344,0,1576],[1350,0,997],[1380,0,1652],[1404,0,1651],[1422,0,1685],[1428,0,1722],[1434,0,1753],[1440,0,2326],[1470,0,2458],[1500,0,1741],[1524,0,1619],[1530,0,1584],[1536,0,1798],[1566,0,1240],[1590,0,2282],[1620,0,1677],[1626,0,1670],[1632,0,1654],[1638,0,2152],[1668,0,1562],[1692,0,1895],[1716,0,1922],[1722,0,1856],[1728,0,1767],[1734,0,1684],[1740,0,1638],[1746,0,1652],[1752,0,1716],[1758,0,2574],[1788,0,1894],[1806,0,2570],[1836,0,1942],[1842,0,1877],[1848,0,2284],[1878,0,969],[1908,0,2654],[1932,0,2504],[1950,0,1718],[1956,0,1709],[1962,0,1684],[1968,0,1621],[1998,0,1885],[2016,0,1358],[2034,0,1913],[2058,0,1828],[2064,0,1781],[2070,0,1761],[2076,0,1417],[2106,0,2621],[2130,0,2568],[2154,0,1862],[2178,0,1932],[2184,0,1958],[2190,0,1331],[2220,0,1970],[2244,0,1386],[2262,0,1912],[2268,0,1830],[2274,0,1766],[2280,0,2554],[2310,0,1453],[2340,0,1942],[2346,0,1688],[2376,0,1736],[2394,0,1769],[2400,0,1775],[2406,0,1748],[2412,0,989],[2442,0,1658],[2448,0,1704],[2454,0,1247],[2484,0,1976],[2490,0,1986],[2496,0,1944],[2502,0,2390],[2532,0,1800],[2538,0,1849],[2544,0,1884],[2550,0,1827],[2580,0,1810],[2586,0,1849],[2592,0,1911],[2598,0,1355],[2628,0,1909],[2634,0,1876],[2640,0,1871],[2646,0,1235]],"objective":56}$proof$::jsonb);
set role authenticated;
do $$declare aid uuid:=(select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='chimney-replay');p jsonb;begin
 begin perform public.elf_arcade_finish(aid,'[]');raise exception 'Bypass accepted';exception when others then assert sqlerrm='Use the verified replay service';end;
 p:=public.elf_arcade_prepare_replay(aid);assert p->'challenge'->>'version'='chimney-replay-v1';assert p->'challenge'->>'seed'='1';
end $$;
reset role;
set role service_role;
do $$declare aid uuid:=(select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='chimney-replay');t jsonb:=(select v from public.test_arcade_scratch where k='chimney-trace');r jsonb;begin
 begin perform public.elf_arcade_commit_replay(aid,'00000000-0000-0000-0000-000000000009','10000000-0000-0000-0000-000000000009',t- 'objective',11534,2650);raise exception 'Missing objective accepted';exception when others then assert sqlerrm='Invalid verified physics replay';end;
 r:=public.elf_arcade_commit_replay(aid,'00000000-0000-0000-0000-000000000009','10000000-0000-0000-0000-000000000009',t,11534,2650);assert r->>'score'='11534' and r->>'tickets_awarded'='2' and r->>'tickets'='2',r::text;
 assert public.elf_arcade_commit_replay(aid,'00000000-0000-0000-0000-000000000009','10000000-0000-0000-0000-000000000009',t,0,2650)=r;
end $$;
reset role;

set role authenticated;
insert into public.test_arcade_scratch values('stack-replay',public.elf_arcade_start('present-stack','f1000000-0000-0000-0000-000000000002'));
reset role;
update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '121 seconds',challenge=jsonb_set(challenge,'{seed}','1'::jsonb) where request_id='f1000000-0000-0000-0000-000000000002';
insert into public.test_arcade_scratch values('stack-trace',$proof${"ticks":2209,"actions":[[0,1],[41,5],[42,1],[60,0],[82,4],[83,0],[123,4],[124,0],[180,2],[240,1],[246,5],[247,1],[287,5],[288,1],[328,5],[329,1],[369,5],[370,1],[451,5],[452,1],[480,0],[492,4],[493,0],[540,2],[574,6],[575,2],[600,1],[615,5],[616,1],[656,5],[657,1],[660,0],[720,2],[738,6],[739,2],[840,0],[900,2],[960,0],[984,4],[985,0],[1020,2],[1080,1],[1107,5],[1108,1],[1140,2],[1148,6],[1149,2],[1200,1],[1230,5],[1231,1],[1271,5],[1272,1],[1320,0],[1435,4],[1436,0],[1500,2],[1558,6],[1559,2],[1560,1],[1681,5],[1682,1],[1722,5],[1723,1],[1740,2],[1763,6],[1764,2],[1800,1],[1804,5],[1805,1],[1860,2],[1968,6],[1969,2],[2040,0],[2050,4],[2051,0],[2100,1],[2132,5],[2133,1]],"objective":1}$proof$::jsonb);
set role authenticated;
do $$declare aid uuid:=(select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='stack-replay');p jsonb;begin
 begin perform public.elf_arcade_finish(aid,'[]');raise exception 'Bypass accepted';exception when others then assert sqlerrm='Use the verified replay service';end;
 p:=public.elf_arcade_prepare_replay(aid);assert p->'challenge'->>'version'='stack-replay-v1';assert p->'challenge'->>'seed'='1';
end $$;
reset role;
set role service_role;
do $$declare aid uuid:=(select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='stack-replay');t jsonb:=(select v from public.test_arcade_scratch where k='stack-trace');r jsonb;begin
 begin perform public.elf_arcade_commit_replay(aid,'00000000-0000-0000-0000-000000000009','10000000-0000-0000-0000-000000000009',t- 'objective',1684,2209);raise exception 'Missing objective accepted';exception when others then assert sqlerrm='Invalid verified physics replay';end;
 r:=public.elf_arcade_commit_replay(aid,'00000000-0000-0000-0000-000000000009','10000000-0000-0000-0000-000000000009',t,1684,2209);assert r->>'score'='1684' and r->>'tickets_awarded'='2' and r->>'tickets'='4',r::text;
 assert public.elf_arcade_commit_replay(aid,'00000000-0000-0000-0000-000000000009','10000000-0000-0000-0000-000000000009',t,0,2209)=r;
end $$;
reset role;
