const messages = {
  weekly: ['이번 주 추천 여행지를 만나 보세요.', '/ko'],
  festival: ['저장한 장소 근처에 축제 소식이 있어요.', '/ko/map'],
  review: ['저장한 장소에 새 후기가 올라왔어요.', '/ko/mypage'],
  departure: ['오늘 첫 방문 예정 시간까지 10분 이내예요.', '/ko/planner'],
  edit: ['동행이 여행 일정을 변경했어요.', '/ko/planner'],
};

self.addEventListener('push', event => {
  const { topic, id } = event.data.json();
  if (!Object.hasOwn(messages, topic)) return;
  event.waitUntil(self.registration.showNotification('온마루', {
    body: messages[topic][0], tag: id, data: topic, icon: '/logo.png',
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const topic = event.notification.data;
  if (Object.hasOwn(messages, topic)) event.waitUntil(self.clients.openWindow(messages[topic][1]));
});
