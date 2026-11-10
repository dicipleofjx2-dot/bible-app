-- ════════════════════════════════════════════════════════════════════
-- 0099 — 이웃초청예배가 12월 6일에서 **12월 13일**로 옮겨졌다
-- ════════════════════════════════════════════════════════════════════
--
-- 0090 은 12/6 을 기준으로 여섯 단계를 거꾸로 세워 두었다. 교회가 날짜를
-- 한 주 뒤로 미뤘으니 그날과 그날을 가리키는 글이 다 함께 움직여야 한다.
-- 한 곳만 고치면 배너는 12/13 인데 단계 설명은 12/6 이라고 말한다.
--
-- **지나간 단계는 건드리지 않는다.** 1단계(작정)와 2단계(기도)는 이미
-- 10/18 에 시작해 교회가 그대로 지나왔다. 날짜를 한 주씩 밀면 기록에
-- 남은 일과 앱에 적힌 일이 어긋난다. 늘어난 한 주는 「초대하다」가 받는다
-- — 초청은 길어도 손해가 없는 단계다. 11/22 추수감사주일처럼 날이 박힌
-- 교회 일정도 제자리에 남는다.
--
-- 슬러그가 없는 DB(다른 교회·로컬)에서는 아무것도 하지 않는다.

do $$
declare
  ch uuid := (select id from churches where slug = 'saebudae-church');
  cp uuid;
begin
  if ch is null then return; end if;

  select id into cp
    from evangelism_campaigns
   where church_id = ch and event_date = '2026-12-06'
   order by created_at desc
   limit 1;

  -- 이미 옮겼거나 애초에 없으면 조용히 끝낸다(두 번 돌려도 안전하다).
  if cp is null then return; end if;

  update evangelism_campaigns
     set event_date = '2026-12-13',
         description = '12월 13일 주일, 한 사람 한 사람을 하나님께 데려오는 날입니다. '
                       '기도로 시작해 사랑으로 초대하고, 예배 뒤에도 곁에 있어 주세요.',
         updated_at = now()
   where id = cp;

  -- 4단계 「초대하다」 — 끝을 12/5 에서 12/12(토)로 늘린다.
  update evangelism_phases
     set end_on = '2026-12-12',
         tasks = array[
           '초청장을 전하고 12월 13일 예배에 함께 가자고 직접 초대합니다.',
           '참석 의사를 확인하고, 교통·동행 방법을 정합니다.',
           '12/12(토) 저녁 확인 연락과 기도를 합니다.'],
         church_actions = array[
           '초청장 배부와 예배 안내',
           '12/12(토) 저녁 전교인 합심기도']
   where campaign_id = cp and sort_order = 4;

  -- 5단계 — 그날 하루.
  update evangelism_phases
     set start_on = '2026-12-13',
         end_on = '2026-12-13',
         summary = '12월 13일(주일) — 환영하고 함께 앉는 날'
   where campaign_id = cp and sort_order = 5;

  -- 6단계 「정착」 — 예배 다음 날부터 넉 주.
  update evangelism_phases
     set start_on = '2026-12-14',
         end_on = '2027-01-10'
   where campaign_id = cp and sort_order = 6;
end $$;
