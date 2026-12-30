import { useState, type ComponentProps, type ReactNode } from 'react';
import type { PlannerActions as Planner, NewVisit, Trip } from '@/features/planner/application/planner';
import type { Plan } from '../domain/plan';
import { PlannerCollaboration } from '../collaboration/PlannerCollaboration';
import { Sheet, Icon } from './Parts';
import { AccountChat } from './AccountChat';
import { CatalogResults } from './CatalogResults';
import s from './Planner.module.css';

type TeamProps = Pick<ComponentProps<typeof PlannerCollaboration>, 'liveMembers' | 'refreshMembers'>;

export function useAccountPanels() {
  const [chat, showChat] = useState(false);
  const [team, showTeam] = useState(false);
  const [adding, showSearch] = useState(false);
  // Preserve the query when the search sheet closes or a stop is selected.
  const [query, search] = useState('');
  return {
    chat, team, adding, query, search,
    openChat: () => showChat(true),
    closeChat: () => showChat(false),
    openTeam: () => showTeam(true),
    closeTeam: () => showTeam(false),
    openSearch: () => showSearch(true),
    closeSearch: () => showSearch(false),
  };
}

type Panels = ReturnType<typeof useAccountPanels>;

export function CollaborationPanels({
  api, trip, plan, dayId, ready, panels, exit, pick,
  choose, liveMembers, refreshMembers,
}: TeamProps & {
  api: Planner;
  trip: Trip;
  plan: Plan;
  dayId: string;
  ready: boolean;
  panels: Panels;
  exit: () => void;
  pick: (id: string) => void;
  choose: (visit: NewVisit) => void;
}) {
  const { chat, team, closeChat, closeTeam, openSearch } = panels;
  return (
    <>
      {chat && (
        <AccountChat
          api={api}
          title={plan.title}
          readOnly={!ready}
          planId={trip.planId}
          dayId={dayId}
          close={closeChat}
          choose={(visit) => {
            closeChat();
            choose(visit);
          }}
        />
      )}
      {team && (
        <PlannerCollaboration
          liveMembers={liveMembers}
          refreshMembers={refreshMembers}
          exit={exit}
          roomId={trip.roomId}
          planId={trip.planId}
          plan={plan}
          close={closeTeam}
          selectStop={(id) => {
            closeTeam();
            pick(id);
          }}
          find={() => {
            closeTeam();
            openSearch();
          }}
        />
      )}
    </>
  );
}

export function AccountSearch({
  api, day, ready, panels, choosePlace, notice,
}: {
  api: Planner;
  day: number;
  ready: boolean;
  panels: Panels;
  choosePlace: (visit: NewVisit) => void;
  notice: ReactNode;
}) {
  const { query, search, closeSearch } = panels;
  return (
    <Sheet title={ready ? day + 1 + '일차에 추가' : '장소 둘러보기'} close={closeSearch}>
      {notice}
      <label className={s.search}>
        <Icon name="search" />
        <input
          type="search"
          maxLength={80}
          placeholder="전국 지역, 한옥, 상호 검색"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      {query.trim() ? (
        <CatalogResults
          key={query.trim()}
          api={api}
          query={query.trim()}
          readOnly={!ready}
          choose={choosePlace}
          createCustom={choosePlace}
        />
      ) : (
        <p>지역이나 장소 이름을 입력해 주세요.</p>
      )}
    </Sheet>
  );
}
